'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import PricingPackagesSection from '@/components/PricingPackagesSection';
import Reveal from '@/components/Reveal';

const NAV_ITEMS = [
  { id: 'beranda', href: '#beranda', label: 'Beranda' },
  { id: 'tentang', href: '#tentang', label: 'Tentang' },
  { id: 'solusi', href: '#solusi', label: 'Solusi' },
  { id: 'cara-kerja', href: '#cara-kerja', label: 'Cara Kerja' },
  { id: 'paket-layanan', href: '#paket-layanan', label: 'Paket Layanan' },
] as const;

const CARA_KERJA_STEPS = [
  {
    num: '01',
    title: 'Tancapkan Alat Sensor IoT',
    desc: 'Tancapkan probe sensor tanah 7-in-1 (ESP32) di titik lahan yang ingin diperiksa.',
  },
  {
    num: '02',
    title: 'Data Terkirim Otomatis',
    desc: 'Alat mengambil rata-rata 3 sampel (N, P, K, pH, suhu, kelembaban, EC) dan mengirimkannya ke sistem web.',
  },
  {
    num: '03',
    title: 'Analisis & Pemetaan AI Random Forest',
    desc: 'Model AI Random Forest melakukan analisis dan pemetaan kesuburan zona lahan, memeringkat 22 komoditas, serta menghitung dosis pupuk (kg).',
  },
  {
    num: '04',
    title: 'Lihat di Web & Cetak A4',
    desc: 'Petani langsung melihat hasil di Dashboard HP/laptop atau mencetak laporan A4 untuk dibawa ke lahan.',
  },
] as const;

const KEY_METRICS = [
  { value: '2.200+', label: 'Data Agronomi' },
  { value: '22', label: 'Komoditas' },
  { value: '99,55%', label: 'Akurasi Model' },
  { value: '7', label: 'Parameter Sensor IoT' },
] as const;

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('beranda');
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setIsScrolled(y > 24);
      if (y < 40) {
        setActiveSection('beranda');
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => el !== null
    );
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

        if (visible.length > 0) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: '-35% 0px -45% 0px',
        threshold: 0,
      }
    );

    for (const section of sections) {
      observer.observe(section);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#2A342E] font-sans selection:bg-[#91AA82]/30">
      {/* ==================== 1. FIXED TRANSPARENT -> STICKY BLUR NAVBAR ==================== */}
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ease-out ${
          isScrolled
            ? 'bg-[#F7F6F2]/85 backdrop-blur-md border-b border-[#2A342E]/10 shadow-[0_4px_20px_rgba(23,51,38,0.06)] py-3'
            : 'bg-transparent border-b border-transparent shadow-none py-5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-10 flex items-center justify-between gap-4">
          {/* Kiri: Logo Agridose AI */}
          <a
            href="#beranda"
            onClick={() => setActiveSection('beranda')}
            className="inline-flex items-center shrink-0"
          >
            <img
              src="/images/logo-agridose.png"
              alt="Agridose AI"
              className="h-9 sm:h-10 w-auto object-contain mix-blend-multiply select-none"
            />
          </a>

          {/* Tengah (Desktop): Kapsul Gelap Navigasi */}
          <nav
            aria-label="Navigasi Utama"
            className="hidden lg:flex bg-[#1B2B23] rounded-full p-1.5 items-center gap-1"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={() => setActiveSection(item.id)}
                  className={
                    isActive
                      ? 'bg-white text-[#1B2B23] font-medium px-4 py-1.5 rounded-full text-sm transition-all duration-300 whitespace-nowrap'
                      : 'text-white/80 hover:text-white px-4 py-1.5 rounded-full text-sm transition-all duration-300 whitespace-nowrap'
                  }
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Kanan: Tombol Pill Outline + Hamburger Mobile */}
          <div className="flex items-center gap-2.5">
            <Link
              href="/dashboard"
              className="border border-[#2A342E]/25 bg-white hover:bg-[#F3EEDF] text-[#2A342E] rounded-full px-5 py-2 text-sm font-medium transition-all duration-200 active:scale-[0.98] whitespace-nowrap"
            >
              Buka Dashboard
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Buka Menu Navigasi"
              aria-expanded={mobileMenuOpen}
              className="lg:hidden w-10 h-10 rounded-full border border-[#2A342E]/20 bg-white text-[#173326] flex items-center justify-center hover:bg-[#F3EEDF] transition-all active:scale-[0.98]"
            >
              {mobileMenuOpen ? (
                <svg
                  className="w-5 h-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.75}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M18 6L6 18" />
                  <path d="M6 6l12 12" />
                </svg>
              ) : (
                <svg
                  className="w-5 h-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.75}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M4 7h16" />
                  <path d="M4 12h16" />
                  <path d="M4 17h16" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu Dropdown */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#2A342E]/10 bg-[#F7F6F2]/95 backdrop-blur-md px-6 py-4 mt-3">
            <nav aria-label="Navigasi Mobile" className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    onClick={() => {
                      setActiveSection(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={
                      isActive
                        ? 'px-4 py-2.5 rounded-full bg-[#1B2B23] text-white text-sm font-medium transition-all duration-300'
                        : 'px-4 py-2.5 rounded-full text-sm font-medium text-[#2A342E]/85 hover:bg-[#ECEAE1] transition-all duration-300'
                    }
                  >
                    {item.label}
                  </a>
                );
              })}
              <div className="pt-3 mt-2 border-t border-[#2A342E]/10 flex items-center gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 px-4 py-2.5 rounded-full border border-[#2A342E]/20 bg-white text-sm font-medium text-[#173326] text-center hover:bg-[#F3EEDF] transition-colors active:scale-[0.98]"
                >
                  Masuk Akun
                </Link>
                <Link
                  href="/pricing"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 px-4 py-2.5 rounded-full bg-[#214D38] text-white text-sm font-medium text-center hover:bg-[#173326] transition-colors active:scale-[0.98]"
                >
                  Paket Pro
                </Link>
              </div>
            </nav>
          </div>
        )}
      </header>

      <main>
        {/* ==================== 2. SECTION #BERANDA (HERO MINIMALIS + HAMPARAN SAWAH) ==================== */}
        <section id="beranda" className="scroll-mt-24 bg-white">
          <div className="bg-[linear-gradient(to_right,#2A342E08_1px,transparent_1px)] bg-[size:160px_100%] pt-28 lg:pt-36 pb-12">
            <div className="max-w-3xl mx-auto text-center px-6">
              {/* Eyebrow */}
              <div className="inline-flex items-center gap-2 border border-[#2A342E]/15 bg-[#F7F6F2] rounded-full px-3.5 py-1.5 text-xs font-medium text-[#2A342E]/85 mb-6">
                <span className="w-2 h-2 rounded-full bg-[#214D38]" aria-hidden="true" />
                <span>Pertanian Presisi Berbasis IoT &amp; AI</span>
              </div>

              {/* Judul Utama */}
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-[#173326] leading-[1.1]">
                Pemupukan Presisi, Pemetaan Lahan Lebih Pasti.
              </h1>

              {/* Subjudul */}
              <p className="text-base lg:text-lg text-[#2A342E]/70 mt-5 max-w-2xl mx-auto leading-relaxed">
                Hubungkan sensor tanah IoT dan AI Random Forest untuk memetakan kesuburan lahan, menghitung takaran pupuk anti-boros, dan memilih komoditas terbaik.
              </p>

              {/* Grup Tombol */}
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/dashboard"
                  className="bg-[#1B2B23] hover:bg-[#214D38] text-white rounded-full px-6 py-3 font-medium inline-flex items-center gap-2.5 transition-all duration-200 active:scale-[0.98] text-sm sm:text-base"
                >
                  <span>Pergi ke Dashboard</span>
                  <span
                    className="w-6 h-6 rounded-full border border-white/30 inline-flex items-center justify-center"
                    aria-hidden="true"
                  >
                    <svg
                      className="w-3.5 h-3.5"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.75}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M5 12h14" />
                      <path d="M13 6l6 6-6 6" />
                    </svg>
                  </span>
                </Link>
                <a
                  href="#tentang"
                  className="border border-[#2A342E]/20 bg-white hover:bg-[#F3EEDF] text-[#173326] rounded-full px-6 py-3 font-medium transition-all duration-200 active:scale-[0.98] text-sm sm:text-base"
                >
                  Jelajahi Fitur
                </a>
              </div>
            </div>
          </div>

          {/* Foto Landscape Hamparan Lahan Pertanian */}
          <div className="h-[340px] sm:h-[440px] lg:h-[520px] w-full relative overflow-hidden bg-[#ECEAE1]">
            <div
              aria-hidden="true"
              className="bg-gradient-to-b from-white via-white/60 to-transparent h-32 absolute top-0 inset-x-0 z-10 pointer-events-none"
            />
            <img
              src="https://images.unsplash.com/photo-1560493676-04071c5f467b?auto=format&fit=crop&w=2000&q=80"
              alt="Hamparan lahan pertanian hijau luas dengan barisan tanaman tertata rapi"
              className="w-full h-full object-cover object-[50%_70%]"
              loading="eager"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
          </div>
        </section>

        {/* ==================== 3. SECTION #TENTANG (LAYOUT 3 KOLOM MINIMALIS) ==================== */}
        <section id="tentang" className="scroll-mt-24 bg-[#F5F4EF] py-24 lg:py-28">
          <div className="max-w-7xl mx-auto px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Kolom Kiri */}
            <Reveal className="lg:col-span-5">
              <span className="inline-block border border-[#2A342E]/20 rounded-full px-4 py-1 text-xs font-medium text-[#2A342E]/80">
                Tentang Agridose AI
              </span>
              <h2 className="text-3xl lg:text-4xl font-semibold tracking-tight text-[#173326] leading-tight mt-5">
                Menyatukan kecerdasan AI dan kearifan petani di lahan.
              </h2>
              <p className="text-[#2A342E]/75 leading-relaxed mt-5">
                Agridose AI mengganti kebiasaan pemupukan berbasis tebakan menjadi keputusan berbasis data. Lewat sensor tanah 7-in-1, pemetaan zona lahan berbasis AI, dan panduan cetak A4, kami membantu petani menekan biaya pupuk dan memaksimalkan hasil panen.
              </p>
              <a
                href="#cara-kerja"
                className="mt-7 inline-flex items-center gap-2 font-medium text-[#173326] hover:text-[#214D38] transition-colors"
              >
                <span>Lihat cara kerjanya</span>
                <span aria-hidden="true">&rarr;</span>
              </a>
            </Reveal>

            {/* Kolom Tengah: Peta Kepulauan Indonesia Minimalis */}
            <Reveal delay={100} className="lg:col-span-4 flex justify-center">
              <div
                className="w-64 h-64 sm:w-72 sm:h-72 rounded-full bg-[#ECEAE1] border border-[#2A342E]/10 flex items-center justify-center p-6 relative"
                aria-label="Ilustrasi pemetaan lahan berbasis AI di kepulauan Indonesia"
              >
                {/* Lingkaran tipis dekoratif presisi */}
                <div
                  aria-hidden="true"
                  className="w-48 h-48 sm:w-56 sm:h-56 rounded-full border border-[#2A342E]/8 absolute pointer-events-none"
                />

                <svg
                  viewBox="0 0 260 130"
                  className="w-full h-auto relative z-10"
                  role="img"
                  aria-label="Peta Indonesia dengan titik pemetaan lahan AI"
                >
                  {/* Sumatra */}
                  <path
                    d="M15 28 L24 26 L38 42 L53 60 L64 78 L58 84 L45 70 L30 51 L17 36 Z"
                    fill="#7E9A6F"
                  />
                  {/* Bangka Belitung */}
                  <circle cx="71" cy="72" r="2.2" fill="#7E9A6F" />
                  <circle cx="77" cy="76" r="1.8" fill="#7E9A6F" />

                  {/* Jawa */}
                  <path
                    d="M68 90 L88 90 L108 93 L125 96 L124 101 L103 100 L82 97 L67 95 Z"
                    fill="#214D38"
                  />

                  {/* Bali & Nusa Tenggara */}
                  <path d="M128 97 L135 97 L134 101 L128 100 Z" fill="#7E9A6F" />
                  <path d="M138 98 L151 98 L150 101 L138 101 Z" fill="#7E9A6F" />
                  <path d="M154 99 L172 100 L170 103 L154 102 Z" fill="#7E9A6F" />
                  <path d="M167 106 L183 102 L185 105 L169 109 Z" fill="#7E9A6F" />

                  {/* Kalimantan */}
                  <path
                    d="M80 54 L94 40 L110 30 L121 34 L118 46 L124 57 L117 71 L102 75 L86 73 L78 65 Z"
                    fill="#214D38"
                  />

                  {/* Sulawesi */}
                  <path
                    d="M133 46 L149 41 L161 39 L162 44 L148 48 L146 56 L156 57 L153 62 L145 62 L151 74 L146 77 L140 68 L136 78 L131 76 L132 61 Z"
                    fill="#7E9A6F"
                  />

                  {/* Maluku */}
                  <path d="M172 44 L179 40 L181 48 L175 54 Z" fill="#7E9A6F" />
                  <path d="M176 64 L189 65 L188 69 L176 68 Z" fill="#7E9A6F" />

                  {/* Papua */}
                  <path
                    d="M196 55 L205 49 L213 55 L226 56 L243 62 L245 76 L241 86 L228 84 L217 75 L206 71 L197 63 Z"
                    fill="#214D38"
                  />

                  {/* 3 Titik Lokasi Pemetaan Lahan Berdenyut Pelan */}
                  {[
                    { cx: 44, cy: 58 },
                    { cx: 102, cy: 96 },
                    { cx: 141, cy: 60 },
                  ].map((pt, idx) => (
                    <g key={idx}>
                      <circle
                        cx={pt.cx}
                        cy={pt.cy}
                        r="7"
                        fill="#214D38"
                        fillOpacity="0.22"
                        className="animate-pulse"
                      />
                      <circle
                        cx={pt.cx}
                        cy={pt.cy}
                        r="3.2"
                        fill="#173326"
                        stroke="#F5F4EF"
                        strokeWidth="1.2"
                      />
                    </g>
                  ))}
                </svg>
              </div>
            </Reveal>

            {/* Kolom Kanan: 3 Metrik */}
            <div className="lg:col-span-3 lg:border-l border-[#2A342E]/12 lg:pl-8 divide-y divide-[#2A342E]/12">
              <div className="pb-6">
                <Reveal delay={100}>
                  <div className="text-4xl font-mono font-semibold text-[#173326] tabular-nums tracking-tight">
                    99,55%
                  </div>
                  <p className="text-sm text-[#2A342E]/70 mt-1.5 leading-snug">
                    akurasi uji model AI Random Forest
                  </p>
                </Reveal>
              </div>
              <div className="py-6">
                <Reveal delay={190}>
                  <div className="text-4xl font-mono font-semibold text-[#173326] tabular-nums tracking-tight">
                    22
                  </div>
                  <p className="text-sm text-[#2A342E]/70 mt-1.5 leading-snug">
                    komoditas sayur, buah, dan pangan
                  </p>
                </Reveal>
              </div>
              <div className="pt-6">
                <Reveal delay={280}>
                  <div className="text-4xl font-mono font-semibold text-[#173326] tabular-nums tracking-tight">
                    7-in-1
                  </div>
                  <p className="text-sm text-[#2A342E]/70 mt-1.5 leading-snug">
                    parameter sensor tanah IoT &amp; unsur NPK
                  </p>
                </Reveal>
              </div>
            </div>
          </div>
        </section>

        {/* ==================== 4. SECTION #SOLUSI (BENTO FOTO 1+2) ==================== */}
        <section id="solusi" className="scroll-mt-24 bg-[#F5F4EF] py-20 lg:py-28 border-t border-[#2A342E]/10">
          {/* Header */}
          <Reveal className="max-w-7xl mx-auto px-6 lg:px-10 flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <span className="inline-block border border-[#2A342E]/20 rounded-full px-4 py-1 text-xs font-medium text-[#2A342E]/80">
                Solusi Kami
              </span>
              <h2 className="text-3xl lg:text-5xl font-semibold tracking-tight text-[#173326] mt-4 leading-tight max-w-2xl">
                Teknologi yang bekerja langsung untuk hasil panen.
              </h2>
            </div>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 text-sm sm:text-base font-medium text-[#173326] hover:text-[#214D38] transition-colors shrink-0"
            >
              <span>Coba di Dashboard</span>
              <span aria-hidden="true">&rarr;</span>
            </Link>
          </Reveal>

          {/* Bento Grid 1+2 */}
          <div className="max-w-7xl mx-auto px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* KARTU 1 — FULL WIDTH */}
            <Reveal delay={80} className="lg:col-span-2">
              <div className="group relative rounded-2xl overflow-hidden min-h-[380px] lg:min-h-[420px] flex flex-col lg:flex-row justify-between p-8 lg:p-12 text-white bg-[#173326]">
                <img
                  src="https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=1600&q=80"
                  alt="Lahan pertanian hijau subur dengan pemetaan zona kesuburan berbasis IoT dan AI"
                  className="object-cover absolute inset-0 w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  loading="lazy"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-r from-[#102118]/85 via-[#102118]/50 to-[#102118]/75"
                />

                {/* Sisi Kiri */}
                <div className="relative z-10 max-w-md flex flex-col justify-between">
                  <div>
                    <span className="text-xs font-mono uppercase tracking-widest text-white/75">
                      PEMETAAN LAHAN DENGAN AI
                    </span>
                    <h3 className="text-2xl lg:text-4xl font-semibold tracking-tight mt-3 leading-snug">
                      Pemetaan Lahan &amp; Kontrol Kesuburan Digital
                    </h3>
                    <p className="text-white/85 mt-3 leading-relaxed text-sm sm:text-base">
                      Petakan kondisi hara tiap zona lahan dengan bantuan AI secara terukur. Ketahui titik mana yang subur, kurang Nitrogen, atau kelebihan pupuk sebelum mulai menebar.
                    </p>
                  </div>
                  <Link
                    href="/dashboard"
                    className="mt-7 w-fit border border-white/50 hover:bg-white hover:text-[#173326] transition-all duration-200 active:scale-[0.98] rounded-full px-5 py-2.5 text-sm font-medium inline-flex items-center gap-2"
                  >
                    <span>Jelajahi di Dashboard</span>
                    <span aria-hidden="true">&rarr;</span>
                  </Link>
                </div>

                {/* Sisi Kanan */}
                <div className="relative z-10 mt-8 lg:mt-0 lg:self-center flex flex-col gap-4 bg-[#102118]/45 backdrop-blur-md border border-white/15 rounded-xl p-5 min-w-[260px]">
                  <div className="flex items-center gap-3">
                    <svg
                      className="w-5 h-5 text-white/90 shrink-0"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.6}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <rect x="3" y="3" width="7" height="7" rx="1" />
                      <rect x="14" y="3" width="7" height="7" rx="1" />
                      <rect x="3" y="14" width="7" height="7" rx="1" />
                      <rect x="14" y="14" width="7" height="7" rx="1" />
                    </svg>
                    <span className="text-sm font-medium text-white">
                      Zonasi Kesuburan Berbasis AI
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <svg
                      className="w-5 h-5 text-white/90 shrink-0"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.6}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M12 20v-6" />
                      <path d="M12 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" />
                      <path d="M7.5 12.5a6.5 6.5 0 0 1 0-9" />
                      <path d="M16.5 3.5a6.5 6.5 0 0 1 0 9" />
                    </svg>
                    <span className="text-sm font-medium text-white">
                      Pembacaan Sensor IoT 7-in-1
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <svg
                      className="w-5 h-5 text-white/90 shrink-0"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.6}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
                      <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
                    </svg>
                    <span className="text-sm font-medium text-white">
                      Deteksi Dini Over-Fertilization
                    </span>
                  </div>
                </div>
              </div>
            </Reveal>

            {/* KARTU 2 — KIRI BAWAH */}
            <Reveal delay={100} className="h-full">
              <div className="group relative rounded-2xl overflow-hidden min-h-[320px] h-full p-8 flex flex-col justify-end text-white bg-[#173326]">
                <img
                  src="https://images.unsplash.com/photo-1741874299706-2b8e16839aaa?auto=format&fit=crop&w=1200&q=80"
                  alt="Petani memeriksa kondisi tanaman dan kebutuhan pupuk di lahan pertanian"
                  className="object-cover object-center absolute inset-0 w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  loading="lazy"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#102118]/90 via-[#102118]/45 to-transparent"
                />
                <div className="relative z-10">
                  <span className="text-xs font-mono uppercase tracking-widest text-white/75">
                    TAKARAN PUPUK PRESISI
                  </span>
                  <h3 className="text-2xl font-semibold tracking-tight mt-2 leading-snug">
                    Kalkulasi Dosis Pupuk Anti-Boros
                  </h3>
                  <p className="text-white/85 text-sm leading-relaxed mt-2.5 max-w-md">
                    Hitung takaran Urea, SP-36, dan KCL dalam satuan kg sesuai luas lahan (m&sup2;), sekaligus peringatan unsur yang tidak perlu ditambah.
                  </p>
                  <Link
                    href="/dashboard"
                    className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-white hover:text-[#91AA82] transition-colors"
                  >
                    <span>Hitung di Dashboard</span>
                    <span aria-hidden="true">&rarr;</span>
                  </Link>
                </div>
              </div>
            </Reveal>

            {/* KARTU 3 — KANAN BAWAH */}
            <Reveal delay={200} className="h-full">
              <div className="group relative rounded-2xl overflow-hidden min-h-[320px] h-full p-8 flex flex-col justify-end text-white bg-[#173326]">
                <img
                  src="https://images.unsplash.com/photo-1571052832373-2cd2fd364a70?auto=format&fit=crop&w=1200&q=80"
                  alt="Close-up daun tanaman hijau segar berembun pagi"
                  className="object-cover object-center absolute inset-0 w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  loading="lazy"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#102118]/90 via-[#102118]/45 to-transparent"
                />
                <div className="relative z-10">
                  <span className="text-xs font-mono uppercase tracking-widest text-white/75">
                    REKOMENDASI &amp; CETAK A4
                  </span>
                  <h3 className="text-2xl font-semibold tracking-tight mt-2 leading-snug">
                    22 Komoditas &amp; Rapor Tanah Siap Cetak
                  </h3>
                  <p className="text-white/85 text-sm leading-relaxed mt-2.5 max-w-md">
                    Dapatkan pilihan tanaman paling cocok, jadwal 3 fase tanam, penanganan hama aman, dan dokumen cetak A4 siap dibawa ke kebun.
                  </p>
                  <a
                    href="#paket-layanan"
                    className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-white hover:text-[#91AA82] transition-colors"
                  >
                    <span>Lihat Paket Layanan</span>
                    <span aria-hidden="true">&rarr;</span>
                  </a>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ==================== 5. SECTION #CARA-KERJA ==================== */}
        <section
          id="cara-kerja"
          className="scroll-mt-24 bg-white text-[#2A342E] py-24 lg:py-28 border-y border-[#2A342E]/12"
        >
          <Reveal className="max-w-3xl mx-auto text-center px-6">
            <span className="inline-block border border-[#2A342E]/20 rounded-full px-4 py-1 text-xs font-medium text-[#2A342E]/80">
              Cara Kerja Teknologi
            </span>
            <h2 className="text-3xl lg:text-5xl font-semibold tracking-tight text-[#173326] mt-4 leading-tight">
              Dari Alat IoT ke Keputusan dalam 4 Langkah
            </h2>
            <p className="text-base lg:text-lg text-[#2A342E]/70 mt-4 leading-relaxed">
              Alur sederhana dari pengukuran di kebun hingga siap dibaca di layar HP atau kertas.
            </p>
          </Reveal>

          {/* 4 Langkah Bernomor */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-7xl mx-auto px-6 lg:px-10 mt-14 relative">
            <div
              aria-hidden="true"
              className="hidden lg:block absolute top-6 left-[12.5%] right-[12.5%] h-px bg-[#2A342E]/12 pointer-events-none"
            />
            {CARA_KERJA_STEPS.map((step, idx) => (
              <Reveal key={step.num} delay={idx * 100} className="relative flex flex-col items-start">
                <div className="w-12 h-12 rounded-full bg-[#1B2B23] text-white font-mono tabular-nums font-medium text-sm flex items-center justify-center relative z-10 mb-5 ring-4 ring-white">
                  {step.num}
                </div>
                <h3 className="text-lg font-semibold tracking-tight text-[#173326] mb-2">
                  {step.title}
                </h3>
                <p className="text-sm text-[#2A342E]/75 leading-relaxed">
                  {step.desc}
                </p>
              </Reveal>
            ))}
          </div>

          {/* Strip Angka Kunci */}
          <Reveal
            delay={120}
            className="max-w-7xl mx-auto px-6 lg:px-10 mt-16 pt-10 border-t border-[#2A342E]/12 grid grid-cols-2 lg:grid-cols-4 gap-6 text-center"
          >
            {KEY_METRICS.map((metric) => (
              <div key={metric.label}>
                <span className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold tracking-tight text-[#173326] block">
                  {metric.value}
                </span>
                <span className="text-xs sm:text-sm text-[#2A342E]/70 mt-1 block">
                  {metric.label}
                </span>
              </div>
            ))}
          </Reveal>
        </section>

        {/* ==================== 6. SECTION #PAKET-LAYANAN ==================== */}
        <section id="paket-layanan" className="scroll-mt-24 bg-[#F5F4EF] text-[#2A342E] py-24 lg:py-28">
          <Reveal className="max-w-3xl mx-auto text-center px-6 mb-12">
            <span className="inline-block border border-[#2A342E]/20 rounded-full px-4 py-1 text-xs font-medium text-[#2A342E]/80">
              Paket Layanan
            </span>
            <h2 className="text-3xl lg:text-5xl font-semibold tracking-tight text-[#173326] mt-4 leading-tight">
              Pilih Paket untuk Lahan &amp; Mitra Anda
            </h2>
            <p className="text-base lg:text-lg text-[#2A342E]/70 mt-4 leading-relaxed">
              Mulai gratis untuk petani mandiri, atau bermitra melalui skema sewa dan beli putus perangkat sensor IoT ESP32 untuk Kios Tani, Gapoktan, dan BUMDes.
            </p>
          </Reveal>

          <div className="px-6 lg:px-10">
            <PricingPackagesSection mode="landing" />
          </div>
        </section>
      </main>

      {/* ==================== 7. FOOTER ==================== */}
      <footer className="bg-[#173326] text-[#F3EEDF]">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-16 grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Kolom 1: Brand */}
          <div className="md:col-span-5">
            <div className="inline-flex bg-[#F7F6F2] px-3.5 py-1.5 rounded-full mb-4">
              <img
                src="/images/logo-agridose.png"
                alt="Agridose AI"
                className="h-7 w-auto object-contain mix-blend-multiply select-none"
              />
            </div>
            <p className="text-sm text-[#F3EEDF]/75 leading-relaxed max-w-sm">
              Platform pemantauan tanah IoT ESP32 dan AI Random Forest untuk pemetaan lahan, takaran pupuk tepat, serta rekomendasi tanaman sesuai lahan Anda.
            </p>
          </div>

          {/* Kolom 2: Navigasi */}
          <div className="md:col-span-3">
            <h4 className="font-mono text-xs uppercase tracking-widest text-[#91AA82] font-medium mb-4">
              Navigasi
            </h4>
            <ul className="space-y-2.5 text-sm">
              {NAV_ITEMS.map((item) => (
                <li key={item.id}>
                  <a
                    href={item.href}
                    className="text-[#F3EEDF]/80 hover:text-white transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Kolom 3: Akses Platform */}
          <div className="md:col-span-4">
            <h4 className="font-mono text-xs uppercase tracking-widest text-[#91AA82] font-medium mb-4">
              Akses Platform
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/dashboard" className="text-[#F3EEDF]/80 hover:text-white transition-colors">
                  Buka Dashboard
                </Link>
              </li>
              <li>
                <Link href="/login" className="text-[#F3EEDF]/80 hover:text-white transition-colors">
                  Masuk
                </Link>
              </li>
              <li>
                <Link href="/register" className="text-[#F3EEDF]/80 hover:text-white transition-colors">
                  Daftar Akun
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="text-[#F3EEDF]/80 hover:text-white transition-colors">
                  Paket Pro
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Garis Bawah */}
        <div className="border-t border-white/10">
          <div className="max-w-7xl mx-auto px-6 lg:px-10 py-6 text-center text-xs text-[#F3EEDF]/65">
            &copy; 2026 Agridose AI. Pertanian Presisi Berbasis IoT &amp; AI.
          </div>
        </div>
      </footer>
    </div>
  );
}
