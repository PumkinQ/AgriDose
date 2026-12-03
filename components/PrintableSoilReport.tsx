'use client';

import React, { useEffect, useState } from 'react';
import {
  SoilData,
  CropRecommendation,
  FertilityAnalysis,
  LandMeasurement,
  WeatherInfo,
  LandCheckStatus,
} from '@/lib/types';
import BrandLogo from './BrandLogo';

interface PrintableSoilReportProps {
  soilData: SoilData;
  soilType: string;
  fieldArea: number;
  fertility: FertilityAnalysis | null;
  recommendations: CropRecommendation[];
  userPlan: 'free' | 'pro';
  userName?: string;
  landName?: string;
  checkStatus?: LandCheckStatus;
  landMeasurement?: LandMeasurement | null;
  weatherInfo?: WeatherInfo | null;
}

export default function PrintableSoilReport({
  soilData,
  soilType,
  fieldArea,
  fertility,
  recommendations,
  userPlan,
  userName = 'Petani Binaan',
  landName,
  checkStatus = 'SUDAH_DICEK',
  landMeasurement,
  weatherInfo,
}: PrintableSoilReportProps) {
  const isPro = userPlan === 'pro';
  const displayCrops = isPro ? recommendations.slice(0, 5) : recommendations.slice(0, 2);

  const getMoistureStatus = (v: number) => {
    if (v >= 55 && v <= 75) return 'Pas / Ideal';
    if (v < 40) return 'Kering (Perlu Siram)';
    if (v > 85) return 'Terlalu Basah';
    return 'Cukup';
  };

  const getTempStatus = (v: number) => {
    if (v >= 22 && v <= 30) return 'Hangat Normal';
    if (v > 35) return 'Terlalu Panas';
    return 'Sejuk';
  };

  const getPhStatus = (v: number) => {
    if (v >= 6.0 && v <= 7.0) return 'Netral (Optimal)';
    if (v < 5.5) return 'Asam (Perlu Pengapuran)';
    if (v > 7.5) return 'Basa';
    return 'Cukup Baik';
  };

  const getEcStatus = (v: number) => {
    if (v >= 0.8 && v <= 1.6) return 'Aman / Optimal';
    if (v > 2.0) return 'Tinggi (Potensi Keracunan)';
    return 'Rendah';
  };

  const getNPKStatus = (val: number) => {
    if (val < 15) return 'Kurang';
    if (val < 30) return 'Cukup';
    if (val < 45) return 'Baik';
    return 'Tinggi / Berlebih';
  };

  const [formattedDateTime, setFormattedDateTime] = useState<string>('');

  useEffect(() => {
    const parsed = soilData.timestamp ? new Date(soilData.timestamp) : new Date();
    const validDate = Number.isNaN(parsed.getTime()) ? new Date() : parsed;
    const dateStr = validDate.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    const timeStr = validDate.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });
    setFormattedDateTime(`${dateStr}, ${timeStr} WIB`);
  }, [soilData.timestamp]);

  return (
    <div className="hidden print:block w-full max-w-[210mm] mx-auto p-8 bg-white text-gray-900 font-sans print:m-0 print:p-6 text-[11pt] leading-normal">
      {/* ==================== KOP LAPORAN ==================== */}
      <header className="border-b-2 border-[#214D38] pb-4 mb-5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex flex-col items-start">
            <BrandLogo size="print" surface="light" className="mb-1" />
            <p className="text-xs text-gray-600 font-medium">
              Laporan Kondisi Tanah &amp; Rekomendasi Tanam
            </p>
          </div>
          <div className="text-right">
            <span className="inline-block px-2.5 py-0.5 rounded text-xs font-mono font-bold uppercase tracking-wider border border-gray-300 text-gray-800 mb-1">
              {isPro ? 'Paket Pro (5 Rekomendasi)' : 'Paket Gratis (2 Rekomendasi)'}
            </span>
            <p className="text-[11px] text-gray-500 font-mono">DOKUMEN CEK TANAH AKTIF</p>
          </div>
        </div>

        {/* Info Petak & Metadata */}
        <div className="grid grid-cols-5 gap-2 mt-4 pt-3 border-t border-gray-200 text-xs">
          <div>
            <span className="text-gray-500 block">Nama Lahan Aktif:</span>
            <strong className="text-gray-900 font-semibold">
              {landName || landMeasurement?.locationName || 'Lahan Aktif'}
            </strong>
          </div>
          <div>
            <span className="text-gray-500 block">Pemilik Lahan:</span>
            <strong className="text-gray-900 font-semibold">{userName}</strong>
          </div>
          <div>
            <span className="text-gray-500 block">Jenis Tanah:</span>
            <strong className="text-gray-900 font-semibold">{soilType}</strong>
          </div>
          <div>
            <span className="text-gray-500 block">Ukuran &amp; Luas Lahan:</span>
            <strong className="font-mono tabular-nums text-gray-900 font-semibold">
              {landMeasurement
                ? `± ${landMeasurement.lengthM}×${landMeasurement.widthM} m (${fieldArea.toLocaleString('id')} m²)`
                : `${fieldArea.toLocaleString('id')} m²`}
            </strong>
          </div>
          <div>
            <span className="text-gray-500 block">Status &amp; Waktu Cek:</span>
            <strong
              className="font-mono tabular-nums text-gray-900 font-semibold"
              suppressHydrationWarning
            >
              {checkStatus === 'BELUM_DICEK'
                ? 'Belum Dicek Sensor'
                : formattedDateTime || '—'}
            </strong>
          </div>
        </div>

        {/* Info Lokasi Peta & Cuaca Lokal */}
        <div className="grid grid-cols-2 gap-3 mt-2.5 pt-2.5 border-t border-gray-200 text-xs">
          <div>
            <span className="text-gray-500 block">Lokasi &amp; Koordinat Lahan:</span>
            <strong className="text-gray-900 font-semibold">
              {landMeasurement?.locationName || 'Lahan Aktif'}{' '}
              <span className="font-mono tabular-nums font-normal text-gray-600">
                ({(landMeasurement?.centerLat ?? -7.4244).toFixed(5)},{' '}
                {(landMeasurement?.centerLng ?? 109.2302).toFixed(5)})
              </span>
            </strong>
          </div>
          <div>
            <span className="text-gray-500 block">Cuaca &amp; Curah Hujan Lokal:</span>
            <strong className="text-gray-900 font-semibold">
              {weatherInfo?.conditionLabel ?? 'Cerah Berawan'},{' '}
              <span className="font-mono tabular-nums">
                {weatherInfo?.temperatureC ?? 27.8}°C
              </span>{' '}
              &bull; Angin{' '}
              <span className="font-mono tabular-nums">
                {weatherInfo?.windSpeedKmh ?? 8.5} km/j
              </span>{' '}
              &bull; Hujan{' '}
              <span className="font-mono tabular-nums">
                ± {weatherInfo?.monthlyRainfallMm ?? 165} mm/bln
              </span>
            </strong>
            {weatherInfo?.fertilizeAdvice && (
              <span className="block text-[11px] text-gray-600 mt-0.5">
                Catatan cuaca: {weatherInfo.fertilizeAdvice}
              </span>
            )}
          </div>
        </div>
      </header>

      {/* ==================== HASIL DETEKSI SENSOR (7 PARAMETER) ==================== */}
      <section className="mb-5 page-break-inside-avoid">
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[#214D38] border-l-4 border-[#214D38] pl-2">
            1. Hasil Pengujian Sensor Tanah (ESP32)
          </h2>
          {fertility && (
            <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-gray-100 border border-gray-300 text-gray-800">
              Skor Kesuburan: {fertility.score}/100 ({fertility.label})
            </span>
          )}
        </div>

        <table className="w-full text-xs border border-gray-300 border-collapse mb-1">
          <thead>
            <tr className="bg-gray-100 text-gray-700">
              <th className="border border-gray-300 p-2 text-left">Parameter</th>
              <th className="border border-gray-300 p-2 text-center">Nilai Terukur</th>
              <th className="border border-gray-300 p-2 text-center">Status Agronomi</th>
              <th className="border border-gray-300 p-2 text-left">Rentang Ideal Pertanian</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border border-gray-300 p-2 font-medium">Kelembaban Tanah</td>
              <td className="border border-gray-300 p-2 text-center font-mono tabular-nums font-bold text-gray-900">{soilData.moisture}%</td>
              <td className="border border-gray-300 p-2 text-center font-medium">{getMoistureStatus(soilData.moisture)}</td>
              <td className="border border-gray-300 p-2 font-mono text-gray-600">55% – 75%</td>
            </tr>
            <tr>
              <td className="border border-gray-300 p-2 font-medium">Suhu Tanah</td>
              <td className="border border-gray-300 p-2 text-center font-mono tabular-nums font-bold text-gray-900">{soilData.temperature}°C</td>
              <td className="border border-gray-300 p-2 text-center font-medium">{getTempStatus(soilData.temperature)}</td>
              <td className="border border-gray-300 p-2 font-mono text-gray-600">22°C – 30°C</td>
            </tr>
            <tr>
              <td className="border border-gray-300 p-2 font-medium">Derajat Keasaman (pH)</td>
              <td className="border border-gray-300 p-2 text-center font-mono tabular-nums font-bold text-gray-900">{soilData.ph.toFixed(1)}</td>
              <td className="border border-gray-300 p-2 text-center font-medium">{getPhStatus(soilData.ph)}</td>
              <td className="border border-gray-300 p-2 font-mono text-gray-600">6.0 – 7.0</td>
            </tr>
            <tr>
              <td className="border border-gray-300 p-2 font-medium">Kadar Pupuk / EC</td>
              <td className="border border-gray-300 p-2 text-center font-mono tabular-nums font-bold text-gray-900">{soilData.ec.toFixed(1)} mS/cm</td>
              <td className="border border-gray-300 p-2 text-center font-medium">{getEcStatus(soilData.ec)}</td>
              <td className="border border-gray-300 p-2 font-mono text-gray-600">0.8 – 1.6 mS/cm</td>
            </tr>
            <tr>
              <td className="border border-gray-300 p-2 font-medium">Nitrogen (N)</td>
              <td className="border border-gray-300 p-2 text-center font-mono tabular-nums font-bold text-gray-900">{soilData.nitrogen} / 50</td>
              <td className="border border-gray-300 p-2 text-center font-medium">{getNPKStatus(soilData.nitrogen)}</td>
              <td className="border border-gray-300 p-2 font-mono text-gray-600">25 – 45</td>
            </tr>
            <tr>
              <td className="border border-gray-300 p-2 font-medium">Fosfor (P)</td>
              <td className="border border-gray-300 p-2 text-center font-mono tabular-nums font-bold text-gray-900">{soilData.phosphorus} / 50</td>
              <td className="border border-gray-300 p-2 text-center font-medium">{getNPKStatus(soilData.phosphorus)}</td>
              <td className="border border-gray-300 p-2 font-mono text-gray-600">25 – 42</td>
            </tr>
            <tr>
              <td className="border border-gray-300 p-2 font-medium">Kalium (K)</td>
              <td className="border border-gray-300 p-2 text-center font-mono tabular-nums font-bold text-gray-900">{soilData.potassium} / 50</td>
              <td className="border border-gray-300 p-2 text-center font-medium">{getNPKStatus(soilData.potassium)}</td>
              <td className="border border-gray-300 p-2 font-mono text-gray-600">30 – 48</td>
            </tr>
          </tbody>
        </table>
      </section>

      {/* ==================== ANALISIS HARA & TAKARAN PUPUK ==================== */}
      <section className="mb-5 page-break-inside-avoid">
        <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[#214D38] border-l-4 border-[#214D38] pl-2 mb-2">
          2. Analisis Unsur Hara & Takaran Pupuk (Luas: {fieldArea.toLocaleString('id')} m²)
        </h2>

        <div className="border border-gray-300 rounded p-3 bg-gray-50 text-xs">
          {fertility && fertility.recommendations.length > 0 ? (
            <div className="space-y-2">
              {fertility.recommendations.map((rec, idx) => (
                <div key={idx} className="flex items-start gap-2 border-b border-gray-200 pb-2 last:border-b-0 last:pb-0">
                  <span className={`font-bold px-2 py-0.5 rounded text-[10px] shrink-0 ${rec.type === 'tambah' ? 'bg-green-100 text-green-900 border border-green-300' : 'bg-red-100 text-red-900 border border-red-300'
                    }`}>
                    {rec.type === 'tambah' ? 'PERLU DITAMBAH' : 'TUNDA / STOP'}
                  </span>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">
                      {rec.type === 'tambah' ? (
                        <>Berikan pupuk <u>{rec.fertilizer} sebanyak <span className="font-mono tabular-nums">{rec.amountKg} kg</span></u></>
                      ) : (
                        <>Tunda aplikasi pupuk <u>{rec.fertilizer} (<span className="font-mono">0 kg</span>)</u></>
                      )}
                    </p>
                    <p className="text-gray-600 mt-0.5">{rec.reason}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-700 font-medium">
              ✓ Kondisi unsur hara makro (NPK) sudah seimbang. Tidak diperlukan penambahan pupuk kimia saat ini. Pertahankan aerasi tanah dan jaga kelembaban dengan penyiraman teratur.
            </p>
          )}
        </div>
      </section>

      {/* ==================== REKOMENDASI TANAMAN ==================== */}
      <section className="mb-5">
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[#214D38] border-l-4 border-[#214D38] pl-2">
            3. Rekomendasi Tanaman Terpilih ({displayCrops.length} Komoditas Teratas)
          </h2>
          <span className="text-xs text-gray-500">
            {isPro ? 'Semua Komoditas Pro Terbuka' : 'Tersedia 2 dari 22 Komoditas (Free Tier)'}
          </span>
        </div>

        <div className="space-y-4">
          {displayCrops.map((rec, index) => {
            const crop = rec.crop;
            return (
              <div
                key={crop.slug}
                className="border border-gray-300 rounded p-3 bg-white text-xs page-break-inside-avoid"
              >
                {/* Header Tanaman */}
                <div className="flex items-center justify-between border-b border-gray-200 pb-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-base">{crop.emoji}</span>
                    <strong className="font-display text-sm font-bold text-gray-900">
                      {index + 1}. {crop.name}
                    </strong>
                    <span className="text-gray-500">({crop.season})</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono tabular-nums font-bold text-[#214D38] bg-[#214D38]/10 border border-[#214D38]/30 px-2 py-0.5 rounded text-[11px]">
                      Tingkat Cocok: {rec.matchScore}%
                    </span>
                    <span className="text-gray-600">Masa Panen: <span className="font-mono">{crop.harvestDays}</span></span>
                  </div>
                </div>

                {/* Alasan Sensor */}
                <div className="mb-2 bg-gray-50 p-2 rounded border border-gray-200">
                  <span className="font-semibold text-primary">Alasan Sensor: </span>
                  <span className="text-gray-800">{crop.whyMatch}</span>
                </div>

                {/* Jadwal Ringkas & Hama */}
                <div className="grid grid-cols-2 gap-3 mb-2">
                  {/* Jadwal Tanam */}
                  <div>
                    <span className="font-bold text-gray-700 block mb-1">Jadwal Tanam Bertahap:</span>
                    <ul className="list-disc list-inside space-y-0.5 text-gray-600">
                      {crop.phases.map((phase, pIdx) => (
                        <li key={pIdx}>
                          <strong className="text-gray-800">{phase.name}</strong> ({phase.duration}): {phase.description}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Potensi Hama & Gejala */}
                  <div>
                    <span className="font-bold text-gray-700 block mb-1">Potensi Hama & Gejala Fisik:</span>
                    <ul className="list-disc list-inside space-y-0.5 text-gray-600">
                      {crop.pests.map((pest, hIdx) => (
                        <li key={hIdx}>
                          <strong className="text-gray-800">{pest.name}</strong> [{pest.riskLevel}]: {pest.symptoms}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Pencegahan & Pengendalian */}
                <div className="border-t border-gray-200 pt-2 text-gray-700">
                  <span className="font-bold text-gray-800">Panduan Perlindungan Tanaman: </span>
                  <span><strong>Alami:</strong> {crop.prevention.natural} | </span>
                  <span><strong>Perangkap:</strong> {crop.prevention.trap} | </span>
                  <span><strong>Pestisida Anjuran:</strong> {crop.prevention.pesticide}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ==================== FOOTER LAPORAN ==================== */}
      <footer className="mt-6 pt-3 border-t-2 border-gray-300 text-center text-xs text-gray-500 page-break-inside-avoid">
        <p className="font-semibold text-gray-700">
          Dianalisis oleh model AI Random Forest (22 komoditas, akurasi uji 99,55%).
        </p>
        <p className="mt-1 text-[10px] text-gray-400">
          Laporan resmi hasil cek tanah Agridose AI • Berlaku untuk 1 sesi pengecekan aktif • © 2026 Agridose AI
        </p>
      </footer>
    </div>
  );
}
