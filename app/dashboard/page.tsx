'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import BottomNav from '@/components/BottomNav';
import BrandLogo from '@/components/BrandLogo';
import DashboardSidebar from '@/components/DashboardSidebar';
import PrintableSoilReport from '@/components/PrintableSoilReport';
import PaymentSimulationModal from '@/components/PaymentSimulationModal';
import { useApp } from '@/lib/context/AppContext';
import { FREE_MAX_LANDS, weatherInfoToLandWeather } from '@/lib/lands-storage';
import { calculateFertility, getTopCropRecommendations } from '@/lib/ml-service';
import { ProTierId } from '@/lib/pricing-data';
import { SENSOR_PRESETS } from '@/lib/sensor-presets';
import { CropRecommendation, FertilityAnalysis, SoilData } from '@/lib/types';
import { fetchLocationWeather } from '@/lib/weather-service';
import ManualSoilModal from './ManualSoilModal';
import ScanModal from './ScanModal';

const InteractiveLandMap = dynamic(
  () => import('@/components/InteractiveLandMap'),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[380px] sm:h-[430px] lg:h-[460px] bg-[#E8EFE4] animate-pulse flex items-center justify-center text-sm font-medium text-[#153226]/70">
        Memuat peta satelit GPS interaktif...
      </div>
    ),
  }
);

const Map3DView = dynamic(
  () => import('@/components/Map3DView'),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[380px] sm:h-[430px] lg:h-[460px] bg-[#ECEFED] animate-pulse flex items-center justify-center text-sm font-medium text-[#153226]/70">
        Memuat peta GPS 3D interaktif...
      </div>
    ),
  }
);

type NavKey = 'dashboard' | 'pemetaan' | 'rekomendasi';

interface BarMetric {
  key: string;
  label: string;
  shortLabel: string;
  actualText: string;
  optimalText: string;
  actualPct: number;
  optimalPct: number;
  status: 'Kurang' | 'Optimal' | 'Berlebih';
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'PB';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function getPhDescription(ph: number): { label: string; isWarning: boolean } {
  if (ph >= 6.0 && ph <= 7.0) return { label: 'Netral • Baik', isWarning: false };
  if (ph < 5.5) return { label: 'Asam • Perlu Kapur', isWarning: true };
  if (ph > 7.5) return { label: 'Basa • Perlu Penyesuaian', isWarning: true };
  return { label: 'Cukup • Stabil', isWarning: false };
}

function buildNutrientBars(soilData: SoilData, fertility: FertilityAnalysis | null): BarMetric[] {
  const nStatus: BarMetric['status'] =
    fertility?.nStatus === 'kurang'
      ? 'Kurang'
      : fertility?.nStatus === 'berlebih'
        ? 'Berlebih'
        : 'Optimal';

  const pStatus: BarMetric['status'] =
    fertility?.pStatus === 'kurang'
      ? 'Kurang'
      : fertility?.pStatus === 'berlebih'
        ? 'Berlebih'
        : 'Optimal';

  const kStatus: BarMetric['status'] =
    fertility?.kStatus === 'kurang'
      ? 'Kurang'
      : fertility?.kStatus === 'berlebih'
        ? 'Berlebih'
        : 'Optimal';

  const phStatus: BarMetric['status'] =
    soilData.ph < 5.5 ? 'Kurang' : soilData.ph > 7.5 ? 'Berlebih' : 'Optimal';

  const moistureStatus: BarMetric['status'] =
    soilData.moisture < 40 ? 'Kurang' : soilData.moisture > 85 ? 'Berlebih' : 'Optimal';

  const clampPct = (v: number) => Math.max(8, Math.min(100, Math.round(v)));

  return [
    {
      key: 'N',
      label: 'Nitrogen (N)',
      shortLabel: 'Nitrogen',
      actualText: `${soilData.nitrogen}/50`,
      optimalText: '25–45/50',
      actualPct: clampPct((soilData.nitrogen / 50) * 100),
      optimalPct: 70,
      status: nStatus,
    },
    {
      key: 'P',
      label: 'Fosfor (P)',
      shortLabel: 'Fosfor',
      actualText: `${soilData.phosphorus}/50`,
      optimalText: '25–42/50',
      actualPct: clampPct((soilData.phosphorus / 50) * 100),
      optimalPct: 68,
      status: pStatus,
    },
    {
      key: 'K',
      label: 'Kalium (K)',
      shortLabel: 'Kalium',
      actualText: `${soilData.potassium}/50`,
      optimalText: '30–48/50',
      actualPct: clampPct((soilData.potassium / 50) * 100),
      optimalPct: 78,
      status: kStatus,
    },
    {
      key: 'pH',
      label: 'Keasaman (pH)',
      shortLabel: 'pH Tanah',
      actualText: soilData.ph.toFixed(1),
      optimalText: '6.0–7.0',
      actualPct: clampPct(((soilData.ph - 3.5) / 5.5) * 100),
      optimalPct: 55,
      status: phStatus,
    },
    {
      key: 'RH',
      label: 'Kelembaban',
      shortLabel: 'Lembab',
      actualText: `${soilData.moisture}%`,
      optimalText: '55–75%',
      actualPct: clampPct(soilData.moisture),
      optimalPct: 65,
      status: moistureStatus,
    },
  ];
}

export default function DashboardPage() {
  const {
    savedLands,
    selectedLandId,
    activeLand,
    canAddMoreLands,
    selectLand,
    addSavedLand,
    deleteSavedLand,
    recordLandCheck,
    updateLandWeather,
    soilData,
    userPlan,
    proTier,
    userName,
    soilType,
    fieldArea,
    landMeasurement,
    weatherInfo,
    applyPreset,
    activePreset,
    logout,
  } = useApp();

  const router = useRouter();
  const [mapViewMode, setMapViewMode] = useState<'2d' | '3d'>('3d');
  const [isFullscreenMap, setIsFullscreenMap] = useState(false);
  const [isAddingMode, setIsAddingMode] = useState(false);
  const [limitNotice, setLimitNotice] = useState(false);
  const [refreshingWeather, setRefreshingWeather] = useState(false);
  const [showScan, setShowScan] = useState(false);
  const [showManualModal, setShowManualModal] = useState(false);
  const [showSimModal, setShowSimModal] = useState(false);
  const [upgradeModalTier, setUpgradeModalTier] = useState<ProTierId | null>(null);
  const [recommendations, setRecommendations] = useState<CropRecommendation[]>([]);
  const [fertility, setFertility] = useState<FertilityAnalysis | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeNav, setActiveNav] = useState<NavKey>('dashboard');
  const [showAllProCrops, setShowAllProCrops] = useState(false);

  const area = fieldArea || 1000;
  const isPro = userPlan === 'pro';
  const isLandChecked = activeLand.checkStatus === 'SUDAH_DICEK';

  useEffect(() => {
    if (!isFullscreenMap) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFullscreenMap(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFullscreenMap]);

  const updateAnalysis = useCallback(async () => {
    const recs = await getTopCropRecommendations(
      soilData,
      22,
      weatherInfo?.monthlyRainfallMm ?? 150
    );
    setRecommendations(recs);
    setFertility(calculateFertility(soilData, area));
  }, [soilData, area, weatherInfo?.monthlyRainfallMm]);

  useEffect(() => {
    updateAnalysis();
  }, [updateAnalysis]);

  const handlePrint = () => {
    window.print();
  };

  const handleToggleAddLand = () => {
    if (isAddingMode) {
      setIsAddingMode(false);
      return;
    }
    if (!canAddMoreLands) {
      setLimitNotice(true);
      return;
    }
    setLimitNotice(false);
    setMapViewMode('2d');
    setIsAddingMode(true);
  };

  const handleRefreshWeather = async () => {
    setRefreshingWeather(true);
    const fresh = await fetchLocationWeather(activeLand.center[0], activeLand.center[1]);
    updateLandWeather(
      activeLand.id,
      weatherInfoToLandWeather(
        fresh,
        activeLand.weather?.locationName || activeLand.name
      )
    );
    setRefreshingWeather(false);
  };

  const scrollToSection = (nav: NavKey, elementId: string) => {
    setActiveNav(nav);
    const target = document.getElementById(elementId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const phInfo = getPhDescription(soilData.ph);
  const fertilityScore = fertility?.score ?? 76;
  const donutCircumference = 2 * Math.PI * 44; // r=44 -> ~276.46
  const donutOffset = donutCircumference - (fertilityScore / 100) * donutCircumference;

  const topCrop = recommendations[0]?.crop ?? null;
  const nutrientBars = useMemo(
    () => buildNutrientBars(soilData, fertility),
    [soilData, fertility]
  );

  // Pisahkan rekomendasi pupuk: Perlu Ditambah vs Tidak Perlu Ditambah (Anti Over-Fertilization)
  const addRecommendations = (fertility?.recommendations ?? []).filter((r) => r.type === 'tambah');
  const holdRecommendations = (fertility?.recommendations ?? []).filter((r) => r.type !== 'tambah');

  const safeHoldNotes: string[] = [];
  if (fertility) {
    if (fertility.nStatus === 'baik' || fertility.nStatus === 'cukup') {
      safeHoldNotes.push(`Nitrogen (${soilData.nitrogen}/50) sudah mencukupi — tidak perlu tambahan Urea.`);
    }
    if (fertility.pStatus === 'baik' || fertility.pStatus === 'cukup') {
      safeHoldNotes.push(`Fosfor (${soilData.phosphorus}/50) dalam batas aman — tunda SP-36.`);
    }
    if (fertility.kStatus === 'baik' || fertility.kStatus === 'cukup') {
      safeHoldNotes.push(`Kalium (${soilData.potassium}/50) sudah cukup — tidak perlu tambahan KCl.`);
    }
  }

  // Filter komoditas sesuai kolom pencarian namun tetap patuhi aturan Freemium (2 teratas gratis)
  const topFreeSlugs = useMemo(
    () => new Set(recommendations.slice(0, 2).map((r) => r.crop.slug)),
    [recommendations]
  );

  const filteredRecommendations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return recommendations;
    return recommendations.filter(
      (rec) =>
        rec.crop.name.toLowerCase().includes(q) ||
        rec.crop.season.toLowerCase().includes(q)
    );
  }, [recommendations, searchQuery]);

  const unlockedCropsToShow = useMemo(() => {
    if (isPro) {
      if (searchQuery.trim() || showAllProCrops) return filteredRecommendations;
      return filteredRecommendations.slice(0, 5);
    }
    return filteredRecommendations.filter((rec) => topFreeSlugs.has(rec.crop.slug));
  }, [filteredRecommendations, isPro, searchQuery, showAllProCrops, topFreeSlugs]);

  const lockedCropsToShow = useMemo(() => {
    if (isPro) return [];
    const locked = filteredRecommendations.filter((rec) => !topFreeSlugs.has(rec.crop.slug));
    return searchQuery.trim() ? locked.slice(0, 4) : locked.slice(0, 3);
  }, [filteredRecommendations, isPro, searchQuery, topFreeSlugs]);

  const [formattedDateTime, setFormattedDateTime] = useState<string>('Belum Dicek');

  useEffect(() => {
    if (isLandChecked && activeLand.lastCheckedAt) {
      const parsed = new Date(activeLand.lastCheckedAt);
      if (!Number.isNaN(parsed.getTime())) {
        const dateStr = parsed.toLocaleDateString('id-ID', {
          day: 'numeric',
          month: 'short',
        });
        const timeStr = parsed.toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
        });
        setFormattedDateTime(`${dateStr}, ${timeStr} WIB`);
        return;
      }
    }
    setFormattedDateTime(isLandChecked ? 'Sesi Aktif' : 'Belum Dicek');
  }, [isLandChecked, activeLand.lastCheckedAt]);

  const activePresetObj = SENSOR_PRESETS.find((p) => p.id === activePreset) ?? null;

  return (
    <>
      {/* Dokumen Cetak A4 (hanya tampil saat window.print()) */}
      <PrintableSoilReport
        soilData={soilData}
        soilType={soilType}
        fieldArea={area}
        fertility={fertility}
        recommendations={recommendations}
        userPlan={userPlan}
        userName={userName}
        landName={activeLand.name}
        checkStatus={activeLand.checkStatus}
        landMeasurement={landMeasurement}
        weatherInfo={weatherInfo}
      />

      {/* Shell Utama Dashboard */}
      <div className="lg:flex min-h-screen bg-[#F4F6F3] text-[#153226] font-sans print:hidden">
        {/* ==================== SIDEBAR KIRI TETAP (DESKTOP >= 1024px) ==================== */}
        <DashboardSidebar
          activeItem={activeNav}
          isPro={isPro}
          activePresetName={activePresetObj?.name}
          onSelectSection={scrollToSection}
          onStartScan={() => setShowScan(true)}
          onLogout={logout}
        />

        {/* ==================== TOP HEADER MOBILE (< 1024px) ==================== */}
        <div className="lg:hidden sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#153226]/10 px-4 h-16 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center">
            <BrandLogo size="sm" surface="light" />
          </Link>
          <button
            type="button"
            onClick={() => setShowScan(true)}
            className="bg-[#1B4332] hover:bg-[#153226] text-white text-sm font-semibold px-4 py-2 rounded-full transition-colors"
          >
            + Cek Lahan
          </button>
        </div>

        {/* ==================== AREA KONTEN UTAMA ==================== */}
        <main id="dashboard-top" className="flex-1 p-4 sm:p-6 lg:p-8 pb-24 lg:pb-8 max-w-[1440px] w-full mx-auto">
          {/* TOP HEADER BAR */}
          <header className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 mb-6">
            {/* Kiri: Pill Pencarian Komoditas + Info Lahan Aktif */}
            <div className="bg-white rounded-2xl xl:rounded-full px-4 py-2.5 border border-[#153226]/10 flex flex-wrap md:flex-nowrap items-center gap-3 flex-1">
              <div className="flex items-center gap-2 flex-1 min-w-[180px]">
                <svg
                  className="w-4 h-4 text-[#153226]/55 shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.9}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="M21 21l-4.35-4.35" />
                </svg>
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari tanaman, mis. Cabai..."
                  aria-label="Cari komoditas tanaman"
                  className="w-full bg-transparent text-[15px] text-[#153226] placeholder:text-[#153226]/45 outline-none"
                />
              </div>

              <div className="hidden md:block h-5 w-px bg-[#153226]/12 shrink-0" />

              <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm shrink-0">
                <span className="font-semibold text-[#153226]">{activeLand.name}</span>
                <span className="text-[#153226]/35">&bull;</span>
                <span className="text-[#153226]/75">{activeLand.soilType}</span>
                <span className="font-mono tabular-nums bg-[#F5F7F5] border border-[#153226]/10 px-2.5 py-0.5 rounded-full font-semibold text-[#1B4332]">
                  {area.toLocaleString('id')} m²
                </span>
              </div>
            </div>

            {/* Kanan: Cetak Laporan + Simulasi ESP32 + Profil */}
            <div className="flex flex-wrap items-center justify-between xl:justify-end gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handlePrint}
                className="bg-[#153226] hover:bg-[#214D38] text-white rounded-full px-4 py-2.5 text-sm font-medium inline-flex items-center gap-2 transition-colors"
              >
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="6 9 6 2 18 2 18 9" />
                  <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                  <rect x="6" y="14" width="12" height="8" />
                </svg>
                <span>Cetak Rapor (A4)</span>
              </button>

              <button
                type="button"
                onClick={() => setShowSimModal(true)}
                aria-label="Buka Panel Simulasi Sensor"
                title="Simulasi Sensor ESP32"
                className="bg-white hover:bg-[#F5F7F5] border border-[#153226]/12 text-[#153226] rounded-full px-3.5 py-2.5 text-sm font-medium inline-flex items-center gap-2 transition-colors"
              >
                <svg
                  className="w-4 h-4 text-[#214D38]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <line x1="4" y1="21" x2="4" y2="14" />
                  <line x1="4" y1="10" x2="4" y2="3" />
                  <line x1="12" y1="21" x2="12" y2="12" />
                  <line x1="12" y1="8" x2="12" y2="3" />
                  <line x1="20" y1="21" x2="20" y2="16" />
                  <line x1="20" y1="12" x2="20" y2="3" />
                  <line x1="1" y1="14" x2="7" y2="14" />
                  <line x1="9" y1="8" x2="15" y2="8" />
                  <line x1="17" y1="16" x2="23" y2="16" />
                </svg>
                <span className="hidden sm:inline">Simulasi Sensor</span>
              </button>

              {/* Blok Profil User */}
              <Link
                href="/account"
                className="flex items-center gap-2.5 bg-white border border-[#153226]/10 rounded-full pl-1.5 pr-4 py-1.5 hover:border-[#153226]/25 transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-[#153226] text-[#A8D663] font-mono font-bold text-xs flex items-center justify-center shrink-0">
                  {getInitials(userName)}
                </div>
                <div className="text-left">
                  <div className="text-sm font-semibold text-[#153226] leading-tight">{userName}</div>
                  <div className="text-xs text-[#153226]/65 leading-tight">
                    {isPro
                      ? proTier === 'PRO_BUY_IOT'
                        ? 'Mitra Pro • Beli Putus IoT'
                        : 'Mitra Pro • Sewa IoT'
                      : 'Paket Gratis'}
                  </div>
                </div>
              </Link>
            </div>
          </header>

          {/* ==================== BARIS 1 (FULL WIDTH): PEMETAAN GPS & DAFTAR LAHAN ==================== */}
          <section
            id="pemetaan-zona"
            className="scroll-mt-20 bg-white rounded-2xl border border-[#153226]/10 shadow-[0_8px_30px_rgba(21,50,38,0.04)] overflow-hidden mb-6"
          >
            {/* Header Kartu Peta GPS */}
            <div className="px-5 sm:px-6 py-4 border-b border-[#153226]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-lg font-semibold text-[#153226] tracking-tight">
                    Pemetaan Lahan GPS
                  </h1>
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                      isLandChecked
                        ? 'bg-[#A8D663]/25 text-[#153226]'
                        : 'bg-[#B58B58]/15 text-[#704E22]'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isLandChecked ? 'bg-[#214D38]' : 'bg-[#B58B58]'
                      }`}
                      aria-hidden="true"
                    />
                    {isLandChecked ? 'Sudah Dicek' : 'Belum Dicek'}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#153226]/70 mt-0.5">
                  <span className="font-medium text-[#153226]">{activeLand.name}</span> &bull;{' '}
                  {activeLand.weather?.locationName || 'Lokasi Lahan'} &bull;{' '}
                  <span className="font-mono tabular-nums text-[#153226]/80">
                    ({activeLand.center[0].toFixed(5)}, {activeLand.center[1].toFixed(5)})
                  </span>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {/* Segmented Toggle Visualisasi 3D / 2D Satelit */}
                <div className="inline-flex items-center bg-[#F5F7F5] border border-[#153226]/10 rounded-xl p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setIsAddingMode(false);
                      setMapViewMode('3d');
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                      mapViewMode === '3d'
                        ? 'bg-white text-[#153226] font-semibold shadow-sm'
                        : 'text-[#153226]/70 hover:text-[#153226]'
                    }`}
                  >
                    Visualisasi 3D
                  </button>
                  <button
                    type="button"
                    onClick={() => setMapViewMode('2d')}
                    className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                      mapViewMode === '2d'
                        ? 'bg-white text-[#153226] font-semibold shadow-sm'
                        : 'text-[#153226]/70 hover:text-[#153226]'
                    }`}
                  >
                    2D Satelit
                  </button>
                </div>

                {/* Tombol Perbesar / Layar Penuh */}
                <button
                  type="button"
                  onClick={() => setIsFullscreenMap(true)}
                  title="Perbesar tampilan peta"
                  aria-label="Perbesar tampilan peta ke layar penuh"
                  className="w-10 h-10 rounded-xl border border-[#153226]/15 bg-white hover:bg-[#F5F7F5] text-[#153226] flex items-center justify-center transition-colors"
                >
                  <svg
                    className="w-4 h-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.9}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <polyline points="15 3 21 3 21 9" />
                    <polyline points="9 21 3 21 3 15" />
                    <line x1="21" y1="3" x2="14" y2="10" />
                    <line x1="3" y1="21" x2="10" y2="14" />
                  </svg>
                </button>

                <button
                  type="button"
                  onClick={handleToggleAddLand}
                  className={`rounded-xl px-4 py-2.5 text-sm font-medium transition-colors inline-flex items-center gap-2 ${
                    isAddingMode
                      ? 'border border-[#153226]/20 bg-[#F5F7F5] text-[#173326] hover:bg-[#EAECE8]'
                      : 'bg-[#1B4332] hover:bg-[#153226] text-white'
                  }`}
                >
                  {isAddingMode ? (
                    <span>Batal Tambah Lahan</span>
                  ) : (
                    <span>+ Tambah Lahan</span>
                  )}
                </button>
              </div>
            </div>

            {/* Peringatan Batas Lahan Paket Gratis */}
            {limitNotice && !isPro && (
              <div className="px-5 sm:px-6 py-3 bg-[#B58B58]/10 border-b border-[#B58B58]/25 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-[#704E22]">
                <span>
                  Akun Gratis maksimal menyimpan{' '}
                  <span className="font-mono font-semibold">{FREE_MAX_LANDS}</span> petak lahan.
                  Hapus salah satu lahan atau buka lahan tanpa batas di Mitra Pro.
                </span>
                <Link
                  href="/pricing"
                  className="font-semibold text-[#1B4332] hover:underline shrink-0"
                >
                  Lihat Paket Mitra Pro &rarr;
                </Link>
              </div>
            )}

            {/* Isi Grid 2 Kolom: Peta Satelit / 3D Kiri (8) + Daftar & Aksi Lahan Kanan (4) */}
            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Kiri: Komponen Peta Interaktif 2D atau Visualisasi 3D */}
              <div className="lg:col-span-8 min-w-0">
                {mapViewMode === '2d' ? (
                  !isFullscreenMap ? (
                    <InteractiveLandMap
                      savedLands={savedLands}
                      selectedLandId={selectedLandId}
                      isAddingMode={isAddingMode}
                      onSelectLand={(id) => {
                        selectLand(id);
                        setLimitNotice(false);
                      }}
                      onSaveNewLand={(land) => {
                        const res = addSavedLand(land);
                        if (res.ok) {
                          setIsAddingMode(false);
                          setLimitNotice(false);
                        }
                        return res;
                      }}
                      onCancelAddMode={() => setIsAddingMode(false)}
                    />
                  ) : (
                    <div className="w-full h-[380px] sm:h-[430px] lg:h-[460px] bg-[#E8EFE4] flex items-center justify-center text-sm font-medium text-[#153226]/70">
                      Peta 2D Satelit sedang dibuka dalam mode layar penuh...
                    </div>
                  )
                ) : !isFullscreenMap ? (
                  <Map3DView
                    lands={savedLands}
                    selectedLandId={selectedLandId}
                    onSelectLand={(id) => {
                      selectLand(id);
                      setLimitNotice(false);
                    }}
                    isPro={isPro}
                    onUpgradeClick={() => router.push('/pricing')}
                    activeWeather={weatherInfo}
                    activeSoilData={soilData}
                    onScanLand={() => setShowScan(true)}
                  />
                ) : (
                  <div className="w-full h-[380px] sm:h-[430px] lg:h-[460px] bg-[#ECEFED] flex items-center justify-center text-sm font-medium text-[#153226]/70">
                    Peta GPS 3D sedang dibuka dalam mode layar penuh...
                  </div>
                )}
              </div>

              {/* Kanan: Daftar Lahan Tersimpan & Panel Aksi Lahan Aktif */}
              <aside className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-[#153226]/10 p-5 flex flex-col justify-between bg-[#FAFBF9]">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <h2 className="text-sm font-semibold text-[#153226]">
                      Lahan Tersimpan
                    </h2>
                    <span className="font-mono tabular-nums text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white border border-[#153226]/10 text-[#153226]/75">
                      {isPro
                        ? `${savedLands.length} petak`
                        : `${savedLands.length}/${FREE_MAX_LANDS} Gratis`}
                    </span>
                  </div>

                  {/* Daftar Lahan (scrollable jika >3) */}
                  <div className="max-h-[300px] lg:max-h-[330px] overflow-y-auto space-y-2.5 pr-1">
                    {savedLands.map((land) => {
                      const isSelected = land.id === activeLand.id;
                      const checked = land.checkStatus === 'SUDAH_DICEK';
                      return (
                        <div
                          key={land.id}
                          onClick={() => {
                            if (!isAddingMode) selectLand(land.id);
                          }}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if ((e.key === 'Enter' || e.key === ' ') && !isAddingMode) {
                              e.preventDefault();
                              selectLand(land.id);
                            }
                          }}
                          className={`rounded-xl p-3.5 border transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-white border-[#1B4332] ring-1 ring-[#1B4332]/20 shadow-sm'
                              : 'bg-white/80 hover:bg-white border-[#153226]/10'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2 mb-1.5">
                            <div className="min-w-0">
                              <div className="text-sm font-semibold text-[#153226] truncate">
                                {land.name}
                              </div>
                              <div className="text-xs text-[#153226]/60 truncate">
                                {land.soilType}
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                                  checked
                                    ? 'bg-[#A8D663]/25 text-[#153226]'
                                    : 'bg-[#B58B58]/15 text-[#704E22]'
                                }`}
                              >
                                {checked ? 'Sudah Dicek' : 'Belum Dicek'}
                              </span>

                              {savedLands.length > 1 && (
                                <button
                                  type="button"
                                  title={`Hapus ${land.name}`}
                                  aria-label={`Hapus ${land.name}`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    deleteSavedLand(land.id);
                                    setLimitNotice(false);
                                  }}
                                  className="w-7 h-7 rounded-lg text-[#153226]/45 hover:text-red-700 hover:bg-red-50 flex items-center justify-center transition-colors"
                                >
                                  <svg
                                    className="w-3.5 h-3.5"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth={1.9}
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                  >
                                    <polyline points="3 6 5 6 21 6" />
                                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                  </svg>
                                </button>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center justify-between gap-2 text-xs text-[#153226]/75 pt-1.5 border-t border-[#153226]/8">
                            <span className="font-mono tabular-nums">
                              &plusmn; {land.lengthM} &times; {land.widthM} m
                            </span>
                            <span className="font-mono tabular-nums font-semibold text-[#1B4332]">
                              {land.areaM2.toLocaleString('id')} m&sup2;
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Info Freemium halus */}
                  {!isPro && (
                    <div className="mt-3 rounded-xl bg-white border border-[#153226]/10 px-3 py-2 text-[11px] text-[#153226]/70 flex items-center justify-between gap-2">
                      <span>Maksimal 2 lahan di Paket Gratis.</span>
                      <Link
                        href="/pricing"
                        className="font-semibold text-[#1B4332] hover:underline shrink-0"
                      >
                        Mitra Pro &rarr;
                      </Link>
                    </div>
                  )}
                </div>

                {/* Panel Aksi Lahan Aktif */}
                <div className="pt-4 mt-4 border-t border-[#153226]/10">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#153226]/70 mb-2.5">
                    <span className="font-semibold text-[#153226] truncate">
                      Petak Aktif: {activeLand.name}
                    </span>
                    <span className="font-mono tabular-nums font-semibold text-[#1B4332] shrink-0">
                      {activeLand.areaM2.toLocaleString('id')} m&sup2;
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowScan(true)}
                    className="w-full bg-[#1B4332] hover:bg-[#153226] text-white font-semibold py-3 px-4 rounded-xl text-sm flex items-center justify-center gap-2 transition-colors active:scale-[0.99]"
                  >
                    <svg
                      className="w-4 h-4 text-[#A8D663]"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M12 20v-7" />
                      <path d="M9 13h6" />
                      <circle cx="12" cy="7" r="3" />
                      <path d="M6.5 9.5a7.5 7.5 0 0 1 0-5" />
                      <path d="M17.5 4.5a7.5 7.5 0 0 1 0 5" />
                    </svg>
                    <span>Cek Lahan Ini (Sensor IoT)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowManualModal(true)}
                    className="w-full border border-[#153226]/20 bg-white hover:bg-[#F5F7F5] text-[#173326] font-medium py-2.5 px-4 rounded-xl text-sm mt-2 transition-colors"
                  >
                    Input Data Tanah Manual
                  </button>
                </div>
              </aside>
            </div>
          </section>

          {/* ==================== BARIS 2 — GRID 3 KARTU SEJAJAR ==================== */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-5">
            {/* KARTU 1 — KONDISI TANAH LAHAN AKTIF */}
            <section className="bg-white rounded-2xl border border-[#153226]/10 shadow-[0_8px_30px_rgba(21,50,38,0.04)] p-6 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2 mb-4">
                <div>
                  <h2 className="text-base font-semibold text-[#153226]">
                    Kondisi Tanah Lahan Aktif
                  </h2>
                  <p className="text-xs text-[#153226]/65 truncate">{activeLand.name}</p>
                </div>
                <span
                  suppressHydrationWarning
                  className={`font-mono tabular-nums text-xs px-2.5 py-1 rounded-full ${
                    isLandChecked
                      ? 'bg-[#F5F7F5] text-[#153226]/75'
                      : 'bg-[#B58B58]/15 text-[#704E22] font-semibold'
                  }`}
                >
                  {formattedDateTime}
                </span>
              </div>

              {!isLandChecked ? (
                <div className="flex-1 flex flex-col justify-between gap-4">
                  <div className="rounded-xl border border-[#B58B58]/40 bg-[#B58B58]/10 p-4 space-y-2">
                    <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#704E22]">
                      <span className="w-2 h-2 rounded-full bg-[#B58B58]" aria-hidden="true" />
                      <span>Belum Ada Pembacaan Sensor</span>
                    </div>
                    <p className="text-sm text-[#173326] leading-relaxed">
                      Lahan ini belum dicek. Klik{' '}
                      <strong className="font-semibold">&lsquo;Cek Lahan Ini&rsquo;</strong> untuk
                      membaca kesuburan tanah.
                    </p>
                  </div>

                  <div className="grid grid-cols-3 divide-x divide-[#153226]/10 border-t border-[#153226]/10 pt-4">
                    <div className="pr-2">
                      <span className="text-xs text-[#153226]/60 block mb-1">pH Tanah</span>
                      <span className="font-mono tabular-nums text-[15px] font-bold text-[#153226]/45">
                        &mdash;
                      </span>
                    </div>
                    <div className="px-3">
                      <span className="text-xs text-[#153226]/60 block mb-1">Kelembaban</span>
                      <span className="font-mono tabular-nums text-[15px] font-bold text-[#153226]/45">
                        &mdash;
                      </span>
                    </div>
                    <div className="pl-3">
                      <span className="text-xs text-[#153226]/60 block mb-1">Skor Subur</span>
                      <span className="font-mono tabular-nums text-[15px] font-bold text-[#153226]/45">
                        &mdash;
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  {/* Tengah: pH Besar Kiri + Donut Gauge Kanan */}
                  <div className="flex items-center justify-between gap-4 my-2">
                    <div>
                      <span className="text-xs font-medium text-[#153226]/60 block mb-1">
                        Derajat Keasaman
                      </span>
                      <div className="text-4xl font-mono tabular-nums font-bold text-[#153226] tracking-tight leading-none">
                        pH {soilData.ph.toFixed(1)}
                      </div>
                      <div className="mt-2.5 inline-flex items-center gap-1.5 text-[14px] font-medium">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            phInfo.isWarning ? 'bg-[#B58B58]' : 'bg-[#214D38]'
                          }`}
                          aria-hidden="true"
                        />
                        <span className={phInfo.isWarning ? 'text-[#704E22]' : 'text-[#153226]'}>
                          {phInfo.label}
                        </span>
                      </div>
                    </div>

                    {/* SVG Donut Gauge Skor Kesuburan */}
                    <div className="flex flex-col items-center shrink-0">
                      <div className="relative w-28 h-28 flex items-center justify-center">
                        <svg className="w-full h-full -rotate-90" viewBox="0 0 110 110">
                          <defs>
                            <linearGradient id="fertilityGaugeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                              <stop offset="0%" stopColor="#153226" />
                              <stop offset="100%" stopColor="#A8D663" />
                            </linearGradient>
                          </defs>
                          <circle
                            cx="55"
                            cy="55"
                            r="44"
                            fill="none"
                            stroke="#E9EEEB"
                            strokeWidth="11"
                          />
                          <circle
                            cx="55"
                            cy="55"
                            r="44"
                            fill="none"
                            stroke="url(#fertilityGaugeGrad)"
                            strokeWidth="11"
                            strokeLinecap="round"
                            strokeDasharray={donutCircumference}
                            strokeDashoffset={donutOffset}
                            className="transition-all duration-700"
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                          <span className="font-mono tabular-nums text-xl font-bold text-[#153226] leading-none">
                            {fertilityScore}
                            <span className="text-xs font-medium text-[#153226]/55">/100</span>
                          </span>
                          <span className="text-[11px] font-medium text-[#153226]/65 mt-1">
                            Skor Subur
                          </span>
                        </div>
                      </div>
                      <span className="text-xs font-semibold text-[#214D38] mt-1">
                        {fertility?.label ?? 'Cukup Subur'}
                      </span>
                    </div>
                  </div>

                  {/* Bawah: 3 Kolom Dipisah Garis Tipis */}
                  <div className="grid grid-cols-3 divide-x divide-[#153226]/10 border-t border-[#153226]/10 pt-4 mt-4">
                    <div className="pr-2">
                      <div className="flex items-center gap-1 text-xs text-[#153226]/65 mb-1">
                        <svg
                          className="w-3.5 h-3.5 text-[#214D38]"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.8}
                          aria-hidden="true"
                        >
                          <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
                        </svg>
                        <span>Kelembaban</span>
                      </div>
                      <div className="font-mono tabular-nums text-[15px] font-bold text-[#153226]">
                        {soilData.moisture}%
                      </div>
                    </div>

                    <div className="px-3">
                      <div className="flex items-center gap-1 text-xs text-[#153226]/65 mb-1">
                        <svg
                          className="w-3.5 h-3.5 text-[#214D38]"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.8}
                          aria-hidden="true"
                        >
                          <path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z" />
                        </svg>
                        <span>Suhu</span>
                      </div>
                      <div className="font-mono tabular-nums text-[15px] font-bold text-[#153226]">
                        {soilData.temperature}°C
                      </div>
                    </div>

                    <div className="pl-3">
                      <div className="flex items-center gap-1 text-xs text-[#153226]/65 mb-1">
                        <svg
                          className="w-3.5 h-3.5 text-[#214D38]"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.8}
                          aria-hidden="true"
                        >
                          <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                        </svg>
                        <span>Kadar Pupuk</span>
                      </div>
                      <div className="font-mono tabular-nums text-[15px] font-bold text-[#153226]">
                        {soilData.ec.toFixed(1)}
                      </div>
                    </div>
                  </div>
                </>
              )}
            </section>

            {/* KARTU 2 — CUACA & CURAH HUJAN GPS LAHAN */}
            <section className="bg-white rounded-2xl border border-[#153226]/10 shadow-[0_8px_30px_rgba(21,50,38,0.04)] p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <h2 className="text-base font-semibold text-[#153226]">
                      Cuaca &amp; Curah Hujan GPS
                    </h2>
                    <p className="text-xs text-[#153226]/65 truncate">
                      {activeLand.weather?.locationName || activeLand.name}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleRefreshWeather}
                    disabled={refreshingWeather}
                    className="text-xs font-medium px-2.5 py-1 rounded-lg bg-[#F5F7F5] hover:bg-[#EAECE8] text-[#173326] transition-colors shrink-0 disabled:opacity-60"
                  >
                    {refreshingWeather ? 'Memuat...' : 'Perbarui'}
                  </button>
                </div>

                {/* Suhu Udara Utama + Curah Hujan */}
                <div className="flex items-center justify-between gap-3 my-3">
                  <div>
                    <span className="text-xs text-[#153226]/60 block">Kondisi Saat Ini</span>
                    <div className="font-mono tabular-nums text-3xl font-bold text-[#153226] tracking-tight">
                      {weatherInfo.temperatureC}°C
                    </div>
                    <span className="text-sm font-medium text-[#1B4332]">
                      {weatherInfo.conditionLabel}
                    </span>
                  </div>

                  <div className="bg-[#F5F7F5] border border-[#153226]/8 rounded-xl px-3.5 py-2.5 text-right">
                    <span className="text-[11px] font-medium text-[#153226]/65 block">
                      Curah Hujan (Acuan AI)
                    </span>
                    <span className="font-mono tabular-nums text-lg font-bold text-[#153226]">
                      &plusmn; {weatherInfo.monthlyRainfallMm} mm
                    </span>
                    <span className="text-[11px] text-[#153226]/60 block">per bulan</span>
                  </div>
                </div>

                {/* Metrik Udara & Angin */}
                <div className="grid grid-cols-2 gap-3 my-3">
                  <div className="bg-[#F5F7F5] border border-[#153226]/8 rounded-xl px-3 py-2">
                    <span className="text-[11px] text-[#153226]/65 block">Kelembaban Udara</span>
                    <span className="font-mono tabular-nums text-sm font-bold text-[#153226]">
                      {weatherInfo.humidityPct}%
                    </span>
                  </div>
                  <div className="bg-[#F5F7F5] border border-[#153226]/8 rounded-xl px-3 py-2">
                    <span className="text-[11px] text-[#153226]/65 block">Kecepatan Angin</span>
                    <span className="font-mono tabular-nums text-sm font-bold text-[#153226]">
                      {weatherInfo.windSpeedKmh} km/j
                    </span>
                  </div>
                </div>
              </div>

              {/* Saran Waktu Pemupukan */}
              <div
                className={`rounded-xl px-3.5 py-2.5 text-xs leading-snug border ${
                  weatherInfo.isHeavyRain
                    ? 'bg-[#B58B58]/15 border-[#B58B58]/40 text-[#704E22] font-medium'
                    : 'bg-[#F5F7F5] border-[#153226]/10 text-[#153226]/85'
                }`}
              >
                <span className="font-semibold block mb-0.5 text-[#153226]">
                  Saran Waktu Pemupukan:
                </span>
                {weatherInfo.fertilizeAdvice}
              </div>
            </section>

            {/* KARTU 3 — ALUR TANAM UTAMA */}
            <section className="bg-white rounded-2xl border border-[#153226]/10 shadow-[0_8px_30px_rgba(21,50,38,0.04)] p-6 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2 mb-3">
                <h2 className="text-base font-semibold text-[#153226]">Alur Tanam Utama</h2>
                {topCrop ? (
                  <Link
                    href={`/crops/${topCrop.slug}`}
                    className="bg-[#F5F7F5] hover:bg-[#EAECE8] border border-[#153226]/10 text-[#153226] text-xs font-medium px-3 py-1 rounded-full truncate max-w-[165px] transition-colors"
                  >
                    {topCrop.name} &rarr;
                  </Link>
                ) : (
                  <span className="bg-[#F5F7F5] text-[#153226]/70 text-xs font-medium px-3 py-1 rounded-full">
                    Memuat...
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="inline-flex items-center gap-2 bg-[#153226] text-white rounded-xl px-3 py-1.5 text-xs font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#A8D663]" aria-hidden="true" />
                  <span>
                    Musim {topCrop?.bestSeason ?? 'April–Juni'} &bull;{' '}
                    <span className="font-mono tabular-nums">
                      {topCrop?.harvestDays ?? '75–90 Hari'}
                    </span>
                  </span>
                </div>
              </div>

              {/* Kurva Halus SVG Naik dengan 3 Titik Fase */}
              <div className="relative my-1">
                <svg
                  viewBox="0 0 320 110"
                  className="w-full h-28 overflow-visible"
                  role="img"
                  aria-label="Kurva pertumbuhan tanaman 3 fase"
                >
                  <defs>
                    <linearGradient id="growthAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#A8D663" stopOpacity="0.32" />
                      <stop offset="100%" stopColor="#A8D663" stopOpacity="0.02" />
                    </linearGradient>
                  </defs>
                  <line x1="16" y1="92" x2="304" y2="92" stroke="#153226" strokeOpacity="0.08" strokeDasharray="3 3" />
                  <line x1="16" y1="56" x2="304" y2="56" stroke="#153226" strokeOpacity="0.08" strokeDasharray="3 3" />

                  <path
                    d="M 28 88 C 85 88, 108 56, 160 52 C 212 48, 240 22, 292 20 L 292 98 L 28 98 Z"
                    fill="url(#growthAreaGrad)"
                  />

                  <path
                    d="M 28 88 C 85 88, 108 56, 160 52 C 212 48, 240 22, 292 20"
                    fill="none"
                    stroke="#214D38"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />

                  {[
                    { cx: 28, cy: 88, label: 'Semai' },
                    { cx: 160, cy: 52, label: 'Pindah Tanam' },
                    { cx: 292, cy: 20, label: 'Panen' },
                  ].map((pt) => (
                    <g key={pt.label}>
                      <circle cx={pt.cx} cy={pt.cy} r="9" fill="#A8D663" fillOpacity="0.35" />
                      <circle
                        cx={pt.cx}
                        cy={pt.cy}
                        r="5.5"
                        fill="#153226"
                        stroke="#FFFFFF"
                        strokeWidth="2"
                      />
                    </g>
                  ))}
                </svg>
              </div>

              {/* 3 Label Fase Singkat di Bawah */}
              <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#153226]/10 text-left">
                <div>
                  <span className="text-xs font-semibold text-[#153226] block">Semai</span>
                  <span className="font-mono tabular-nums text-xs text-[#153226]/70">
                    {topCrop?.phases[0]?.duration ?? 'Minggu 1–3'}
                  </span>
                </div>
                <div className="text-center">
                  <span className="text-xs font-semibold text-[#153226] block">Pindah Tanam</span>
                  <span className="font-mono tabular-nums text-xs text-[#153226]/70">
                    {topCrop?.phases[1]?.duration ?? 'Minggu 4–8'}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-xs font-semibold text-[#214D38] block">Panen</span>
                  <span className="font-mono tabular-nums text-xs text-[#153226]/70">
                    {topCrop?.harvestDays ?? 'Hari ke-75'}
                  </span>
                </div>
              </div>
            </section>
          </div>

          {/* ==================== BARIS 3 — GRID ASIMETRIS 2 KOLOM ==================== */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* KARTU KIRI (8 kolom): Profil Unsur Hara & Takaran Pupuk Anti-Boros */}
            <section className="lg:col-span-8 bg-white rounded-2xl p-6 border border-[#153226]/10 shadow-[0_8px_30px_rgba(21,50,38,0.04)] flex flex-col justify-between">
              {/* Header & Legenda */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                <div>
                  <h2 className="text-lg font-semibold text-[#153226]">
                    Profil Unsur Hara &amp; Takaran Pupuk Anti-Boros
                  </h2>
                  <p className="text-[15px] text-[#153226]/70 mt-0.5">
                    {activeLand.name} &bull; {soilType} &bull;{' '}
                    <span className="font-mono tabular-nums font-semibold text-[#153226]">
                      &plusmn; {activeLand.lengthM} &times; {activeLand.widthM} m ({area.toLocaleString('id')} m²)
                    </span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-[#153226]/80">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-sm bg-[#153226]" />
                    Kadar Saat Ini
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-sm bg-[#A8D663]" />
                    Batas Optimal
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-sm bg-[#B58B58]" />
                    Perlu Perhatian
                  </span>
                </div>
              </div>

              {!isLandChecked && (
                <div className="mb-5 rounded-xl border border-[#B58B58]/40 bg-[#B58B58]/10 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-[#704E22]">
                  <span>
                    Lahan <strong>{activeLand.name}</strong> belum dicek sensor. Takaran Urea, SP-36,
                    dan KCl di bawah masih estimasi awal.
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowScan(true)}
                    className="font-semibold text-[#1B4332] hover:underline shrink-0"
                  >
                    Cek Lahan Ini Sekarang &rarr;
                  </button>
                </div>
              )}

              {/* Grafik Batang Vertikal Bersih */}
              <div className="relative pt-6 pb-2">
                <div className="grid grid-cols-5 gap-3 sm:gap-5 items-end h-52 border-b border-[#153226]/12 pb-3 relative">
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 bottom-3 flex flex-col justify-between pointer-events-none"
                  >
                    <div className="border-t border-dashed border-[#153226]/10 w-full" />
                    <div className="border-t border-dashed border-[#153226]/10 w-full" />
                    <div className="border-t border-dashed border-[#153226]/10 w-full" />
                    <div className="w-full" />
                  </div>

                  {nutrientBars.map((bar) => {
                    const isAlert = bar.status !== 'Optimal';
                    return (
                      <div
                        key={bar.key}
                        tabIndex={0}
                        className="group relative h-full flex flex-col justify-end items-center focus:outline-none"
                      >
                        <div className="opacity-0 group-hover:opacity-100 group-focus:opacity-100 transition-opacity pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 -translate-y-full z-20 bg-[#153226] text-white rounded-xl px-3 py-2 text-xs whitespace-nowrap border border-white/10">
                          <div className="font-semibold mb-0.5">{bar.label}</div>
                          <div className="font-mono tabular-nums">
                            Saat ini: <span className="text-[#A8D663]">{bar.actualText}</span>
                          </div>
                          <div className="font-mono tabular-nums text-white/75">
                            Ideal: {bar.optimalText} ({bar.status})
                          </div>
                        </div>

                        <div className="w-full flex items-end justify-center gap-1.5 sm:gap-2 h-full px-1 relative z-10">
                          <div
                            className={`w-4 sm:w-6 rounded-t-md transition-all duration-500 ${
                              isAlert ? 'bg-[#B58B58]' : 'bg-[#153226]'
                            }`}
                            style={{ height: `${bar.actualPct}%` }}
                            title={`${bar.label} Saat Ini: ${bar.actualText}`}
                          />
                          <div
                            className="w-4 sm:w-6 rounded-t-md bg-[#A8D663] transition-all duration-500"
                            style={{ height: `${bar.optimalPct}%` }}
                            title={`${bar.label} Batas Optimal: ${bar.optimalText}`}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Label & Status di Bawah Grafik */}
                <div className="grid grid-cols-5 gap-2 sm:gap-5 pt-3 text-center">
                  {nutrientBars.map((bar) => (
                    <div key={bar.key} className="flex flex-col items-center">
                      <span className="text-xs sm:text-sm font-semibold text-[#153226]">
                        {bar.shortLabel}
                      </span>
                      <span className="font-mono tabular-nums text-xs sm:text-sm font-bold text-[#153226] mt-0.5">
                        {bar.actualText}
                      </span>
                      <span
                        className={`mt-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${
                          bar.status === 'Optimal'
                            ? 'bg-[#A8D663]/25 text-[#153226]'
                            : 'bg-[#B58B58]/15 text-[#704E22]'
                        }`}
                      >
                        {bar.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bawah Grafik: 2 Kolom Ringkas Anti Over-Fertilization */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 pt-5 border-t border-[#153226]/10">
                <div className="rounded-xl border border-[#B58B58]/35 bg-[#B58B58]/10 p-4">
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#B58B58]" aria-hidden="true" />
                      <h3 className="text-[15px] font-semibold text-[#153226]">Perlu Ditambah</h3>
                    </div>
                    <span className="font-mono tabular-nums text-xs font-medium text-[#704E22]">
                      {area.toLocaleString('id')} m²
                    </span>
                  </div>

                  {addRecommendations.length > 0 ? (
                    <ul className="space-y-2.5">
                      {addRecommendations.map((rec, idx) => (
                        <li key={idx} className="text-[15px] text-[#153226] leading-snug">
                          <div className="font-semibold">
                            {rec.fertilizer}{' '}
                            <span className="font-mono tabular-nums font-bold text-[#704E22]">
                              +{rec.amountKg} kg
                            </span>
                          </div>
                          <p className="text-sm text-[#153226]/80 mt-0.5">{rec.reason}</p>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-[15px] text-[#153226]/85 leading-snug">
                      Tidak ada unsur yang kekurangan saat ini. Fokus menjaga kelembaban dan pH tanah.
                    </p>
                  )}
                </div>

                <div className="rounded-xl border border-[#153226]/12 bg-[#F5F7F5] p-4">
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#214D38]" aria-hidden="true" />
                      <h3 className="text-[15px] font-semibold text-[#153226]">
                        Tidak Perlu Ditambah
                      </h3>
                    </div>
                    <span className="font-mono text-xs font-medium text-[#214D38]">
                      Cegah Dosis Berlebih
                    </span>
                  </div>

                  <ul className="space-y-2">
                    {holdRecommendations.map((rec, idx) => (
                      <li key={`hold-${idx}`} className="text-[15px] text-[#153226] leading-snug">
                        <span className="font-semibold text-[#704E22]">
                          Tunda {rec.fertilizer} (<span className="font-mono">0 kg</span>):{' '}
                        </span>
                        <span className="text-[#153226]/85">{rec.reason}</span>
                      </li>
                    ))}
                    {safeHoldNotes.slice(0, holdRecommendations.length > 0 ? 1 : 2).map((note, idx) => (
                      <li key={`safe-${idx}`} className="text-[15px] text-[#153226]/85 leading-snug">
                        {note}
                      </li>
                    ))}
                    {holdRecommendations.length === 0 && safeHoldNotes.length === 0 && (
                      <li className="text-[15px] text-[#153226]/85 leading-snug">
                        Hindari pemupukan ganda di luar takaran agar akar tidak rusak dan modal tetap hemat.
                      </li>
                    )}
                  </ul>
                </div>
              </div>
            </section>

            {/* KARTU KANAN (4 kolom): Rekomendasi AI (22 Komoditas) + Cetak Rapor Tanah */}
            <section
              id="rekomendasi-komoditas"
              className="scroll-mt-20 lg:col-span-4 bg-[#153226] text-white rounded-2xl p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-1">
                  <h2 className="text-lg font-semibold text-white">Rekomendasi AI</h2>
                  {searchQuery.trim() && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="text-xs text-[#A8D663] hover:underline shrink-0"
                    >
                      Reset cari
                    </button>
                  )}
                </div>
                <p className="text-xs font-mono text-[#A8D663] mb-4">
                  Random Forest &bull; Akurasi 99,55% &bull; 22 Komoditas
                </p>

                <div className="space-y-2.5 max-h-[430px] overflow-y-auto pr-0.5">
                  {filteredRecommendations.length === 0 ? (
                    <div className="rounded-xl bg-white/10 border border-white/10 p-4 text-sm text-white/80 text-center">
                      Tidak ditemukan tanaman dengan kata kunci &ldquo;{searchQuery}&rdquo;.
                    </div>
                  ) : (
                    <>
                      {unlockedCropsToShow.map((rec) => (
                        <Link
                          key={rec.crop.slug}
                          href={`/crops/${rec.crop.slug}`}
                          className="bg-white/10 hover:bg-white/15 border border-white/10 rounded-xl p-3 flex items-center gap-3 transition-colors"
                        >
                          <div className="w-11 h-11 rounded-lg overflow-hidden bg-[#214D38] flex items-center justify-center shrink-0 relative">
                            <svg
                              className="w-5 h-5 text-[#A8D663]"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth={1.8}
                              aria-hidden="true"
                            >
                              <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
                            </svg>
                            <img
                              src={rec.crop.imageUrl}
                              alt={rec.crop.name}
                              className="w-full h-full object-cover absolute inset-0"
                              loading="lazy"
                              onError={(e) => {
                                (e.target as HTMLImageElement).style.display = 'none';
                              }}
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-[15px] font-semibold text-white truncate">
                              {rec.crop.name}
                            </div>
                            <div className="text-xs text-white/70 truncate">
                              Panen{' '}
                              <span className="font-mono tabular-nums">{rec.crop.harvestDays}</span>{' '}
                              &bull; Lihat hama
                            </div>
                          </div>
                          <span className="bg-[#A8D663] text-[#153226] font-mono tabular-nums text-xs font-bold px-2.5 py-1 rounded-full shrink-0">
                            {rec.matchScore}% Cocok
                          </span>
                        </Link>
                      ))}

                      {lockedCropsToShow.map((rec) => (
                        <button
                          key={rec.crop.slug}
                          type="button"
                          onClick={() => setUpgradeModalTier('PRO_RENT_IOT')}
                          className="w-full text-left bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl p-3 flex items-center justify-between gap-3 transition-colors"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center shrink-0 text-[#A8D663]">
                              <svg
                                className="w-4 h-4"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth={1.8}
                                aria-hidden="true"
                              >
                                <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
                              </svg>
                            </div>
                            <div className="min-w-0">
                              <div className="text-[15px] font-medium text-white/90 truncate">
                                {rec.crop.name}
                              </div>
                              <div className="font-mono tabular-nums text-xs text-white/60">
                                {rec.matchScore}% Cocok
                              </div>
                            </div>
                          </div>
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#B58B58]/25 border border-[#B58B58]/50 text-[#ffddb8] text-[11px] font-semibold shrink-0">
                            <svg
                              className="w-3 h-3"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth={2}
                              aria-hidden="true"
                            >
                              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                            </svg>
                            <span>Buka di Pro</span>
                          </span>
                        </button>
                      ))}
                    </>
                  )}
                </div>

                {isPro ? (
                  !searchQuery.trim() && recommendations.length > 5 && (
                    <button
                      type="button"
                      onClick={() => setShowAllProCrops((prev) => !prev)}
                      className="mt-3 w-full text-center text-xs font-medium text-[#A8D663] hover:underline py-1"
                    >
                      {showAllProCrops
                        ? 'Tampilkan 5 teratas saja'
                        : `Lihat semua ${recommendations.length} komoditas`}
                    </button>
                  )
                ) : (
                  <div className="mt-3 rounded-xl bg-white/8 border border-white/15 p-3.5 space-y-2.5">
                    <div>
                      <div className="text-xs font-semibold text-white">
                        Buka <span className="font-mono">22</span> Komoditas &amp; Lahan Tak Terbatas
                      </div>
                      <p className="text-[11px] text-white/75 mt-0.5 leading-snug">
                        Sewa IoT{' '}
                        <span className="font-mono tabular-nums font-semibold text-[#A8D663]">
                          Rp 1.500.000
                        </span>{' '}
                        / 1 Tahun atau Beli Putus{' '}
                        <span className="font-mono tabular-nums font-semibold text-[#A8D663]">
                          Rp 2.200.000
                        </span>
                        .
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setUpgradeModalTier('PRO_RENT_IOT')}
                        className="flex-1 py-2 px-3 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-semibold transition-colors text-center"
                      >
                        Pilih Mitra Pro
                      </button>
                      <Link
                        href="/pricing"
                        className="py-2 px-3 rounded-lg border border-white/20 hover:bg-white/10 text-[#A8D663] text-xs font-semibold transition-colors shrink-0"
                      >
                        Detail Paket &rarr;
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              {/* Tombol Cetak Rapor Tanah (A4) */}
              <button
                type="button"
                onClick={handlePrint}
                className="mt-5 w-full bg-[#A8D663] hover:bg-[#99ca52] text-[#153226] font-semibold py-3 rounded-xl text-[15px] flex items-center justify-center gap-2 transition-colors"
              >
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="6 9 6 2 18 2 18 9" />
                  <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                  <rect x="6" y="14" width="12" height="8" />
                </svg>
                <span>Cetak Rapor Tanah (A4)</span>
              </button>
            </section>
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar (< 1024px) */}
      <div className="lg:hidden print:hidden">
        <BottomNav />
      </div>

      {/* Modal Simulasi Sensor ESP32 */}
      {showSimModal && (
        <div
          className="fixed inset-0 z-50 bg-[#153226]/55 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4 print:hidden"
          role="dialog"
          aria-modal="true"
          aria-labelledby="sim-modal-title"
        >
          <div className="bg-white rounded-t-2xl sm:rounded-2xl border border-[#153226]/12 w-full sm:max-w-lg p-6">
            <div className="flex items-start justify-between gap-3 pb-4 mb-4 border-b border-[#153226]/10">
              <div>
                <h2 id="sim-modal-title" className="text-lg font-semibold text-[#153226]">
                  Panel Simulasi Sensor ESP32
                </h2>
                <p className="text-sm text-[#153226]/70 mt-0.5">
                  Terapkan contoh hasil sensor ke lahan aktif ({activeLand.name}).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowSimModal(false)}
                aria-label="Tutup panel simulasi"
                className="w-8 h-8 rounded-full bg-[#F5F7F5] text-[#153226] flex items-center justify-center hover:bg-[#EAECE8] transition-colors shrink-0"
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

            <div className="space-y-3 mb-5">
              {SENSOR_PRESETS.map((preset) => {
                const isActive = activePreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      applyPreset(preset);
                      setShowSimModal(false);
                    }}
                    className={`w-full text-left rounded-xl p-4 border transition-colors ${
                      isActive
                        ? 'border-[#214D38] bg-[#A8D663]/15'
                        : 'border-[#153226]/12 bg-white hover:bg-[#F5F7F5]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-[15px] font-semibold text-[#153226]">
                        {preset.name}
                      </span>
                      <span className="font-mono text-xs font-semibold text-[#214D38]">
                        {isActive ? 'Sedang Aktif' : 'Terapkan'}
                      </span>
                    </div>
                    <p className="text-sm text-[#153226]/75 leading-snug mb-2">
                      {preset.description}
                    </p>
                    <div className="flex flex-wrap gap-3 font-mono tabular-nums text-xs text-[#153226]/75">
                      <span>N:{preset.nitrogen}</span>
                      <span>P:{preset.phosphorus}</span>
                      <span>K:{preset.potassium}</span>
                      <span>pH {preset.ph}</span>
                      <span>Lembab {preset.moisture}%</span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#153226]/10">
              <Link
                href="/account"
                className="text-sm font-medium text-[#214D38] hover:underline"
              >
                Kelola akun &amp; paket di Pengaturan &rarr;
              </Link>
              <button
                type="button"
                onClick={() => setShowSimModal(false)}
                className="px-4 py-2 rounded-full bg-[#F5F7F5] hover:bg-[#EAECE8] text-sm font-medium text-[#153226] transition-colors"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Pemindaian 3 Titik Besi Sensor ESP32 */}
      {showScan && (
        <ScanModal
          landName={activeLand.name}
          onClose={() => setShowScan(false)}
          onComplete={(scannedData) => {
            if (scannedData) {
              recordLandCheck(activeLand.id, scannedData);
            }
            setShowScan(false);
            updateAnalysis();
          }}
        />
      )}

      {/* Modal Input Data Tanah Manual */}
      {showManualModal && (
        <ManualSoilModal
          landName={activeLand.name}
          initialData={soilData}
          onSave={(manualSoil) => {
            recordLandCheck(activeLand.id, manualSoil);
            setShowManualModal(false);
            updateAnalysis();
          }}
          onClose={() => setShowManualModal(false)}
        />
      )}

      {/* Modal Simulasi Pembayaran Mitra Pro */}
      {upgradeModalTier && (
        <PaymentSimulationModal
          initialTier={upgradeModalTier}
          onClose={() => setUpgradeModalTier(null)}
          stayOnPageAfterSuccess
        />
      )}

      {/* Modal Layar Penuh Peta 2D / Visualisasi 3D */}
      {isFullscreenMap && (
        <div
          className="fixed inset-0 z-50 bg-[#153226]/55 backdrop-blur-sm print:hidden"
          role="dialog"
          aria-modal="true"
          aria-labelledby="fullscreen-map-title"
        >
          <div className="fixed inset-4 z-50 bg-white rounded-2xl border border-[#153226]/15 shadow-2xl flex flex-col overflow-hidden">
            {/* Header Modal Layar Penuh */}
            <div className="shrink-0 px-5 py-3.5 border-b border-[#153226]/10 flex flex-wrap items-center justify-between gap-3 bg-white">
              <div className="min-w-0">
                <h2
                  id="fullscreen-map-title"
                  className="text-base sm:text-lg font-semibold text-[#153226] truncate"
                >
                  {mapViewMode === '2d'
                    ? `Peta Satelit GPS — ${activeLand.name}`
                    : `Visualisasi 3D Lahan — ${activeLand.name}`}
                </h2>
                <p className="text-xs text-[#153226]/65 font-mono tabular-nums truncate">
                  &plusmn; {activeLand.lengthM} &times; {activeLand.widthM} m ({activeLand.areaM2.toLocaleString('id')} m&sup2;) &bull;{' '}
                  ({activeLand.center[0].toFixed(5)}, {activeLand.center[1].toFixed(5)})
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <div className="inline-flex items-center bg-[#F5F7F5] border border-[#153226]/10 rounded-xl p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setIsAddingMode(false);
                      setMapViewMode('3d');
                    }}
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                      mapViewMode === '3d'
                        ? 'bg-white text-[#153226] font-semibold shadow-sm'
                        : 'text-[#153226]/70 hover:text-[#153226]'
                    }`}
                  >
                    Visualisasi 3D
                  </button>
                  <button
                    type="button"
                    onClick={() => setMapViewMode('2d')}
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                      mapViewMode === '2d'
                        ? 'bg-white text-[#153226] font-semibold shadow-sm'
                        : 'text-[#153226]/70 hover:text-[#153226]'
                    }`}
                  >
                    2D Satelit
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleToggleAddLand}
                  className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                    isAddingMode
                      ? 'border border-[#153226]/20 bg-[#F5F7F5] text-[#173326]'
                      : 'bg-[#1B4332] hover:bg-[#153226] text-white'
                  }`}
                >
                  {isAddingMode ? 'Batal Tambah' : '+ Tambah Lahan'}
                </button>

                <button
                  type="button"
                  onClick={() => setIsFullscreenMap(false)}
                  aria-label="Tutup mode layar penuh"
                  className="w-9 h-9 rounded-xl bg-[#F5F7F5] hover:bg-[#EAECE8] text-[#153226] flex items-center justify-center transition-colors"
                >
                  <svg
                    className="w-4 h-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    aria-hidden="true"
                  >
                    <path d="M18 6L6 18" />
                    <path d="M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Area Kanvas Layar Penuh */}
            <div className="flex-1 min-h-0 overflow-y-auto flex flex-col">
              {mapViewMode === '2d' ? (
                <InteractiveLandMap
                  savedLands={savedLands}
                  selectedLandId={selectedLandId}
                  isAddingMode={isAddingMode}
                  mapHeightClass="h-[calc(100vh-225px)] min-h-[340px]"
                  onSelectLand={(id) => {
                    selectLand(id);
                    setLimitNotice(false);
                  }}
                  onSaveNewLand={(land) => {
                    const res = addSavedLand(land);
                    if (res.ok) {
                      setIsAddingMode(false);
                      setLimitNotice(false);
                    }
                    return res;
                  }}
                  onCancelAddMode={() => setIsAddingMode(false)}
                />
              ) : (
                <Map3DView
                  lands={savedLands}
                  selectedLandId={selectedLandId}
                  onSelectLand={(id) => {
                    selectLand(id);
                    setLimitNotice(false);
                  }}
                  isPro={isPro}
                  onUpgradeClick={() => {
                    setIsFullscreenMap(false);
                    router.push('/pricing');
                  }}
                  activeWeather={weatherInfo}
                  activeSoilData={soilData}
                  onScanLand={() => {
                    setIsFullscreenMap(false);
                    setShowScan(true);
                  }}
                  fullHeight
                />
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
