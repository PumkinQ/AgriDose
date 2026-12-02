'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import BottomNav from '@/components/BottomNav';
import PrintableSoilReport from '@/components/PrintableSoilReport';
import PaymentSimulationModal from '@/components/PaymentSimulationModal';
import { useApp } from '@/lib/context/AppContext';
import { calculateFertility, getTopCropRecommendations } from '@/lib/ml-service';
import { ProTierId } from '@/lib/pricing-data';
import { SENSOR_PRESETS } from '@/lib/sensor-presets';
import { CropRecommendation, FertilityAnalysis, SoilData } from '@/lib/types';
import ScanModal from './ScanModal';

const InteractiveLandMap = dynamic(
  () => import('@/components/InteractiveLandMap'),
  {
    ssr: false,
    loading: () => (
      <div className="fixed inset-0 z-50 bg-[#153226]/60 backdrop-blur-sm flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl px-6 py-5 text-sm font-medium text-[#153226]">
          Memuat peta satelit interaktif...
        </div>
      </div>
    ),
  }
);

type NavKey = 'dashboard' | 'pemetaan' | 'rekomendasi';

interface ZonePlot {
  id: string;
  label: string;
  position: string;
  areaM2: number;
  status: 'Subur' | 'Cukup' | 'Kurang Nitrogen';
  fillColor: string;
  badgeClass: string;
  note: string;
}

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

function getMiniPolygonPoints(points: { lat: number; lng: number }[]): string {
  if (points.length < 3) return '4,4 32,4 32,22 4,22';
  const lats = points.map((p) => p.lat);
  const lngs = points.map((p) => p.lng);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);
  const spanLng = Math.max(1e-6, maxLng - minLng);
  const spanLat = Math.max(1e-6, maxLat - minLat);
  return points
    .map((p) => {
      const x = 4 + ((p.lng - minLng) / spanLng) * 28;
      const y = 22 - ((p.lat - minLat) / spanLat) * 18;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

function buildZonePlots(soilData: SoilData, fertility: FertilityAnalysis | null, totalArea: number): ZonePlot[] {
  const safeArea = Math.max(4, totalArea);
  const q1 = Math.round(safeArea * 0.25);
  const q2 = Math.round(safeArea * 0.25);
  const q3 = Math.round(safeArea * 0.25);
  const q4 = Math.max(1, safeArea - q1 - q2 - q3);

  const score = fertility?.score ?? 76;
  const nLow = soilData.nitrogen < 22;
  const pLow = soilData.phosphorus < 20;
  const kHigh = soilData.potassium >= 45;

  const plotA1Status: ZonePlot['status'] = nLow
    ? 'Kurang Nitrogen'
    : score >= 75
      ? 'Subur'
      : 'Cukup';

  const plotA2Status: ZonePlot['status'] =
    soilData.nitrogen < 15 || pLow ? 'Kurang Nitrogen' : score >= 70 ? 'Subur' : 'Cukup';

  const plotB1Status: ZonePlot['status'] = score >= 82 ? 'Subur' : 'Cukup';

  const plotB2Status: ZonePlot['status'] = nLow && !kHigh ? 'Kurang Nitrogen' : kHigh ? 'Subur' : 'Cukup';

  const styleFor = (status: ZonePlot['status']) => {
    if (status === 'Subur') {
      return {
        fillColor: '#4B8B57',
        badgeClass: 'bg-[#4B8B57]/15 text-[#153226] border-[#4B8B57]/35',
      };
    }
    if (status === 'Kurang Nitrogen') {
      return {
        fillColor: '#D9A441',
        badgeClass: 'bg-[#B58B58]/15 text-[#704E22] border-[#B58B58]/40',
      };
    }
    return {
      fillColor: '#85B865',
      badgeClass: 'bg-[#85B865]/20 text-[#153226] border-[#85B865]/45',
    };
  };

  return [
    {
      id: 'A1',
      label: 'Petak A1',
      position: 'Utara-Barat',
      areaM2: q1,
      status: plotA1Status,
      ...styleFor(plotA1Status),
      note:
        plotA1Status === 'Kurang Nitrogen'
          ? `Nitrogen terukur ${soilData.nitrogen}/50. Prioritaskan tebar Urea merata di sisi saluran masuk air.`
          : `Unsur hara dasar seimbang (pH ${soilData.ph.toFixed(1)}). Siap ditanami komoditas utama.`,
    },
    {
      id: 'A2',
      label: 'Petak A2',
      position: 'Utara-Timur',
      areaM2: q2,
      status: plotA2Status,
      ...styleFor(plotA2Status),
      note:
        plotA2Status === 'Kurang Nitrogen'
          ? `Cadangan N/P menipis (N ${soilData.nitrogen}/50, P ${soilData.phosphorus}/50). Tambahkan pupuk awal sebelum tanam.`
          : `Fosfor (${soilData.phosphorus}/50) dan kelembaban ${soilData.moisture}% mendukung perakaran kuat.`,
    },
    {
      id: 'B1',
      label: 'Petak B1',
      position: 'Selatan-Barat',
      areaM2: q3,
      status: plotB1Status,
      ...styleFor(plotB1Status),
      note: `Kelembaban tanah ${soilData.moisture}% dan suhu ${soilData.temperature}°C stabil untuk fase vegetatif.`,
    },
    {
      id: 'B2',
      label: 'Petak B2',
      position: 'Selatan-Timur',
      areaM2: q4,
      status: plotB2Status,
      ...styleFor(plotB2Status),
      note: kHigh
        ? `Kalium tinggi (${soilData.potassium}/50). Tunda KCl di petak ini untuk cegah pemborosan modal pupuk.`
        : `Petak bagian hilir siap tanam dengan pemantauan pH berkala (${soilData.ph.toFixed(1)}).`,
    },
  ];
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
    soilData,
    userPlan,
    proTier,
    userName,
    soilType,
    setSoilType,
    fieldArea,
    setFieldArea,
    landMeasurement,
    weatherInfo,
    applyLandMapping,
    applyPreset,
    activePreset,
    logout,
  } = useApp();

  const [mounted, setMounted] = useState(false);
  const [showScan, setShowScan] = useState(false);
  const [showLandMap, setShowLandMap] = useState(false);
  const [showSimModal, setShowSimModal] = useState(false);
  const [upgradeModalTier, setUpgradeModalTier] = useState<ProTierId | null>(null);
  const [recommendations, setRecommendations] = useState<CropRecommendation[]>([]);
  const [fertility, setFertility] = useState<FertilityAnalysis | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeNav, setActiveNav] = useState<NavKey>('dashboard');
  const [selectedPlotId, setSelectedPlotId] = useState<string>('A1');
  const [showAllProCrops, setShowAllProCrops] = useState(false);

  const area = fieldArea || 1000;
  const isPro = userPlan === 'pro';

  useEffect(() => {
    setMounted(true);
  }, []);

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
  const zonePlots = useMemo(
    () => buildZonePlots(soilData, fertility, area),
    [soilData, fertility, area]
  );
  const selectedPlot = zonePlots.find((p) => p.id === selectedPlotId) ?? zonePlots[0];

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

  const formattedDateTime = mounted
    ? `${new Date(soilData.timestamp).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
      })}, ${new Date(soilData.timestamp).toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
      })} WIB`
    : 'Sesi Aktif';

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
        landMeasurement={landMeasurement}
        weatherInfo={weatherInfo}
      />

      {/* Shell Utama Dashboard */}
      <div className="lg:flex min-h-screen bg-[#F4F6F3] text-[#153226] font-sans print:hidden">
        {/* ==================== 1. SIDEBAR KIRI TETAP (DESKTOP >= 1024px) ==================== */}
        <aside className="hidden lg:flex lg:w-64 lg:flex-col justify-between bg-[#153226] text-white p-5 shrink-0 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto">
          <div>
            {/* Logo Agridose AI */}
            <Link
              href="/"
              className="bg-white/95 rounded-xl px-3 py-2 flex items-center justify-center mb-7 hover:bg-white transition-colors"
            >
              <img
                src="/images/logo-agridose.png"
                alt="Agridose AI"
                className="h-8 w-auto object-contain mix-blend-multiply select-none"
              />
            </Link>

            {/* Menu Vertikal */}
            <nav aria-label="Navigasi Dashboard" className="space-y-1.5">
              <button
                type="button"
                onClick={() => scrollToSection('dashboard', 'dashboard-top')}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[15px] transition-colors text-left ${
                  activeNav === 'dashboard'
                    ? 'bg-white/10 text-white font-semibold border-l-[3px] border-[#A8D663]'
                    : 'text-white/75 hover:text-white hover:bg-white/5'
                }`}
              >
                <svg
                  className={`w-5 h-5 shrink-0 ${activeNav === 'dashboard' ? 'text-[#A8D663]' : 'text-white/70'}`}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="3" y="3" width="7" height="9" rx="1" />
                  <rect x="14" y="3" width="7" height="5" rx="1" />
                  <rect x="14" y="12" width="7" height="9" rx="1" />
                  <rect x="3" y="16" width="7" height="5" rx="1" />
                </svg>
                <span>Dashboard</span>
              </button>

              <button
                type="button"
                onClick={() => scrollToSection('pemetaan', 'pemetaan-zona')}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[15px] transition-colors text-left ${
                  activeNav === 'pemetaan'
                    ? 'bg-white/10 text-white font-semibold border-l-[3px] border-[#A8D663]'
                    : 'text-white/75 hover:text-white hover:bg-white/5'
                }`}
              >
                <svg
                  className={`w-5 h-5 shrink-0 ${activeNav === 'pemetaan' ? 'text-[#A8D663]' : 'text-white/70'}`}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" />
                  <line x1="9" y1="3" x2="9" y2="18" />
                  <line x1="15" y1="6" x2="15" y2="21" />
                </svg>
                <span>Pemetaan Lahan</span>
              </button>

              <button
                type="button"
                onClick={() => scrollToSection('rekomendasi', 'rekomendasi-komoditas')}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[15px] transition-colors text-left ${
                  activeNav === 'rekomendasi'
                    ? 'bg-white/10 text-white font-semibold border-l-[3px] border-[#A8D663]'
                    : 'text-white/75 hover:text-white hover:bg-white/5'
                }`}
              >
                <svg
                  className={`w-5 h-5 shrink-0 ${activeNav === 'rekomendasi' ? 'text-[#A8D663]' : 'text-white/70'}`}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
                  <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
                </svg>
                <span>Rekomendasi</span>
              </button>

              <Link
                href="/pricing"
                className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-[15px] text-white/75 hover:text-white hover:bg-white/5 transition-colors"
              >
                <span className="flex items-center gap-3">
                  <svg
                    className="w-5 h-5 shrink-0 text-white/70"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.8}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                  </svg>
                  <span>Paket Pro</span>
                </span>
                {isPro && (
                  <span className="text-[11px] font-mono font-semibold bg-[#A8D663] text-[#153226] px-2 py-0.5 rounded-full">
                    Aktif
                  </span>
                )}
              </Link>

              <Link
                href="/account"
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[15px] text-white/75 hover:text-white hover:bg-white/5 transition-colors"
              >
                <svg
                  className="w-5 h-5 shrink-0 text-white/70"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="3" />
                  <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.79 1.02 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
                </svg>
                <span>Pengaturan</span>
              </Link>
            </nav>
          </div>

          {/* Bawah Sidebar */}
          <div className="mt-6">
            {/* Kartu Aksi Cek Tanah ESP32 */}
            <div className="bg-[#214D38] border border-white/10 rounded-2xl p-4">
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="inline-flex items-center gap-2 text-xs font-medium text-[#A8D663]">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#A8D663] opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[#A8D663]" />
                  </span>
                  <span>{activePresetObj ? 'Mode Simulasi' : 'ESP32 Siap'}</span>
                </span>
                <svg
                  className="w-5 h-5 text-white/75"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.75}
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
              </div>
              <p className="text-[13px] text-white/80 leading-snug mb-3.5">
                {activePresetObj
                  ? `Aktif: ${activePresetObj.name}`
                  : 'Pindai 3 titik probe untuk perbarui data lahan sesi ini.'}
              </p>
              <button
                type="button"
                onClick={() => setShowScan(true)}
                className="w-full bg-white hover:bg-[#F4F6F3] text-[#153226] font-semibold rounded-xl py-2.5 text-[15px] transition-colors active:scale-[0.99]"
              >
                + Mulai Cek Tanah
              </button>
            </div>

            {/* Tautan Bawah */}
            <div className="mt-4 pt-4 border-t border-white/10 space-y-1 text-sm">
              <Link
                href="/"
                className="flex items-center gap-2 px-2 py-1.5 rounded-lg text-white/75 hover:text-white hover:bg-white/5 transition-colors"
              >
                <span aria-hidden="true">&larr;</span>
                <span>Kembali ke Beranda</span>
              </Link>
              <Link
                href="/login"
                onClick={() => logout()}
                className="flex items-center gap-2 px-2 py-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/5 transition-colors"
              >
                <svg
                  className="w-4 h-4 shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.75}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <polyline points="16 17 21 12 16 7" />
                  <line x1="21" y1="12" x2="9" y2="12" />
                </svg>
                <span>Keluar</span>
              </Link>
            </div>
          </div>
        </aside>

        {/* ==================== 2. TOP HEADER MOBILE (< 1024px) ==================== */}
        <div className="lg:hidden sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#153226]/10 px-4 h-16 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center">
            <img
              src="/images/logo-agridose.png"
              alt="Agridose AI"
              className="h-8 w-auto object-contain mix-blend-multiply select-none"
            />
          </Link>
          <button
            type="button"
            onClick={() => setShowScan(true)}
            className="bg-[#153226] hover:bg-[#214D38] text-white text-sm font-semibold px-4 py-2 rounded-full transition-colors"
          >
            + Cek Tanah
          </button>
        </div>

        {/* ==================== AREA KONTEN UTAMA ==================== */}
        <main id="dashboard-top" className="flex-1 p-4 sm:p-6 lg:p-8 pb-24 lg:pb-8 max-w-[1440px] w-full mx-auto">
          {/* TOP HEADER BAR */}
          <header className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 mb-6">
            {/* Kiri: Pill Putih Pencarian + Jenis Tanah + Luas Lahan */}
            <div className="bg-white rounded-2xl xl:rounded-full px-4 py-2.5 border border-[#153226]/10 flex flex-wrap md:flex-nowrap items-center gap-3 flex-1">
              {/* Input Cari Komoditas */}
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

              {/* Pemilih Cepat Jenis Tanah */}
              <div className="flex items-center gap-2 shrink-0">
                <label htmlFor="soilTypeSelect" className="text-xs font-medium text-[#153226]/65">
                  Tanah:
                </label>
                <select
                  id="soilTypeSelect"
                  value={soilType}
                  onChange={(e) => setSoilType(e.target.value)}
                  className="bg-[#F4F6F3] rounded-full px-3 py-1 text-[14px] font-medium text-[#153226] outline-none cursor-pointer border border-[#153226]/10 focus:border-[#214D38]"
                >
                  <option value="Lempung">Tanah Lempung</option>
                  <option value="Lempung Berpasir">Lempung Berpasir</option>
                  <option value="Liat">Tanah Liat</option>
                  <option value="Pasir">Tanah Pasir</option>
                  <option value="Humus">Tanah Humus</option>
                </select>
              </div>

              <div className="hidden md:block h-5 w-px bg-[#153226]/12 shrink-0" />

              {/* Input Luas Lahan (m²) */}
              <div className="flex items-center gap-1.5 shrink-0">
                <label htmlFor="fieldAreaInput" className="text-xs font-medium text-[#153226]/65">
                  Luas:
                </label>
                <div className="flex items-center bg-[#F4F6F3] border border-[#153226]/10 rounded-full px-3 py-1">
                  <input
                    id="fieldAreaInput"
                    type="number"
                    min={1}
                    max={1000000}
                    value={fieldArea || ''}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10);
                      setFieldArea(isNaN(val) ? 0 : val);
                    }}
                    className="w-20 bg-transparent font-mono tabular-nums text-[14px] font-semibold text-[#153226] outline-none"
                    placeholder="1000"
                  />
                  <span className="font-mono text-xs font-medium text-[#153226]/70">m²</span>
                </div>
              </div>
            </div>

            {/* Kanan: Cetak Laporan A4 + Simulasi ESP32 + Profil */}
            <div className="flex flex-wrap items-center justify-between xl:justify-end gap-3 shrink-0">
              <div className="flex items-center gap-2.5">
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
                  <span>Cetak Laporan A4</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowSimModal(true)}
                  aria-label="Buka Panel Simulasi ESP32"
                  title="Simulasi Sensor ESP32"
                  className="bg-white hover:bg-[#F4F6F3] border border-[#153226]/12 text-[#153226] rounded-full px-3.5 py-2.5 text-sm font-medium inline-flex items-center gap-2 transition-colors"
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
                  <span className="hidden sm:inline">Simulasi ESP32</span>
                </button>
              </div>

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

          {/* ==================== 3. BARIS 1 — GRID 3 KARTU SEJAJAR ==================== */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-5">
            {/* KARTU 1 — KONDISI TANAH SAAT INI */}
            <section className="bg-white rounded-2xl border border-[#153226]/10 p-6 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2 mb-4">
                <h2 className="text-base font-semibold text-[#153226]">Kondisi Tanah</h2>
                <span className="font-mono tabular-nums text-xs text-[#153226]/65">
                  {formattedDateTime}
                </span>
              </div>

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
                        stroke="#F4F6F3"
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

              {/* Strip Cuaca Lokasi & Anjuran Pemupukan */}
              <div className="mt-3.5 pt-3.5 border-t border-[#153226]/10 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#153226]/75">
                  <span className="font-semibold text-[#153226]">
                    Cuaca: {weatherInfo.conditionLabel} ({weatherInfo.temperatureC}°C)
                  </span>
                  <span className="font-mono tabular-nums">
                    Hujan ±{weatherInfo.monthlyRainfallMm} mm/bln &bull; Angin {weatherInfo.windSpeedKmh} km/j
                  </span>
                </div>
                <div
                  className={`rounded-xl px-3 py-2 text-xs leading-snug border ${
                    weatherInfo.isHeavyRain
                      ? 'bg-[#B58B58]/15 border-[#B58B58]/45 text-[#704E22] font-medium'
                      : 'bg-[#F4F6F3] border-[#153226]/10 text-[#153226]/80'
                  }`}
                >
                  {weatherInfo.fertilizeAdvice}
                </div>
              </div>
            </section>

            {/* KARTU 2 — PANDUAN FASE TANAM */}
            <section className="bg-white rounded-2xl border border-[#153226]/10 p-6 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2 mb-3">
                <h2 className="text-base font-semibold text-[#153226]">Alur Tanam Utama</h2>
                {topCrop ? (
                  <Link
                    href={`/crops/${topCrop.slug}`}
                    className="bg-[#F4F6F3] hover:bg-[#EAECE8] border border-[#153226]/10 text-[#153226] text-xs font-medium px-3 py-1 rounded-full truncate max-w-[165px] transition-colors"
                  >
                    {topCrop.emoji} {topCrop.name}
                  </Link>
                ) : (
                  <span className="bg-[#F4F6F3] text-[#153226]/70 text-xs font-medium px-3 py-1 rounded-full">
                    Memuat...
                  </span>
                )}
              </div>

              {/* Kotak Gelap Info Musim & Panen di Atas Kurva */}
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
                <svg viewBox="0 0 320 110" className="w-full h-28 overflow-visible" role="img" aria-label="Kurva pertumbuhan tanaman 3 fase">
                  <defs>
                    <linearGradient id="growthAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#A8D663" stopOpacity="0.32" />
                      <stop offset="100%" stopColor="#A8D663" stopOpacity="0.02" />
                    </linearGradient>
                  </defs>
                  {/* Garis Panduan Horizontal Tipis */}
                  <line x1="16" y1="92" x2="304" y2="92" stroke="#153226" strokeOpacity="0.08" strokeDasharray="3 3" />
                  <line x1="16" y1="56" x2="304" y2="56" stroke="#153226" strokeOpacity="0.08" strokeDasharray="3 3" />

                  {/* Area Bawah Kurva */}
                  <path
                    d="M 28 88 C 85 88, 108 56, 160 52 C 212 48, 240 22, 292 20 L 292 98 L 28 98 Z"
                    fill="url(#growthAreaGrad)"
                  />

                  {/* Garis Kurva Pertumbuhan */}
                  <path
                    d="M 28 88 C 85 88, 108 56, 160 52 C 212 48, 240 22, 292 20"
                    fill="none"
                    stroke="#214D38"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />

                  {/* 3 Titik Fase */}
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

            {/* KARTU 3 — PEMETAAN LAHAN AI */}
            <section
              id="pemetaan-zona"
              className="scroll-mt-20 bg-white rounded-2xl border border-[#153226]/10 p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <h2 className="text-base font-semibold text-[#153226]">Pemetaan Lahan AI</h2>
                  <span className="bg-[#F4F6F3] border border-[#153226]/12 text-[#153226] text-xs font-mono tabular-nums font-medium px-2.5 py-1 rounded-full">
                    ± {landMeasurement.lengthM} m &times; {landMeasurement.widthM} m
                  </span>
                </div>

                {/* Info Lokasi, Mini Bentuk Petak, & Luas Terukur */}
                <div className="flex items-center justify-between gap-2 text-xs text-[#153226]/75 mb-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <svg
                      viewBox="0 0 36 26"
                      className="w-9 h-[26px] shrink-0 rounded bg-[#F4F6F3] border border-[#153226]/10"
                      aria-hidden="true"
                    >
                      <polygon
                        points={getMiniPolygonPoints(landMeasurement.points)}
                        fill="#A8D663"
                        fillOpacity="0.65"
                        stroke="#153226"
                        strokeWidth="1.5"
                      />
                    </svg>
                    <span className="truncate font-medium text-[#153226]">
                      {landMeasurement.locationName}
                    </span>
                  </div>
                  <span className="font-mono tabular-nums shrink-0 font-semibold text-[#214D38]">
                    {area.toLocaleString('id')} m&sup2;
                  </span>
                </div>

                {/* Peta Mini Lahan Agronomi Interaktif 2x2 */}
                <div className="bg-[#E8EFE4] rounded-xl p-2 border border-[#153226]/10">
                  <div className="grid grid-cols-2 gap-1.5">
                    {zonePlots.map((plot) => {
                      const isSelected = selectedPlot?.id === plot.id;
                      return (
                        <button
                          key={plot.id}
                          type="button"
                          onClick={() => setSelectedPlotId(plot.id)}
                          style={{ backgroundColor: plot.fillColor }}
                          className={`relative rounded-lg p-2.5 text-left text-white transition-all overflow-hidden min-h-[62px] flex flex-col justify-between ${
                            isSelected
                              ? 'ring-2 ring-[#153226] ring-offset-1 ring-offset-[#E8EFE4]'
                              : 'opacity-90 hover:opacity-100'
                          }`}
                        >
                          <div
                            aria-hidden="true"
                            className="absolute inset-0 opacity-20 bg-[repeating-linear-gradient(135deg,transparent,transparent_8px,rgba(255,255,255,0.35)_8px,rgba(255,255,255,0.35)_9px)] pointer-events-none"
                          />
                          <div className="relative z-10 flex items-center justify-between gap-1">
                            <span className="text-[11px] font-bold tracking-tight">{plot.label}</span>
                            <span className="font-mono tabular-nums text-[10px] bg-black/20 px-1.5 py-0.5 rounded">
                              {plot.areaM2.toLocaleString('id')} m²
                            </span>
                          </div>
                          <span className="relative z-10 text-[10px] font-medium text-white/95">
                            {plot.status}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Detail Petak + Cuaca + Tombol Ukur Lahan di Peta */}
              <div className="mt-3 pt-3 border-t border-[#153226]/10">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5 text-xs">
                  <div className="flex items-center gap-2.5 text-[#153226]/75">
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2 h-2 rounded-sm bg-[#4B8B57]" />
                      Subur
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2 h-2 rounded-sm bg-[#85B865]" />
                      Cukup
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2 h-2 rounded-sm bg-[#D9A441]" />
                      Kurang N
                    </span>
                  </div>
                  <span className="font-mono tabular-nums text-[11px] text-[#214D38] font-medium">
                    {weatherInfo.conditionLabel} &bull; {weatherInfo.monthlyRainfallMm} mm
                  </span>
                </div>
                {selectedPlot && (
                  <p className="text-xs text-[#153226]/80 leading-snug mb-3">
                    <span className="font-semibold text-[#153226]">{selectedPlot.label}: </span>
                    {selectedPlot.note}
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => setShowLandMap(true)}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#153226] hover:bg-[#214D38] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors active:scale-[0.98]"
                >
                  <svg
                    className="w-4 h-4 text-[#A8D663]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.9}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" />
                    <line x1="9" y1="3" x2="9" y2="18" />
                    <line x1="15" y1="6" x2="15" y2="21" />
                  </svg>
                  <span>Ukur Lahan di Peta</span>
                </button>
              </div>
            </section>
          </div>

          {/* ==================== 4. BARIS 2 — GRID ASIMETRIS 2 KOLOM ==================== */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* KARTU 4 KIRI (8 kolom): Profil Unsur Hara & Takaran Pupuk */}
            <section className="lg:col-span-8 bg-white rounded-2xl p-6 border border-[#153226]/10 flex flex-col justify-between">
              {/* Header & Legenda */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                <div>
                  <h2 className="text-lg font-semibold text-[#153226]">
                    Profil Unsur Hara &amp; Takaran Pupuk
                  </h2>
                  <p className="text-[15px] text-[#153226]/65 mt-0.5">
                    Tanah {soilType} &bull; Luas{' '}
                    <span className="font-mono tabular-nums font-semibold text-[#153226]">
                      {area.toLocaleString('id')} m²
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

              {/* Grafik Batang Vertikal Bersih */}
              <div className="relative pt-6 pb-2">
                <div className="grid grid-cols-5 gap-3 sm:gap-5 items-end h-52 border-b border-[#153226]/12 pb-3 relative">
                  {/* Garis Grid Horizontal Tipis */}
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
                        {/* Tooltip Hover / Focus */}
                        <div className="opacity-0 group-hover:opacity-100 group-focus:opacity-100 transition-opacity pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 -translate-y-full z-20 bg-[#153226] text-white rounded-xl px-3 py-2 text-xs whitespace-nowrap border border-white/10">
                          <div className="font-semibold mb-0.5">{bar.label}</div>
                          <div className="font-mono tabular-nums">
                            Saat ini: <span className="text-[#A8D663]">{bar.actualText}</span>
                          </div>
                          <div className="font-mono tabular-nums text-white/75">
                            Ideal: {bar.optimalText} ({bar.status})
                          </div>
                        </div>

                        {/* Pasangan Batang Vertikal */}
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
                {/* Kiri: Perlu Ditambah (Earth Gold) */}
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

                {/* Kanan: Tidak Perlu Ditambah (Forest Green) */}
                <div className="rounded-xl border border-[#153226]/15 bg-[#F4F6F3] p-4">
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#214D38]" aria-hidden="true" />
                      <h3 className="text-[15px] font-semibold text-[#153226]">
                        Tidak Perlu Ditambah
                      </h3>
                    </div>
                    <span className="font-mono text-xs font-medium text-[#214D38]">
                      Anti Over-Dosis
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

            {/* KARTU 5 KANAN (4 kolom): Dark Highlight Card Rekomendasi AI */}
            <section
              id="rekomendasi-komoditas"
              className="scroll-mt-20 lg:col-span-4 bg-[#153226] text-white rounded-2xl p-6 flex flex-col justify-between"
            >
              <div>
                {/* Atas */}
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

                {/* Tengah: Daftar Kartu Mini Tanaman */}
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
                            <span className="text-lg" aria-hidden="true">
                              {rec.crop.emoji}
                            </span>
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

                      {/* Tanaman Terkunci untuk Paket Gratis */}
                      {lockedCropsToShow.map((rec) => (
                        <button
                          key={rec.crop.slug}
                          type="button"
                          onClick={() => setUpgradeModalTier('PRO_RENT_IOT')}
                          className="w-full text-left bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl p-3 flex items-center justify-between gap-3 transition-colors"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center text-base shrink-0">
                              <span aria-hidden="true">{rec.crop.emoji}</span>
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

                {/* Tombol Expand Semua 22 Komoditas untuk Paket Pro atau Banner Upgrade Gratis */}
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
                        Buka <span className="font-mono">22</span> Komoditas &amp; IoT ESP32
                      </div>
                      <p className="text-[11px] text-white/75 mt-0.5 leading-snug">
                        Sewa IoT{' '}
                        <span className="font-mono tabular-nums font-semibold text-[#A8D663]">
                          Rp 1.500.000
                        </span>{' '}
                        / 2 musim atau Beli Putus{' '}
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

              {/* Bawah: Tombol Cetak Rapor Tanah (A4) */}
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
                  Pilih kondisi lahan simulasi untuk menguji pemetaan zona dan takaran pupuk.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowSimModal(false)}
                aria-label="Tutup panel simulasi"
                className="w-8 h-8 rounded-full bg-[#F4F6F3] text-[#153226] flex items-center justify-center hover:bg-[#EAECE8] transition-colors shrink-0"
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
                        : 'border-[#153226]/12 bg-white hover:bg-[#F4F6F3]'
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
                className="px-4 py-2 rounded-full bg-[#F4F6F3] hover:bg-[#EAECE8] text-sm font-medium text-[#153226] transition-colors"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Pemindaian 3 Titik Sensor */}
      {showScan && (
        <ScanModal
          onClose={() => setShowScan(false)}
          onComplete={() => {
            setShowScan(false);
            updateAnalysis();
          }}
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

      {/* Modal Peta Interaktif Ukur Lahan & Cuaca Otomatis */}
      {showLandMap && (
        <InteractiveLandMap
          initialMeasurement={landMeasurement}
          onApply={(measurement, weather) => {
            applyLandMapping(measurement, weather);
            setShowLandMap(false);
          }}
          onClose={() => setShowLandMap(false)}
        />
      )}
    </>
  );
}
