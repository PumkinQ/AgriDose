'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { LatLngPoint, SavedLand } from '@/lib/types';
import {
  SOIL_TYPE_OPTIONS,
  weatherInfoToLandWeather,
} from '@/lib/lands-storage';
import {
  fetchLocationWeather,
  fetchReverseGeocode,
  GeocodeResult,
  QUICK_LOCATIONS,
  searchIndonesianLocations,
} from '@/lib/weather-service';

interface InteractiveLandMapProps {
  savedLands: SavedLand[];
  selectedLandId: string;
  isAddingMode: boolean;
  onSelectLand: (id: string) => void;
  onSaveNewLand: (land: SavedLand) => { ok: boolean; reason?: string };
  onCancelAddMode: () => void;
  mapHeightClass?: string;
}

type DrawMode = 'box' | 'polygon';
type BaseLayerType = 'satellite' | 'street';

function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (ch) => {
    switch (ch) {
      case '&':
        return '&amp;';
      case '<':
        return '&lt;';
      case '>':
        return '&gt;';
      case '"':
        return '&quot;';
      default:
        return '&#39;';
    }
  });
}

function computeGeodesicAreaM2(points: LatLngPoint[]): number {
  if (points.length < 3) return 0;
  const R = 6378137;
  const rad = Math.PI / 180;
  let area = 0;
  for (let i = 0; i < points.length; i++) {
    const p1 = points[i];
    const p2 = points[(i + 1) % points.length];
    area +=
      (p2.lng - p1.lng) *
      rad *
      (2 + Math.sin(p1.lat * rad) + Math.sin(p2.lat * rad));
  }
  return Math.round(Math.abs((area * R * R) / 2));
}

function buildBoxPolygon(p1: LatLngPoint, p2: LatLngPoint): LatLngPoint[] {
  return [
    { lat: p1.lat, lng: p1.lng },
    { lat: p1.lat, lng: p2.lng },
    { lat: p2.lat, lng: p2.lng },
    { lat: p2.lat, lng: p1.lng },
  ];
}

function computeMetrics(
  mode: DrawMode,
  rawPoints: LatLngPoint[]
): {
  polygonPoints: LatLngPoint[];
  lengthM: number;
  widthM: number;
  areaM2: number;
  centerLat: number;
  centerLng: number;
} | null {
  if (mode === 'box') {
    if (rawPoints.length < 2) return null;
    const p1 = rawPoints[0];
    const p2 = rawPoints[1];
    const eastWest = L.latLng(p1.lat, p1.lng).distanceTo(L.latLng(p1.lat, p2.lng));
    const northSouth = L.latLng(p1.lat, p1.lng).distanceTo(L.latLng(p2.lat, p1.lng));
    const lengthM = Math.max(1, Math.round(Math.max(eastWest, northSouth)));
    const widthM = Math.max(1, Math.round(Math.min(eastWest, northSouth)));
    const areaM2 = Math.max(1, Math.round(eastWest * northSouth));
    return {
      polygonPoints: buildBoxPolygon(p1, p2),
      lengthM,
      widthM,
      areaM2,
      centerLat: (p1.lat + p2.lat) / 2,
      centerLng: (p1.lng + p2.lng) / 2,
    };
  }

  if (rawPoints.length < 3) return null;
  const lats = rawPoints.map((p) => p.lat);
  const lngs = rawPoints.map((p) => p.lng);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);

  const spanEW = L.latLng(minLat, minLng).distanceTo(L.latLng(minLat, maxLng));
  const spanNS = L.latLng(minLat, minLng).distanceTo(L.latLng(maxLat, minLng));
  const lengthM = Math.max(1, Math.round(Math.max(spanEW, spanNS)));
  const widthM = Math.max(1, Math.round(Math.min(spanEW, spanNS)));
  const areaM2 = Math.max(1, computeGeodesicAreaM2(rawPoints));

  const centerLat = lats.reduce((a, b) => a + b, 0) / rawPoints.length;
  const centerLng = lngs.reduce((a, b) => a + b, 0) / rawPoints.length;

  return {
    polygonPoints: rawPoints,
    lengthM,
    widthM,
    areaM2,
    centerLat,
    centerLng,
  };
}

function createBaseTileLayer(
  layer: BaseLayerType,
  useStreetFallback: boolean
): L.TileLayer {
  if (layer === 'satellite') {
    return L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      {
        attribution: 'Citra Satelit Esri World Imagery',
        maxNativeZoom: 18,
        maxZoom: 22,
      }
    );
  }

  if (useStreetFallback) {
    return L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
      {
        attribution: 'Tiles &copy; Esri &mdash; World Topo Map',
        maxNativeZoom: 18,
        maxZoom: 22,
      }
    );
  }

  return L.tileLayer(
    'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
    {
      attribution: 'Tiles &copy; Esri &mdash; World Street Map',
      maxNativeZoom: 18,
      maxZoom: 22,
    }
  );
}

function createPinIcon(index: number): L.DivIcon {
  return L.divIcon({
    className: 'agridose-map-pin',
    html: `<div style="width:24px;height:24px;border-radius:9999px;background:#153226;border:2.5px solid #A8D663;color:#ffffff;font-family:monospace;font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(0,0,0,0.4);cursor:grab;">${index + 1}</div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
}

export default function InteractiveLandMap({
  savedLands,
  selectedLandId,
  isAddingMode,
  onSelectLand,
  onSaveNewLand,
  onCancelAddMode,
  mapHeightClass = 'h-[380px] sm:h-[430px] lg:h-[460px]',
}: InteractiveLandMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const savedLandsLayerRef = useRef<L.LayerGroup | null>(null);
  const draftLayerRef = useRef<L.LayerGroup | null>(null);

  const [drawMode, setDrawMode] = useState<DrawMode>('box');
  const [baseLayer, setBaseLayer] = useState<BaseLayerType>('satellite');
  const [useStreetFallback, setUseStreetFallback] = useState(false);
  const [draftPoints, setDraftPoints] = useState<LatLngPoint[]>([]);
  const [landNameInput, setLandNameInput] = useState('');
  const [soilTypeInput, setSoilTypeInput] = useState<string>(SOIL_TYPE_OPTIONS[0]);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<GeocodeResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);

  const isAddingModeRef = useRef(isAddingMode);
  isAddingModeRef.current = isAddingMode;

  const drawModeRef = useRef<DrawMode>(drawMode);
  drawModeRef.current = drawMode;

  const onSelectLandRef = useRef(onSelectLand);
  onSelectLandRef.current = onSelectLand;

  const lastFlewLandIdRef = useRef<string | null>(null);
  const hasTriggeredStreetFallbackRef = useRef(false);

  const metrics = useMemo(() => computeMetrics(drawMode, draftPoints), [drawMode, draftPoints]);

  // Reset form gambar setiap kali mode "+ Tambah Lahan" dibuka/ditutup
  useEffect(() => {
    if (isAddingMode) {
      setDraftPoints([]);
      setLandNameInput('');
      setSoilTypeInput(SOIL_TYPE_OPTIONS[0]);
      setSaveError(null);
      setGpsStatus(
        'Klik sudut petak di peta satelit untuk menandai batas lahan baru.'
      );
    } else {
      setDraftPoints([]);
      setSaveError(null);
      setGpsStatus(null);
    }
  }, [isAddingMode]);

  // Inisialisasi Peta Leaflet Client-Only
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container || mapRef.current) return;

    let isCancelled = false;

    const initialLand =
      savedLands.find((l) => l.id === selectedLandId) ?? savedLands[0];
    const startLat = initialLand?.center[0] ?? -7.4244;
    const startLng = initialLand?.center[1] ?? 109.2302;

    const map = L.map(container, {
      center: [startLat, startLng],
      zoom: 17,
      maxZoom: 22,
      zoomControl: true,
    });

    // Tangkap event error / locationerror Leaflet secara diam-diam tanpa melempar Event ke console
    const handleQuietMapEvent = () => {
      // Tidak memanggil console.error pada objek Event
    };
    map.on('error', handleQuietMapEvent);
    map.on('locationerror', handleQuietMapEvent);

    const savedGroup = L.layerGroup().addTo(map);
    const draftGroup = L.layerGroup().addTo(map);

    map.on('click', (e: L.LeafletMouseEvent) => {
      if (isCancelled || !isAddingModeRef.current) return;
      const clicked = { lat: e.latlng.lat, lng: e.latlng.lng };
      setDraftPoints((prev) => {
        if (drawModeRef.current === 'box') {
          if (prev.length >= 2) return [clicked];
          return [...prev, clicked];
        }
        return [...prev, clicked];
      });
    });

    mapRef.current = map;
    savedLandsLayerRef.current = savedGroup;
    draftLayerRef.current = draftGroup;

    // Arahkan tampilan awal ke batas seluruh petak atau lahan aktif
    const allPts = savedLands.flatMap((l) => l.points);
    const resizeTimer = setTimeout(() => {
      if (isCancelled) return;
      map.invalidateSize({ animate: false });
      if (allPts.length >= 3) {
        const bounds = L.latLngBounds(allPts);
        map.fitBounds(bounds, { padding: [55, 55], maxZoom: 18 });
      }
    }, 120);

    let rafResizeId: number | null = null;
    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        if (isCancelled) return;
        if (rafResizeId !== null) cancelAnimationFrame(rafResizeId);
        rafResizeId = requestAnimationFrame(() => {
          if (isCancelled) return;
          map.invalidateSize({ animate: false });
        });
      });
      resizeObserver.observe(container);
    }

    return () => {
      isCancelled = true;
      clearTimeout(resizeTimer);
      if (rafResizeId !== null) cancelAnimationFrame(rafResizeId);
      resizeObserver?.disconnect();
      map.off('error', handleQuietMapEvent);
      map.off('locationerror', handleQuietMapEvent);
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
      savedLandsLayerRef.current = null;
      draftLayerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Ganti Tile Layer Satelit <-> Peta Jalan (Esri World Street Map + fallback otomatis ke World Topo Map)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    let isEffectActive = true;

    if (tileLayerRef.current && map.hasLayer(tileLayerRef.current)) {
      map.removeLayer(tileLayerRef.current);
      tileLayerRef.current = null;
    }

    const nextTile = createBaseTileLayer(baseLayer, useStreetFallback);

    let streetErrorCount = 0;
    const handleTileError = () => {
      if (!isEffectActive) return;
      if (
        baseLayer === 'street' &&
        !useStreetFallback &&
        !hasTriggeredStreetFallbackRef.current
      ) {
        streetErrorCount += 1;
        if (streetErrorCount >= 3) {
          hasTriggeredStreetFallbackRef.current = true;
          setUseStreetFallback(true);
        }
      }
    };
    const handleTileLoad = () => {
      streetErrorCount = 0;
    };

    nextTile.on('tileerror', handleTileError);
    if (baseLayer === 'street' && !useStreetFallback) {
      nextTile.on('tileload', handleTileLoad);
    }

    nextTile.addTo(map);
    nextTile.bringToBack();
    tileLayerRef.current = nextTile;

    const rafId = requestAnimationFrame(() => {
      if (!isEffectActive) return;
      map.invalidateSize({ animate: false });
    });

    return () => {
      isEffectActive = false;
      cancelAnimationFrame(rafId);
      nextTile.off('tileerror', handleTileError);
      nextTile.off('tileload', handleTileLoad);
      if (mapRef.current && mapRef.current.hasLayer(nextTile)) {
        mapRef.current.removeLayer(nextTile);
      }
      if (tileLayerRef.current === nextTile) {
        tileLayerRef.current = null;
      }
    };
  }, [baseLayer, useStreetFallback]);

  // Sinkronkan ukuran kanvas Leaflet saat mode tambah lahan, mode gambar, atau banner GPS berubah
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    let isEffectActive = true;

    const rafId = requestAnimationFrame(() => {
      if (!isEffectActive) return;
      map.invalidateSize({ animate: false });
    });
    const timerId = setTimeout(() => {
      if (!isEffectActive) return;
      map.invalidateSize({ animate: false });
    }, 120);

    return () => {
      isEffectActive = false;
      cancelAnimationFrame(rafId);
      clearTimeout(timerId);
    };
  }, [isAddingMode, drawMode, gpsStatus, baseLayer, saveError, mapHeightClass]);

  // Render semua lahan tersimpan di peta GPS + klik untuk memilih
  useEffect(() => {
    const group = savedLandsLayerRef.current;
    const map = mapRef.current;
    if (!group || !map) return;

    group.clearLayers();

    savedLands.forEach((land) => {
      if (land.points.length < 3) return;
      const isSelected = land.id === selectedLandId;

      const poly = L.polygon(land.points, isSelected
        ? {
            color: '#A8D663',
            weight: 3.5,
            fillColor: '#1B4332',
            fillOpacity: 0.28,
          }
        : {
            color: '#FFFFFF',
            weight: 2,
            dashArray: '6, 6',
            fillColor: '#FFFFFF',
            fillOpacity: 0.12,
          });

      if (isSelected) {
        poly.bindTooltip(
          `<div style="line-height:1.25;"><div>${escapeHtml(land.name)}</div><div style="font-family:monospace;font-size:10px;color:#A8D663;">${land.areaM2.toLocaleString('id')} m&sup2;</div></div>`,
          {
            permanent: true,
            direction: 'center',
            className: 'agridose-land-label',
          }
        );
      } else {
        poly.bindTooltip(
          `<div style="line-height:1.25;"><div>${escapeHtml(land.name)}</div><div style="font-family:monospace;font-size:10px;color:#A8D663;">Klik untuk pilih (${land.areaM2.toLocaleString('id')} m&sup2;)</div></div>`,
          {
            direction: 'center',
            className: 'agridose-land-label',
          }
        );
      }

      poly.on('mouseover', () => {
        if (!isSelected) {
          poly.setStyle({ fillOpacity: 0.24, weight: 2.5 });
        }
      });
      poly.on('mouseout', () => {
        if (!isSelected) {
          poly.setStyle({ fillOpacity: 0.12, weight: 2 });
        }
      });
      poly.on('click', (ev: L.LeafletMouseEvent) => {
        if (isAddingModeRef.current) return;
        L.DomEvent.stopPropagation(ev);
        onSelectLandRef.current(land.id);
      });

      poly.addTo(group);
    });
  }, [savedLands, selectedLandId]);

  // Terbangkan kamera ke batas petak aktif setiap kali user berpindah lahan
  useEffect(() => {
    const map = mapRef.current;
    if (!map || isAddingMode) return;

    if (lastFlewLandIdRef.current === selectedLandId) return;

    const target = savedLands.find((l) => l.id === selectedLandId);
    if (target && target.points.length >= 3) {
      const bounds = L.latLngBounds(target.points);
      if (lastFlewLandIdRef.current !== null) {
        map.flyToBounds(bounds, { padding: [64, 64], maxZoom: 18, duration: 0.65 });
      }
      lastFlewLandIdRef.current = selectedLandId;
    }
  }, [selectedLandId, savedLands, isAddingMode]);

  // Render pratinjau menggambar lahan baru & pin kustom draggable
  useEffect(() => {
    const group = draftLayerRef.current;
    if (!group) return;
    group.clearLayers();

    if (!isAddingMode) return;

    if (metrics && metrics.polygonPoints.length >= 3) {
      L.polygon(
        metrics.polygonPoints.map((p) => [p.lat, p.lng] as [number, number]),
        {
          color: '#A8D663',
          weight: 3,
          fillColor: '#A8D663',
          fillOpacity: 0.32,
        }
      ).addTo(group);
    } else if (draftPoints.length >= 2) {
      L.polyline(
        draftPoints.map((p) => [p.lat, p.lng] as [number, number]),
        {
          color: '#A8D663',
          weight: 2.5,
          dashArray: '5, 5',
        }
      ).addTo(group);
    }

    draftPoints.forEach((pt, idx) => {
      const marker = L.marker([pt.lat, pt.lng], {
        icon: createPinIcon(idx),
        draggable: true,
      });

      marker.on('dragend', () => {
        const pos = marker.getLatLng();
        setDraftPoints((prev) =>
          prev.map((item, i) => (i === idx ? { lat: pos.lat, lng: pos.lng } : item))
        );
      });

      marker.addTo(group);
    });
  }, [isAddingMode, draftPoints, metrics]);

  const panMapTo = (lat: number, lng: number, zoom = 17) => {
    const map = mapRef.current;
    if (map) {
      map.flyTo([lat, lng], zoom, { animate: true, duration: 0.65 });
    }
  };

  const handleModeChange = (nextMode: DrawMode) => {
    if (nextMode === drawMode) return;
    setDrawMode(nextMode);
    setDraftPoints([]);
    setSaveError(null);
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearching(true);
    setGpsStatus(null);
    const results = await searchIndonesianLocations(searchQuery);
    setSearchResults(results);
    if (results.length === 0) {
      setGpsStatus('Lokasi tidak ditemukan atau koneksi sedang offline. Gunakan tombol lokasi cepat.');
    }
    setSearching(false);
  };

  const handleSelectLocation = (loc: GeocodeResult) => {
    panMapTo(loc.lat, loc.lng, 17);
    setSearchResults([]);
    setGpsStatus(`Peta dipusatkan ke ${loc.label}`);
  };

  const handleUseGps = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGpsStatus('Perangkat tidak mendukung GPS. Gunakan pencarian desa/kecamatan.');
      return;
    }
    setGpsStatus('Mencari koordinat GPS lokasi Anda...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        panMapTo(latitude, longitude, 18);
        setGpsStatus(`GPS aktif (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`);
      },
      () => {
        setGpsStatus('Izin lokasi GPS ditolak atau sinyal lemah. Cari desa/kecamatan di kotak pencarian.');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleSaveLand = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveError(null);

    const trimmedName = landNameInput.trim();
    if (!trimmedName) {
      setSaveError('Isi nama lahan terlebih dahulu (mis. Sawah Blok Selatan).');
      return;
    }
    if (!metrics || metrics.polygonPoints.length < 3) {
      setSaveError(
        drawMode === 'box'
          ? 'Tandai 2 sudut berlawanan di peta satelit agar ukuran lahan terbentuk.'
          : 'Tandai minimal 3 titik sudut batas lahan di peta satelit.'
      );
      return;
    }

    setSaving(true);
    const [weather, locationName] = await Promise.all([
      fetchLocationWeather(metrics.centerLat, metrics.centerLng),
      fetchReverseGeocode(metrics.centerLat, metrics.centerLng),
    ]);

    const newLand: SavedLand = {
      id: `land-${Date.now()}`,
      name: trimmedName,
      soilType: soilTypeInput,
      points: metrics.polygonPoints.map((p) => [p.lat, p.lng]),
      center: [metrics.centerLat, metrics.centerLng],
      lengthM: metrics.lengthM,
      widthM: metrics.widthM,
      areaM2: metrics.areaM2,
      checkStatus: 'BELUM_DICEK',
      weather: weatherInfoToLandWeather(weather, locationName),
    };

    const result = onSaveNewLand(newLand);
    setSaving(false);

    if (!result.ok) {
      setSaveError(result.reason || 'Gagal menyimpan lahan baru.');
      return;
    }

    lastFlewLandIdRef.current = newLand.id;
    onCancelAddMode();
  };

  return (
    <div className="flex flex-col">
      {/* Bilah Kontrol Peta: Cari Desa, Lokasi Cepat, GPS, Toggle Satelit/Jalan */}
      <div className="px-5 py-3.5 border-b border-[#153226]/10 bg-white space-y-2.5">
        <div className="flex flex-col xl:flex-row gap-2.5 items-stretch xl:items-center justify-between">
          {/* Pencarian Nominatim */}
          <div className="relative flex-1 min-w-0">
            <form onSubmit={handleSearch} className="flex items-center gap-2">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari desa, kecamatan, atau kota (mis. Banyumas)..."
                aria-label="Cari nama daerah di Indonesia"
                className="flex-1 h-9 px-3.5 rounded-xl bg-[#F5F7F5] border border-[#153226]/10 text-xs sm:text-sm text-[#173326] placeholder:text-[#153226]/45 outline-none focus:border-[#1B4332]/40 focus:bg-white transition-colors"
              />
              <button
                type="submit"
                disabled={searching}
                className="h-9 px-4 rounded-xl bg-[#1B4332] hover:bg-[#153226] text-white text-xs sm:text-sm font-medium transition-colors shrink-0 disabled:opacity-60"
              >
                {searching ? 'Mencari...' : 'Cari'}
              </button>
            </form>

            {searchResults.length > 0 && (
              <div className="absolute left-0 right-0 top-10 z-[1000] bg-white rounded-xl border border-[#153226]/12 divide-y divide-[#153226]/10 overflow-hidden shadow-lg">
                {searchResults.map((res) => (
                  <button
                    key={res.id}
                    type="button"
                    onClick={() => handleSelectLocation(res)}
                    className="w-full text-left px-4 py-2.5 text-xs sm:text-sm text-[#173326] hover:bg-[#F5F7F5] transition-colors"
                  >
                    {res.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Lokasi Cepat, GPS, & Toggle Layer */}
          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            {QUICK_LOCATIONS.map((loc) => (
              <button
                key={loc.id}
                type="button"
                onClick={() => handleSelectLocation(loc)}
                className="h-9 px-3 rounded-xl bg-[#F5F7F5] hover:bg-[#EAECE8] text-xs font-medium text-[#173326] transition-colors"
              >
                {loc.label.split(',')[0]}
              </button>
            ))}

            <button
              type="button"
              onClick={handleUseGps}
              className="h-9 px-3 rounded-xl bg-[#1B4332]/10 hover:bg-[#1B4332]/15 text-xs font-semibold text-[#153226] inline-flex items-center gap-1.5 transition-colors"
            >
              <span className="w-2 h-2 rounded-full bg-[#214D38]" aria-hidden="true" />
              <span>Lokasi Saya (GPS)</span>
            </button>

            <button
              type="button"
              onClick={() =>
                setBaseLayer((prev) => (prev === 'satellite' ? 'street' : 'satellite'))
              }
              className="h-9 px-3 rounded-xl bg-white hover:bg-[#F5F7F5] border border-[#153226]/15 text-xs font-medium text-[#173326] transition-colors"
            >
              {baseLayer === 'satellite' ? 'Satelit' : 'Peta Jalan'}
            </button>
          </div>
        </div>

        {/* Bilah Mode Ukur Saat "+ Tambah Lahan" Aktif */}
        {isAddingMode && (
          <div className="pt-2 border-t border-[#153226]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleModeChange('box')}
                className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
                  drawMode === 'box'
                    ? 'bg-[#1B4332] text-white'
                    : 'bg-[#F5F7F5] text-[#173326] hover:bg-[#EAECE8]'
                }`}
              >
                Kotak (P &times; L)
              </button>
              <button
                type="button"
                onClick={() => handleModeChange('polygon')}
                className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
                  drawMode === 'polygon'
                    ? 'bg-[#1B4332] text-white'
                    : 'bg-[#F5F7F5] text-[#173326] hover:bg-[#EAECE8]'
                }`}
              >
                Bentuk Bebas
              </button>

              {drawMode === 'polygon' && draftPoints.length > 0 && (
                <button
                  type="button"
                  onClick={() => setDraftPoints((prev) => prev.slice(0, -1))}
                  className="px-3 py-1.5 rounded-xl border border-[#153226]/15 bg-white hover:bg-[#F5F7F5] text-xs font-medium text-[#173326] transition-colors"
                >
                  Urungkan Titik
                </button>
              )}

              {draftPoints.length > 0 && (
                <button
                  type="button"
                  onClick={() => setDraftPoints([])}
                  className="px-3 py-1.5 rounded-xl border border-[#153226]/15 bg-white hover:bg-[#F5F7F5] text-xs font-medium text-[#173326] transition-colors"
                >
                  Hapus Titik
                </button>
              )}
            </div>

            <span className="text-xs text-[#153226]/70">
              {drawMode === 'box'
                ? 'Klik 2 titik sudut berlawanan pada peta (geser pin untuk rapikan).'
                : 'Klik 3 titik sudut atau lebih mengikuti batas sawah.'}
            </span>
          </div>
        )}

        {gpsStatus && (
          <div className="text-xs text-[#153226]/80 bg-[#F5F7F5] border border-[#153226]/8 rounded-xl px-3.5 py-1.5">
            {gpsStatus}
          </div>
        )}
      </div>

      {/* Kanvas Peta Satelit Besar Tertanam */}
      <div className={`relative w-full ${mapHeightClass} bg-[#E8EFE4]`}>
        <div ref={mapContainerRef} className="w-full h-full z-10" />

        {/* Legenda Ringkas di Pojok Bawah Kiri Peta */}
        {!isAddingMode && (
          <div className="pointer-events-none absolute bottom-3 left-3 z-[400] bg-[#153226]/88 backdrop-blur-sm text-white rounded-xl px-3 py-1.5 text-[11px] flex flex-wrap items-center gap-3 border border-white/15">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-2 rounded-xs bg-[#1B4332] border-2 border-[#A8D663]" />
              <span>Lahan Aktif</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-2 rounded-xs bg-white/15 border border-dashed border-white" />
              <span>Klik petak lain untuk memilih</span>
            </span>
          </div>
        )}
      </div>

      {/* Kartu Simpan Lahan Baru saat Mode "+ Tambah Lahan" Aktif */}
      {isAddingMode && (
        <form
          onSubmit={handleSaveLand}
          className="border-t border-[#153226]/12 bg-[#FAFBF9] p-4 sm:p-5 space-y-3.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-[#153226]">
                Simpan Lahan Baru ke Peta GPS
              </h3>
              <p className="text-xs text-[#153226]/65">
                Lahan baru akan otomatis mengambil data cuaca GPS &amp; berstatus siap dicek.
              </p>
            </div>
            <div className="flex items-center gap-3 bg-white border border-[#153226]/10 rounded-xl px-3 py-1.5 text-xs">
              <span>
                <span className="text-[#153226]/60">P &times; L: </span>
                <strong className="font-mono tabular-nums text-[#153226]">
                  {metrics ? `± ${metrics.lengthM} × ${metrics.widthM} m` : '—'}
                </strong>
              </span>
              <span className="text-[#153226]/20">|</span>
              <span>
                <span className="text-[#153226]/60">Luas: </span>
                <strong className="font-mono tabular-nums text-[#1B4332]">
                  {metrics ? `${metrics.areaM2.toLocaleString('id')} m²` : '0 m²'}
                </strong>
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
            <div className="sm:col-span-5">
              <label
                htmlFor="newLandName"
                className="block text-xs font-medium text-[#153226]/75 mb-1"
              >
                Nama Lahan
              </label>
              <input
                id="newLandName"
                type="text"
                value={landNameInput}
                onChange={(e) => setLandNameInput(e.target.value)}
                placeholder="Mis. Sawah Blok Selatan"
                className="w-full h-10 px-3.5 rounded-xl bg-white border border-[#153226]/15 text-sm text-[#173326] placeholder:text-[#153226]/40 outline-none focus:border-[#1B4332]"
              />
            </div>

            <div className="sm:col-span-3">
              <label
                htmlFor="newLandSoilType"
                className="block text-xs font-medium text-[#153226]/75 mb-1"
              >
                Jenis Tanah
              </label>
              <select
                id="newLandSoilType"
                value={soilTypeInput}
                onChange={(e) => setSoilTypeInput(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-white border border-[#153226]/15 text-sm text-[#173326] outline-none focus:border-[#1B4332]"
              >
                {SOIL_TYPE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-4 flex items-center gap-2">
              <button
                type="button"
                onClick={onCancelAddMode}
                disabled={saving}
                className="h-10 px-4 rounded-xl border border-[#153226]/20 bg-white hover:bg-[#F5F7F5] text-sm font-medium text-[#173326] transition-colors"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex-1 h-10 px-4 rounded-xl bg-[#1B4332] hover:bg-[#153226] text-white text-sm font-semibold transition-colors disabled:opacity-60"
              >
                {saving ? 'Menyimpan...' : 'Simpan Lahan'}
              </button>
            </div>
          </div>

          {saveError && (
            <div className="rounded-xl border border-[#B58B58]/40 bg-[#B58B58]/10 px-3.5 py-2 text-xs font-medium text-[#704E22]">
              {saveError}
            </div>
          )}
        </form>
      )}
    </div>
  );
}
