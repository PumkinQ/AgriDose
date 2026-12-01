'use client';

import { useState, useEffect } from 'react';
import { useApp } from '@/lib/context/AppContext';
import { SoilData } from '@/lib/types';

interface ScanModalProps {
  onClose: () => void;
  onComplete: () => void;
}

const TOTAL_DURATION = 6000; // 6 seconds
const STEPS = [
  { label: 'Suhu & Kelembaban terbaca', done: false },
  { label: 'pH & Kadar Pupuk terbaca', done: false },
  { label: 'Membaca Nitrogen, Fosfor & Kalium (NPK)...', done: false },
];

export default function ScanModal({ onClose, onComplete }: ScanModalProps) {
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

      // Update sample counter
      if (pct >= 33) setSample(2);
      if (pct >= 66) setSample(3);

      // Update step checkmarks
      setStepsDone([
        pct >= 25,
        pct >= 50,
        pct >= 85,
      ]);

      if (pct >= 100) {
        clearInterval(interval);
        // Generate new soil data with slight variation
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
        setSoilData({
          ...newData,
          moisture: Math.round(newData.moisture * 10) / 10,
          temperature: Math.round(newData.temperature * 10) / 10,
          ph: Math.round(newData.ph * 10) / 10,
          ec: Math.round(newData.ec * 10) / 10,
          nitrogen: Math.round(newData.nitrogen),
          phosphorus: Math.round(newData.phosphorus),
          potassium: Math.round(newData.potassium),
        });
        setIsDone(true);
        setTimeout(() => onComplete(), 800);
      }
    }, 50);

    return () => clearInterval(interval);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cancelled]);

  const circumference = 408.41;
  const offset = circumference - (progress / 100) * circumference;

  if (cancelled) {
    return (
      <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex flex-col justify-end">
        <div className="bg-white rounded-t-xl border-t border-[#303B34]/15 px-6 pt-4 pb-8 text-center">
          <div className="w-10 h-1 bg-[#303B34]/20 rounded-full mx-auto mb-4"></div>
          <p className="font-display text-[17px] font-bold text-[#303B34] mb-4">Pengecekan Dibatalkan</p>
          <button onClick={onClose} className="w-full h-[50px] rounded-lg border border-[#303B34]/15 bg-[#F3EEDF]/60 text-[#303B34] text-[15px] font-semibold flex items-center justify-center gap-2">
            <span className="material-symbols-outlined text-[20px]">close</span>
            <span>Tutup</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex flex-col justify-end sm:justify-center sm:items-center sm:p-4">
      <div className="flex flex-col w-full sm:max-w-md relative">
        <div className="w-full bg-white rounded-t-xl sm:rounded-xl border border-[#303B34]/15 px-6 pt-3 pb-7 flex flex-col text-center relative z-20">
          {/* Drag handle */}
          <div className="w-10 h-1 bg-[#303B34]/20 rounded-full mx-auto mb-4 sm:hidden"></div>

          {/* ESP32 Status indicator */}
          <div className="text-[#214D38] px-3 py-1 border border-[#303B34]/15 rounded inline-flex items-center gap-2 mx-auto mb-3">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#91AA82] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#214D38]"></span>
            </span>
            <span className="text-[12px] font-semibold">Alat Sensor ESP32 Terhubung</span>
          </div>

          <h2 className="font-display text-[22px] font-bold text-[#303B34] mb-1">
            {isDone ? 'Pengecekan Selesai!' : 'Sedang Membaca Tanah...'}
          </h2>
          <p className="text-[13px] text-[#303B34]/70 max-w-[280px] mx-auto">
            {isDone ? 'Data tanah berhasil diperbarui.' : 'Mohon jaga posisi probe tetap stabil selama proses pembacaan.'}
          </p>

          {/* Circular progress */}
          <div className="relative w-40 h-40 my-4 flex items-center justify-center mx-auto">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 160 160">
              <circle className="text-[#F3EEDF]" cx="80" cy="80" fill="transparent" r="65" stroke="currentColor" strokeWidth="10"></circle>
              <circle
                className="text-[#214D38] transition-all duration-300 ease-out"
                cx="80" cy="80" fill="transparent" r="65"
                stroke="currentColor"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                strokeLinecap="round"
                strokeWidth="10"
              ></circle>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="material-symbols-outlined text-[20px] text-[#214D38] mb-1">{isDone ? 'check_circle' : 'sensors'}</span>
              <span className="font-mono tabular-nums text-[28px] font-bold text-[#303B34] tracking-tight leading-none">{progress}%</span>
              <span className="text-[10px] font-mono font-semibold text-[#303B34]/60 uppercase tracking-wider mt-1">Titik Aktif</span>
            </div>
          </div>

          {/* Step subtitle */}
          <div className="mb-4">
            <div className="text-[15px] font-semibold text-[#303B34]">
              Mengambil data ke-<span className="font-mono tabular-nums">{sample}</span> dari <span className="font-mono">3</span> titik
            </div>
            <p className="text-[13px] text-[#303B34]/70 mt-0.5">Mohon jangan cabut ujung alat dulu.</p>
          </div>

          {/* Telemetry checklist */}
          <div className="w-full border border-[#303B34]/12 rounded-lg text-left mb-3 divide-y divide-[#303B34]/10">
            {STEPS.map((step, i) => (
              <div key={i} className="px-3.5 py-2.5 flex items-center gap-2.5">
                <span className={`material-symbols-outlined text-[18px] shrink-0 ${
                  stepsDone[i] ? 'text-[#214D38]' : 'text-[#B58B58] animate-spin'
                }`}>
                  {stepsDone[i] ? 'check_circle' : 'sync'}
                </span>
                <span className={`text-[13px] font-medium ${stepsDone[i] ? 'text-[#303B34]' : 'text-[#704E22]'}`}>
                  {step.label}
                </span>
              </div>
            ))}
          </div>

          {/* Tip */}
          <div className="w-full py-2 px-3 rounded-lg bg-[#F3EEDF]/70 border border-[#303B34]/10 flex items-center gap-2 mb-4 text-left">
            <span className="material-symbols-outlined text-[#214D38] text-[17px] shrink-0">lightbulb</span>
            <span className="text-[12px] text-[#303B34]/80">Pastikan besi sensor menancap penuh di tanah yang agak lembab.</span>
          </div>

          {/* Cancel button */}
          <button
            onClick={() => setCancelled(true)}
            className="w-full h-[50px] min-h-[50px] rounded-lg border border-[#303B34]/15 bg-[#F3EEDF]/60 hover:bg-[#F3EEDF] text-[#303B34] text-[15px] font-semibold flex items-center justify-center gap-2 transition-colors active:scale-[0.98]"
          >
            <span className="material-symbols-outlined text-[19px]">close</span>
            <span>Batalkan Pengecekan</span>
          </button>
        </div>
      </div>
    </div>
  );
}
