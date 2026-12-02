'use client';

import { useState } from 'react';
import Link from 'next/link';
import AppShell from '@/components/AppShell';
import PaymentSimulationModal from '@/components/PaymentSimulationModal';
import { CropData } from '@/lib/types';
import { ProTierId } from '@/lib/pricing-data';
import { useApp } from '@/lib/context/AppContext';

interface Props {
  crop: CropData;
}

export default function CropDetailClient({ crop }: Props) {
  const { soilData, currentField, userPlan } = useApp();
  const [upgradeModalTier, setUpgradeModalTier] = useState<ProTierId | null>(null);
  const area = currentField?.area || 1000;
  const areaFactor = area / 1000;
  const isPro = userPlan === 'pro';

  const handlePrint = () => {
    window.print();
  };

  const renderRiskBadge = (riskLevel: 'tinggi' | 'sedang' | 'rendah') => {
    const label = `Risiko ${riskLevel.charAt(0).toUpperCase() + riskLevel.slice(1)}`;
    if (riskLevel === 'tinggi' || riskLevel === 'sedang') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#B58B58]/15 border border-[#B58B58]/45 text-[#704E22] text-[11px] font-semibold">
          <span className="w-1.5 h-1.5 rounded-full bg-[#B58B58]" />
          {label}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#303B34]/80">
        <span className="w-1.5 h-1.5 rounded-full bg-[#214D38]" />
        {label}
      </span>
    );
  };

  return (
    <AppShell>
      {/* Print header */}
      <div className="hidden print:block p-4 border-b mb-4">
        <h1 className="font-display text-xl font-bold">Panduan Budidaya: {crop.name} — Agridose AI</h1>
        <p className="text-sm text-gray-600">
          Lahan: {currentField?.name} | Luas: <span className="font-mono">{area.toLocaleString('id')}</span> m² | Tanggal:{' '}
          {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-5 flex flex-col gap-5">
        {/* Top action bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 no-print">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 h-12 px-4 rounded-lg bg-white border border-[#303B34]/15 text-[#303B34] text-[14px] font-semibold hover:bg-[#F3EEDF]/60 transition-colors"
          >
            <span className="material-symbols-outlined text-[19px] text-[#214D38]">arrow_back</span>
            <span>Kembali ke Dashboard</span>
          </Link>
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-2 h-12 px-5 rounded-lg bg-[#214D38] text-[#F3EEDF] text-[14px] font-semibold hover:bg-[#214D38]/92 transition-colors"
          >
            <span className="material-symbols-outlined text-[19px]">print</span>
            <span>Cetak Panduan</span>
          </button>
        </div>

        {/* Hero card */}
        <section className="bg-white rounded-xl border border-[#303B34]/12 p-5 sm:p-7 print-card">
          <div className="flex flex-col lg:flex-row items-start gap-6">
            {/* Photo */}
            <div className="w-full lg:w-80 aspect-[4/3] rounded-lg overflow-hidden bg-[#F3EEDF] border border-[#303B34]/10 shrink-0">
              <img
                src={crop.imageUrl}
                alt={crop.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = `https://placehold.co/400x300/F3EEDF/303B34?text=${encodeURIComponent(crop.emoji + ' ' + crop.name)}`;
                }}
              />
            </div>

            {/* Info */}
            <div className="flex-1 w-full">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                <h1 className="font-display text-[28px] font-bold text-[#303B34] tracking-tight leading-tight">
                  {crop.name}
                </h1>
                <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#214D38]">
                  <span className="w-2 h-2 rounded-full bg-[#214D38]" />
                  Cocok untuk Lahan Anda
                </span>
              </div>

              {/* Sensor reason */}
              <div className="border-l-2 border-[#214D38] pl-4 py-1 mb-5">
                <div className="flex items-center gap-1.5 mb-1">
                  <span className="material-symbols-outlined text-[#214D38] text-[18px]">sensors</span>
                  <span className="text-[13px] font-semibold text-[#214D38]">Alasan Kecocokan Sensor</span>
                </div>
                <p className="text-[15px] text-[#303B34] leading-relaxed">
                  {crop.whyMatch}
                </p>
                <p className="text-[12px] text-[#303B34]/70 mt-2">
                  Suhu <span className="font-mono tabular-nums font-semibold text-[#303B34]">{soilData.temperature}°C</span> •{' '}
                  Kelembaban <span className="font-mono tabular-nums font-semibold text-[#303B34]">{soilData.moisture}%</span> •{' '}
                  pH <span className="font-mono tabular-nums font-semibold text-[#303B34]">{soilData.ph.toFixed(1)}</span>
                </p>
              </div>

              {/* Unified 3-column Stat Instrument Panel */}
              <div className="grid grid-cols-1 sm:grid-cols-3 border border-[#303B34]/12 rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-[#303B34]/12 overflow-hidden">
                <div className="p-3.5">
                  <div className="flex items-center justify-between text-[#303B34]/65 mb-1.5">
                    <span className="text-[11px] font-semibold uppercase tracking-wider">Masa Panen</span>
                    <span className="material-symbols-outlined text-[18px]">event_upcoming</span>
                  </div>
                  <span className="font-mono tabular-nums text-[19px] font-bold text-[#214D38] block leading-tight">
                    {crop.harvestDays}
                  </span>
                  <span className="text-[12px] text-[#303B34]/65 mt-1 block">Panen bertahap</span>
                </div>

                <div className="p-3.5">
                  <div className="flex items-center justify-between text-[#303B34]/65 mb-1.5">
                    <span className="text-[11px] font-semibold uppercase tracking-wider">Kebutuhan Air</span>
                    <span className="material-symbols-outlined text-[18px]">water_drop</span>
                  </div>
                  <span className="font-display text-[19px] font-bold text-[#214D38] block leading-tight">
                    {crop.waterNeed}
                  </span>
                  <span className="text-[12px] text-[#303B34]/65 mt-1 block">Siram teratur</span>
                </div>

                <div className="p-3.5">
                  <div className="flex items-center justify-between text-[#303B34]/65 mb-1.5">
                    <span className="text-[11px] font-semibold uppercase tracking-wider">Musim Terbaik</span>
                    <span className="material-symbols-outlined text-[18px]">wb_sunny</span>
                  </div>
                  <span className="font-display text-[19px] font-bold text-[#214D38] block leading-tight">
                    {crop.bestSeason}
                  </span>
                  <span className="text-[12px] text-[#303B34]/65 mt-1 block">Jadwal tanam optimal</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Jadwal Tanam - 3 Fase (Divided Panel, No Card-in-Card) */}
        <section className="bg-white rounded-xl border border-[#303B34]/12 p-5 sm:p-6 print-card">
          <div className="flex items-center gap-2.5 mb-4">
            <span className="material-symbols-outlined text-[22px] text-[#214D38]">calendar_month</span>
            <h2 className="font-display text-[20px] font-bold text-[#303B34]">Waktu & Jadwal Tanam</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 border border-[#303B34]/12 rounded-lg divide-y md:divide-y-0 md:divide-x divide-[#303B34]/12 overflow-hidden">
            {crop.phases.map((phase, i) => (
              <div key={i} className="p-4 flex flex-col">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[12px] font-mono font-bold text-[#214D38] uppercase tracking-wide">
                    {phase.name}
                  </span>
                  <span className="material-symbols-outlined text-[#303B34]/55 text-[18px]">{phase.icon}</span>
                </div>
                <p className="font-display text-[20px] font-bold text-[#303B34] mb-1.5">{phase.month}</p>
                <p className="text-[13px] text-[#303B34]/75 leading-relaxed flex-1">{phase.description}</p>
                <div className="mt-3 pt-2.5 flex items-center gap-1.5 text-[#303B34]/70 text-[12px] font-mono border-t border-[#303B34]/10">
                  <span className="material-symbols-outlined text-[15px]">schedule</span>
                  <span>{phase.duration}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Hama & Pengendalian */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Potensi Hama */}
          <section className="bg-white rounded-xl border border-[#303B34]/12 p-5 print-card">
            <div className="flex items-center gap-2.5 mb-3">
              <span className="material-symbols-outlined text-[22px] text-[#303B34]">pest_control</span>
              <div>
                <h2 className="font-display text-[19px] font-bold text-[#303B34]">Potensi Hama Utama</h2>
                <p className="text-[12px] text-[#303B34]/65">Waspadai tanda serangan pada tanaman</p>
              </div>
            </div>

            <div className="divide-y divide-[#303B34]/10 border-t border-[#303B34]/10">
              {crop.pests.map((pest, i) => (
                <div key={i} className="py-3.5">
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-[15px] font-semibold text-[#303B34]">{pest.name}</span>
                    {renderRiskBadge(pest.riskLevel)}
                  </div>
                  <p className="text-[14px] text-[#303B34]/80 leading-relaxed">
                    <span className="font-semibold text-[#303B34]">Gejala: </span>{pest.symptoms}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-2 pt-3 border-t border-[#303B34]/10 flex items-center gap-2">
              <span className="material-symbols-outlined text-[#303B34]/60 text-[17px]">info</span>
              <span className="text-[12px] text-[#303B34]/70">Periksa kebun rutin tiap <span className="font-mono">2</span> hari di pagi hari.</span>
            </div>
          </section>

          {/* Pencegahan */}
          <section className="bg-white rounded-xl border border-[#303B34]/12 p-5 print-card">
            <div className="flex items-center gap-2.5 mb-3">
              <span className="material-symbols-outlined text-[22px] text-[#214D38]">shield</span>
              <div>
                <h2 className="font-display text-[19px] font-bold text-[#303B34]">Pencegahan & Pengendalian</h2>
                <p className="text-[12px] text-[#303B34]/65">Tindakan praktis di lapangan</p>
              </div>
            </div>

            <div className="divide-y divide-[#303B34]/10 border-t border-[#303B34]/10">
              <div className="py-3.5 flex items-start gap-3">
                <span className="material-symbols-outlined text-[19px] text-[#214D38] mt-0.5 shrink-0">spa</span>
                <div>
                  <span className="text-[14px] font-semibold text-[#303B34] block">Pencegahan Alami</span>
                  <span className="text-[14px] text-[#303B34]/80 mt-0.5 block leading-relaxed">{crop.prevention.natural}</span>
                </div>
              </div>

              <div className="py-3.5 flex items-start gap-3">
                <span className="material-symbols-outlined text-[19px] text-[#214D38] mt-0.5 shrink-0">filter_alt</span>
                <div>
                  <span className="text-[14px] font-semibold text-[#303B34] block">Perangkap Fisik</span>
                  <span className="text-[14px] text-[#303B34]/80 mt-0.5 block leading-relaxed">{crop.prevention.trap}</span>
                </div>
              </div>

              <div className="py-3.5 flex items-start gap-3">
                <span className="material-symbols-outlined text-[19px] text-[#B58B58] mt-0.5 shrink-0">medication</span>
                <div>
                  <span className="text-[14px] font-semibold text-[#303B34] block">Pestisida Anjuran</span>
                  <span className="text-[14px] text-[#303B34]/80 mt-0.5 block leading-relaxed">{crop.prevention.pesticide}</span>
                </div>
              </div>
            </div>

            <div className="mt-2 pt-3 border-t border-[#303B34]/10 flex items-center gap-1.5 text-[12px] text-[#214D38] font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-[#214D38]" />
              <span>Aman diterapkan dengan jeda panen sesuai anjuran</span>
            </div>
          </section>
        </div>

        {/* Rekomendasi Pemupukan (Dark Anchor Header + Divided Dose Strip) */}
        <section className="rounded-xl border border-[#303B34]/15 overflow-hidden bg-white print-card">
          <div className="bg-[#214D38] text-[#F3EEDF] p-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-[22px] text-[#F3EEDF]">science</span>
              <div>
                <h2 className="font-display text-[19px] font-bold text-[#F3EEDF]">Rekomendasi Takaran Pupuk</h2>
                <p className="text-[12px] text-[#F3EEDF]/75">
                  Dihitung untuk luas lahan <span className="font-mono tabular-nums font-semibold">{area.toLocaleString('id')}</span> m²
                </p>
              </div>
            </div>
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#F3EEDF]/80 border border-[#F3EEDF]/25 px-2.5 py-1 rounded">
              Panduan Dosis Dasar
            </span>
          </div>

          <div className="p-5">
            <div className="flex items-start gap-2.5 mb-5">
              <span className="material-symbols-outlined text-[#214D38] text-[20px] shrink-0 mt-0.5">tips_and_updates</span>
              <p className="text-[15px] text-[#303B34] leading-relaxed">
                {crop.fertilizerPer1000m2.description}
              </p>
            </div>

            {/* Unified Divided 3-Column Dosage Panel */}
            <div className="grid grid-cols-3 border border-[#303B34]/12 rounded-lg divide-x divide-[#303B34]/12 overflow-hidden">
              <div className="p-3.5 text-center">
                <span className="text-[11px] font-semibold text-[#303B34]/65 uppercase tracking-wider block mb-1">Urea (N)</span>
                <span className="font-mono tabular-nums text-[22px] font-bold text-[#214D38] block">
                  {(crop.fertilizerPer1000m2.urea * areaFactor).toFixed(1)} kg
                </span>
                <span className="font-mono text-[11px] text-[#303B34]/60">per {area.toLocaleString('id')} m²</span>
              </div>
              <div className="p-3.5 text-center">
                <span className="text-[11px] font-semibold text-[#303B34]/65 uppercase tracking-wider block mb-1">SP-36 (P)</span>
                <span className="font-mono tabular-nums text-[22px] font-bold text-[#214D38] block">
                  {(crop.fertilizerPer1000m2.sp36 * areaFactor).toFixed(1)} kg
                </span>
                <span className="font-mono text-[11px] text-[#303B34]/60">per {area.toLocaleString('id')} m²</span>
              </div>
              <div className="p-3.5 text-center">
                <span className="text-[11px] font-semibold text-[#303B34]/65 uppercase tracking-wider block mb-1">KCl (K)</span>
                <span className="font-mono tabular-nums text-[22px] font-bold text-[#214D38] block">
                  {(crop.fertilizerPer1000m2.kcl * areaFactor).toFixed(1)} kg
                </span>
                <span className="font-mono text-[11px] text-[#303B34]/60">per {area.toLocaleString('id')} m²</span>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-[#303B34]/10 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#303B34]/75">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#214D38]" />
                <span>Dihitung berdasarkan data sensor ESP32 aktif</span>
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium text-[#214D38]">
                <span className="material-symbols-outlined text-[15px]">savings</span>
                <span>Cegah pemupukan berlebih</span>
              </span>
            </div>
          </div>
        </section>

        {/* Banner Ajakan Upgrade Mitra Pro (tampil jika akun Gratis) */}
        {!isPro && (
          <section className="rounded-xl border-2 border-[#214D38]/30 bg-white p-5 sm:p-6 no-print">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-[#214D38]">
                  <span className="w-2 h-2 rounded-full bg-[#B58B58]" aria-hidden="true" />
                  <span>Kemitraan Mitra Pro Agridose AI</span>
                </div>
                <h2 className="font-display text-[19px] font-bold text-[#173326]">
                  Hubungkan Sensor IoT ESP32 &amp; Buka 22 Komoditas Lengkap
                </h2>
                <p className="text-[14px] text-[#303B34]/80 leading-relaxed max-w-2xl">
                  Paket Gratis hanya mencakup input manual &amp; <span className="font-mono font-semibold">2</span> rekomendasi teratas. Gunakan{' '}
                  <strong className="text-[#173326]">Mitra Pro: Sewa IoT</strong> (
                  <span className="font-mono tabular-nums font-semibold text-[#214D38]">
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
                  className="h-11 px-5 rounded-full bg-[#1B2B23] hover:bg-[#214D38] text-white text-[14px] font-semibold transition-colors"
                >
                  Pilih Mitra Pro
                </button>
                <Link
                  href="/pricing"
                  className="h-11 px-5 rounded-full border border-[#303B34]/20 bg-[#F3EEDF]/60 hover:bg-[#F3EEDF] text-[#173326] text-[14px] font-semibold inline-flex items-center transition-colors"
                >
                  Lihat Paket Lengkap &rarr;
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* Print button bottom */}
        <div className="flex justify-center no-print">
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-2 h-12 px-8 rounded-lg bg-[#214D38] text-[#F3EEDF] text-[15px] font-semibold hover:bg-[#214D38]/92 transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">print</span>
            <span>Cetak Panduan Budidaya</span>
          </button>
        </div>
      </div>

      {/* Modal Simulasi Pembayaran Mitra Pro */}
      {upgradeModalTier && (
        <PaymentSimulationModal
          initialTier={upgradeModalTier}
          onClose={() => setUpgradeModalTier(null)}
          stayOnPageAfterSuccess
        />
      )}
    </AppShell>
  );
}
