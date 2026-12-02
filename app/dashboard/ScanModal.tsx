'use client';

import { useState, useEffect } from 'react';
import { useApp } from '@/lib/context/AppContext';
import { SoilData } from '@/lib/types';

interface ScanModalProps {
  landName?: string;
  onClose: () => void;
  onComplete: (scannedData?: SoilData) => void;
}

const TOTAL_DURATION = 6000; // 6 detik
const STEPS = [
  { label: 'Suhu & Kelembaban terbaca' },
  { label: 'pH & Kadar Pupuk terbaca' },
  { label: 'Membaca Nitrogen, Fosfor & Kalium (NPK)...' },
];

export default function ScanModal({ landName, onClose, onComplete }: ScanModalProps) {
  const { soilData, setSoilData } = useApp();
  const [progress, setProgress] = useState(0);
  const [sample, setSample] = useState(1);
  const [stepsDone, setStepsDone] = useState([false, false, false]);
  const [isDone, setIsDone] = useState(false);
  const [cancelled, setCancelled] = useState(false);

  useEffect(() => {
    if (cancelled) return;

    const startTime = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min(100, Math.round((elapsed / TOTAL_DURATION) * 100));
      setProgress(pct);

      if (pct >= 33) setSample(2);
      if (pct >= 66) setSample(3);

      setStepsDone([pct >= 25, pct >= 50, pct >= 85]);

      if (pct >= 100) {
        clearInterval(interval);
        const variation = () => (Math.random() - 0.5) * 4;
        const newData: SoilData = {
          moisture: Math.max(20, Math.min(95, soilData.moisture + variation())),
          temperature: Math.max(15, Math.min(45, soilData.temperature + variation() * 0.5)),
          ph: Math.max(4.0, Math.min(9.0, soilData.ph + (Math.random() - 0.5) * 0.2)),
          ec: Math.max(0.1, Math.min(5.0, soilData.ec + (Math.random() - 0.5) * 0.1)),
          nitrogen: Math.max(0, Math.min(50, soilData.nitrogen + variation())),
          phosphorus: Math.max(0, Math.min(50, soilData.phosphorus + variation())),
          potassium: Math.max(0, Math.min(50, soilData.potassium + variation())),
          timestamp: new Date().toISOString(),
        };
        const finalData: SoilData = {
          ...newData,
          moisture: Math.round(newData.moisture * 10) / 10,
          temperature: Math.round(newData.temperature * 10) / 10,
          ph: Math.round(newData.ph * 10) / 10,
          ec: Math.round(newData.ec * 10) / 10,
          nitrogen: Math.round(newData.nitrogen),
          phosphorus: Math.round(newData.phosphorus),
          potassium: Math.round(newData.potassium),
        };
        setSoilData(finalData);
        setIsDone(true);
        setTimeout(() => onComplete(finalData), 800);
      }
    }, 50);

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cancelled]);

  const circumference = 408.41;
  const offset = circumference - (progress / 100) * circumference;

  if (cancelled) {
    return (
      <div className="fixed inset-0 z-50 bg-[#153226]/55 backdrop-blur-sm flex flex-col justify-end sm:justify-center sm:items-center sm:p-4">
        <div className="bg-white rounded-t-2xl sm:rounded-2xl border border-[#153226]/8 shadow-[0_12px_40px_rgba(21,50,38,0.12)] px-6 pt-4 pb-8 text-center w-full sm:max-w-md">
          <div className="w-10 h-1 bg-[#153226]/20 rounded-full mx-auto mb-4 sm:hidden" />
          <p className="text-[18px] font-semibold text-[#153226] mb-4">Pengecekan Dibatalkan</p>
          <button
            type="button"
            onClick={onClose}
            className="w-full h-12 rounded-xl border border-[#153226]/15 bg-white hover:bg-[#F5F7F5] text-[#153226] text-[15px] font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <span>Tutup</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-[#153226]/55 backdrop-blur-sm flex flex-col justify-end sm:justify-center sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="scan-modal-title"
    >
      <div className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl border border-[#153226]/8 shadow-[0_12px_40px_rgba(21,50,38,0.12)] px-6 pt-4 pb-7 flex flex-col text-center">
        <div className="w-10 h-1 bg-[#153226]/20 rounded-full mx-auto mb-4 sm:hidden" />

        {/* ESP32 Status Pill */}
        <div className="text-[#153226] px-3.5 py-1 border border-[#153226]/10 bg-[#F5F7F5] rounded-full inline-flex items-center gap-2 mx-auto mb-3">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#A8D663] opacity-80" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#214D38]" />
          </span>
          <span className="text-xs font-medium">
            {landName ? `Besi Sensor ESP32 • ${landName}` : 'Besi Sensor ESP32 Terhubung'}
          </span>
        </div>

        <h2 id="scan-modal-title" className="text-[22px] font-semibold text-[#153226] tracking-tight mb-1">
          {isDone ? 'Pengecekan Lahan Selesai' : 'Sedang Membaca Tanah...'}
        </h2>
        <p className="text-[14px] text-[#153226]/70 max-w-[300px] mx-auto">
          {isDone
            ? `Data tanah ${landName ? `"${landName}" ` : ''}dan rekomendasi AI berhasil diperbarui.`
            : 'Mohon jaga posisi besi sensor tetap stabil selama proses pembacaan.'}
        </p>

        {/* Circular Progress Gauge */}
        <div className="relative w-40 h-40 my-4 flex items-center justify-center mx-auto">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 160 160">
            <circle
              cx="80"
              cy="80"
              r="65"
              fill="transparent"
              stroke="#E9EEEB"
              strokeWidth="11"
            />
            <circle
              cx="80"
              cy="80"
              r="65"
              fill="transparent"
              stroke={isDone ? '#A8D663' : '#153226'}
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              strokeLinecap="round"
              strokeWidth="11"
              className="transition-all duration-300 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span
              className={`font-mono tabular-nums text-[30px] font-bold tracking-tight leading-none ${
                isDone ? 'text-[#1B4332]' : 'text-[#153226]'
              }`}
            >
              {progress}%
            </span>
            <span className="text-[11px] font-mono font-medium text-[#153226]/60 uppercase tracking-wider mt-1.5">
              {isDone ? 'Selesai' : 'Titik Aktif'}
            </span>
          </div>
        </div>

        {/* Sample Counter */}
        <div className="mb-4">
          <div className="text-[15px] font-semibold text-[#153226]">
            Mengambil data ke-<span className="font-mono tabular-nums">{sample}</span> dari{' '}
            <span className="font-mono">3</span> titik
          </div>
          <p className="text-[13px] text-[#153226]/65 mt-0.5">Mohon jangan cabut ujung alat dulu.</p>
        </div>

        {/* Telemetry Checklist */}
        <div className="w-full border border-[#153226]/10 rounded-xl text-left mb-3 divide-y divide-[#153226]/10 overflow-hidden">
          {STEPS.map((step, i) => (
            <div key={i} className="px-3.5 py-2.5 flex items-center gap-2.5 bg-white">
              {stepsDone[i] ? (
                <svg
                  className="w-4 h-4 text-[#1B4332] shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M20 6L9 17l-5-5" />
                </svg>
              ) : (
                <svg
                  className="w-4 h-4 text-[#1B4332] shrink-0 animate-spin"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                </svg>
              )}
              <span
                className={`text-[14px] ${
                  stepsDone[i] ? 'text-[#153226] font-semibold' : 'text-[#153226]/75 font-medium'
                }`}
              >
                {step.label}
              </span>
            </div>
          ))}
        </div>

        {/* Tip */}
        <div className="w-full py-2.5 px-3.5 rounded-xl bg-[#F5F7F5] border border-[#153226]/8 text-left mb-4">
          <span className="text-[13px] text-[#153226]/80">
            Pastikan besi sensor menancap penuh di tanah yang agak lembab.
          </span>
        </div>

        {/* Cancel Button */}
        <button
          type="button"
          onClick={() => setCancelled(true)}
          className="w-full h-12 rounded-xl border border-[#153226]/15 bg-white hover:bg-[#F5F7F5] text-[#153226] text-[15px] font-semibold flex items-center justify-center gap-2 transition-colors"
        >
          <span>Batalkan Pengecekan</span>
        </button>
      </div>
    </div>
  );
}
