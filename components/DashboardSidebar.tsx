'use client';

import Link from 'next/link';
import BrandLogo from './BrandLogo';

export type SidebarSectionKey = 'dashboard' | 'pemetaan' | 'rekomendasi' | 'pricing' | 'account';

interface DashboardSidebarProps {
  activeItem: SidebarSectionKey;
  isPro: boolean;
  activePresetName?: string | null;
  onSelectSection?: (section: 'dashboard' | 'pemetaan' | 'rekomendasi', targetId: string) => void;
  onStartScan?: () => void;
  onLogout: () => void;
}

export default function DashboardSidebar({
  activeItem,
  isPro,
  activePresetName,
  onSelectSection,
  onStartScan,
  onLogout,
}: DashboardSidebarProps) {
  const navBtnClass = (isActive: boolean) =>
    `w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[15px] transition-colors text-left ${
      isActive
        ? 'bg-white/10 text-white font-semibold border-l-[3px] border-[#A8D663]'
        : 'text-white/75 hover:text-white hover:bg-white/5'
    }`;

  return (
    <aside className="hidden lg:flex print:hidden lg:w-64 lg:flex-col justify-between bg-[#153226] text-white p-5 shrink-0 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto">
      <div>
        {/* Logo Agridose AI */}
        <Link href="/" className="block mb-7">
          <BrandLogo
            size="md"
            surface="dark"
            className="w-full justify-center hover:bg-white transition-colors"
          />
        </Link>

        {/* Menu Vertikal */}
        <nav aria-label="Navigasi Dashboard" className="space-y-1.5">
          {onSelectSection ? (
            <button
              type="button"
              onClick={() => onSelectSection('dashboard', 'dashboard-top')}
              className={navBtnClass(activeItem === 'dashboard')}
            >
              <svg
                className={`w-5 h-5 shrink-0 ${activeItem === 'dashboard' ? 'text-[#A8D663]' : 'text-white/70'}`}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="3" y="3" width="7" height="9" rx="1" />
                <rect x="14" y="3" width="7" height="5" rx="1" />
                <rect x="14" y="12" width="7" height="9" rx="1" />
                <rect x="3" y="16" width="7" height="5" rx="1" />
              </svg>
              <span>Dashboard</span>
            </button>
          ) : (
            <Link href="/dashboard" className={navBtnClass(activeItem === 'dashboard')}>
              <svg
                className="w-5 h-5 shrink-0 text-white/70"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="3" y="3" width="7" height="9" rx="1" />
                <rect x="14" y="3" width="7" height="5" rx="1" />
                <rect x="14" y="12" width="7" height="9" rx="1" />
                <rect x="3" y="16" width="7" height="5" rx="1" />
              </svg>
              <span>Dashboard</span>
            </Link>
          )}

          {onSelectSection ? (
            <button
              type="button"
              onClick={() => onSelectSection('pemetaan', 'pemetaan-zona')}
              className={navBtnClass(activeItem === 'pemetaan')}
            >
              <svg
                className={`w-5 h-5 shrink-0 ${activeItem === 'pemetaan' ? 'text-[#A8D663]' : 'text-white/70'}`}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" />
                <line x1="9" y1="3" x2="9" y2="18" />
                <line x1="15" y1="6" x2="15" y2="21" />
              </svg>
              <span>Pemetaan Lahan</span>
            </button>
          ) : (
            <Link href="/dashboard#pemetaan-zona" className={navBtnClass(activeItem === 'pemetaan')}>
              <svg
                className="w-5 h-5 shrink-0 text-white/70"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" />
                <line x1="9" y1="3" x2="9" y2="18" />
                <line x1="15" y1="6" x2="15" y2="21" />
              </svg>
              <span>Pemetaan Lahan</span>
            </Link>
          )}

          {onSelectSection ? (
            <button
              type="button"
              onClick={() => onSelectSection('rekomendasi', 'rekomendasi-komoditas')}
              className={navBtnClass(activeItem === 'rekomendasi')}
            >
              <svg
                className={`w-5 h-5 shrink-0 ${activeItem === 'rekomendasi' ? 'text-[#A8D663]' : 'text-white/70'}`}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
                <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
              </svg>
              <span>Rekomendasi</span>
            </button>
          ) : (
            <Link
              href="/dashboard#rekomendasi-komoditas"
              className={navBtnClass(activeItem === 'rekomendasi')}
            >
              <svg
                className="w-5 h-5 shrink-0 text-white/70"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
                <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
              </svg>
              <span>Rekomendasi</span>
            </Link>
          )}

          <Link
            href="/pricing"
            className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-[15px] transition-colors ${
              activeItem === 'pricing'
                ? 'bg-white/10 text-white font-semibold border-l-[3px] border-[#A8D663]'
                : 'text-white/75 hover:text-white hover:bg-white/5'
            }`}
          >
            <span className="flex items-center gap-3">
              <svg
                className={`w-5 h-5 shrink-0 ${activeItem === 'pricing' ? 'text-[#A8D663]' : 'text-white/70'}`}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
              <span>Paket Pro</span>
            </span>
            {isPro && (
              <span className="text-[11px] font-mono font-semibold bg-[#A8D663] text-[#153226] px-2 py-0.5 rounded-full">
                Aktif
              </span>
            )}
          </Link>

          <Link href="/account" className={navBtnClass(activeItem === 'account')}>
            <svg
              className={`w-5 h-5 shrink-0 ${activeItem === 'account' ? 'text-[#A8D663]' : 'text-white/70'}`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.79 1.02 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
            </svg>
            <span>Pengaturan</span>
          </Link>
        </nav>
      </div>

      {/* Bawah Sidebar */}
      <div className="mt-6">
        <div className="bg-[#214D38] border border-white/10 rounded-2xl p-4">
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="inline-flex items-center gap-2 text-xs font-medium text-[#A8D663]">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#A8D663] opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#A8D663]" />
              </span>
              <span>{activePresetName ? 'Mode Simulasi' : 'ESP32 Siap'}</span>
            </span>
            <svg
              className="w-5 h-5 text-white/75"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 20v-7" />
              <path d="M9 13h6" />
              <circle cx="12" cy="7" r="3" />
              <path d="M6.5 9.5a7.5 7.5 0 0 1 0-5" />
              <path d="M17.5 4.5a7.5 7.5 0 0 1 0 5" />
            </svg>
          </div>
          <p className="text-[13px] text-white/80 leading-snug mb-3.5">
            {activePresetName
              ? `Aktif: ${activePresetName}`
              : 'Pindai 3 titik ujung sensor untuk perbarui data lahan sesi ini.'}
          </p>
          {onStartScan ? (
            <button
              type="button"
              onClick={onStartScan}
              className="w-full bg-white hover:bg-[#F4F6F3] text-[#153226] font-semibold rounded-xl py-2.5 text-[15px] transition-colors active:scale-[0.99]"
            >
              + Mulai Cek Tanah
            </button>
          ) : (
            <Link
              href="/dashboard"
              className="w-full bg-white hover:bg-[#F4F6F3] text-[#153226] font-semibold rounded-xl py-2.5 text-[15px] transition-colors flex items-center justify-center"
            >
              Buka Dashboard
            </Link>
          )}
        </div>

        <div className="mt-4 pt-4 border-t border-white/10 space-y-1 text-sm">
          <Link
            href="/"
            className="flex items-center gap-2 px-2 py-1.5 rounded-lg text-white/75 hover:text-white hover:bg-white/5 transition-colors"
          >
            <span aria-hidden="true">&larr;</span>
            <span>Kembali ke Beranda</span>
          </Link>
          <Link
            href="/login"
            onClick={onLogout}
            className="flex items-center gap-2 px-2 py-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/5 transition-colors"
          >
            <svg
              className="w-4 h-4 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            <span>Keluar</span>
          </Link>
        </div>
      </div>
    </aside>
  );
}
