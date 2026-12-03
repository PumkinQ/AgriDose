'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  GeoJSONSource,
  Map as MapLibreMap,
  Marker,
  setWorkerUrl,
} from 'maplibre-gl';
import type { MapLayerMouseEvent, StyleSpecification } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { calculateFertility } from '@/lib/ml-service';
import { readingToSoilData } from '@/lib/lands-storage';
import { SavedLand, SoilData, WeatherInfo } from '@/lib/types';

interface Map3DViewProps {
  lands: SavedLand[];
  selectedLandId: string;
  onSelectLand: (id: string) => void;
  isPro?: boolean;
  onUpgradeClick?: () => void;
  activeWeather: WeatherInfo;
  activeSoilData: SoilData;
  onScanLand?: () => void;
  fullHeight?: boolean;
}

type StyleMode3D = 'clay' | 'satellite';

const CLAY_STYLE_URL = 'https://tiles.openfreemap.org/styles/positron';

const LOCAL_CLAY_FALLBACK_STYLE: StyleSpecification = {
  version: 8,
  sources: {},
  layers: [
    {
      id: 'background',
      type: 'background',
      paint: {
        'background-color': '#E8EDF2',
      },
    },
  ],
};

const SATELLITE_3D_STYLE: StyleSpecification = {
  version: 8,
  sources: {
    'esri-world-imagery': {
      type: 'raster',
      tiles: [
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      ],
      tileSize: 256,
      attribution: 'Citra Satelit Esri World Imagery',
      maxzoom: 19,
    },
  },
  layers: [
    {
      id: 'esri-world-imagery-layer',
      type: 'raster',
      source: 'esri-world-imagery',
    },
  ],
};

/**
 * Menormalkan pasangan koordinat ke format standar GeoJSON [lng, lat] untuk wilayah Indonesia.
 * Bila input masih [lat, lng] (|lat| < 20 dan |lng| > 90), urutan dibalik otomatis.
 */
function toLngLat(pt: [number, number]): [number, number] {
  if (Math.abs(pt[0]) < 20 && Math.abs(pt[1]) > 90) {
    return [pt[1], pt[0]];
  }
  return [pt[0], pt[1]];
}

function toClosedPolygonRing(points: [number, number][]): [number, number][] {
  if (points.length < 2) return [];
  const normalized = points.map(toLngLat);

  // Jika hanya tersedia 2 titik sudut diagonal, konversi menjadi persegi panjang 4 sudut
  if (normalized.length === 2) {
    const [p1, p2] = normalized;
    return [
      [p1[0], p1[1]],
      [p2[0], p1[1]],
      [p2[0], p2[1]],
      [p1[0], p2[1]],
      [p1[0], p1[1]],
    ];
  }

  const ring = [...normalized];
  const first = ring[0];
  const last = ring[ring.length - 1];
  if (first[0] !== last[0] || first[1] !== last[1]) {
    ring.push([first[0], first[1]]);
  }
  return ring.length >= 4 ? ring : [];
}

function buildRectRing(
  centerLng: number,
  centerLat: number,
  halfLngSpan: number,
  halfLatSpan: number
): [number, number][] {
  return [
    [centerLng - halfLngSpan, centerLat + halfLatSpan],
    [centerLng + halfLngSpan, centerLat + halfLatSpan],
    [centerLng + halfLngSpan, centerLat - halfLatSpan],
    [centerLng - halfLngSpan, centerLat - halfLatSpan],
    [centerLng - halfLngSpan, centerLat + halfLatSpan],
  ];
}

interface BBox {
  minLng: number;
  maxLng: number;
  minLat: number;
  maxLat: number;
}

function ringToBBox(ring: [number, number][]): BBox {
  let minLng = Infinity;
  let maxLng = -Infinity;
  let minLat = Infinity;
  let maxLat = -Infinity;
  ring.forEach(([lng, lat]) => {
    if (lng < minLng) minLng = lng;
    if (lng > maxLng) maxLng = lng;
    if (lat < minLat) minLat = lat;
    if (lat > maxLat) maxLat = lat;
  });
  return { minLng, maxLng, minLat, maxLat };
}

function bboxesOverlap(a: BBox, b: BBox, pad = 0.00014): boolean {
  return !(
    a.maxLng + pad < b.minLng ||
    a.minLng - pad > b.maxLng ||
    a.maxLat + pad < b.minLat ||
    a.minLat - pad > b.maxLat
  );
}

function interpolateHexColor(hex1: string, hex2: string, t: number): string {
  const clampT = Math.max(0, Math.min(1, t));
  const c1 = parseInt(hex1.slice(1), 16);
  const c2 = parseInt(hex2.slice(1), 16);
  const r1 = (c1 >> 16) & 255;
  const g1 = (c1 >> 8) & 255;
  const b1 = c1 & 255;
  const r2 = (c2 >> 16) & 255;
  const g2 = (c2 >> 8) & 255;
  const b2 = c2 & 255;
  const r = Math.round(r1 + (r2 - r1) * clampT);
  const g = Math.round(g1 + (g2 - g1) * clampT);
  const b = Math.round(b1 + (b2 - b1) * clampT);
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`.toUpperCase();
}

/**
 * Menghitung warna hijau dan ketinggian balok 3D berdasarkan status & skor kesuburan lahan.
 */
function getFertility3DStyle(
  checkStatus: SavedLand['checkStatus'],
  score?: number
): { color: string; height: number } {
  if (checkStatus === 'BELUM_DICEK') {
    return {
      color: '#A3B5AA',
      height: 12,
    };
  }

  const clampedScore = Math.max(0, Math.min(100, score ?? 0));
  const height = Math.round(18 + (clampedScore / 100) * 74);

  let color: string;
  if (clampedScore <= 50) {
    color = interpolateHexColor('#214A38', '#3E965D', clampedScore / 50);
  } else if (clampedScore <= 75) {
    color = interpolateHexColor('#3E965D', '#68CC68', (clampedScore - 50) / 25);
  } else {
    color = interpolateHexColor('#68CC68', '#9BE86B', (clampedScore - 75) / 25);
  }

  return { color, height };
}

// Offset prosedural deterministik untuk membentuk lingkungan blok clay sekitar petak aktif
const CONTEXT_SPECS: Array<{
  dx: number;
  dy: number;
  hw: number;
  hh: number;
  height: number;
  color: string;
}> = [
  // Sisi barat & barat laut
  { dx: -0.00085, dy: 0.00042, hw: 0.00022, hh: 0.00016, height: 5, color: '#D4E2D9' },
  { dx: -0.00095, dy: -0.00012, hw: 0.00016, hh: 0.00012, height: 11, color: '#DDE3EA' },
  { dx: -0.00082, dy: -0.00062, hw: 0.00018, hh: 0.00013, height: 8, color: '#DDE3EA' },
  { dx: -0.00142, dy: 0.00015, hw: 0.00025, hh: 0.00019, height: 4, color: '#D4E2D9' },
  // Sisi utara
  { dx: -0.00025, dy: 0.00082, hw: 0.00024, hh: 0.00015, height: 6, color: '#D4E2D9' },
  { dx: 0.00042, dy: 0.00088, hw: 0.00015, hh: 0.00011, height: 13, color: '#DDE3EA' },
  { dx: 0.00092, dy: 0.00075, hw: 0.00021, hh: 0.00016, height: 5, color: '#D4E2D9' },
  // Sisi timur & tenggara
  { dx: 0.00132, dy: 0.00032, hw: 0.00022, hh: 0.00017, height: 6, color: '#D4E2D9' },
  { dx: 0.00128, dy: -0.00022, hw: 0.00016, hh: 0.00012, height: 12, color: '#DDE3EA' },
  { dx: 0.00105, dy: -0.00075, hw: 0.00019, hh: 0.00013, height: 9, color: '#DDE3EA' },
  { dx: 0.00168, dy: -0.00005, hw: 0.00020, hh: 0.00016, height: 5, color: '#D4E2D9' },
  // Sisi selatan
  { dx: -0.00032, dy: -0.00112, hw: 0.00022, hh: 0.00015, height: 6, color: '#D4E2D9' },
  { dx: 0.00035, dy: -0.00114, hw: 0.00017, hh: 0.00012, height: 14, color: '#DDE3EA' },
  { dx: 0.00082, dy: -0.00118, hw: 0.00018, hh: 0.00014, height: 10, color: '#DDE3EA' },
  { dx: -0.00112, dy: -0.00105, hw: 0.00021, hh: 0.00015, height: 7, color: '#D4E2D9' },
];

function buildClayContextFeatures(
  anchorLngLat: [number, number],
  forbiddenBBoxes: BBox[]
) {
  const [baseLng, baseLat] = anchorLngLat;
  const features = [];

  for (let i = 0; i < CONTEXT_SPECS.length; i++) {
    const spec = CONTEXT_SPECS[i];
    const ring = buildRectRing(
      baseLng + spec.dx,
      baseLat + spec.dy,
      spec.hw,
      spec.hh
    );
    const box = ringToBBox(ring);
    const collides = forbiddenBBoxes.some((fBox) => bboxesOverlap(box, fBox));
    if (collides) continue;

    features.push({
      type: 'Feature' as const,
      id: `clay-ctx-${i}`,
      properties: {
        id: `clay-ctx-${i}`,
        height: spec.height,
        color: spec.color,
      },
      geometry: {
        type: 'Polygon' as const,
        coordinates: [ring],
      },
    });
  }

  return {
    type: 'FeatureCollection' as const,
    features,
  };
}

export default function Map3DView({
  lands,
  selectedLandId,
  onSelectLand,
  activeWeather,
  activeSoilData,
  onScanLand,
  fullHeight = false,
}: Map3DViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markersRef = useRef<Marker[]>([]);

  const [styleMode, setStyleMode] = useState<StyleMode3D>('clay');
  const [styleLoadedVersion, setStyleLoadedVersion] = useState(0);

  const styleModeRef = useRef<StyleMode3D>(styleMode);
  styleModeRef.current = styleMode;

  const onSelectLandRef = useRef(onSelectLand);
  onSelectLandRef.current = onSelectLand;

  const landsRef = useRef(lands);
  landsRef.current = lands;

  const selectedLandIdRef = useRef(selectedLandId);
  selectedLandIdRef.current = selectedLandId;

  const prevSelectedIdRef = useRef<string>(selectedLandId);

  const activeLand = useMemo(
    () => lands.find((l) => l.id === selectedLandId) ?? lands[0],
    [lands, selectedLandId]
  );

  // Hitung skor kesuburan per petak
  const landScores = useMemo(() => {
    const map = new Map<string, number>();
    lands.forEach((land) => {
      if (land.checkStatus === 'SUDAH_DICEK' && land.sensorReading) {
        const soil = readingToSoilData(land.sensorReading, land.lastCheckedAt);
        const analysis = calculateFertility(soil, land.areaM2);
        map.set(land.id, analysis.score);
      }
    });
    return map;
  }, [lands]);

  // Bangun seluruh GeoJSON (hanya lahan milik user + blok lingkungan clay)
  const geoJsonPayloads = useMemo(() => {
    const forbiddenBBoxes: BBox[] = [];

    const savedFeatures = lands
      .map((land) => {
        const ring = toClosedPolygonRing(land.points);
        if (ring.length < 4) return null;

        forbiddenBBoxes.push(ringToBBox(ring));

        const isSelected = land.id === selectedLandId;
        const score = landScores.get(land.id);
        const { color, height } = getFertility3DStyle(land.checkStatus, score);

        return {
          type: 'Feature' as const,
          id: land.id,
          properties: {
            id: land.id,
            name: land.name,
            areaM2: land.areaM2,
            height,
            color,
            isSelected,
          },
          geometry: {
            type: 'Polygon' as const,
            coordinates: [ring],
          },
        };
      })
      .filter((f): f is NonNullable<typeof f> => f !== null);

    const anchorCenter = toLngLat(
      activeLand?.center ?? lands[0]?.center ?? [-7.4244, 109.2302]
    );

    const contextCollection = buildClayContextFeatures(
      anchorCenter,
      forbiddenBBoxes
    );

    return {
      savedCollection: {
        type: 'FeatureCollection' as const,
        features: savedFeatures,
      },
      contextCollection,
    };
  }, [lands, selectedLandId, landScores, activeLand]);

  const geoJsonPayloadsRef = useRef(geoJsonPayloads);
  geoJsonPayloadsRef.current = geoJsonPayloads;

  /**
   * Fungsi terpusat untuk mengatur pencahayaan 3D, warna latar clay, bangunan sekitar,
   * blok lingkungan prosedural, serta balok lahan tersimpan & terkunci.
   */
  const addAll3DLayers = (map: MapLibreMap, mode: StyleMode3D) => {
    // 1. Pencahayaan 3D untuk kontras bayangan sisi atas & samping
    try {
      map.setLight({
        anchor: 'viewport',
        color: '#ffffff',
        intensity: 0.65,
        position: [1.5, 180, 45],
      });
    } catch {
      // ignore if style not ready
    }

    // 2. Penyesuaian gaya Clay 3D (background abu-biru lembut + gedung vektor 3D)
    if (mode === 'clay') {
      try {
        if (map.getLayer('background')) {
          map.setPaintProperty('background', 'background-color', '#E8EDF2');
        }
      } catch {
        // ignore isolated style tweak failure
      }

      try {
        const style = map.getStyle();
        const sources = style?.sources ?? {};
        const vectorSourceId = Object.keys(sources).find(
          (key) => sources[key]?.type === 'vector'
        );

        if (vectorSourceId && !map.getLayer('buildings-3d')) {
          const layers = style?.layers ?? [];
          const labelLayerId = layers.find(
            (l) =>
              l.type === 'symbol' &&
              'layout' in l &&
              Boolean(l.layout && 'text-field' in l.layout)
          )?.id;

          map.addLayer(
            {
              id: 'buildings-3d',
              source: vectorSourceId,
              'source-layer': 'building',
              type: 'fill-extrusion',
              minzoom: 12,
              paint: {
                'fill-extrusion-color': '#DCE2E8',
                'fill-extrusion-height': [
                  'coalesce',
                  ['get', 'render_height'],
                  ['get', 'height'],
                  10,
                ],
                'fill-extrusion-base': [
                  'coalesce',
                  ['get', 'render_min_height'],
                  0,
                ],
                'fill-extrusion-opacity': 0.9,
                'fill-extrusion-vertical-gradient': true,
              },
            },
            labelLayerId
          );
        }
      } catch {
        // Kegagalan layer gedung vektor tidak boleh mematikan render balok lahan
      }

      // 3. Blok lingkungan clay prosedural di sekitar lahan (di mode Clay 3D)
      try {
        if (!map.getSource('clay-context-blocks')) {
          map.addSource('clay-context-blocks', {
            type: 'geojson',
            data: geoJsonPayloadsRef.current.contextCollection,
          });
        } else {
          (map.getSource('clay-context-blocks') as GeoJSONSource).setData(
            geoJsonPayloadsRef.current.contextCollection
          );
        }

        if (!map.getLayer('clay-context-blocks-extrusion')) {
          map.addLayer({
            id: 'clay-context-blocks-extrusion',
            type: 'fill-extrusion',
            source: 'clay-context-blocks',
            paint: {
              'fill-extrusion-color': ['get', 'color'],
              'fill-extrusion-height': ['get', 'height'],
              'fill-extrusion-base': 0,
              'fill-extrusion-opacity': 0.85,
              'fill-extrusion-vertical-gradient': true,
            },
          });
        }
      } catch {
        // ignore context layer error
      }
    }

    // 4. Balok ekstrusi lahan tersimpan (saved-lands-3d) + garis tepi tegas lahan aktif
    try {
      if (!map.getSource('saved-lands-3d')) {
        map.addSource('saved-lands-3d', {
          type: 'geojson',
          data: geoJsonPayloadsRef.current.savedCollection,
        });
      } else {
        (map.getSource('saved-lands-3d') as GeoJSONSource).setData(
          geoJsonPayloadsRef.current.savedCollection
        );
      }

      if (!map.getLayer('saved-lands-3d-active-halo')) {
        map.addLayer({
          id: 'saved-lands-3d-active-halo',
          type: 'line',
          source: 'saved-lands-3d',
          filter: ['==', ['get', 'isSelected'], true],
          paint: {
            'line-color': '#FFFFFF',
            'line-width': 5.5,
            'line-opacity': 0.95,
          },
        });
      }

      if (!map.getLayer('saved-lands-3d-outline')) {
        map.addLayer({
          id: 'saved-lands-3d-outline',
          type: 'line',
          source: 'saved-lands-3d',
          paint: {
            'line-color': [
              'case',
              ['boolean', ['get', 'isSelected'], false],
              '#153226',
              '#FFFFFF',
            ],
            'line-width': [
              'case',
              ['boolean', ['get', 'isSelected'], false],
              3.5,
              1.5,
            ],
            'line-opacity': 0.95,
          },
        });
      }

      if (!map.getLayer('saved-lands-3d-extrusion')) {
        map.addLayer({
          id: 'saved-lands-3d-extrusion',
          type: 'fill-extrusion',
          source: 'saved-lands-3d',
          paint: {
            'fill-extrusion-color': ['get', 'color'],
            'fill-extrusion-height': ['get', 'height'],
            'fill-extrusion-base': 0,
            'fill-extrusion-opacity': 0.95,
            'fill-extrusion-vertical-gradient': true,
          },
        });
      }
    } catch {
      // ignore
    }
  };

  // Inisialisasi MapLibre GL sekali saat mount (tanpa setStyle ulang di initial mount)
  useEffect(() => {
    const container = containerRef.current;
    if (!container || mapRef.current) return;

    let isCancelled = false;

    if (typeof window !== 'undefined') {
      setWorkerUrl('/maplibre-gl-csp-worker.js');
    }

    const startLand =
      landsRef.current.find((l) => l.id === selectedLandIdRef.current) ??
      landsRef.current[0];
    const [startLng, startLat] = toLngLat(
      startLand?.center ?? [-7.4244, 109.2302]
    );

    const map = new MapLibreMap({
      container,
      style: CLAY_STYLE_URL,
      center: [startLng, startLat],
      zoom: 16.2,
      pitch: 60,
      bearing: -28,
      maxPitch: 80,
      antialias: true,
    });

    // Pasang listener 'error' tepat setelah map dibuat agar MapLibre tidak
    // melempar ErrorEvent mentah ([object Event]) ke console saat tile/request ter-abort
    const handleMapError = (_e: unknown) => {
      // Abaikan error tile/abort jaringan sementara secara diam-diam
    };
    map.on('error', handleMapError);

    let clayLoaded = false;

    const handleStyleReady = () => {
      if (isCancelled) return;
      clayLoaded = true;
      addAll3DLayers(map, styleModeRef.current);
      setStyleLoadedVersion((v) => v + 1);
    };

    const handleMapLoad = () => {
      if (isCancelled) return;
      map.resize();
      if (!map.getSource('saved-lands-3d')) {
        handleStyleReady();
      }
    };

    map.on('style.load', handleStyleReady);
    map.on('load', handleMapLoad);

    if (map.isStyleLoaded()) {
      handleStyleReady();
    }

    // Fallback aman bila tile vektor OpenFreeMap terblokir oleh jaringan lokal
    const styleFallbackTimer = setTimeout(() => {
      if (isCancelled) return;
      if (!clayLoaded && styleModeRef.current === 'clay' && !map.getSource('saved-lands-3d')) {
        try {
          map.setStyle(LOCAL_CLAY_FALLBACK_STYLE);
        } catch {
          // ignore
        }
      }
    }, 3500);

    // Interaksi klik pada balok 3D lahan tersimpan
    const handleFeatureClick = (e: MapLayerMouseEvent) => {
      if (isCancelled) return;
      const featureId = e.features?.[0]?.properties?.id;
      if (typeof featureId === 'string') {
        onSelectLandRef.current(featureId);
      }
    };
    const handleFeatureEnter = () => {
      if (isCancelled) return;
      map.getCanvas().style.cursor = 'pointer';
    };
    const handleFeatureLeave = () => {
      if (isCancelled) return;
      map.getCanvas().style.cursor = '';
    };

    map.on('click', 'saved-lands-3d-extrusion', handleFeatureClick);
    map.on('mouseenter', 'saved-lands-3d-extrusion', handleFeatureEnter);
    map.on('mouseleave', 'saved-lands-3d-extrusion', handleFeatureLeave);

    mapRef.current = map;

    const initTimer = setTimeout(() => {
      if (isCancelled) return;
      map.resize();
      if (map.isStyleLoaded()) {
        addAll3DLayers(map, styleModeRef.current);
      }
    }, 150);

    let rafResizeId: number | null = null;
    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        if (isCancelled) return;
        if (rafResizeId !== null) cancelAnimationFrame(rafResizeId);
        rafResizeId = requestAnimationFrame(() => {
          if (isCancelled) return;
          map.resize();
        });
      });
      resizeObserver.observe(container);
    }

    return () => {
      isCancelled = true;
      clearTimeout(styleFallbackTimer);
      clearTimeout(initTimer);
      if (rafResizeId !== null) cancelAnimationFrame(rafResizeId);
      resizeObserver?.disconnect();
      map.off('style.load', handleStyleReady);
      map.off('load', handleMapLoad);
      map.off('click', 'saved-lands-3d-extrusion', handleFeatureClick);
      map.off('mouseenter', 'saved-lands-3d-extrusion', handleFeatureEnter);
      map.off('mouseleave', 'saved-lands-3d-extrusion', handleFeatureLeave);
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      try {
        map.remove();
      } catch {
        // ignore abort/dispose during StrictMode unmount
      }
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Toggle Gaya Clay 3D <-> Satelit 3D hanya saat user klik tombol
  const handleSwitchStyle = (nextMode: StyleMode3D) => {
    if (nextMode === styleMode) return;
    setStyleMode(nextMode);
    styleModeRef.current = nextMode;
    const map = mapRef.current;
    if (!map) return;
    map.setStyle(nextMode === 'clay' ? CLAY_STYLE_URL : SATELLITE_3D_STYLE);
  };

  // Sinkronkan layer GeoJSON & Marker HTML kustom saat state berubah
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (map.isStyleLoaded()) {
      addAll3DLayers(map, styleMode);
    }

    // Bersihkan marker lama lalu bangun ulang marker di koordinat [lng, lat] yang valid
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    lands.forEach((land) => {
      const isSelected = land.id === selectedLandId;
      const isChecked = land.checkStatus === 'SUDAH_DICEK';
      const score = landScores.get(land.id) ?? 72;
      const [lng, lat] = toLngLat(land.center);

      const wrapper = document.createElement('div');
      wrapper.style.display = 'flex';
      wrapper.style.flexDirection = 'column';
      wrapper.style.alignItems = 'center';
      wrapper.style.cursor = 'pointer';
      wrapper.style.pointerEvents = 'auto';

      if (isSelected) {
        const pill = document.createElement('div');
        pill.style.marginBottom = '6px';
        pill.style.backgroundColor = 'rgba(255, 255, 255, 0.96)';
        pill.style.backdropFilter = 'blur(8px)';
        pill.style.color = '#153226';
        pill.style.border = '1px solid rgba(21, 50, 38, 0.14)';
        pill.style.borderRadius = '9999px';
        pill.style.padding = '4px 10px';
        pill.style.boxShadow = '0 4px 14px rgba(21, 50, 38, 0.14)';
        pill.style.whiteSpace = 'nowrap';
        pill.style.display = 'flex';
        pill.style.alignItems = 'center';
        pill.style.gap = '6px';
        pill.style.fontSize = '11px';

        const nameSpan = document.createElement('span');
        nameSpan.style.fontWeight = '600';
        nameSpan.textContent = land.name;

        const sep = document.createElement('span');
        sep.style.color = 'rgba(21, 50, 38, 0.35)';
        sep.textContent = '•';

        const areaSpan = document.createElement('span');
        areaSpan.style.fontFamily = 'ui-monospace, SFMono-Regular, Menlo, monospace';
        areaSpan.style.fontVariantNumeric = 'tabular-nums';
        areaSpan.style.fontWeight = '700';
        areaSpan.style.color = '#1B4332';
        areaSpan.textContent = `${land.areaM2.toLocaleString('id')} m²`;

        pill.appendChild(nameSpan);
        pill.appendChild(sep);
        pill.appendChild(areaSpan);

        if (isChecked) {
          const espBadge = document.createElement('span');
          espBadge.style.fontFamily = 'ui-monospace, SFMono-Regular, Menlo, monospace';
          espBadge.style.fontSize = '9px';
          espBadge.style.fontWeight = '700';
          espBadge.style.backgroundColor = '#153226';
          espBadge.style.color = '#A8D663';
          espBadge.style.padding = '1px 6px';
          espBadge.style.borderRadius = '9999px';
          espBadge.textContent = 'ESP32';
          pill.appendChild(espBadge);
        }

        wrapper.appendChild(pill);
      }

      const circle = document.createElement('div');
      circle.style.width = isSelected ? '38px' : '32px';
      circle.style.height = isSelected ? '38px' : '32px';
      circle.style.borderRadius = '9999px';
      circle.style.backgroundColor = '#153226';
      circle.style.color = '#FFFFFF';
      circle.style.fontFamily = 'ui-monospace, SFMono-Regular, Menlo, monospace';
      circle.style.fontVariantNumeric = 'tabular-nums';
      circle.style.fontWeight = '700';
      circle.style.fontSize = isSelected ? '13px' : '11px';
      circle.style.display = 'flex';
      circle.style.alignItems = 'center';
      circle.style.justifyContent = 'center';
      circle.style.border = isSelected ? '2.5px solid #9BE86B' : '2px solid #FFFFFF';
      circle.style.boxShadow = isSelected
        ? '0 0 0 3px rgba(155, 232, 107, 0.38), 0 6px 16px rgba(21, 50, 38, 0.35)'
        : '0 6px 16px rgba(21, 50, 38, 0.28)';
      circle.textContent = isChecked ? String(score) : '?';

      const stem = document.createElement('div');
      stem.style.width = '2px';
      stem.style.height = isSelected ? '14px' : '8px';
      stem.style.backgroundColor = 'rgba(21, 50, 38, 0.65)';
      stem.style.borderRadius = '9999px';

      wrapper.appendChild(circle);
      wrapper.appendChild(stem);

      wrapper.addEventListener('click', (ev) => {
        ev.stopPropagation();
        onSelectLandRef.current(land.id);
      });

      const marker = new Marker({
        element: wrapper,
        anchor: 'bottom',
        offset: [0, isSelected ? -34 : -18],
      })
        .setLngLat([lng, lat])
        .addTo(map);

      markersRef.current.push(marker);
    });
  }, [lands, selectedLandId, landScores, geoJsonPayloads, styleMode, styleLoadedVersion]);

  // Arahkan kamera 3D halus saat berpindah lahan aktif
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (prevSelectedIdRef.current === selectedLandId) return;
    prevSelectedIdRef.current = selectedLandId;

    const target = lands.find((l) => l.id === selectedLandId);
    if (!target) return;

    const [lng, lat] = toLngLat(target.center);
    map.flyTo({
      center: [lng, lat],
      zoom: 16.4,
      pitch: 60,
      duration: 850,
      essential: true,
    });
  }, [selectedLandId, lands]);

  // Kontrol Kamera Sudut Pandang
  const handleRotate = (deltaBearing: number) => {
    const map = mapRef.current;
    if (!map) return;
    map.easeTo({
      bearing: map.getBearing() + deltaBearing,
      duration: 420,
    });
  };

  const handleZoom = (deltaZoom: number) => {
    const map = mapRef.current;
    if (!map) return;
    map.easeTo({
      zoom: Math.max(12, Math.min(18.5, map.getZoom() + deltaZoom)),
      duration: 300,
    });
  };

  const handleReset3D = () => {
    const map = mapRef.current;
    if (!map || !activeLand) return;
    const [lng, lat] = toLngLat(activeLand.center);
    map.flyTo({
      center: [lng, lat],
      zoom: 16.2,
      pitch: 60,
      bearing: -28,
      duration: 700,
    });
  };

  const activeChecked = activeLand?.checkStatus === 'SUDAH_DICEK';
  const npkBars = [
    {
      key: 'N',
      value: activeChecked ? activeSoilData.nitrogen : 0,
      idealMin: 18,
    },
    {
      key: 'P',
      value: activeChecked ? activeSoilData.phosphorus : 0,
      idealMin: 18,
    },
    {
      key: 'K',
      value: activeChecked ? activeSoilData.potassium : 0,
      idealMin: 20,
    },
  ];

  return (
    <div
      className={`relative w-full overflow-hidden bg-[#E8EDF2] ${
        fullHeight ? 'h-full min-h-[420px]' : 'h-[380px] sm:h-[430px] lg:h-[460px]'
      }`}
    >
      {/* Kontainer Kanvas WebGL MapLibre */}
      <div ref={containerRef} className="w-full h-full min-h-[380px]" />

      {/* Toolbar Atas Terpisah Kiri-Kanan (Anti Tumpuk) */}
      <div className="absolute top-3 inset-x-3 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        {/* Kiri: Toggle Gaya Clay 3D | Satelit 3D */}
        <div className="pointer-events-auto inline-flex items-center bg-white/92 backdrop-blur-md border border-[#153226]/10 rounded-xl p-1 shadow-sm">
          <button
            type="button"
            onClick={() => handleSwitchStyle('clay')}
            className={`px-3 py-1 rounded-lg text-[11px] sm:text-xs font-semibold transition-colors ${
              styleMode === 'clay'
                ? 'bg-[#1B4332] text-white'
                : 'text-[#153226]/75 hover:text-[#153226]'
            }`}
          >
            Gaya Clay 3D
          </button>
          <button
            type="button"
            onClick={() => handleSwitchStyle('satellite')}
            className={`px-3 py-1 rounded-lg text-[11px] sm:text-xs font-semibold transition-colors ${
              styleMode === 'satellite'
                ? 'bg-[#1B4332] text-white'
                : 'text-[#153226]/75 hover:text-[#153226]'
            }`}
          >
            Satelit 3D
          </button>
        </div>

        {/* Kanan: Kontrol Kamera Ringkas (↺, ↻, -, +, Reset) */}
        <div className="pointer-events-auto inline-flex items-center gap-0.5 bg-white/92 backdrop-blur-md border border-[#153226]/10 rounded-xl p-1 shadow-sm">
          <button
            type="button"
            onClick={() => handleRotate(-30)}
            title="Putar Kiri"
            aria-label="Putar sudut kamera ke kiri"
            className="h-7 w-7 rounded-lg hover:bg-[#F5F7F5] text-sm font-semibold text-[#153226] transition-colors flex items-center justify-center"
          >
            &#8634;
          </button>
          <button
            type="button"
            onClick={() => handleRotate(30)}
            title="Putar Kanan"
            aria-label="Putar sudut kamera ke kanan"
            className="h-7 w-7 rounded-lg hover:bg-[#F5F7F5] text-sm font-semibold text-[#153226] transition-colors flex items-center justify-center"
          >
            &#8635;
          </button>
          <div className="w-px h-4 bg-[#153226]/12 mx-0.5" />
          <button
            type="button"
            onClick={() => handleZoom(-0.7)}
            title="Perkecil"
            aria-label="Perkecil peta 3D"
            className="h-7 w-7 rounded-lg hover:bg-[#F5F7F5] font-mono text-xs font-bold text-[#153226] transition-colors flex items-center justify-center"
          >
            &minus;
          </button>
          <button
            type="button"
            onClick={() => handleZoom(0.7)}
            title="Perbesar"
            aria-label="Perbesar peta 3D"
            className="h-7 w-7 rounded-lg hover:bg-[#F5F7F5] font-mono text-xs font-bold text-[#153226] transition-colors flex items-center justify-center"
          >
            +
          </button>
          <button
            type="button"
            onClick={handleReset3D}
            className="h-7 px-2.5 rounded-lg hover:bg-[#F5F7F5] text-[11px] font-semibold text-[#1B4332] transition-colors"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Pojok Kiri Bawah: Pill Legenda Ramping + HUD Lahan Aktif */}
      <div className="absolute bottom-3 left-3 z-10 flex flex-col items-start gap-2 pointer-events-none">
        {/* Legenda Skala Kesuburan Hijau di Atas Kartu Kiri Bawah */}
        <div className="hidden sm:inline-flex flex-wrap items-center gap-2.5 bg-white/90 backdrop-blur-md border border-[#153226]/10 rounded-full px-3 py-1 shadow-sm text-[11px] font-medium text-[#153226]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#A3B5AA]" aria-hidden="true" />
            <span>Belum Dicek</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#2B6248]" aria-hidden="true" />
            <span>Kurang Subur</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#4BA864]" aria-hidden="true" />
            <span>Cukup Subur</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#8AE069]" aria-hidden="true" />
            <span>Sangat Subur</span>
          </span>
        </div>

        {/* Kartu Ringkas Dimensi, Luas, Cuaca & Suhu GPS */}
        {activeLand && (
          <div className="pointer-events-auto bg-white/90 backdrop-blur-md rounded-xl border border-[#153226]/10 px-3.5 py-2.5 shadow-sm max-w-[270px]">
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="text-xs font-semibold text-[#153226] truncate">
                {activeLand.name}
              </span>
              <span
                className={`px-1.5 py-0.5 rounded text-[10px] font-semibold shrink-0 ${
                  activeChecked
                    ? 'bg-[#A8D663]/30 text-[#153226]'
                    : 'bg-[#B58B58]/20 text-[#704E22]'
                }`}
              >
                {activeChecked ? 'Sudah Dicek' : 'Belum Dicek'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-2.5 text-xs font-mono tabular-nums text-[#153226]/85">
              <span>
                &plusmn; {activeLand.lengthM} &times; {activeLand.widthM} m
              </span>
              <span className="text-[#153226]/30">|</span>
              <span className="font-bold text-[#1B4332]">
                {activeLand.areaM2.toLocaleString('id')} m&sup2;
              </span>
            </div>

            <div className="mt-1.5 pt-1.5 border-t border-[#153226]/10 flex items-center justify-between gap-3 text-[11px] text-[#153226]/75">
              <span className="truncate">
                {activeWeather.conditionLabel} &bull;{' '}
                <span className="font-mono tabular-nums font-semibold text-[#153226]">
                  {activeWeather.temperatureC}&deg;C
                </span>
              </span>
              {onScanLand && (
                <button
                  type="button"
                  onClick={onScanLand}
                  className="text-[11px] font-semibold text-[#1B4332] hover:underline shrink-0"
                >
                  {activeChecked ? 'Cek Ulang' : 'Cek Lahan Ini'} &rarr;
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Pojok Kanan Bawah (Desktop/Tablet sm+): Grafik Mini Batang N - P - K */}
      <div className="hidden sm:block absolute bottom-3 right-3 z-10 bg-white/90 backdrop-blur-md rounded-xl border border-[#153226]/10 p-3 shadow-sm min-w-[148px]">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-[11px] font-semibold text-[#153226]">Hara Aktif (N-P-K)</span>
          <span className="font-mono text-[10px] text-[#153226]/60">0&ndash;50</span>
        </div>

        <div className="grid grid-cols-3 gap-2.5 items-end h-14 px-1">
          {npkBars.map((bar) => {
            const pct = activeChecked
              ? Math.max(14, Math.min(100, Math.round((bar.value / 50) * 100)))
              : 14;
            const isLow = activeChecked && bar.value < bar.idealMin;
            return (
              <div key={bar.key} className="flex flex-col items-center h-full justify-end">
                <span className="font-mono tabular-nums text-[10px] font-bold text-[#153226] mb-1">
                  {activeChecked ? bar.value : '—'}
                </span>
                <div className="w-5 h-9 bg-[#153226]/8 rounded-t-md flex items-end overflow-hidden">
                  <div
                    className={`w-full rounded-t-md transition-all duration-500 ${
                      !activeChecked
                        ? 'bg-[#A3B5AA]'
                        : isLow
                          ? 'bg-[#B58B58]'
                          : 'bg-[#1B4332]'
                    }`}
                    style={{ height: `${pct}%` }}
                  />
                </div>
                <span className="font-mono text-[10px] font-semibold text-[#153226]/75 mt-1">
                  {bar.key}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
