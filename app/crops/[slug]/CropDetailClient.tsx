'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import BottomNav from '@/components/BottomNav';
import BrandLogo from '@/components/BrandLogo';
import DashboardSidebar from '@/components/DashboardSidebar';
import PaymentSimulationModal from '@/components/PaymentSimulationModal';
import { CropData } from '@/lib/types';
import { ProTierId } from '@/lib/pricing-data';
import { SENSOR_PRESETS } from '@/lib/sensor-presets';
import { useApp } from '@/lib/context/AppContext';

interface Props {
  crop: CropData;
}

export default function CropDetailClient({ crop }: Props) {
  const router = useRouter();
  const { soilData, currentField, userPlan, activePreset, logout } = useApp();
  const [upgradeModalTier, setUpgradeModalTier] = useState<ProTierId | null>(null);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [crop.slug]);

  const area = currentField?.area || 1000;
  const areaFactor = area / 1000;
  const isPro = userPlan === 'pro';
  const activePresetObj = SENSOR_PRESETS.find((p) => p.id === activePreset) ?? null;

  const handlePrint = () => {
    window.print();
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const renderRiskBadge = (riskLevel: 'tinggi' | 'sedang' | 'rendah') => {
    const label = `Risiko ${riskLevel.charAt(0).toUpperCase() + riskLevel.slice(1)}`;
    if (riskLevel === 'tinggi' || riskLevel === 'sedang') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#B58B58]/15 border border-[#B58B58]/40 text-[#704E22] text-[11px] font-semibold shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-[#B58B58]" />
          {label}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#214D38]/10 text-[11px] font-semibold text-[#1B4332] shrink-0">
        <span className="w-1.5 h-1.5 rounded-full bg-[#214D38]" />
        {label}
      </span>
    );
  };

  return (
    <>
      <div className="lg:flex min-h-screen bg-[#F4F6F3] text-[#173326] font-sans print:block print:bg-white">
        {/* Sidebar Kiri Desktop */}
        <DashboardSidebar
          activeItem="rekomendasi"
          isPro={isPro}
          activePresetName={activePresetObj?.name}
          onLogout={handleLogout}
        />

        {/* Top Header Mobile (< 1024px) */}
        <header className="lg:hidden print:hidden sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#153226]/10 px-4 h-16 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center">
            <BrandLogo size="sm" surface="light" />
          </Link>
          <Link
            href="/dashboard"
            className="text-xs font-semibold px-3.5 py-2 rounded-full bg-[#153226] text-white"
          >
            Dashboard
          </Link>
        </header>

        {/* Area Utama */}
        <main className="flex-1 pb-24 lg:pb-12 print:p-0">
          {/* Kop Cetak A4 */}
          <div className="hidden print:flex items-center justify-between gap-4 pb-4 mb-5 border-b border-[#153226]/20">
            <div className="flex items-center gap-3">
              <BrandLogo size="print" surface="light" />
              <div>
                <h1 className="text-xl font-bold text-[#173326]">
                  Panduan Budidaya: {crop.name}
                </h1>
                <p className="text-xs text-[#2A342E]/75">
                  Lahan: {currentField?.name || 'Petak Utama'} | Luas:{' '}
                  <span className="font-mono tabular-nums">{area.toLocaleString('id')}</span> m² |{' '}
                  {new Date().toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </p>
              </div>
            </div>
          </div>

          <div className="max-w-5xl mx-auto py-6 sm:py-8 px-4 sm:px-6 space-y-6 print:max-w-none print:p-0 print:space-y-4">
            {/* Top Navigation & Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 text-sm font-medium text-[#173326] hover:text-[#1B4332] transition-colors"
              >
                <span className="bg-white border border-[#153226]/12 rounded-lg p-1.5 inline-flex items-center justify-center">
                  <svg
                    className="w-4 h-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.8}
                    aria-hidden="true"
                  >
                    <path d="M19 12H5" />
                    <path d="M12 19l-7-7 7-7" />
                  </svg>
                </span>
                <span>Kembali ke Dashboard</span>
              </Link>

              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center gap-2 h-11 px-5 rounded-xl bg-[#1B4332] hover:bg-[#153226] text-white text-sm font-semibold transition-colors"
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
                <span>Cetak Panduan</span>
              </button>
            </div>

            {/* Hero Komoditas */}
            <section className="bg-white rounded-2xl border border-[#153226]/8 shadow-[0_8px_30px_rgba(21,50,38,0.04)] p-5 sm:p-7 print-card">
              <div className="flex flex-col lg:flex-row items-start gap-6">
                {/* Foto Komoditas + Fallback Botanis Bersih */}
                <div className="w-full lg:w-80 aspect-[4/3] rounded-2xl overflow-hidden bg-gradient-to-br from-[#153226] to-[#214D38] border border-[#153226]/10 shrink-0 relative">
                  {!imgError && crop.imageUrl ? (
                    <img
                      src={crop.imageUrl}
                      alt={crop.name}
                      className="w-full h-full object-cover"
                      onError={() => setImgError(true)}
                    />
                  ) : (
                    <div className="w-full h-full p-5 flex flex-col justify-between text-white">
                      <div className="w-11 h-11 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center text-[#A8D663]">
                        <svg
                          className="w-6 h-6"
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
                      </div>
                      <div>
                        <span className="inline-block text-[11px] font-mono uppercase tracking-wider text-[#A8D663] mb-1">
                          {crop.bestSeason}
                        </span>
                        <p className="text-lg font-bold tracking-tight leading-snug">
                          {crop.name}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Info Komoditas */}
                <div className="flex-1 w-full">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                    <h1 className="text-[26px] sm:text-[30px] font-bold text-[#173326] tracking-tight leading-tight">
                      {crop.name}
                    </h1>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#A8D663]/20 border border-[#214D38]/20 text-xs font-semibold text-[#153226]">
                      <span className="w-2 h-2 rounded-full bg-[#214D38]" aria-hidden="true" />
                      Cocok untuk Lahan Anda
                    </span>
                  </div>

                  {/* Alasan Kecocokan Sensor */}
                  <div className="border-l-2 border-[#1B4332] bg-[#F5F7F5] rounded-r-xl px-4 py-3 mb-5">
                    <div className="flex items-center gap-2 mb-1">
                      <svg
                        className="w-4 h-4 text-[#1B4332] shrink-0"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.8}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9" />
                        <path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5" />
                        <circle cx="12" cy="12" r="2" />
                        <path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5" />
                        <path d="M19.1 4.9C23 8.8 23 15.1 19.1 19" />
                      </svg>
                      <span className="text-[13px] font-semibold text-[#1B4332]">
                        Alasan Kecocokan Sensor
                      </span>
                    </div>
                    <p className="text-[15px] text-[#2A342E] leading-relaxed">
                      {crop.whyMatch}
                    </p>
                    <p className="text-xs text-[#2A342E]/70 mt-2">
                      Suhu{' '}
                      <span className="font-mono tabular-nums font-semibold text-[#173326]">
                        {soilData.temperature}°C
                      </span>{' '}
                      &bull; Kelembaban{' '}
                      <span className="font-mono tabular-nums font-semibold text-[#173326]">
                        {soilData.moisture}%
                      </span>{' '}
                      &bull; pH{' '}
                      <span className="font-mono tabular-nums font-semibold text-[#173326]">
                        {soilData.ph.toFixed(1)}
                      </span>
                    </p>
                  </div>

                  {/* 3 Stat Boxes */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="bg-[#F5F7F5] border border-[#153226]/8 rounded-xl p-4">
                      <div className="flex items-center justify-between text-[#2A342E]/70 mb-1.5">
                        <span className="text-[11px] font-semibold uppercase tracking-wider">
                          Masa Panen
                        </span>
                        <svg
                          className="w-4 h-4 text-[#1B4332]"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.8}
                          aria-hidden="true"
                        >
                          <rect x="3" y="4" width="18" height="18" rx="2" />
                          <line x1="16" y1="2" x2="16" y2="6" />
                          <line x1="8" y1="2" x2="8" y2="6" />
                          <line x1="3" y1="10" x2="21" y2="10" />
                        </svg>
                      </div>
                      <span className="font-mono tabular-nums text-[19px] font-bold text-[#153226] block leading-tight">
                        {crop.harvestDays}
                      </span>
                      <span className="text-xs text-[#2A342E]/65 mt-1 block">Panen bertahap</span>
                    </div>

                    <div className="bg-[#F5F7F5] border border-[#153226]/8 rounded-xl p-4">
                      <div className="flex items-center justify-between text-[#2A342E]/70 mb-1.5">
                        <span className="text-[11px] font-semibold uppercase tracking-wider">
                          Kebutuhan Air
                        </span>
                        <svg
                          className="w-4 h-4 text-[#1B4332]"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.8}
                          aria-hidden="true"
                        >
                          <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
                        </svg>
                      </div>
                      <span className="text-[19px] font-bold text-[#153226] block leading-tight">
                        {crop.waterNeed}
                      </span>
                      <span className="text-xs text-[#2A342E]/65 mt-1 block">Siram teratur</span>
                    </div>

                    <div className="bg-[#F5F7F5] border border-[#153226]/8 rounded-xl p-4">
                      <div className="flex items-center justify-between text-[#2A342E]/70 mb-1.5">
                        <span className="text-[11px] font-semibold uppercase tracking-wider">
                          Musim Terbaik
                        </span>
                        <svg
                          className="w-4 h-4 text-[#1B4332]"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.8}
                          aria-hidden="true"
                        >
                          <circle cx="12" cy="12" r="4" />
                          <path d="M12 2v2" />
                          <path d="M12 20v2" />
                          <path d="m4.93 4.93 1.41 1.41" />
                          <path d="m17.66 17.66 1.41 1.41" />
                          <path d="M2 12h2" />
                          <path d="M20 12h2" />
                          <path d="m6.34 17.66-1.41 1.41" />
                          <path d="m19.07 4.93-1.41 1.41" />
                        </svg>
                      </div>
                      <span className="text-[19px] font-bold text-[#153226] block leading-tight">
                        {crop.bestSeason}
                      </span>
                      <span className="text-xs text-[#2A342E]/65 mt-1 block">
                        Jadwal tanam optimal
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Waktu & Jadwal Tanam */}
            <section className="bg-white rounded-2xl border border-[#153226]/8 shadow-[0_8px_30px_rgba(21,50,38,0.04)] p-6 print-card">
              <div className="flex items-center gap-2.5 mb-4">
                <span className="w-9 h-9 rounded-xl bg-[#F5F7F5] border border-[#153226]/8 text-[#1B4332] flex items-center justify-center shrink-0">
                  <svg
                    className="w-5 h-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.8}
                    aria-hidden="true"
                  >
                    <rect x="3" y="4" width="18" height="18" rx="2" />
                    <line x1="16" y1="2" x2="16" y2="6" />
                    <line x1="8" y1="2" x2="8" y2="6" />
                    <line x1="3" y1="10" x2="21" y2="10" />
                  </svg>
                </span>
                <div>
                  <h2 className="text-lg font-semibold text-[#173326]">Waktu &amp; Jadwal Tanam</h2>
                  <p className="text-xs text-[#2A342E]/65">Tahapan budidaya dari olah lahan hingga panen</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                {crop.phases.map((phase, i) => (
                  <div
                    key={i}
                    className="bg-[#F5F7F5] border border-[#153226]/8 rounded-xl p-4 flex flex-col"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-mono font-bold text-[#1B4332] uppercase tracking-wide">
                        {phase.name}
                      </span>
                      <span className="font-mono text-xs font-semibold text-[#153226]/55">
                        0{i + 1}
                      </span>
                    </div>
                    <p className="text-[19px] font-bold text-[#173326] mb-1.5">{phase.month}</p>
                    <p className="text-[14px] text-[#2A342E]/80 leading-relaxed flex-1">
                      {phase.description}
                    </p>
                    <div className="mt-3 pt-2.5 flex items-center gap-1.5 text-[#2A342E]/70 text-xs font-mono border-t border-[#153226]/10">
                      <svg
                        className="w-3.5 h-3.5 shrink-0"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.8}
                        aria-hidden="true"
                      >
                        <circle cx="12" cy="12" r="10" />
                        <polyline points="12 6 12 12 16 14" />
                      </svg>
                      <span>{phase.duration}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Hama & Pengendalian (Grid 2 Kolom) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Potensi Hama */}
              <section className="bg-white rounded-2xl border border-[#153226]/8 shadow-[0_8px_30px_rgba(21,50,38,0.04)] p-6 print-card flex flex-col">
                <div className="flex items-center gap-3 mb-4">
                  <span className="w-9 h-9 rounded-xl bg-[#B58B58]/15 border border-[#B58B58]/30 text-[#704E22] flex items-center justify-center shrink-0">
                    <svg
                      className="w-5 h-5"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.8}
                      aria-hidden="true"
                    >
                      <path d="M12 9v4" />
                      <path d="M12 17h.01" />
                      <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                    </svg>
                  </span>
                  <div>
                    <h2 className="text-lg font-semibold text-[#173326]">Potensi Hama Utama</h2>
                    <p className="text-xs text-[#2A342E]/65">Waspadai tanda serangan pada tanaman</p>
                  </div>
                </div>

                <div className="space-y-3 flex-1">
                  {crop.pests.map((pest, i) => (
                    <div
                      key={i}
                      className="bg-[#F5F7F5] border border-[#153226]/8 rounded-xl p-4"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-[15px] font-semibold text-[#173326]">{pest.name}</span>
                        {renderRiskBadge(pest.riskLevel)}
                      </div>
                      <p className="text-[14px] text-[#2A342E]/80 leading-relaxed">
                        <span className="font-semibold text-[#173326]">Gejala: </span>
                        {pest.symptoms}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-4 pt-3 border-t border-[#153226]/10 flex items-center gap-2 text-xs text-[#2A342E]/70">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#B58B58]" aria-hidden="true" />
                  <span>
                    Periksa kebun rutin tiap <span className="font-mono tabular-nums font-semibold">2</span> hari di pagi hari.
                  </span>
                </div>
              </section>

              {/* Pencegahan */}
              <section className="bg-white rounded-2xl border border-[#153226]/8 shadow-[0_8px_30px_rgba(21,50,38,0.04)] p-6 print-card flex flex-col">
                <div className="flex items-center gap-3 mb-4">
                  <span className="w-9 h-9 rounded-xl bg-[#F5F7F5] border border-[#153226]/8 text-[#1B4332] flex items-center justify-center shrink-0">
                    <svg
                      className="w-5 h-5"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.8}
                      aria-hidden="true"
                    >
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    </svg>
                  </span>
                  <div>
                    <h2 className="text-lg font-semibold text-[#173326]">
                      Pencegahan &amp; Pengendalian
                    </h2>
                    <p className="text-xs text-[#2A342E]/65">Tindakan praktis dan aman di lapangan</p>
                  </div>
                </div>

                <div className="space-y-3 flex-1">
                  <div className="bg-[#F5F7F5] border border-[#153226]/8 rounded-xl p-4">
                    <span className="text-sm font-semibold text-[#1B4332] block mb-1">
                      Pencegahan Alami
                    </span>
                    <span className="text-[14px] text-[#2A342E]/80 block leading-relaxed">
                      {crop.prevention.natural}
                    </span>
                  </div>

                  <div className="bg-[#F5F7F5] border border-[#153226]/8 rounded-xl p-4">
                    <span className="text-sm font-semibold text-[#1B4332] block mb-1">
                      Perangkap Fisik
                    </span>
                    <span className="text-[14px] text-[#2A342E]/80 block leading-relaxed">
                      {crop.prevention.trap}
                    </span>
                  </div>

                  <div className="bg-[#F5F7F5] border border-[#153226]/8 rounded-xl p-4">
                    <span className="text-sm font-semibold text-[#704E22] block mb-1">
                      Pestisida Anjuran
                    </span>
                    <span className="text-[14px] text-[#2A342E]/80 block leading-relaxed">
                      {crop.prevention.pesticide}
                    </span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-[#153226]/10 flex items-center gap-2 text-xs text-[#1B4332] font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#214D38]" aria-hidden="true" />
                  <span>Aman diterapkan dengan jeda panen sesuai anjuran</span>
                </div>
              </section>
            </div>

            {/* Rekomendasi Takaran Pupuk */}
            <section className="rounded-2xl border border-[#153226]/8 shadow-[0_8px_30px_rgba(21,50,38,0.04)] overflow-hidden bg-white print-card">
              <div className="bg-[#153226] text-white p-5 sm:p-6 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-xl bg-white/10 border border-white/15 text-[#A8D663] flex items-center justify-center shrink-0">
                    <svg
                      className="w-5 h-5"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.8}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M9 3h6" />
                      <path d="M10 3v6l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3" />
                    </svg>
                  </span>
                  <div>
                    <h2 className="text-lg font-semibold text-white">Rekomendasi Takaran Pupuk</h2>
                    <p className="text-xs text-white/75">
                      Dihitung untuk luas lahan{' '}
                      <span className="font-mono tabular-nums font-semibold text-[#A8D663]">
                        {area.toLocaleString('id')} m²
                      </span>
                    </p>
                  </div>
                </div>
                <span className="font-mono text-[11px] uppercase tracking-wider text-white/85 border border-white/20 bg-white/5 px-3 py-1 rounded-full">
                  Panduan Dosis Dasar
                </span>
              </div>

              <div className="p-6">
                <p className="text-[15px] text-[#2A342E] leading-relaxed mb-5">
                  {crop.fertilizerPer1000m2.description}
                </p>

                {/* 3 Kotak Takaran Pupuk */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div className="bg-[#F5F7F5] border border-[#153226]/8 rounded-xl p-4 text-center">
                    <span className="text-[11px] font-semibold text-[#2A342E]/70 uppercase tracking-wider block mb-1">
                      Urea (N)
                    </span>
                    <span className="font-mono tabular-nums text-2xl font-bold text-[#153226] block">
                      {(crop.fertilizerPer1000m2.urea * areaFactor).toFixed(1)} kg
                    </span>
                    <span className="font-mono tabular-nums text-xs text-[#2A342E]/65 mt-0.5 block">
                      per {area.toLocaleString('id')} m²
                    </span>
                  </div>
                  <div className="bg-[#F5F7F5] border border-[#153226]/8 rounded-xl p-4 text-center">
                    <span className="text-[11px] font-semibold text-[#2A342E]/70 uppercase tracking-wider block mb-1">
                      SP-36 (P)
                    </span>
                    <span className="font-mono tabular-nums text-2xl font-bold text-[#153226] block">
                      {(crop.fertilizerPer1000m2.sp36 * areaFactor).toFixed(1)} kg
                    </span>
                    <span className="font-mono tabular-nums text-xs text-[#2A342E]/65 mt-0.5 block">
                      per {area.toLocaleString('id')} m²
                    </span>
                  </div>
                  <div className="bg-[#F5F7F5] border border-[#153226]/8 rounded-xl p-4 text-center">
                    <span className="text-[11px] font-semibold text-[#2A342E]/70 uppercase tracking-wider block mb-1">
                      KCl (K)
                    </span>
                    <span className="font-mono tabular-nums text-2xl font-bold text-[#153226] block">
                      {(crop.fertilizerPer1000m2.kcl * areaFactor).toFixed(1)} kg
                    </span>
                    <span className="font-mono tabular-nums text-xs text-[#2A342E]/65 mt-0.5 block">
                      per {area.toLocaleString('id')} m²
                    </span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-[#153226]/10 flex flex-wrap items-center justify-between gap-2 text-xs text-[#2A342E]/75">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#214D38]" aria-hidden="true" />
                    <span>Dihitung berdasarkan data sensor ESP32 aktif</span>
                  </span>
                  <span className="font-medium text-[#1B4332]">
                    Cegah pemupukan berlebih
                  </span>
                </div>
              </div>
            </section>

            {/* Banner Ajakan Upgrade Mitra Pro (tampil jika akun Gratis) */}
            {!isPro && (
              <section className="rounded-2xl border-2 border-[#214D38]/25 bg-white shadow-[0_8px_30px_rgba(21,50,38,0.04)] p-6 print:hidden">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-[#1B4332]">
                      <span className="w-2 h-2 rounded-full bg-[#A8D663]" aria-hidden="true" />
                      <span>Kemitraan Mitra Pro Agridose AI</span>
                    </div>
                    <h2 className="text-[19px] font-bold text-[#173326]">
                      Hubungkan Sensor IoT ESP32 &amp; Buka 22 Komoditas Lengkap
                    </h2>
                    <p className="text-[14px] text-[#2A342E]/80 leading-relaxed max-w-2xl">
                      Paket Gratis hanya mencakup input manual &amp;{' '}
                      <span className="font-mono font-semibold">2</span> rekomendasi teratas. Gunakan{' '}
                      <strong className="text-[#173326]">Mitra Pro: Sewa IoT</strong> (
                      <span className="font-mono tabular-nums font-semibold text-[#1B4332]">
                        Rp 1.500.000
                      </span>{' '}
                      / 2 musim) atau{' '}
                      <strong className="text-[#173326]">Beli Putus IoT</strong> (
                      <span className="font-mono tabular-nums font-semibold text-[#704E22]">
                        Rp 2.200.000
                      </span>
                      ) untuk sinkronisasi sensor otomatis dan cetak PDF &ldquo;Rapor Tanah&rdquo; A4 penuh.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setUpgradeModalTier('PRO_RENT_IOT')}
                      className="h-11 px-5 rounded-xl bg-[#1B4332] hover:bg-[#153226] text-white text-sm font-semibold transition-colors"
                    >
                      Pilih Mitra Pro
                    </button>
                    <Link
                      href="/pricing"
                      className="h-11 px-5 rounded-xl border border-[#153226]/15 bg-[#F5F7F5] hover:bg-[#EAECE8] text-[#173326] text-sm font-semibold inline-flex items-center transition-colors"
                    >
                      Lihat Paket Lengkap &rarr;
                    </Link>
                  </div>
                </div>
              </section>
            )}

            {/* Tombol Cetak Bawah */}
            <div className="flex justify-center print:hidden">
              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center gap-2 h-12 px-8 rounded-xl bg-[#1B4332] hover:bg-[#153226] text-white text-[15px] font-semibold transition-colors"
              >
                <svg
                  className="w-5 h-5"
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
                <span>Cetak Panduan Budidaya</span>
              </button>
            </div>
          </div>
        </main>
      </div>

      {/* Bottom Navigation Bar Mobile (< 1024px) */}
      <div className="lg:hidden print:hidden">
        <BottomNav />
      </div>

      {/* Modal Simulasi Pembayaran Mitra Pro */}
      {upgradeModalTier && (
        <PaymentSimulationModal
          initialTier={upgradeModalTier}
          onClose={() => setUpgradeModalTier(null)}
          stayOnPageAfterSuccess
        />
      )}
    </>
  );
}
