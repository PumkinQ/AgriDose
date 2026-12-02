'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import BottomNav from '@/components/BottomNav';
import BrandLogo from '@/components/BrandLogo';
import DashboardSidebar from '@/components/DashboardSidebar';
import PricingPackagesSection from '@/components/PricingPackagesSection';
import { useApp } from '@/lib/context/AppContext';
import { SENSOR_PRESETS } from '@/lib/sensor-presets';

export default function PricingPage() {
  const {
    userPlan,
    proTier,
    activePreset,
    activateProTier,
    downgradeToFreeSimulation,
    logout,
  } = useApp();
  const router = useRouter();

  const isPro = userPlan === 'pro';
  const activePresetObj = SENSOR_PRESETS.find((p) => p.id === activePreset) ?? null;

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <>
      <div className="lg:flex min-h-screen bg-[#F4F6F3] text-[#173326] font-sans">
        {/* Sidebar Kiri Desktop */}
        <DashboardSidebar
          activeItem="pricing"
          isPro={isPro}
          activePresetName={activePresetObj?.name}
          onLogout={handleLogout}
        />

        {/* Top Header Mobile (< 1024px) */}
        <header className="lg:hidden sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#153226]/10 px-4 h-16 flex items-center justify-between">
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
        <main className="flex-1 pb-24 lg:pb-12">
          <div className="max-w-7xl mx-auto py-6 sm:py-8 px-4 sm:px-6 space-y-6">
            {/* Top Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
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

              {/* Simulasi Status Paket */}
              <div className="flex flex-wrap items-center gap-2 bg-white border border-[#153226]/8 rounded-2xl px-3.5 py-2 shadow-[0_8px_30px_rgba(21,50,38,0.04)]">
                <span className="text-xs font-medium text-[#2A342E]/75 pl-0.5">
                  Simulasi Paket:
                </span>
                <div className="flex rounded-xl bg-[#F5F7F5] p-1 border border-[#153226]/8">
                  <button
                    type="button"
                    onClick={downgradeToFreeSimulation}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                      !isPro
                        ? 'bg-[#1B4332] text-white'
                        : 'text-[#2A342E]/75 hover:text-[#173326]'
                    }`}
                  >
                    Gratis
                  </button>
                  <button
                    type="button"
                    onClick={() => activateProTier('PRO_RENT_IOT')}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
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
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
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
            <div className="text-center max-w-2xl mx-auto pt-2 pb-2">
              <span className="inline-block border border-[#153226]/12 bg-white rounded-full px-4 py-1 text-xs font-medium text-[#2A342E]/80 mb-3">
                Skema Resmi Agridose AI
              </span>
              <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#173326] mb-3">
                Paket Layanan &amp; Kemitraan Perangkat IoT
              </h1>
              <p className="text-[15px] text-[#2A342E]/75 leading-relaxed">
                Pilih layanan gratis untuk input mandiri, atau bergabung sebagai Mitra Pro untuk mendapatkan unit sensor tanah IoT ESP32, seluruh{' '}
                <span className="font-mono font-semibold text-[#173326]">22</span> komoditas AI, dan cetak Rapor Tanah A4.
              </p>
            </div>

            {/* Status Paket Aktif */}
            {isPro && (
              <div className="max-w-7xl mx-auto bg-[#153226] text-white rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-[0_8px_30px_rgba(21,50,38,0.06)]">
                <div className="flex items-center gap-3">
                  <span
                    className="w-2.5 h-2.5 rounded-full bg-[#A8D663] shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-[15px] font-semibold">
                      Anda sedang menggunakan{' '}
                      {proTier === 'PRO_BUY_IOT'
                        ? 'Mitra Pro: Beli Putus IoT'
                        : 'Mitra Pro: Sewa IoT'}
                    </p>
                    <p className="text-xs sm:text-sm text-white/75">
                      Seluruh 22 komoditas AI, sinkronisasi sensor ESP32, dan cetak PDF Rapor Tanah A4 penuh telah terbuka.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={downgradeToFreeSimulation}
                  className="text-xs font-medium px-4 py-2 rounded-xl border border-white/25 hover:bg-white/10 text-white w-fit transition-colors shrink-0"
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
            <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 border border-[#153226]/8 shadow-[0_8px_30px_rgba(21,50,38,0.04)] rounded-2xl bg-white divide-y md:divide-y-0 md:divide-x divide-[#153226]/10 overflow-hidden">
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
                <div key={item.title} className="p-6">
                  <h3 className="text-[15px] font-semibold text-[#173326]">{item.title}</h3>
                  <p className="text-sm text-[#2A342E]/75 mt-1.5 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>

      {/* Bottom Navigation Bar Mobile (< 1024px) */}
      <div className="lg:hidden">
        <BottomNav />
      </div>
    </>
  );
}
