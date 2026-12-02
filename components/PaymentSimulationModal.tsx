'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  PAYMENT_CHANNELS,
  PRICING_PLANS,
  ProTierId,
} from '@/lib/pricing-data';
import { useApp } from '@/lib/context/AppContext';

interface PaymentSimulationModalProps {
  initialTier: ProTierId;
  onClose: () => void;
  onSuccess?: (tier: ProTierId) => void;
  stayOnPageAfterSuccess?: boolean;
}

const PRO_PLANS = PRICING_PLANS.filter(
  (p): p is (typeof PRICING_PLANS)[number] & { id: ProTierId } =>
    p.id === 'PRO_RENT_IOT' || p.id === 'PRO_BUY_IOT'
);

export default function PaymentSimulationModal({
  initialTier,
  onClose,
  onSuccess,
  stayOnPageAfterSuccess = false,
}: PaymentSimulationModalProps) {
  const { activateProTier } = useApp();
  const [selectedTier, setSelectedTier] = useState<ProTierId>(initialTier);
  const [selectedChannel, setSelectedChannel] = useState<string>('qris');
  const [selectedBank, setSelectedBank] = useState<'BRI' | 'BCA' | 'Mandiri'>('BRI');
  const [processing, setProcessing] = useState(false);
  const [paid, setPaid] = useState(false);

  useEffect(() => {
    setSelectedTier(initialTier);
  }, [initialTier]);

  const activePlan = PRO_PLANS.find((p) => p.id === selectedTier) ?? PRO_PLANS[0];

  const handleConfirmPayment = async () => {
    setProcessing(true);
    await new Promise((r) => setTimeout(r, 900));
    activateProTier(selectedTier);
    setProcessing(false);
    setPaid(true);
    onSuccess?.(selectedTier);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#153226]/55 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4 print:hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-sim-title"
    >
      <div className="bg-white rounded-t-2xl sm:rounded-2xl border border-[#153226]/15 w-full sm:max-w-lg max-h-[92vh] overflow-y-auto p-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 pb-4 mb-4 border-b border-[#153226]/10">
          <div>
            <span className="inline-block font-mono text-[11px] uppercase tracking-wider text-[#214D38] font-semibold">
              Simulasi Pembayaran Mitra Pro
            </span>
            <h2
              id="payment-sim-title"
              className="text-xl font-semibold tracking-tight text-[#173326] mt-0.5"
            >
              {paid ? 'Mitra Pro Berhasil Diaktifkan' : activePlan.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal pembayaran"
            className="w-9 h-9 rounded-full bg-[#F4F6F3] hover:bg-[#EAECE8] text-[#173326] flex items-center justify-center transition-colors shrink-0"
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

        {paid ? (
          <div className="py-4 text-center">
            <div className="w-14 h-14 rounded-full bg-[#214D38]/10 border border-[#214D38]/25 text-[#214D38] flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-7 h-7"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M20 6L9 17l-5-5" />
              </svg>
            </div>
            <p className="text-[15px] text-[#2A342E] leading-relaxed max-w-sm mx-auto mb-2">
              Paket <span className="font-semibold text-[#173326]">{activePlan.title}</span> (
              <span className="font-mono tabular-nums font-semibold text-[#214D38]">
                {activePlan.priceDisplay}
              </span>
              ) aktif untuk sesi Anda.
            </p>
            <p className="text-sm text-[#2A342E]/70 mb-6">
              Seluruh 22 komoditas, kalkulator takaran pupuk (kg/m²), dan cetak Rapor Tanah A4 penuh telah terbuka.
            </p>
            <div className="flex flex-col sm:flex-row gap-2.5">
              {stayOnPageAfterSuccess ? (
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 h-12 rounded-full bg-[#1B2B23] hover:bg-[#214D38] text-white text-sm font-medium transition-colors"
                >
                  Lanjutkan di Halaman Ini
                </button>
              ) : (
                <Link
                  href="/dashboard"
                  onClick={onClose}
                  className="flex-1 h-12 rounded-full bg-[#1B2B23] hover:bg-[#214D38] text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors"
                >
                  <span>Buka Dashboard Pro</span>
                  <span aria-hidden="true">&rarr;</span>
                </Link>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* Pilih Paket Mitra Pro */}
            <div className="mb-5">
              <span className="text-xs font-medium text-[#2A342E]/70 block mb-2">
                Pilih Skema Mitra Pro
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {PRO_PLANS.map((plan) => {
                  const active = plan.id === selectedTier;
                  return (
                    <button
                      key={plan.id}
                      type="button"
                      onClick={() => setSelectedTier(plan.id)}
                      className={`text-left rounded-xl p-3.5 border transition-colors ${
                        active
                          ? plan.id === 'PRO_BUY_IOT'
                            ? 'border-2 border-[#B58B58] bg-[#B58B58]/8'
                            : 'border-2 border-[#214D38] bg-[#214D38]/5'
                          : 'border-[#2A342E]/15 bg-white hover:bg-[#F7F6F2]'
                      }`}
                    >
                      <div className="text-sm font-semibold text-[#173326]">{plan.title}</div>
                      <div className="font-mono tabular-nums text-base font-bold text-[#214D38] mt-1">
                        {plan.priceDisplay}
                      </div>
                      <div className="text-xs text-[#2A342E]/65">{plan.periodDisplay}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Ringkasan Tagihan */}
            <div className="rounded-xl bg-[#F7F6F2] border border-[#2A342E]/10 p-4 mb-5 flex items-center justify-between gap-3">
              <div>
                <div className="text-xs text-[#2A342E]/65">Total Pembayaran</div>
                <div className="font-mono tabular-nums text-2xl font-bold text-[#173326]">
                  {activePlan.priceDisplay}
                </div>
                <div className="text-xs text-[#2A342E]/70 mt-0.5">
                  {activePlan.target} &bull; {activePlan.periodDisplay}
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-white border border-[#2A342E]/12 font-mono text-[11px] font-medium text-[#214D38] shrink-0">
                Midtrans Aman
              </span>
            </div>

            {/* Metode Pembayaran */}
            <div className="mb-5">
              <span className="text-xs font-medium text-[#2A342E]/70 block mb-2">
                Metode Pembayaran
              </span>
              <div className="space-y-2">
                {PAYMENT_CHANNELS.map((ch) => {
                  const isSel = selectedChannel === ch.id;
                  return (
                    <div key={ch.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedChannel(ch.id)}
                        className={`w-full text-left rounded-xl px-4 py-3 border flex items-center justify-between gap-3 transition-colors ${
                          isSel
                            ? 'border-[#214D38] bg-[#214D38]/5'
                            : 'border-[#2A342E]/12 bg-white hover:bg-[#F7F6F2]'
                        }`}
                      >
                        <div>
                          <div className="text-sm font-semibold text-[#173326]">{ch.name}</div>
                          <div className="text-xs text-[#2A342E]/65">{ch.detail}</div>
                        </div>
                        <span
                          className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                            isSel ? 'border-[#214D38]' : 'border-[#2A342E]/30'
                          }`}
                        >
                          {isSel && <span className="w-2 h-2 rounded-full bg-[#214D38]" />}
                        </span>
                      </button>

                      {/* Sub-opsi bank untuk Virtual Account */}
                      {isSel && ch.category === 'va' && (
                        <div className="mt-2 ml-2 flex flex-wrap gap-2">
                          {(['BRI', 'BCA', 'Mandiri'] as const).map((bank) => (
                            <button
                              key={bank}
                              type="button"
                              onClick={() => setSelectedBank(bank)}
                              className={`px-3 py-1 rounded-full text-xs font-mono font-semibold border transition-colors ${
                                selectedBank === bank
                                  ? 'bg-[#1B2B23] text-white border-[#1B2B23]'
                                  : 'bg-white text-[#2A342E] border-[#2A342E]/20 hover:bg-[#F7F6F2]'
                              }`}
                            >
                              VA {bank}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Detail Referensi Simulasi */}
            <div className="rounded-xl border border-dashed border-[#2A342E]/20 p-3.5 mb-5 text-xs text-[#2A342E]/75">
              {selectedChannel === 'qris' && (
                <span>
                  Kode QRIS Midtrans siap dipindai setelah konfirmasi. Aktivasi otomatis begitu pembayaran terverifikasi.
                </span>
              )}
              {selectedChannel === 'va' && (
                <span>
                  Nomor Virtual Account <strong className="text-[#173326]">{selectedBank}</strong>:{' '}
                  <span className="font-mono tabular-nums font-semibold text-[#173326]">
                    8801 4920 0018 7731
                  </span>{' '}
                  (simulasi).
                </span>
              )}
              {selectedChannel === 'ewallet' && (
                <span>
                  Pembayaran instan GoPay / DANA via Midtrans dengan notifikasi langsung di ponsel.
                </span>
              )}
              {selectedChannel === 'kolektif' && (
                <span>
                  Tagihan resmi diterbitkan untuk bendahara BUMDes, Gapoktan, atau Kelompok Tani.
                </span>
              )}
            </div>

            {/* Tombol Konfirmasi */}
            <button
              type="button"
              onClick={handleConfirmPayment}
              disabled={processing}
              className="w-full h-12 rounded-full bg-[#1B2B23] hover:bg-[#214D38] text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
            >
              {processing ? (
                <span>Memverifikasi Pembayaran...</span>
              ) : (
                <>
                  <span>Konfirmasi &amp; Aktifkan Mitra Pro</span>
                  <span aria-hidden="true">&rarr;</span>
                </>
              )}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
