'use client';

import { useRouter } from 'next/navigation';
import AppShell from '@/components/AppShell';
import PricingPackagesSection from '@/components/PricingPackagesSection';
import { useApp } from '@/lib/context/AppContext';

export default function PricingPage() {
  const { userPlan, proTier, activateProTier, downgradeToFreeSimulation } = useApp();
  const router = useRouter();

  const isPro = userPlan === 'pro';

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Top Bar */}
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <button
            type="button"
            onClick={() => router.back()}
            className="inline-flex items-center gap-2 h-11 px-4 rounded-full bg-white border border-[#2A342E]/15 text-[#173326] text-sm font-medium hover:bg-[#F3EEDF]/60 transition-colors"
          >
            <span aria-hidden="true">&larr;</span>
            <span>Kembali ke Dashboard</span>
          </button>

          {/* Simulasi Status Paket */}
          <div className="flex items-center gap-2 bg-white border border-[#2A342E]/15 rounded-full px-3 py-1.5">
            <span className="text-xs font-medium text-[#2A342E]/75 pl-1">Simulasi Paket:</span>
            <div className="flex rounded-full bg-[#F7F6F2] p-0.5 border border-[#2A342E]/10">
              <button
                type="button"
                onClick={downgradeToFreeSimulation}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                  !isPro
                    ? 'bg-[#1B2B23] text-white'
                    : 'text-[#2A342E]/75 hover:text-[#173326]'
                }`}
              >
                Gratis
              </button>
              <button
                type="button"
                onClick={() => activateProTier('PRO_RENT_IOT')}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                  isPro && proTier === 'PRO_RENT_IOT'
                    ? 'bg-[#214D38] text-white'
                    : 'text-[#2A342E]/75 hover:text-[#173326]'
                }`}
              >
                Sewa IoT
              </button>
              <button
                type="button"
                onClick={() => activateProTier('PRO_BUY_IOT')}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                  isPro && proTier === 'PRO_BUY_IOT'
                    ? 'bg-[#B58B58] text-white'
                    : 'text-[#2A342E]/75 hover:text-[#173326]'
                }`}
              >
                Beli Putus
              </button>
            </div>
          </div>
        </div>

        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="inline-block border border-[#2A342E]/20 bg-white rounded-full px-4 py-1 text-xs font-medium text-[#2A342E]/80 mb-3">
            Skema Resmi Agridose AI
          </span>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#173326] mb-3">
            Paket Layanan &amp; Kemitraan Perangkat IoT
          </h1>
          <p className="text-[15px] text-[#2A342E]/75 leading-relaxed">
            Pilih layanan gratis untuk input mandiri, atau bergabung sebagai Mitra Pro untuk mendapatkan unit sensor tanah IoT ESP32, seluruh <span className="font-mono font-semibold">22</span> komoditas AI, dan cetak Rapor Tanah A4.
          </p>
        </div>

        {/* Status Paket Aktif */}
        {isPro && (
          <div className="max-w-7xl mx-auto bg-[#214D38] text-[#F3EEDF] rounded-2xl p-4 sm:p-5 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="w-2.5 h-2.5 rounded-full bg-[#A8D663] shrink-0" aria-hidden="true" />
              <div>
                <p className="text-[15px] font-semibold">
                  Anda sedang menggunakan{' '}
                  {proTier === 'PRO_BUY_IOT'
                    ? 'Mitra Pro: Beli Putus IoT'
                    : 'Mitra Pro: Sewa IoT'}
                </p>
                <p className="text-xs sm:text-sm text-[#F3EEDF]/80">
                  Seluruh 22 komoditas AI, sinkronisasi sensor ESP32, dan cetak PDF Rapor Tanah A4 penuh telah terbuka.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={downgradeToFreeSimulation}
              className="text-xs font-medium px-3.5 py-1.5 rounded-full border border-white/25 hover:bg-white/10 text-white w-fit transition-colors"
            >
              Simulasi Kembali ke Gratis
            </button>
          </div>
        )}

        {/* 3 Kartu Paket + Layanan Tambahan + Pembayaran & Kemitraan B2B */}
        <PricingPackagesSection
          mode="pricing"
          userPlan={userPlan}
          activeProTier={proTier}
          stayOnPageAfterSuccess
        />

        {/* Ringkasan Keunggulan Lapangan */}
        <div className="max-w-7xl mx-auto mt-8 grid grid-cols-1 md:grid-cols-3 border border-[#2A342E]/12 rounded-2xl bg-white divide-y md:divide-y-0 md:divide-x divide-[#2A342E]/12 overflow-hidden">
          {[
            {
              title: 'Hemat Biaya Pupuk',
              desc: 'Cegah pemupukan berlebih dengan takaran Urea, SP-36, dan KCl sesuai luas lahan m².',
            },
            {
              title: 'Sensor Tanah ESP32 7-in-1',
              desc: 'Terhubung otomatis ke Web Pro untuk membaca N, P, K, pH, suhu, kelembaban, dan EC.',
            },
            {
              title: 'Siap Cetak PDF Rapor Tanah',
              desc: 'Format cetak A4 berbahasa lapangan yang mudah dibawa pulang petani dan anggota Gapoktan.',
            },
          ].map((item) => (
            <div key={item.title} className="p-5">
              <h3 className="text-sm font-semibold text-[#173326]">{item.title}</h3>
              <p className="text-xs sm:text-sm text-[#2A342E]/75 mt-1 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
