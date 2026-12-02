'use client';

import Link from 'next/link';
import BottomNav from './BottomNav';
import TopNav from './TopNav';
import BrandLogo from './BrandLogo';

export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* Desktop Top Nav */}
      <div className="hidden md:block print:hidden">
        <TopNav />
      </div>
      {/* Mobile Top Header */}
      <div className="md:hidden fixed top-0 w-full z-50 pt-safe bg-white/95 backdrop-blur-md border-b border-[#303B34]/12 print:hidden no-print">
        <div className="h-16 px-4 flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center">
            <BrandLogo size="sm" surface="light" />
          </Link>
        </div>
      </div>
      {/* Main content */}
      <main className="pt-16 pb-24 md:pb-8 min-h-screen bg-surface flex flex-col print:p-0 print:m-0 print:bg-white print:min-h-0">
        <div className="flex-1">
          {children}
        </div>
        {/* Website Footer */}
        <footer className="mt-8 py-6 px-4 border-t border-[#303B34]/10 text-center no-print print:hidden">
          <div className="max-w-5xl mx-auto flex flex-col items-center justify-center gap-1.5">
            <BrandLogo size="sm" surface="light" />
            <p className="text-[12px] text-[#303B34]/65 font-medium">
              © 2026 Agridose AI
            </p>
          </div>
        </footer>
      </main>
      {/* Mobile Bottom Nav */}
      <div className="md:hidden print:hidden">
        <BottomNav />
      </div>
    </>
  );
}
