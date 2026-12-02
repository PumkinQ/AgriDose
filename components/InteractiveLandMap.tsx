'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { LandMeasurement, LatLngPoint, WeatherInfo } from '@/lib/types';
import {
  fetchLocationWeather,
  fetchReverseGeocode,
  GeocodeResult,
  QUICK_LOCATIONS,
  searchIndonesianLocations,
} from '@/lib/weather-service';

interface InteractiveLandMapProps {
  initialMeasurement: LandMeasurement;
  onApply: (measurement: LandMeasurement, weather: WeatherInfo) => void;
  onClose: () => void;
}

type DrawMode = 'box' | 'polygon';
type BaseLayerType = 'satellite' | 'street';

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
  areaHa: number;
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
      areaHa: Math.round((areaM2 / 10000) * 100) / 100,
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
    areaHa: Math.round((areaM2 / 10000) * 100) / 100,
    centerLat,
    centerLng,
  };
}

function createPinIcon(index: number): L.DivIcon {
  return L.divIcon({
    className: 'agridose-map-pin',
    html: `<div style="width:24px;height:24px;border-radius:9999px;background:#153226;border:2.5px solid #A8D663;color:#ffffff;font-family:monospace;font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(0,0,0,0.35);cursor:grab;">${index + 1}</div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
}

export default function InteractiveLandMap({
  initialMeasurement,
  onApply,
  onClose,
}: InteractiveLandMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const featureLayerRef = useRef<L.LayerGroup | null>(null);

  const initialMode: DrawMode = initialMeasurement.mode === 'polygon' ? 'polygon' : 'box';
  const initialRawPoints: LatLngPoint[] =
    initialMeasurement.mode === 'polygon' && initialMeasurement.points.length >= 3
      ? initialMeasurement.points
      : initialMeasurement.points.length >= 3
        ? [initialMeasurement.points[0], initialMeasurement.points[2]]
        : initialMeasurement.points.length === 2
          ? initialMeasurement.points
          : [];

  const [drawMode, setDrawMode] = useState<DrawMode>(initialMode);
  const [baseLayer, setBaseLayer] = useState<BaseLayerType>('satellite');
  const [points, setPoints] = useState<LatLngPoint[]>(initialRawPoints);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<GeocodeResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);
  const [applying, setApplying] = useState(false);

  const drawModeRef = useRef<DrawMode>(drawMode);
  drawModeRef.current = drawMode;

  const metrics = useMemo(() => computeMetrics(drawMode, points), [drawMode, points]);

  // Inisialisasi Peta Leaflet Client-Only
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container || mapRef.current) return;

    const startLat = initialMeasurement.centerLat || -7.4244;
    const startLng = initialMeasurement.centerLng || 109.2302;

    const map = L.map(container, {
      center: [startLat, startLng],
      zoom: 17,
      zoomControl: true,
    });

    const satelliteLayer = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      {
        attribution: 'Citra Satelit Esri World Imagery',
        maxZoom: 19,
      }
    );
    satelliteLayer.addTo(map);

    const featureGroup = L.layerGroup().addTo(map);

    map.on('click', (e: L.LeafletMouseEvent) => {
      const clicked = { lat: e.latlng.lat, lng: e.latlng.lng };
      setPoints((prev) => {
        if (drawModeRef.current === 'box') {
          if (prev.length >= 2) return [clicked];
          return [...prev, clicked];
        }
        return [...prev, clicked];
      });
    });

    mapRef.current = map;
    tileLayerRef.current = satelliteLayer;
    featureLayerRef.current = featureGroup;

    // Pastikan ukuran container terhitung benar di dalam modal maupun saat resize
    const resizeTimer = setTimeout(() => {
      map.invalidateSize();
    }, 120);

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        map.invalidateSize();
      });
      resizeObserver.observe(container);
    }

    return () => {
      clearTimeout(resizeTimer);
      resizeObserver?.disconnect();
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
      featureLayerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Ganti Tile Layer Satelit <-> Peta Jalan OpenStreetMap
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    const nextTile =
      baseLayer === 'satellite'
        ? L.tileLayer(
            'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
            {
              attribution: 'Citra Satelit Esri World Imagery',
              maxZoom: 19,
            }
          )
        : L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{y}/{x}.png', {
            attribution: '&copy; OpenStreetMap',
            maxZoom: 19,
          });

    nextTile.addTo(map);
    tileLayerRef.current = nextTile;
  }, [baseLayer]);

  // Gambar Marker & Poligon Lahan
  useEffect(() => {
    const group = featureLayerRef.current;
    if (!group) return;
    group.clearLayers();

    if (metrics && metrics.polygonPoints.length >= 3) {
      L.polygon(
        metrics.polygonPoints.map((p) => [p.lat, p.lng] as [number, number]),
        {
          color: '#153226',
          weight: 2.5,
          fillColor: '#A8D663',
          fillOpacity: 0.35,
        }
      ).addTo(group);
    } else if (points.length >= 2) {
      L.polyline(
        points.map((p) => [p.lat, p.lng] as [number, number]),
        {
          color: '#A8D663',
          weight: 2,
          dashArray: '5 5',
        }
      ).addTo(group);
    }

    points.forEach((pt, idx) => {
      const marker = L.marker([pt.lat, pt.lng], {
        icon: createPinIcon(idx),
        draggable: true,
      });

      marker.on('dragend', () => {
        const pos = marker.getLatLng();
        setPoints((prev) =>
          prev.map((item, i) => (i === idx ? { lat: pos.lat, lng: pos.lng } : item))
        );
      });

      marker.addTo(group);
    });
  }, [points, metrics]);

  const panMapTo = (lat: number, lng: number, zoom = 17) => {
    const map = mapRef.current;
    if (map) {
      map.setView([lat, lng], zoom, { animate: true });
    }
  };

  const handleModeChange = (nextMode: DrawMode) => {
    if (nextMode === drawMode) return;
    setDrawMode(nextMode);
    setPoints([]);
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearching(true);
    setGpsStatus(null);
    const results = await searchIndonesianLocations(searchQuery);
    setSearchResults(results);
    if (results.length === 0) {
      setGpsStatus('Lokasi tidak ditemukan atau koneksi sedang offline. Gunakan lokasi cepat di bawah.');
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
        setGpsStatus('Izin lokasi GPS ditolak atau sinyal lemah. Cari nama desa/kota di kotak pencarian.');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleApplyLand = async () => {
    if (!metrics) return;
    setApplying(true);

    const [weather, locationName] = await Promise.all([
      fetchLocationWeather(metrics.centerLat, metrics.centerLng),
      fetchReverseGeocode(metrics.centerLat, metrics.centerLng),
    ]);

    const measurement: LandMeasurement = {
      mode: drawMode,
      lengthM: metrics.lengthM,
      widthM: metrics.widthM,
      areaM2: metrics.areaM2,
      areaHa: metrics.areaHa,
      centerLat: metrics.centerLat,
      centerLng: metrics.centerLng,
      locationName,
      points: metrics.polygonPoints,
    };

    setApplying(false);
    onApply(measurement, weather);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#153226]/60 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="land-map-modal-title"
    >
      <div className="w-full max-w-5xl max-h-[92vh] lg:h-[88vh] bg-white rounded-2xl flex flex-col overflow-y-auto lg:overflow-hidden shadow-2xl border border-[#153226]/10">
        {/* Zona 1: Header + Kontrol Pencarian & Mode */}
        <div className="shrink-0 border-b border-[#153226]/10">
          <div className="px-5 py-3.5 border-b border-[#153226]/8 flex items-center justify-between gap-3">
            <div>
              <h2 id="land-map-modal-title" className="text-[17px] sm:text-lg font-semibold text-[#153226] tracking-tight">
                Pemetaan &amp; Ukur Lahan Interaktif
              </h2>
              <p className="text-xs sm:text-[13px] text-[#153226]/65">
                Pilih lokasi lahan di peta satelit lalu tandai batas petak untuk menghitung luas m&sup2; dan cuaca lokal otomatis.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup peta interaktif"
              className="w-9 h-9 rounded-xl bg-[#F5F7F5] hover:bg-[#EAECE8] text-[#153226] flex items-center justify-center shrink-0 transition-colors"
            >
              <svg
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path d="M18 6L6 18" />
                <path d="M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="px-5 py-3.5 space-y-2.5">
            {/* Kontrol Pencarian, Lokasi Cepat, GPS, & Toggle Peta */}
            <div className="flex flex-col lg:flex-row gap-2.5 items-stretch lg:items-center justify-between">
              <div className="relative flex-1">
                <form onSubmit={handleSearch} className="flex items-center gap-2">
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari desa, kecamatan, atau kota (mis. Banyumas)..."
                    aria-label="Cari nama daerah di Indonesia"
                    className="flex-1 h-9 sm:h-10 px-4 rounded-xl bg-[#F5F7F5] border border-[#153226]/10 text-xs sm:text-sm text-[#173326] placeholder:text-[#153226]/45 outline-none focus:border-[#1B4332]/40 focus:bg-white transition-colors"
                  />
                  <button
                    type="submit"
                    disabled={searching}
                    className="h-9 sm:h-10 px-4 rounded-xl bg-[#1B4332] hover:bg-[#153226] text-white text-xs sm:text-sm font-medium transition-colors shrink-0 disabled:opacity-60"
                  >
                    {searching ? 'Mencari...' : 'Cari'}
                  </button>
                </form>

                {searchResults.length > 0 && (
                  <div className="absolute left-0 right-0 top-11 z-[1000] bg-white rounded-xl border border-[#153226]/12 divide-y divide-[#153226]/10 overflow-hidden shadow-lg">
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

              {/* Tombol Lokasi Cepat, GPS, & Toggle Layer */}
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                {QUICK_LOCATIONS.map((loc) => (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => handleSelectLocation(loc)}
                    className="h-9 px-3 rounded-xl bg-[#F5F7F5] hover:bg-[#EAECE8] text-xs font-medium text-[#173326] transition-colors"
                  >
                    {loc.id === 'purwokerto' ? 'Purwokerto' : 'Tabanan'}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={handleUseGps}
                  className="h-9 px-3.5 rounded-xl bg-[#1B4332]/10 hover:bg-[#1B4332]/15 text-xs font-semibold text-[#153226] inline-flex items-center gap-1.5 transition-colors"
                >
                  <span className="w-2 h-2 rounded-full bg-[#214D38]" aria-hidden="true" />
                  <span>Lokasi Saya (GPS)</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setBaseLayer((prev) => (prev === 'satellite' ? 'street' : 'satellite'))
                  }
                  className="h-9 px-3.5 rounded-xl bg-white hover:bg-[#F5F7F5] border border-[#153226]/15 text-xs font-medium text-[#173326] transition-colors"
                >
                  {baseLayer === 'satellite' ? 'Tampilan: Satelit' : 'Tampilan: Peta Jalan'}
                </button>
              </div>
            </div>

            {gpsStatus && (
              <div className="text-xs text-[#153226]/80 bg-[#F5F7F5] border border-[#153226]/8 rounded-xl px-3.5 py-1.5">
                {gpsStatus}
              </div>
            )}

            {/* Pemilih Mode Pengukuran + Panduan Klik */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-0.5">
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
                  Mode Ukur Kotak (P &times; L)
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
                  Mode Tandai Sudut (Poligon)
                </button>
              </div>

              <span className="text-xs text-[#153226]/65">
                {drawMode === 'box'
                  ? 'Klik 2 titik sudut berlawanan pada peta (geser pin untuk rapikan).'
                  : 'Klik 3 titik sudut atau lebih mengikuti bentuk petak sawah.'}
              </span>
            </div>
          </div>
        </div>

        {/* Zona 2: Area Peta Leaflet */}
        <div className="flex-1 min-h-[280px] sm:min-h-[340px] relative mx-5 my-2 rounded-xl overflow-hidden border border-[#153226]/10 bg-[#E8EFE4]">
          <div ref={mapContainerRef} className="absolute inset-0 z-10" />
        </div>

        {/* Zona 3: Footer Ringkasan & Aksi */}
        <div className="shrink-0 border-t border-[#153226]/10 bg-[#FAFBF9] px-5 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-x-7 gap-y-2">
            <div>
              <span className="text-xs text-[#153226]/60 block">Dimensi Lahan</span>
              <span className="font-mono tabular-nums text-sm sm:text-base font-bold text-[#153226]">
                {metrics ? `± ${metrics.lengthM} m × ${metrics.widthM} m` : 'Belum ditandai'}
              </span>
            </div>
            <div>
              <span className="text-xs text-[#153226]/60 block">Luas Total</span>
              <span className="font-mono tabular-nums text-sm sm:text-base font-bold text-[#1B4332]">
                {metrics
                  ? `${metrics.areaM2.toLocaleString('id')} m² (${metrics.areaHa.toFixed(2)} ha)`
                  : '0 m² (0.00 ha)'}
              </span>
            </div>
            <div>
              <span className="text-xs text-[#153226]/60 block">Koordinat Titik Tengah</span>
              <span className="font-mono tabular-nums text-xs sm:text-sm font-semibold text-[#153226]">
                {metrics
                  ? `${metrics.centerLat.toFixed(5)}, ${metrics.centerLng.toFixed(5)}`
                  : 'Klik peta untuk menandai'}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0 ml-auto">
            {drawMode === 'polygon' && points.length > 0 && (
              <button
                type="button"
                onClick={() => setPoints((prev) => prev.slice(0, -1))}
                className="h-10 px-4 rounded-xl border border-[#153226]/15 bg-white hover:bg-[#F5F7F5] text-xs sm:text-sm font-medium text-[#173326] transition-colors"
              >
                Urungkan Titik
              </button>
            )}
            <button
              type="button"
              onClick={() => setPoints([])}
              className="h-10 px-4 rounded-xl border border-[#153226]/15 bg-white hover:bg-[#F5F7F5] text-xs sm:text-sm font-medium text-[#173326] transition-colors"
            >
              Hapus Titik
            </button>
            <button
              type="button"
              disabled={!metrics || applying}
              onClick={handleApplyLand}
              className="h-10 px-5 rounded-xl bg-[#1B4332] hover:bg-[#153226] text-white text-xs sm:text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {applying
                ? 'Mengambil Cuaca & Prediksi AI...'
                : 'Terapkan Lahan & Prediksi AI'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
