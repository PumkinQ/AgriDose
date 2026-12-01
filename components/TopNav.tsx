'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useApp } from '@/lib/context/AppContext';
import BrandLogo from './BrandLogo';

const NAV_LINKS = [
  { path: '/dashboard', label: 'Dashboard' },
  { path: '/pricing', label: 'Paket Pro' },
  { path: '/account', label: 'Akun' },
];

export default function TopNav() {
  const pathname = usePathname();
  const { userName, userPlan } = useApp();

  return (
    <header className="fixed top-0 w-full z-50 bg-white/95 backdrop-blur-md border-b border-[#303B34]/12 no-print">
      <div className="h-16 max-w-7xl mx-auto px-6 lg:px-8 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-6">
          <Link href="/dashboard" className="flex items-center">
            <BrandLogo className="h-9 lg:h-10 w-auto" />
          </Link>
          <div className="hidden sm:block h-5 w-px bg-[#303B34]/12"></div>
          {/* Nav links */}
          <nav className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map((link) => {
              const isActive = pathname === link.path || pathname.startsWith(link.path + '/');
              return (
                <Link
                  key={link.path}
                  href={link.path}
                  className={`px-3.5 py-2 rounded-lg text-[14px] font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#214D38] text-[#F3EEDF]'
                      : 'text-[#303B34]/75 hover:text-[#303B34] hover:bg-[#F3EEDF]'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-3">
          {userPlan === 'pro' && (
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-[#B58B58]/40 bg-[#B58B58]/15 text-[#704E22] text-[11px] font-mono font-bold uppercase tracking-wider">
              <span className="w-1.5 h-1.5 rounded-full bg-[#B58B58]"></span>
              Pro
            </span>
          )}
          <div className="hidden sm:flex flex-col text-right">
            <span className="text-[14px] font-semibold text-[#303B34] leading-none">{userName}</span>
            <span className="text-[12px] text-[#303B34]/65 leading-none mt-1">Akun Lahan</span>
          </div>
          <Link
            href="/account"
            className="w-9 h-9 rounded-lg border border-[#303B34]/15 bg-[#F3EEDF] hover:border-[#214D38] flex items-center justify-center transition-colors"
            title="Pengaturan Akun"
          >
            <span className="material-symbols-outlined text-[#214D38] text-[20px]">person</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
