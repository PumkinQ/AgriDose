'use client';

import { ReactNode } from 'react';
import Link from 'next/link';

interface AuthSplitLayoutProps {
  children: ReactNode;
}

export default function AuthSplitLayout({ children }: AuthSplitLayoutProps) {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-white font-sans">
      {/* Kolom Kiri: Sawah Terasering Indonesia + Brand Agridose AI */}
      <aside className="hidden lg:flex relative items-center justify-center p-12 overflow-hidden bg-[#153226]">
        <img
          src="https://images.unsplash.com/photo-1559628233-eb1b1a45564b?auto=format&fit=crop&w=1400&q=80"
          alt="Pemandangan sawah terasering hijau Indonesia"
          className="object-cover absolute inset-0 w-full h-full"
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = 'none';
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#10261D]/70 via-[#153226]/75 to-[#0C2017]/90"
        />

        <div className="relative z-10 max-w-md text-center text-white flex flex-col items-center">
          <div className="bg-white/95 backdrop-blur-md rounded-2xl px-5 py-3 shadow-lg mb-6">
            <img
              src="/images/logo-agridose.png"
              alt="Agridose AI"
              className="h-10 w-auto object-contain mix-blend-multiply select-none"
            />
          </div>
          <h2 className="text-3xl font-semibold tracking-tight text-white">
            Agridose AI
          </h2>
          <p className="text-white/80 text-[15px] leading-relaxed mt-3">
            Platform pemupukan presisi dan pemetaan lahan berbasis sensor IoT &amp; AI untuk pertanian modern Indonesia.
          </p>
        </div>
      </aside>

      {/* Kolom Kanan: Form / Kartu Auth */}
      <div className="flex flex-col justify-between min-h-screen bg-[#FAFAFA] lg:bg-white px-6 py-8 sm:px-12">
        {/* Baris Atas */}
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-sm font-medium text-[#173326] hover:text-[#1B4332] transition-colors group"
          >
            <span className="bg-[#F3F5F3] group-hover:bg-[#E8ECE8] rounded-lg p-1.5 inline-flex items-center justify-center transition-colors">
              <svg
                className="w-4 h-4 text-[#173326]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M19 12H5" />
                <path d="M12 19l-7-7 7-7" />
              </svg>
            </span>
            <span>Kembali ke Beranda</span>
          </Link>

          <Link href="/" className="lg:hidden inline-flex items-center">
            <img
              src="/images/logo-agridose.png"
              alt="Agridose AI"
              className="h-8 w-auto object-contain mix-blend-multiply select-none"
            />
          </Link>
        </div>

        {/* Area Tengah */}
        <main className="w-full max-w-[440px] mx-auto my-auto py-8">
          {children}
        </main>

        {/* Baris Bawah */}
        <footer className="text-center text-xs text-[#2A342E]/45">
          &copy; 2026 Agridose AI &bull; Pertanian Presisi Berbasis IoT &amp; AI
        </footer>
      </div>
    </div>
  );
}
