'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ADDON_SERVICES,
  B2B_PARTNERSHIP_NOTE,
  PAYMENT_CHANNELS,
  PRICING_PLANS,
  PricingPlan,
  ProTierId,
} from '@/lib/pricing-data';
import PaymentSimulationModal from './PaymentSimulationModal';
import Reveal from './Reveal';

interface PricingPackagesSectionProps {
  mode: 'landing' | 'pricing';
  userPlan?: 'free' | 'pro';
  activeProTier?: ProTierId;
  stayOnPageAfterSuccess?: boolean;
}

function getCardBorderClass(plan: PricingPlan, mode: 'landing' | 'pricing'): string {
  if (plan.id === 'PRO_RENT_IOT') {
    return mode === 'pricing'
      ? 'border-2 border-[#214D38] shadow-[0_8px_30px_rgba(21,50,38,0.05)]'
      : 'border-2 border-[#214D38]';
  }
  if (plan.id === 'PRO_BUY_IOT') {
    return mode === 'pricing'
      ? 'border-2 border-[#B58B58] shadow-[0_8px_30px_rgba(21,50,38,0.04)]'
      : 'border-2 border-[#B58B58]';
  }
  return mode === 'pricing'
    ? 'border border-[#153226]/8 shadow-[0_8px_30px_rgba(21,50,38,0.04)]'
    : 'border border-[#2A342E]/12';
}

function getButtonClass(plan: PricingPlan, mode: 'landing' | 'pricing'): string {
  if (plan.id === 'PRO_RENT_IOT') {
    return mode === 'pricing'
      ? 'bg-[#1B4332] hover:bg-[#153226] text-white'
      : 'bg-[#1B2B23] hover:bg-[#214D38] text-white';
  }
  if (plan.id === 'PRO_BUY_IOT') {
    return 'bg-[#B58B58] hover:bg-[#9c7546] text-white';
  }
  return mode === 'pricing'
    ? 'border border-[#153226]/15 bg-[#F5F7F5] hover:bg-[#EAECE8] text-[#173326]'
    : 'border border-[#2A342E]/20 bg-[#F7F6F2] hover:bg-[#F3EEDF] text-[#173326]';
}

export default function PricingPackagesSection({
  mode,
  userPlan = 'free',
  activeProTier,
  stayOnPageAfterSuccess = false,
}: PricingPackagesSectionProps) {
  const [modalTier, setModalTier] = useState<ProTierId | null>(null);

  const isPro = userPlan === 'pro';

  return (
    <>
      {/* 1. Tiga Kartu Paket Utama */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-7xl mx-auto items-stretch">
        {PRICING_PLANS.map((plan, idx) => {
          const isCurrentPlan =
            (plan.id === 'FREE' && !isPro && mode === 'pricing') ||
            (isPro && mode === 'pricing' && activeProTier === plan.id);

          return (
            <Reveal key={plan.id} delay={idx * 100} className="h-full">
              <div
                className={`bg-white rounded-2xl p-7 flex flex-col h-full ${getCardBorderClass(plan, mode)}`}
              >
              {/* Header Kartu & Label */}
              <div className="flex items-start justify-between gap-2 mb-2">
                <h3 className="text-xl font-semibold tracking-tight text-[#173326]">
                  {plan.title}
                </h3>
                {plan.id === 'PRO_RENT_IOT' && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#214D38] text-white text-xs font-medium shrink-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#A8D663]" aria-hidden="true" />
                    {plan.badge}
                  </span>
                )}
                {plan.id === 'PRO_BUY_IOT' && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#B58B58]/15 border border-[#B58B58]/40 text-[#704E22] text-xs font-medium shrink-0">
                    {plan.badge}
                  </span>
                )}
                {plan.id === 'FREE' && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-mono font-medium text-[#214D38] shrink-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#214D38]" aria-hidden="true" />
                    {plan.badge}
                  </span>
                )}
              </div>

              {/* Target Pengguna */}
              <p className="text-sm text-[#2A342E]/75 mb-5">
                Target: <span className="font-medium text-[#173326]">{plan.target}</span>
              </p>

              {/* Harga */}
              <div className="border-y border-[#2A342E]/12 py-5 mb-6">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <span
                    className={`font-mono tabular-nums text-3xl font-semibold tracking-tight ${
                      plan.id === 'PRO_RENT_IOT'
                        ? 'text-[#214D38]'
                        : plan.id === 'PRO_BUY_IOT'
                          ? 'text-[#704E22]'
                          : 'text-[#173326]'
                    }`}
                  >
                    {plan.priceDisplay}
                  </span>
                  <span className="text-sm text-[#2A342E]/65">{plan.periodDisplay}</span>
                </div>
              </div>

              {/* Daftar Fitur */}
              <ul className="space-y-3 mb-6 flex-1 text-sm text-[#2A342E]">
                {plan.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <svg
                      className="w-4 h-4 text-[#214D38] mt-0.5 shrink-0"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M20 6L9 17l-5-5" />
                    </svg>
                    <span className="leading-snug">{feat}</span>
                  </li>
                ))}
              </ul>

              {/* Catatan Batas Khusus Paket Gratis */}
              {plan.limitNote && (
                <div className="rounded-xl bg-[#F7F6F2] border border-[#2A342E]/10 px-3.5 py-2.5 text-xs text-[#2A342E]/75 mb-5">
                  <span className="font-medium text-[#173326]">Catatan batas: </span>
                  {plan.limitNote}
                </div>
              )}

              {/* CTA */}
              {plan.id === 'FREE' ? (
                mode === 'pricing' && isCurrentPlan ? (
                  <Link
                    href="/dashboard"
                    className="w-full h-12 rounded-xl border border-[#153226]/15 bg-[#F5F7F5] hover:bg-[#EAECE8] text-[#173326] text-sm font-medium flex items-center justify-center transition-all active:scale-[0.98]"
                  >
                    Paket Saat Ini &bull; Buka Dashboard
                  </Link>
                ) : (
                  <Link
                    href="/dashboard"
                    className={`w-full h-12 ${mode === 'pricing' ? 'rounded-xl' : 'rounded-full'} text-sm font-medium flex items-center justify-center transition-all active:scale-[0.98] ${getButtonClass(
                      plan,
                      mode
                    )}`}
                  >
                    {plan.ctaLabel}
                  </Link>
                )
              ) : isCurrentPlan ? (
                <button
                  type="button"
                  disabled
                  className="w-full h-12 rounded-xl border border-[#214D38]/25 bg-[#F5F7F5] text-[#1B4332] text-sm font-semibold flex items-center justify-center gap-2 cursor-default"
                >
                  <span>Paket Pro Aktif</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setModalTier(plan.id as ProTierId)}
                  className={`w-full h-12 ${mode === 'pricing' ? 'rounded-xl' : 'rounded-full'} text-sm font-medium flex items-center justify-center gap-2 transition-all active:scale-[0.98] ${getButtonClass(
                    plan,
                    mode
                  )}`}
                >
                  <span>{plan.ctaLabel}</span>
                  <span aria-hidden="true">&rarr;</span>
                </button>
              )}
              </div>
            </Reveal>
          );
        })}
      </div>

      {/* 2. Blok Layanan Tambahan (Add-On & Monetisasi Mitra) */}
      <div className="max-w-7xl mx-auto mt-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <h3 className="text-base font-semibold tracking-tight text-[#173326]">
            Layanan Tambahan (Add-On &amp; Monetisasi Mitra)
          </h3>
          {mode === 'landing' && (
            <Link
              href="/pricing"
              className="text-sm font-medium text-[#214D38] hover:underline inline-flex items-center gap-1"
            >
              <span>Lihat rincian lengkap di halaman Paket</span>
              <span aria-hidden="true">&rarr;</span>
            </Link>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {ADDON_SERVICES.map((addon, idx) => (
            <Reveal key={addon.id} delay={idx * 100} className="h-full">
              <div className="bg-white rounded-2xl border border-[#2A342E]/12 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 h-full">
                <div className="flex-1">
                  <h4 className="text-base font-semibold text-[#173326]">{addon.title}</h4>
                  <p className="text-sm text-[#2A342E]/75 mt-1 leading-relaxed">
                    {addon.description}
                  </p>
                </div>
                <div className="sm:text-right shrink-0 sm:border-l sm:border-[#2A342E]/10 sm:pl-5">
                  <span className="font-mono tabular-nums text-lg font-semibold text-[#214D38] block">
                    {addon.priceDisplay}
                  </span>
                  <span className="text-xs font-mono text-[#2A342E]/65">{addon.unitDisplay}</span>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>

      {/* 3. Metode Pembayaran & Kemitraan B2B */}
      {mode === 'pricing' ? (
        <div className="max-w-7xl mx-auto mt-8 space-y-5">
          <div className="bg-white rounded-2xl border border-[#153226]/8 shadow-[0_8px_30px_rgba(21,50,38,0.04)] p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-4 border-b border-[#153226]/10">
              <div>
                <h3 className="text-base font-semibold text-[#173326]">
                  Metode Pembayaran &amp; Kolektif Mitra
                </h3>
                <p className="text-sm text-[#2A342E]/70">
                  Mendukung pembayaran digital Midtrans dan penagihan kolektif resmi
                </p>
              </div>
              <span className="text-xs font-mono font-medium text-[#1B4332] bg-[#F5F7F5] border border-[#153226]/10 px-3 py-1 rounded-full w-fit">
                Transaksi Terverifikasi
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {PAYMENT_CHANNELS.map((ch) => (
                <div
                  key={ch.id}
                  className="rounded-xl bg-[#F5F7F5] border border-[#153226]/8 p-4"
                >
                  <div className="text-sm font-semibold text-[#173326]">{ch.name}</div>
                  <div className="text-xs text-[#2A342E]/70 mt-1">{ch.detail}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#B58B58]/35 shadow-[0_8px_30px_rgba(21,50,38,0.04)] p-5 flex items-start gap-3">
            <span
              className="w-2.5 h-2.5 rounded-full bg-[#B58B58] mt-1.5 shrink-0"
              aria-hidden="true"
            />
            <p className="text-sm text-[#2A342E] leading-relaxed">
              <strong className="font-semibold text-[#173326]">Kemitraan B2B: </strong>
              {B2B_PARTNERSHIP_NOTE}
            </p>
          </div>
        </div>
      ) : (
        <div className="max-w-7xl mx-auto mt-8 pt-6 border-t border-[#2A342E]/12 space-y-3 text-center">
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs sm:text-sm text-[#2A342E]/75">
            <span className="font-medium text-[#173326]">Metode Pembayaran:</span>
            <span>QRIS</span>
            <span aria-hidden="true">&bull;</span>
            <span>Virtual Account (BRI, BCA, Mandiri)</span>
            <span aria-hidden="true">&bull;</span>
            <span>GoPay &amp; DANA (Midtrans)</span>
            <span aria-hidden="true">&bull;</span>
            <span className="font-medium text-[#173326]">
              Pembayaran Kolektif BUMDes / Kelompok Tani
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#2A342E]/70 max-w-3xl mx-auto">
            {B2B_PARTNERSHIP_NOTE}
          </p>
        </div>
      )}

      {/* Modal Simulasi Pembayaran */}
      {modalTier && (
        <PaymentSimulationModal
          initialTier={modalTier}
          onClose={() => setModalTier(null)}
          stayOnPageAfterSuccess={stayOnPageAfterSuccess}
        />
      )}
    </>
  );
}
