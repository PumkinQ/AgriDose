'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import AppShell from '@/components/AppShell';
import { useApp } from '@/lib/context/AppContext';
import { calculateFertility, getTopCropRecommendations } from '@/lib/ml-service';
import { CropRecommendation, FertilityAnalysis } from '@/lib/types';
import ScanModal from './ScanModal';
import PrintableSoilReport from '@/components/PrintableSoilReport';

interface StatusStyle {
  label: string;
  isWarning: boolean;
}

export default function DashboardPage() {
  const { soilData, userPlan, userName, soilType, setSoilType, fieldArea, setFieldArea } = useApp();
  const [showScan, setShowScan] = useState(false);
  const [recommendations, setRecommendations] = useState<CropRecommendation[]>([]);
  const [fertility, setFertility] = useState<FertilityAnalysis | null>(null);

  const area = fieldArea || 1000;

  const updateAnalysis = useCallback(async () => {
    const recs = await getTopCropRecommendations(soilData);
    setRecommendations(recs);
    setFertility(calculateFertility(soilData, area));
  }, [soilData, area]);

  useEffect(() => {
    updateAnalysis();
  }, [updateAnalysis]);

  const handlePrint = () => {
    window.print();
  };

  const getMoistureStatus = (v: number): StatusStyle =>
    v >= 55 && v <= 75
      ? { label: 'Pas', isWarning: false }
      : v < 40
        ? { label: 'Kering', isWarning: true }
        : v > 85
          ? { label: 'Basah', isWarning: true }
          : { label: 'Cukup', isWarning: false };

  const getTempStatus = (v: number): StatusStyle =>
    v >= 22 && v <= 30
      ? { label: 'Normal', isWarning: false }
      : v > 35
        ? { label: 'Panas', isWarning: true }
        : { label: 'Sejuk', isWarning: false };

  const getPhStatus = (v: number): StatusStyle =>
    v >= 6.0 && v <= 7.0
      ? { label: 'Netral', isWarning: false }
      : v < 5.5
        ? { label: 'Asam', isWarning: true }
        : v > 7.5
          ? { label: 'Basa', isWarning: true }
          : { label: 'Cukup', isWarning: false };

  const getEcStatus = (v: number): StatusStyle =>
    v >= 0.8 && v <= 1.6
      ? { label: 'Aman', isWarning: false }
      : v > 2.0
        ? { label: 'Tinggi', isWarning: true }
        : { label: 'Rendah', isWarning: true };

  const getNPKBadge = (val: number): StatusStyle => {
    if (val < 15) return { label: 'Kurang', isWarning: true };
    if (val < 30) return { label: 'Cukup', isWarning: false };
    if (val < 45) return { label: 'Baik', isWarning: false };
    return { label: 'Tinggi', isWarning: false };
  };

  const renderStatusIndicator = (status: StatusStyle) => {
    if (status.isWarning) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#B58B58]/15 border border-[#B58B58]/45 text-[#704E22] text-[11px] font-semibold">
          <span className="w-1.5 h-1.5 rounded-full bg-[#B58B58]" />
          {status.label}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#303B34]/80">
        <span className="w-1.5 h-1.5 rounded-full bg-[#214D38]" />
        {status.label}
      </span>
    );
  };

  const moistureStatus = getMoistureStatus(soilData.moisture);
  const tempStatus = getTempStatus(soilData.temperature);
  const phStatus = getPhStatus(soilData.ph);
  const ecStatus = getEcStatus(soilData.ec);

  const freeCrops = recommendations.slice(0, 2);
  const proLockedCrops = recommendations.slice(2, 7);
  const isNPro = userPlan === 'pro';

  const npkItems = [
    {
      code: 'N',
      name: 'Nitrogen',
      value: soilData.nitrogen,
      idealStartPct: 50, // 25/50
      idealWidthPct: 40, // 25..45
      idealRangeText: '25–45',
    },
    {
      code: 'P',
      name: 'Fosfor',
      value: soilData.phosphorus,
      idealStartPct: 50, // 25/50
      idealWidthPct: 34, // 25..42
      idealRangeText: '25–42',
    },
    {
      code: 'K',
      name: 'Kalium',
      value: soilData.potassium,
      idealStartPct: 60, // 30/50
      idealWidthPct: 36, // 30..48
      idealRangeText: '30–48',
    },
  ];

  return (
    <AppShell>
      {/* Full Printable Soil Report (hanya tampil saat window.print()) */}
      <PrintableSoilReport
        soilData={soilData}
        soilType={soilType}
        fieldArea={area}
        fertility={fertility}
        recommendations={recommendations}
        userPlan={userPlan}
        userName={userName}
      />

      <div className="max-w-2xl mx-auto px-4 py-5 flex flex-col gap-5 print:hidden">
        {/* === KARTU PENGATURAN LAHAN AKTIF === */}
        <section className="bg-white rounded-xl border border-[#303B34]/12 p-4 sm:p-5">
          {/* 1 Baris Pengaturan Lahan Aktif */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 mb-3.5 border-b border-[#303B34]/10">
            {/* Jenis Tanah Dropdown */}
            <div className="flex items-center gap-2.5 flex-1 min-w-0">
              <span className="material-symbols-outlined text-[#303B34]/70 text-[20px] shrink-0">landscape</span>
              <div className="flex flex-col flex-1 min-w-0">
                <label htmlFor="soilTypeSelect" className="text-[11px] font-semibold text-[#303B34]/60 uppercase tracking-wider">
                  Jenis Tanah
                </label>
                <select
                  id="soilTypeSelect"
                  value={soilType}
                  onChange={(e) => setSoilType(e.target.value)}
                  className="bg-transparent text-[15px] font-semibold text-[#303B34] outline-none cursor-pointer py-1 border-b border-[#303B34]/20 focus:border-[#214D38]"
                >
                  <option value="Lempung">Tanah Lempung (Subur Berimbang)</option>
                  <option value="Lempung Berpasir">Lempung Berpasir (Aerasi Tinggi)</option>
                  <option value="Liat">Tanah Liat (Padat Mengikat Air)</option>
                  <option value="Pasir">Tanah Pasir (Poros Cepat Kering)</option>
                  <option value="Humus">Tanah Humus (Kaya Bahan Organik)</option>
                </select>
              </div>
            </div>

            {/* Luas Lahan Input */}
            <div className="flex items-center gap-2.5 sm:border-l sm:border-[#303B34]/12 sm:pl-4">
              <span className="material-symbols-outlined text-[#303B34]/70 text-[20px] shrink-0">straighten</span>
              <div className="flex flex-col">
                <label htmlFor="fieldAreaInput" className="text-[11px] font-semibold text-[#303B34]/60 uppercase tracking-wider">
                  Luas Lahan
                </label>
                <div className="flex items-center gap-1.5">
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
                    className="w-24 bg-transparent font-mono tabular-nums text-[15px] font-semibold text-[#303B34] outline-none py-1 border-b border-[#303B34]/20 focus:border-[#214D38]"
                    placeholder="1000"
                  />
                  <span className="font-mono text-[13px] font-medium text-[#303B34]/70">m²</span>
                </div>
              </div>
            </div>
          </div>

          {/* ESP32 Status Strip */}
          <div className="flex items-center justify-between text-[13px] mb-4">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#91AA82] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#214D38]"></span>
              </span>
              <span className="font-semibold text-[#214D38]">Alat Sensor ESP32 Siap</span>
            </div>
            <span className="font-mono tabular-nums text-[12px] text-[#303B34]/65">
              {new Date(soilData.timestamp).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB
            </span>
          </div>

          {/* Action buttons */}
          <div className="flex gap-2.5 no-print">
            <button
              onClick={() => setShowScan(true)}
              className="flex-1 h-[50px] bg-[#214D38] hover:bg-[#214D38]/92 text-[#F3EEDF] text-[15px] font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors active:scale-[0.99]"
            >
              <span className="material-symbols-outlined text-[20px]">sensors</span>
              <span>Mulai Cek Tanah</span>
            </button>
            <button
              onClick={handlePrint}
              className="h-[50px] px-4 bg-[#F3EEDF]/70 hover:bg-[#F3EEDF] border border-[#303B34]/15 text-[#303B34] text-[14px] font-semibold rounded-lg flex items-center gap-1.5 transition-colors"
            >
              <span className="material-symbols-outlined text-[19px] text-[#214D38]">print</span>
              <span className="hidden sm:block">Cetak Laporan</span>
            </button>
          </div>
        </section>

        {/* === JANGKAR KONTRAS VISUAL: STATUS KESUBURAN & SARAN PUPUK === */}
        {fertility && (
          <section className="rounded-xl border border-[#303B34]/15 overflow-hidden bg-white">
            {/* Dark Forest Green Summary Anchor */}
            <div className="bg-[#214D38] text-[#F3EEDF] p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-[#F3EEDF]/75 mb-1">
                    <span className={`w-2 h-2 rounded-full ${fertility.score >= 70 ? 'bg-[#91AA82]' : 'bg-[#B58B58]'}`} />
                    <span>Status Kesuburan Tanah</span>
                  </div>
                  <h2 className="font-display text-[26px] font-bold tracking-tight leading-tight text-[#F3EEDF]">
                    {fertility.label}
                  </h2>
                  <p className="text-[13px] text-[#F3EEDF]/80 mt-1">
                    {soilType} • Luas <span className="font-mono tabular-nums">{area.toLocaleString('id')}</span> m²
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <div className="flex items-baseline justify-end gap-0.5">
                    <span className="font-mono tabular-nums text-[40px] sm:text-[44px] font-bold leading-none text-[#F3EEDF]">
                      {fertility.score}
                    </span>
                    <span className="font-mono text-[15px] text-[#F3EEDF]/65">/100</span>
                  </div>
                  <span className="font-mono text-[11px] text-[#F3EEDF]/70 block mt-1">
                    Skor Agronomi
                  </span>
                </div>
              </div>

              {/* Score bar on dark surface */}
              <div className="mt-4 bg-[#F3EEDF]/15 rounded-sm h-2 overflow-hidden">
                <div
                  className={`h-full transition-all duration-700 ${fertility.score >= 70 ? 'bg-[#91AA82]' : 'bg-[#B58B58]'}`}
                  style={{ width: `${fertility.score}%` }}
                />
              </div>
            </div>

            {/* Clean White Fertilizer Prescription Band (No Card-in-Card) */}
            <div className="p-4 sm:p-5 bg-white">
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#303B34]/75 text-[19px]">psychology_alt</span>
                  <h3 className="font-display text-[15px] font-bold text-[#303B34]">
                    Takaran Pupuk (Luas <span className="font-mono tabular-nums">{area.toLocaleString('id')}</span> m²)
                  </h3>
                </div>
                <span className="text-[11px] font-mono text-[#303B34]/60">Anti Over-Dosis</span>
              </div>

              <div className="divide-y divide-[#303B34]/10 border-t border-[#303B34]/10">
                {fertility.recommendations.length === 0 ? (
                  <div className="py-3 flex items-start gap-2.5">
                    <span className="w-2 h-2 rounded-full bg-[#214D38] mt-1.5 shrink-0" />
                    <p className="text-[14px] text-[#303B34] leading-snug">
                      Unsur hara makro seimbang. Tidak perlu tambahan pupuk saat ini.
                    </p>
                  </div>
                ) : (
                  fertility.recommendations.map((rec, i) => (
                    <div key={i} className="py-3 first:pt-3 last:pb-0 flex items-start gap-3">
                      <span
                        className={`mt-0.5 px-1.5 py-0.5 rounded font-mono text-[10px] font-bold uppercase shrink-0 border ${
                          rec.type === 'tambah'
                            ? 'bg-[#B58B58]/15 text-[#704E22] border-[#B58B58]/45'
                            : 'bg-[#ffdad6]/60 text-[#93000a] border-[#ba1a1a]/30'
                        }`}
                      >
                        {rec.type === 'tambah' ? '+ Tambah' : '× Tunda'}
                      </span>
                      <p className="text-[14px] text-[#303B34] leading-snug">
                        {rec.type === 'tambah' ? (
                          <>
                            Berikan <span className="font-semibold">{rec.fertilizer}</span>{' '}
                            <span className="font-mono tabular-nums font-bold text-[#214D38]">{rec.amountKg} kg</span>{' '}
                            untuk luas <span className="font-mono tabular-nums">{area.toLocaleString('id')}</span> m²
                          </>
                        ) : (
                          <>
                            <span className="font-semibold text-[#93000a]">Tunda pupuk {rec.fertilizer}</span> — {rec.reason}
                          </>
                        )}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </section>
        )}

        {/* === KARTU HASIL CEK TANAH (INSTRUMENT PANEL + SKALA NPK) === */}
        <section className="bg-white rounded-xl border border-[#303B34]/12 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#303B34]/75 text-[20px]">analytics</span>
              <h2 className="font-display text-[19px] font-bold text-[#303B34]">Pembacaan Sensor Tanah</h2>
            </div>
            {fertility && (
              <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#303B34]/80">
                <span className={`w-2 h-2 rounded-full ${fertility.score >= 70 ? 'bg-[#214D38]' : 'bg-[#B58B58]'}`} />
                {fertility.score >= 70 ? 'Kondisi Sehat' : fertility.score >= 50 ? 'Perlu Perbaikan' : 'Kondisi Kurang'}
              </span>
            )}
          </div>

          {/* 1 Unified Divided Instrument Panel (4 Metrics) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 border border-[#303B34]/12 rounded-lg overflow-hidden mb-5">
            {/* Kelembaban */}
            <div className="p-3.5 border-r border-b sm:border-b-0 border-[#303B34]/12 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-1 mb-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#303B34]/65">Kelembaban</span>
              </div>
              <div className="flex items-baseline gap-0.5">
                <span className="font-mono tabular-nums text-[26px] font-bold text-[#303B34] leading-none">{soilData.moisture}</span>
                <span className="font-mono text-[13px] font-medium text-[#303B34]/65">%</span>
              </div>
              <div className="mt-2.5 flex items-center justify-between gap-1">
                {renderStatusIndicator(moistureStatus)}
              </div>
            </div>

            {/* Suhu Tanah */}
            <div className="p-3.5 border-b sm:border-b-0 sm:border-r border-[#303B34]/12 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-1 mb-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#303B34]/65">Suhu</span>
              </div>
              <div className="flex items-baseline gap-0.5">
                <span className="font-mono tabular-nums text-[26px] font-bold text-[#303B34] leading-none">{soilData.temperature}</span>
                <span className="font-mono text-[13px] font-medium text-[#303B34]/65">°C</span>
              </div>
              <div className="mt-2.5 flex items-center justify-between gap-1">
                {renderStatusIndicator(tempStatus)}
              </div>
            </div>

            {/* pH Tanah */}
            <div className="p-3.5 border-r border-[#303B34]/12 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-1 mb-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#303B34]/65">pH Tanah</span>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="font-mono tabular-nums text-[26px] font-bold text-[#303B34] leading-none">{soilData.ph.toFixed(1)}</span>
              </div>
              <div className="mt-2.5 flex items-center justify-between gap-1">
                {renderStatusIndicator(phStatus)}
              </div>
            </div>

            {/* Kadar Pupuk (EC) */}
            <div className="p-3.5 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-1 mb-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#303B34]/65">Kadar Pupuk</span>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="font-mono tabular-nums text-[24px] font-bold text-[#303B34] leading-none">{soilData.ec.toFixed(1)}</span>
                <span className="font-mono text-[11px] font-medium text-[#303B34]/65">mS/cm</span>
              </div>
              <div className="mt-2.5 flex items-center justify-between gap-1">
                {renderStatusIndicator(ecStatus)}
              </div>
            </div>
          </div>

          {/* NPK Section with Instrument Scales */}
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
            <h3 className="font-display text-[15px] font-bold text-[#303B34]">Kandungan Unsur Hara (NPK)</h3>
            <div className="flex items-center gap-3 text-[11px] text-[#303B34]/65">
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block w-3.5 h-2.5 bg-[#91AA82]/30 border-x border-[#214D38]/70" />
                <span>Zona Ideal</span>
              </span>
              <span className="font-mono">0–50</span>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            {npkItems.map((item) => {
              const badge = getNPKBadge(item.value);
              const pct = Math.min(100, Math.max(0, (item.value / 50) * 100));
              const isDeficient = item.value < 15;

              return (
                <div key={item.code}>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded border border-[#303B34]/20 text-[#303B34] font-mono text-[11px] font-bold flex items-center justify-center">
                        {item.code}
                      </span>
                      <span className="text-[14px] font-semibold text-[#303B34]">{item.name}</span>
                      <span className="font-mono tabular-nums text-[14px] font-bold text-[#303B34]">
                        {item.value}/50
                      </span>
                    </div>
                    {renderStatusIndicator(badge)}
                  </div>

                  {/* Instrument Scale Track with Zona Ideal Bracket */}
                  <div className="relative h-3.5 bg-[#F3EEDF] border border-[#303B34]/15 rounded-sm overflow-hidden">
                    {/* Zona Ideal Marker Overlay */}
                    <div
                      className="absolute top-0 bottom-0 bg-[#91AA82]/25 border-x-2 border-[#214D38]/60 pointer-events-none z-10"
                      style={{ left: `${item.idealStartPct}%`, width: `${item.idealWidthPct}%` }}
                      title={`Zona Ideal ${item.name}: ${item.idealRangeText}`}
                    />
                    {/* Actual Measurement Bar */}
                    <div
                      className={`h-full transition-all duration-700 ${isDeficient ? 'bg-[#B58B58]' : 'bg-[#214D38]'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  {/* Scale Tick Labels */}
                  <div className="relative flex justify-between text-[10px] font-mono text-[#303B34]/55 mt-1">
                    <span>0</span>
                    <span className="text-[#214D38]/80 font-medium">Ideal {item.idealRangeText}</span>
                    <span>50</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* === TRUST STRIP === */}
        <div className="rounded-lg border border-[#303B34]/12 bg-[#F3EEDF] px-4 py-2.5 flex items-center gap-2 no-print">
          <span className="material-symbols-outlined text-[#214D38] text-[17px]">verified</span>
          <p className="text-[12px] text-[#303B34]/75">
            Model Random Forest • <span className="font-mono">22</span> Komoditas • Akurasi uji <span className="font-mono">99,55%</span> • Bobot NPK <span className="font-mono">43,2%</span>
          </p>
        </div>

        {/* === KARTU REKOMENDASI TANAMAN === */}
        <section className="flex flex-col">
          <div className="flex items-center justify-between mb-3 px-0.5">
            <h2 className="font-display text-[20px] font-bold text-[#303B34]">Rekomendasi Tanaman</h2>
            <span className="text-[12px] font-medium text-[#303B34]/65">Sesuai kondisi tanah saat ini</span>
          </div>

          {/* Free crops (always visible) */}
          {freeCrops.map((rec) => (
            <div key={rec.crop.slug} className="bg-white rounded-xl border border-[#303B34]/12 overflow-hidden mb-4">
              <div className="relative h-44 bg-[#F3EEDF] border-b border-[#303B34]/10">
                <img
                  src={rec.crop.imageUrl}
                  alt={rec.crop.name}
                  className="w-full h-full object-cover"
                  onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                />
              </div>
              <div className="p-4 sm:p-5">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <h3 className="font-display text-[20px] font-bold text-[#303B34]">{rec.crop.name}</h3>
                  <span className="bg-[#214D38] text-[#F3EEDF] font-mono tabular-nums text-[12px] font-bold px-2.5 py-1 rounded whitespace-nowrap">
                    {rec.matchScore}% Cocok
                  </span>
                </div>
                <p className="text-[13px] text-[#303B34]/70 font-medium mb-3">
                  Musim Tanam: {rec.crop.season} • Panen: <span className="font-mono">{rec.crop.harvestDays}</span>
                </p>
                <div className="border-l-2 border-[#214D38] pl-3 py-0.5 mb-4">
                  <p className="text-[14px] text-[#303B34]/90 leading-relaxed">
                    <span className="font-semibold text-[#214D38]">Alasan Sensor: </span>{rec.crop.whyMatch}
                  </p>
                </div>
                <Link
                  href={`/crops/${rec.crop.slug}`}
                  className="w-full h-[48px] bg-[#214D38] hover:bg-[#214D38]/92 text-[#F3EEDF] text-[15px] font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-colors no-print"
                >
                  <span>Lihat Jadwal & Hama</span>
                  <span className="material-symbols-outlined text-[19px]">arrow_forward</span>
                </Link>
              </div>
            </div>
          ))}

          {/* Pro locked or unlocked */}
          {isNPro ? (
            proLockedCrops.map((rec) => (
              <div key={rec.crop.slug} className="bg-white rounded-xl border border-[#303B34]/12 overflow-hidden mb-4">
                <div className="relative h-44 bg-[#F3EEDF] border-b border-[#303B34]/10">
                  <img
                    src={rec.crop.imageUrl}
                    alt={rec.crop.name}
                    className="w-full h-full object-cover"
                    onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                  />
                </div>
                <div className="p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <h3 className="font-display text-[20px] font-bold text-[#303B34]">{rec.crop.name}</h3>
                    <span className="bg-[#214D38] text-[#F3EEDF] font-mono tabular-nums text-[12px] font-bold px-2.5 py-1 rounded whitespace-nowrap">
                      {rec.matchScore}% Cocok
                    </span>
                  </div>
                  <p className="text-[13px] text-[#303B34]/70 font-medium mb-3">
                    Musim Tanam: {rec.crop.season} • Panen: <span className="font-mono">{rec.crop.harvestDays}</span>
                  </p>
                  <div className="border-l-2 border-[#214D38] pl-3 py-0.5 mb-4">
                    <p className="text-[14px] text-[#303B34]/90 leading-relaxed">
                      <span className="font-semibold text-[#214D38]">Alasan Sensor: </span>{rec.crop.whyMatch}
                    </p>
                  </div>
                  <Link
                    href={`/crops/${rec.crop.slug}`}
                    className="w-full h-[48px] bg-[#214D38] hover:bg-[#214D38]/92 text-[#F3EEDF] text-[15px] font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-colors no-print"
                  >
                    <span>Lihat Jadwal & Hama</span>
                    <span className="material-symbols-outlined text-[19px]">arrow_forward</span>
                  </Link>
                </div>
              </div>
            ))
          ) : (
            /* Paywall card */
            <div className="bg-white rounded-xl border border-[#B58B58]/50 p-5 mb-4 no-print">
              <div className="flex items-center justify-between mb-3">
                <div className="inline-flex items-center gap-1.5 bg-[#B58B58]/15 border border-[#B58B58]/40 px-2.5 py-1 rounded">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#B58B58]" />
                  <span className="text-[11px] font-mono font-bold text-[#704E22] uppercase tracking-wider">Paket Pro</span>
                </div>
                <span className="material-symbols-outlined text-[#B58B58] text-[22px]">lock</span>
              </div>
              <h3 className="font-display text-[19px] font-bold text-[#303B34] mb-3">
                {proLockedCrops.length}+ Pilihan Komoditas Lainnya Tersedia
              </h3>
              <div className="divide-y divide-[#303B34]/10 border-y border-[#303B34]/10 mb-4">
                {proLockedCrops.slice(0, 3).map((r) => (
                  <div key={r.crop.slug} className="py-2.5 flex items-center justify-between gap-2 text-[14px]">
                    <span className="text-[#303B34] font-medium">
                      {r.crop.emoji} {r.crop.name}
                    </span>
                    <span className="font-mono tabular-nums text-[12px] font-semibold text-[#704E22]">
                      {r.matchScore}% Cocok
                    </span>
                  </div>
                ))}
              </div>
              <Link
                href="/pricing"
                className="w-full h-[50px] bg-[#B58B58] hover:bg-[#a07847] text-white text-[15px] font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors active:scale-[0.99]"
              >
                <span className="material-symbols-outlined text-[20px]">workspace_premium</span>
                <span>Buka Paket Pro Sekarang</span>
              </Link>
            </div>
          )}
        </section>
      </div>

      {/* Scan Modal */}
      {showScan && <ScanModal onClose={() => setShowScan(false)} onComplete={() => { setShowScan(false); updateAnalysis(); }} />}
    </AppShell>
  );
}
