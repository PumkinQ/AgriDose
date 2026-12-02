'use client';

import { useState } from 'react';
import { SoilData } from '@/lib/types';

interface ManualSoilModalProps {
  landName: string;
  initialData: SoilData;
  onSave: (data: SoilData) => void;
  onClose: () => void;
}

export default function ManualSoilModal({
  landName,
  initialData,
  onSave,
  onClose,
}: ManualSoilModalProps) {
  const [nitrogen, setNitrogen] = useState(String(initialData.nitrogen));
  const [phosphorus, setPhosphorus] = useState(String(initialData.phosphorus));
  const [potassium, setPotassium] = useState(String(initialData.potassium));
  const [ph, setPh] = useState(String(initialData.ph));
  const [moisture, setMoisture] = useState(String(initialData.moisture));
  const [temperature, setTemperature] = useState(String(initialData.temperature));
  const [ec, setEc] = useState(String(initialData.ec));

  const clampNum = (val: string, min: number, max: number, fallback: number, decimals = 0) => {
    const parsed = parseFloat(val);
    if (Number.isNaN(parsed)) return fallback;
    const bounded = Math.max(min, Math.min(max, parsed));
    const factor = Math.pow(10, decimals);
    return Math.round(bounded * factor) / factor;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: SoilData = {
      nitrogen: clampNum(nitrogen, 0, 50, initialData.nitrogen, 0),
      phosphorus: clampNum(phosphorus, 0, 50, initialData.phosphorus, 0),
      potassium: clampNum(potassium, 0, 50, initialData.potassium, 0),
      ph: clampNum(ph, 4.0, 9.0, initialData.ph, 1),
      moisture: clampNum(moisture, 20, 95, initialData.moisture, 1),
      temperature: clampNum(temperature, 15, 45, initialData.temperature, 1),
      ec: clampNum(ec, 0.1, 5.0, initialData.ec, 1),
      timestamp: new Date().toISOString(),
    };
    onSave(updated);
  };

  const inputClass =
    'w-full h-11 px-3.5 rounded-xl bg-[#F5F7F5] border border-transparent focus:border-[#1B4332]/40 focus:bg-white font-mono tabular-nums text-[15px] font-semibold text-[#173326] outline-none transition-colors';

  return (
    <div
      className="fixed inset-0 z-50 bg-[#153226]/55 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4 print:hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="manual-soil-modal-title"
    >
      <div className="bg-white rounded-t-2xl sm:rounded-2xl border border-[#153226]/10 shadow-2xl w-full sm:max-w-lg max-h-[92vh] overflow-y-auto p-6">
        <div className="flex items-start justify-between gap-3 pb-4 mb-4 border-b border-[#153226]/10">
          <div>
            <span className="inline-block font-mono text-[11px] uppercase tracking-wider text-[#1B4332] font-semibold">
              Input Data Tanah Manual
            </span>
            <h2
              id="manual-soil-modal-title"
              className="text-lg font-semibold text-[#173326] mt-0.5"
            >
              {landName}
            </h2>
            <p className="text-xs text-[#2A342E]/70 mt-0.5">
              Masukkan 7 parameter unsur hara tanah dari hasil ukur kertas pH atau catatan lapangan.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup form input manual"
            className="w-9 h-9 rounded-xl bg-[#F5F7F5] hover:bg-[#EAECE8] text-[#173326] flex items-center justify-center shrink-0 transition-colors"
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

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="manual-n" className="block text-xs font-medium text-[#2A342E]/80 mb-1">
                Nitrogen / N (0–50)
              </label>
              <input
                id="manual-n"
                type="number"
                min={0}
                max={50}
                step={1}
                value={nitrogen}
                onChange={(e) => setNitrogen(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="manual-p" className="block text-xs font-medium text-[#2A342E]/80 mb-1">
                Fosfor / P (0–50)
              </label>
              <input
                id="manual-p"
                type="number"
                min={0}
                max={50}
                step={1}
                value={phosphorus}
                onChange={(e) => setPhosphorus(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="manual-k" className="block text-xs font-medium text-[#2A342E]/80 mb-1">
                Kalium / K (0–50)
              </label>
              <input
                id="manual-k"
                type="number"
                min={0}
                max={50}
                step={1}
                value={potassium}
                onChange={(e) => setPotassium(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="manual-ph" className="block text-xs font-medium text-[#2A342E]/80 mb-1">
                Derajat pH (4.0–9.0)
              </label>
              <input
                id="manual-ph"
                type="number"
                min={4.0}
                max={9.0}
                step={0.1}
                value={ph}
                onChange={(e) => setPh(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="manual-moisture"
                className="block text-xs font-medium text-[#2A342E]/80 mb-1"
              >
                Kelembaban (%)
              </label>
              <input
                id="manual-moisture"
                type="number"
                min={20}
                max={95}
                step={1}
                value={moisture}
                onChange={(e) => setMoisture(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="manual-temp"
                className="block text-xs font-medium text-[#2A342E]/80 mb-1"
              >
                Suhu Tanah (°C)
              </label>
              <input
                id="manual-temp"
                type="number"
                min={15}
                max={45}
                step={0.5}
                value={temperature}
                onChange={(e) => setTemperature(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="manual-ec" className="block text-xs font-medium text-[#2A342E]/80 mb-1">
                Kadar Pupuk / EC (mS/cm)
              </label>
              <input
                id="manual-ec"
                type="number"
                min={0.1}
                max={5.0}
                step={0.1}
                value={ec}
                onChange={(e) => setEc(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="h-11 px-5 rounded-xl border border-[#153226]/20 bg-white hover:bg-[#F5F7F5] text-sm font-medium text-[#173326] transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              className="flex-1 h-11 px-5 rounded-xl bg-[#1B4332] hover:bg-[#153226] text-white text-sm font-semibold transition-colors"
            >
              Simpan Data &amp; Analisis Lahan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
