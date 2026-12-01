'use client';

import { useState } from 'react';
import Link from 'next/link';
import BrandLogo from '@/components/BrandLogo';

const NAV_ITEMS = [
  { href: '#beranda', label: 'Beranda' },
  { href: '#tentang', label: 'Tentang' },
  { href: '#solusi', label: 'Solusi' },
  { href: '#cara-kerja', label: 'Cara Kerja' },
  { href: '#paket-layanan', label: 'Paket Layanan' },
];

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#12291E] text-[#303B34] font-sans selection:bg-[#91AA82]/30">
      {/* ==================== 1. STICKY TOP NAVBAR ==================== */}
      <header className="sticky top-0 z-50 bg-[#12291E]/90 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Kiri: Logo Agridose AI */}
          <a href="#beranda" className="inline-flex items-center shrink-0">
            <span className="bg-[#F3EEDF] px-3 py-1 rounded-full inline-flex items-center">
              <BrandLogo className="h-7 sm:h-8 w-auto" />
            </span>
          </a>

          {/* Tengah (Desktop): Pill transparan kaca */}
          <nav
            aria-label="Navigasi Utama"
            className="hidden lg:flex items-center gap-1 px-2 py-1 rounded-full bg-white/5 backdrop-blur-md border border-white/15"
          >
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="px-4 py-1.5 rounded-full text-[13px] font-medium text-[#F3EEDF]/85 hover:text-[#F3EEDF] hover:bg-white/10 transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Kanan: Buka Dashboard + Hamburger Mobile */}
          <div className="flex items-center gap-2.5">
            <Link
              href="/dashboard"
              className="px-4 sm:px-5 py-2 rounded-full bg-[#F3EEDF] hover:bg-white text-[#163325] text-[13px] font-semibold transition-colors whitespace-nowrap"
            >
              Buka Dashboard
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle Menu Navigasi"
              className="lg:hidden w-10 h-10 rounded-full border border-white/15 bg-white/5 text-[#F3EEDF] flex items-center justify-center hover:bg-white/10 transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]">
                {mobileMenuOpen ? 'close' : 'menu'}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Hamburger Dropdown */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-white/10 bg-[#12291E] px-4 py-4">
            <nav className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-4 py-2.5 rounded-lg text-[14px] font-medium text-[#F3EEDF]/90 hover:bg-white/10 transition-colors"
                >
                  {item.label}
                </a>
              ))}
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="mt-2 px-4 py-2.5 rounded-lg border border-white/15 text-[14px] font-semibold text-[#F3EEDF] text-center hover:bg-white/10 transition-colors"
              >
                Masuk Akun
              </Link>
            </nav>
          </div>
        )}
      </header>

      {/* ==================== 2. SECTION #BERANDA (HERO) ==================== */}
      <section
        id="beranda"
        className="scroll-mt-16 min-h-[90vh] flex items-center bg-gradient-to-br from-[#12291E] via-[#163325] to-[#1B3B2B] text-[#F3EEDF] py-16 lg:py-24 px-4 sm:px-6 overflow-hidden"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center max-w-7xl mx-auto w-full">
          {/* Kolom Kiri (6 kolom) */}
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 font-mono text-[12px] uppercase tracking-widest text-[#91AA82] mb-5">
              <span className="w-2 h-2 rounded-full bg-[#91AA82]" />
              <span>Sensor Tanah ESP32 &bull; Model Random Forest</span>
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#F3EEDF] leading-[1.08] tracking-tight mb-6">
              Pemupukan Presisi, Panen Lebih Pasti.
            </h1>

            <p className="text-[16px] sm:text-[18px] text-[#F3EEDF]/80 leading-relaxed max-w-xl mb-9">
              Platform IoT sensor tanah dan AI Random Forest untuk menghitung takaran pupuk anti-boros dan rekomendasi tanaman sesuai kondisi riil lahan Anda.
            </p>

            <div className="flex flex-wrap items-center gap-3.5">
              <Link
                href="/dashboard"
                className="px-7 py-3.5 rounded-full bg-[#F3EEDF] hover:bg-white text-[#163325] text-[15px] font-semibold inline-flex items-center gap-2 transition-colors"
              >
                <span>Pergi ke Dashboard</span>
                <span aria-hidden="true">&rarr;</span>
              </Link>
              <a
                href="#tentang"
                className="px-7 py-3.5 rounded-full border border-white/30 hover:border-white/60 hover:bg-white/5 text-[#F3EEDF] text-[15px] font-medium inline-flex items-center gap-2 transition-colors"
              >
                <span>Jelajahi Agridose</span>
                <span aria-hidden="true">&#8599;</span>
              </a>
            </div>
          </div>

          {/* Kolom Kanan (6 kolom): Visual Preview Dashboard Agridose AI */}
          <div className="lg:col-span-6 relative lg:py-6">
            <div className="relative mx-auto max-w-lg lg:max-w-none flex flex-col gap-4 lg:block">
              {/* Kartu Besar: Ringkasan Dashboard Agridose AI */}
              <div className="bg-[#F3EEDF] text-[#303B34] rounded-xl border border-white/20 p-5 sm:p-6 shadow-2xl lg:-rotate-2 lg:mr-10 transition-transform">
                {/* Baris info lahan */}
                <div className="flex items-center justify-between gap-2 pb-3.5 mb-4 border-b border-[#303B34]/12">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[#214D38] text-[18px]">landscape</span>
                    <span className="text-[13px] font-semibold text-[#303B34]">
                      Tanah Lempung &bull; <span className="font-mono tabular-nums">1.000 m&sup2;</span>
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold text-[#214D38]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#214D38]" />
                    ESP32 Aktif
                  </span>
                </div>

                {/* Skor kesuburan mini */}
                <div className="bg-[#214D38] text-[#F3EEDF] rounded-lg p-4 mb-4 flex items-center justify-between gap-3">
                  <div>
                    <span className="block font-mono text-[10px] uppercase tracking-wider text-[#F3EEDF]/70">
                      Status Kesuburan Tanah
                    </span>
                    <span className="font-serif text-[20px] font-semibold leading-tight">
                      Cukup Subur
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="font-mono tabular-nums text-[28px] font-bold leading-none">76</span>
                    <span className="font-mono text-[12px] text-[#F3EEDF]/70">/100</span>
                  </div>
                </div>

                {/* N-P-K Bar */}
                <div className="space-y-3 mb-4">
                  <div className="flex items-center justify-between text-[11px] font-mono text-[#303B34]/65">
                    <span className="font-sans font-semibold text-[#303B34] text-[12px]">Unsur Hara NPK</span>
                    <span>Zona Ideal</span>
                  </div>

                  {/* N */}
                  <div>
                    <div className="flex items-center justify-between text-[12px] mb-1">
                      <span className="font-medium text-[#303B34]">
                        Nitrogen (N) <span className="font-mono tabular-nums font-bold">18/50</span>
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-[#B58B58]/20 text-[#704E22] font-mono text-[10px] font-semibold">
                        Kurang
                      </span>
                    </div>
                    <div className="relative h-2.5 bg-white border border-[#303B34]/15 rounded-sm overflow-hidden">
                      <div className="absolute top-0 bottom-0 left-[50%] w-[40%] bg-[#91AA82]/30 border-x border-[#214D38]/50" />
                      <div className="h-full bg-[#B58B58]" style={{ width: '36%' }} />
                    </div>
                  </div>

                  {/* P */}
                  <div>
                    <div className="flex items-center justify-between text-[12px] mb-1">
                      <span className="font-medium text-[#303B34]">
                        Fosfor (P) <span className="font-mono tabular-nums font-bold">35/50</span>
                      </span>
                      <span className="text-[11px] font-semibold text-[#214D38]">● Baik</span>
                    </div>
                    <div className="relative h-2.5 bg-white border border-[#303B34]/15 rounded-sm overflow-hidden">
                      <div className="absolute top-0 bottom-0 left-[50%] w-[34%] bg-[#91AA82]/30 border-x border-[#214D38]/50" />
                      <div className="h-full bg-[#214D38]" style={{ width: '70%' }} />
                    </div>
                  </div>

                  {/* K */}
                  <div>
                    <div className="flex items-center justify-between text-[12px] mb-1">
                      <span className="font-medium text-[#303B34]">
                        Kalium (K) <span className="font-mono tabular-nums font-bold">48/50</span>
                      </span>
                      <span className="text-[11px] font-semibold text-[#214D38]">● Tinggi</span>
                    </div>
                    <div className="relative h-2.5 bg-white border border-[#303B34]/15 rounded-sm overflow-hidden">
                      <div className="absolute top-0 bottom-0 left-[60%] w-[36%] bg-[#91AA82]/30 border-x border-[#214D38]/50" />
                      <div className="h-full bg-[#214D38]" style={{ width: '96%' }} />
                    </div>
                  </div>
                </div>

                {/* Rekomendasi Tanaman Top 1 */}
                <div className="bg-white rounded-lg border border-[#303B34]/12 p-3.5 flex items-center justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-[#303B34]/60 block">
                      Rekomendasi Utama
                    </span>
                    <span className="font-serif text-[17px] font-semibold text-[#303B34]">
                      🌶️ Cabai Merah Keriting
                    </span>
                  </div>
                  <span className="px-2.5 py-1 rounded bg-[#214D38] text-[#F3EEDF] font-mono tabular-nums text-[12px] font-bold whitespace-nowrap">
                    96% Cocok
                  </span>
                </div>
              </div>

              {/* Kartu Kecil Melayang di Kanan: Sensor Monospace + Takaran Pupuk */}
              <div className="bg-white text-[#303B34] rounded-xl border border-[#303B34]/15 p-4 shadow-2xl lg:w-64 lg:absolute lg:-bottom-6 lg:-right-2 lg:rotate-2 z-10">
                <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-[#303B34]/10">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#214D38]">
                    Pembacaan Sensor
                  </span>
                  <span className="w-2 h-2 rounded-full bg-[#214D38]" />
                </div>

                <div className="grid grid-cols-2 border border-[#303B34]/12 rounded-lg overflow-hidden mb-3">
                  <div className="p-2.5 border-r border-b border-[#303B34]/12">
                    <span className="text-[10px] text-[#303B34]/60 uppercase block">Keasaman</span>
                    <span className="font-mono tabular-nums text-[15px] font-bold text-[#303B34]">pH 6.5</span>
                  </div>
                  <div className="p-2.5 border-b border-[#303B34]/12">
                    <span className="text-[10px] text-[#303B34]/60 uppercase block">Kelembaban</span>
                    <span className="font-mono tabular-nums text-[15px] font-bold text-[#303B34]">64%</span>
                  </div>
                  <div className="p-2.5 border-r border-[#303B34]/12">
                    <span className="text-[10px] text-[#303B34]/60 uppercase block">Suhu Tanah</span>
                    <span className="font-mono tabular-nums text-[15px] font-bold text-[#303B34]">26.5°C</span>
                  </div>
                  <div className="p-2.5">
                    <span className="text-[10px] text-[#303B34]/60 uppercase block">Saran Pupuk</span>
                    <span className="font-mono tabular-nums text-[14px] font-bold text-[#704E22]">Urea +12 kg</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 rounded bg-[#B58B58]/15 border border-[#B58B58]/40 px-2.5 py-1.5 text-[11px] font-medium text-[#704E22]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#B58B58] shrink-0" />
                  <span>Tunda KCl &bull; Hemat modal pupuk</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== 3. SECTION #TENTANG ==================== */}
      <section id="tentang" className="scroll-mt-16 bg-[#1B3B2B] text-[#F3EEDF] py-24 px-4 sm:px-6">
        {/* Blok A — Bento Card Besar */}
        <div className="max-w-7xl mx-auto rounded-2xl overflow-hidden border border-white/10 grid grid-cols-1 lg:grid-cols-2 bg-[#163325]">
          {/* Kiri */}
          <div
            className="p-8 sm:p-10 lg:p-12 flex flex-col justify-between relative"
            style={{
              backgroundImage:
                'radial-gradient(circle at 20% 20%, rgba(145, 170, 130, 0.1) 0%, transparent 55%), radial-gradient(circle at 80% 85%, rgba(181, 139, 88, 0.08) 0%, transparent 50%)',
            }}
          >
            <div>
              <span className="font-mono text-[12px] uppercase tracking-widest text-[#91AA82] font-semibold">
                TENTANG AGRIDOSE AI
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F3EEDF] leading-tight mt-3 mb-6">
                Fondasi Kami: Keputusan Tanam dari Data Tanah.
              </h2>
              <p className="text-[15px] sm:text-[16px] text-[#F3EEDF]/80 leading-relaxed">
                Agridose AI hadir untuk menggantikan kebiasaan pemupukan berbasis perkiraan dengan pengukuran langsung di lahan. Menggunakan alat sensor tanah 7-in-1 berbasis ESP32 yang dipadukan dengan model AI Random Forest berakurasi <span className="font-mono">99,55%</span>, seluruh angka disajikan dalam bahasa lapangan yang terang dan ramah dipakai petani senior usia <span className="font-mono">45–65</span> tahun.
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-white/10 flex flex-wrap items-center gap-6 font-mono text-[12px] text-[#91AA82]">
              <span>● Berbasis ESP32 Lapangan</span>
              <span>● Tanpa Istilah Laboratorium Rumit</span>
            </div>
          </div>

          {/* Kanan: Grid 2x2 dengan garis pembatas tipis */}
          <div className="grid grid-cols-1 sm:grid-cols-2 border-t lg:border-t-0 lg:border-l border-white/10">
            {/* Kotak 1: Foto close-up tunas tanaman/tanah subur */}
            <div className="border-b sm:border-r border-white/10 min-h-[210px] relative overflow-hidden bg-[#12291E]">
              <img
                src="https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?w=800&q=80"
                alt="Tunas tanaman hijau tumbuh di tanah subur"
                className="w-full h-full object-cover absolute inset-0"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#12291E]/75 via-transparent to-transparent" />
              <div className="relative z-10 h-full flex flex-col justify-end p-5">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#F3EEDF]/90">
                  Pengukuran Titik Akar
                </span>
              </div>
            </div>

            {/* Kotak 2 */}
            <div className="p-6 sm:p-7 border-b border-white/10 flex flex-col justify-between gap-4">
              <span className="material-symbols-outlined text-[#91AA82] text-[26px]">sensors</span>
              <div>
                <h3 className="font-serif text-[20px] font-semibold text-[#F3EEDF] mb-1.5">
                  Sensor Tanah 7-in-1
                </h3>
                <p className="text-[14px] text-[#F3EEDF]/75 leading-relaxed">
                  Membaca N, P, K, pH, suhu, kelembaban, dan kadar pupuk langsung dari lahan.
                </p>
              </div>
            </div>

            {/* Kotak 3 */}
            <div className="p-6 sm:p-7 border-b sm:border-b-0 sm:border-r border-white/10 flex flex-col justify-between gap-4">
              <span className="material-symbols-outlined text-[#B58B58] text-[26px]">compost</span>
              <div>
                <h3 className="font-serif text-[20px] font-semibold text-[#F3EEDF] mb-1.5">
                  Anti Over-Fertilization
                </h3>
                <p className="text-[14px] text-[#F3EEDF]/75 leading-relaxed">
                  Menghitung takaran pupuk dalam kg sesuai luas lahan sekaligus mencegah pemborosan.
                </p>
              </div>
            </div>

            {/* Kotak 4 */}
            <div className="p-6 sm:p-7 flex flex-col justify-between gap-4">
              <span className="material-symbols-outlined text-[#91AA82] text-[26px]">analytics</span>
              <div>
                <h3 className="font-serif text-[20px] font-semibold text-[#F3EEDF] mb-1.5">
                  AI Random Forest 99,55%
                </h3>
                <p className="text-[14px] text-[#F3EEDF]/75 leading-relaxed">
                  Diuji pada <span className="font-mono">2.200</span> data agronomi untuk <span className="font-mono">22</span> komoditas dengan pengaruh NPK <span className="font-mono">43,2%</span>.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Blok B — Banner Visi */}
        <div className="max-w-7xl mx-auto mt-16 rounded-2xl overflow-hidden border border-white/10 relative bg-[#12291E]">
          {/* Latar foto daun hijau gelap + overlay gelap */}
          <img
            src="https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?w=1400&q=80"
            alt="Hamparan daun hijau segar"
            className="w-full h-full object-cover absolute inset-0 opacity-30"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#12291E]/75 via-[#12291E]/80 to-[#12291E]/95" />

          {/* Konten tengah */}
          <div className="relative z-10 py-14 sm:py-16 px-6 sm:px-12 text-center border-b border-white/10">
            <span className="block font-mono text-[12px] uppercase tracking-widest text-[#91AA82] mb-3">
              Visi:
            </span>
            <h3 className="font-serif italic text-3xl sm:text-4xl lg:text-5xl text-[#F3EEDF] leading-tight max-w-4xl mx-auto">
              &ldquo;Tanah Terjaga, Modal Terukur, Panen Maksimal.&rdquo;
            </h3>
          </div>

          {/* Baris bawah banner */}
          <div className="relative z-10 p-6 sm:px-10 sm:py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 bg-[#12291E]/85">
            <p className="text-[15px] text-[#F3EEDF]/80 leading-relaxed max-w-2xl">
              Misi kami memberdayakan petani Indonesia dengan teknologi ukur tanah yang praktis, berbahasa jelas, dan tanpa istilah rumit sehingga setiap pemupukan tepat sasaran.
            </p>
            <a
              href="#solusi"
              className="px-6 py-3.5 rounded-full bg-[#214D38] hover:bg-[#2a5f46] border border-[#91AA82]/35 text-[#F3EEDF] text-[14px] font-semibold whitespace-nowrap inline-flex items-center gap-2 transition-colors"
            >
              <span>Jelajahi Solusi Kami</span>
              <span aria-hidden="true">&darr;</span>
            </a>
          </div>
        </div>
      </section>

      {/* ==================== 4. SECTION #SOLUSI ==================== */}
      <section id="solusi" className="scroll-mt-16 bg-[#F3EEDF] text-[#303B34] py-24 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto text-center">
          <span className="font-mono text-[12px] uppercase tracking-widest text-[#214D38] font-semibold">
            SOLUSI AGRIDOSE AI
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#303B34] leading-tight mt-3 mb-4">
            Satu Platform, Tiga Solusi Lapangan
          </h2>
          <p className="text-[16px] sm:text-[17px] text-[#303B34]/75 leading-relaxed">
            Sensor membaca kondisi tanah, AI menerjemahkan jadi takaran pupuk dan pilihan tanaman.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-7xl mx-auto mt-12">
          {/* Kartu 1 */}
          <div className="bg-white rounded-xl border border-[#303B34]/12 p-6 sm:p-7 flex flex-col">
            <span className="material-symbols-outlined text-[#214D38] text-[28px] mb-4">scale</span>
            <span className="font-mono text-[11px] uppercase tracking-widest text-[#214D38] font-semibold">
              PEMUPUKAN PRESISI
            </span>
            <h3 className="font-serif text-[24px] font-semibold text-[#303B34] mt-1.5 mb-2.5">
              Takaran Pupuk Anti-Boros
            </h3>
            <p className="text-[14px] text-[#303B34]/75 leading-relaxed mb-5">
              Menghitung kebutuhan pupuk tunggal secara terukur berdasarkan angka hara aktual di petak lahan Anda.
            </p>
            <div className="border-t border-[#303B34]/10 pt-5 mt-auto space-y-3 text-[14px] text-[#303B34]">
              <div className="flex items-start gap-2.5">
                <span className="material-symbols-outlined text-[18px] text-[#214D38] mt-0.5 shrink-0">check</span>
                <span>Takaran Urea/SP-36/KCL dalam <span className="font-mono font-semibold">kg</span> per luas <span className="font-mono font-semibold">m&sup2;</span></span>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="material-symbols-outlined text-[18px] text-[#214D38] mt-0.5 shrink-0">check</span>
                <span>Peringatan unsur yang tidak perlu ditambah</span>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="material-symbols-outlined text-[18px] text-[#214D38] mt-0.5 shrink-0">check</span>
                <span>Cegah tanah jenuh dan hemat modal pupuk</span>
              </div>
            </div>
          </div>

          {/* Kartu 2 (Sorotan Tengah) */}
          <div className="bg-white rounded-xl border-2 border-[#214D38] p-6 sm:p-7 flex flex-col">
            <span className="material-symbols-outlined text-[#214D38] text-[28px] mb-4">psychology</span>
            <span className="font-mono text-[11px] uppercase tracking-widest text-[#214D38] font-semibold">
              AI RANDOM FOREST
            </span>
            <h3 className="font-serif text-[24px] font-semibold text-[#303B34] mt-1.5 mb-2.5">
              Rekomendasi 22 Komoditas
            </h3>
            <p className="text-[14px] text-[#303B34]/75 leading-relaxed mb-5">
              Memeringkat kecocokan tanaman pangan dan hortikultura paling sesuai dengan kondisi tanah saat ini.
            </p>
            <div className="border-t border-[#303B34]/10 pt-5 mt-auto space-y-3 text-[14px] text-[#303B34]">
              <div className="flex items-start gap-2.5">
                <span className="material-symbols-outlined text-[18px] text-[#214D38] mt-0.5 shrink-0">check</span>
                <span>Akurasi uji <span className="font-mono font-semibold">99,55%</span> dari <span className="font-mono font-semibold">2.200</span> data agronomi</span>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="material-symbols-outlined text-[18px] text-[#214D38] mt-0.5 shrink-0">check</span>
                <span>Bobot utama unsur hara NPK <span className="font-mono font-semibold">43,2%</span></span>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="material-symbols-outlined text-[18px] text-[#214D38] mt-0.5 shrink-0">check</span>
                <span>Alasan kecocokan langsung dari angka sensor</span>
              </div>
            </div>
          </div>

          {/* Kartu 3 */}
          <div className="bg-white rounded-xl border border-[#303B34]/12 p-6 sm:p-7 flex flex-col">
            <span className="material-symbols-outlined text-[#B58B58] text-[28px] mb-4">print</span>
            <span className="font-mono text-[11px] uppercase tracking-widest text-[#704E22] font-semibold">
              RAMAH LAPANGAN
            </span>
            <h3 className="font-serif text-[24px] font-semibold text-[#303B34] mt-1.5 mb-2.5">
              Panduan & Cetak Laporan A4
            </h3>
            <p className="text-[14px] text-[#303B34]/75 leading-relaxed mb-5">
              Tampilan bersih dan mudah dibawa ke lahan atau toko pertanian dalam bentuk dokumen cetak rapi.
            </p>
            <div className="border-t border-[#303B34]/10 pt-5 mt-auto space-y-3 text-[14px] text-[#303B34]">
              <div className="flex items-start gap-2.5">
                <span className="material-symbols-outlined text-[18px] text-[#214D38] mt-0.5 shrink-0">check</span>
                <span>Jadwal <span className="font-mono font-semibold">3</span> fase tanam & penanganan hama aman</span>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="material-symbols-outlined text-[18px] text-[#214D38] mt-0.5 shrink-0">check</span>
                <span>Kontras tinggi ramah petani usia <span className="font-mono font-semibold">45–65</span> tahun</span>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="material-symbols-outlined text-[18px] text-[#214D38] mt-0.5 shrink-0">check</span>
                <span>Cetak <span className="font-mono font-semibold">1</span> lembar A4 untuk dibawa ke kios tani</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== 5. SECTION #CARA-KERJA ==================== */}
      <section id="cara-kerja" className="scroll-mt-16 bg-white text-[#303B34] py-24 px-4 sm:px-6 border-y border-[#303B34]/10">
        <div className="max-w-3xl mx-auto text-center">
          <span className="font-mono text-[12px] uppercase tracking-widest text-[#214D38] font-semibold">
            CARA KERJA TEKNOLOGI
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#303B34] leading-tight mt-3 mb-4">
            Dari Alat IoT ke Keputusan dalam 4 Langkah
          </h2>
          <p className="text-[16px] sm:text-[17px] text-[#303B34]/75 leading-relaxed">
            Alur sederhana dari pengukuran di kebun hingga siap dibaca di layar HP atau kertas.
          </p>
        </div>

        {/* 4 Langkah Horizontal Desktop + Garis Penghubung */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-7xl mx-auto mt-14 relative">
          {/* Garis tipis penghubung di belakang lingkaran nomor (khusus desktop lg) */}
          <div
            aria-hidden="true"
            className="hidden lg:block absolute top-6 left-[12.5%] right-[12.5%] h-px bg-[#303B34]/15 pointer-events-none"
          />

          {[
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
              title: 'Analisis AI Random Forest',
              desc: 'Model AI memproses data sensor & curah hujan untuk memeringkat 22 komoditas dan menghitung dosis pupuk (kg).',
            },
            {
              num: '04',
              title: 'Lihat di Web & Cetak A4',
              desc: 'Petani langsung melihat hasil di Dashboard HP/laptop atau mencetak laporan A4 untuk dibawa ke lahan.',
            },
          ].map((step) => (
            <div key={step.num} className="relative flex flex-col items-start">
              <div className="w-12 h-12 rounded-full bg-[#214D38] text-[#F3EEDF] font-mono tabular-nums font-bold text-[15px] flex items-center justify-center relative z-10 mb-5 ring-4 ring-white">
                {step.num}
              </div>
              <h3 className="font-serif text-[20px] font-semibold text-[#303B34] mb-2">
                {step.title}
              </h3>
              <p className="text-[14px] text-[#303B34]/75 leading-relaxed">
                {step.desc}
              </p>
            </div>
          ))}
        </div>

        {/* Strip ringkas 4 angka kunci */}
        <div className="max-w-7xl mx-auto mt-16 pt-10 border-t border-[#303B34]/12 grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
          <div>
            <span className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-[#214D38] block">
              2.200+
            </span>
            <span className="text-[13px] text-[#303B34]/70 font-medium mt-1 block">Data Agronomi</span>
          </div>
          <div>
            <span className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-[#214D38] block">
              22
            </span>
            <span className="text-[13px] text-[#303B34]/70 font-medium mt-1 block">Komoditas</span>
          </div>
          <div>
            <span className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-[#214D38] block">
              99,55%
            </span>
            <span className="text-[13px] text-[#303B34]/70 font-medium mt-1 block">Akurasi Model</span>
          </div>
          <div>
            <span className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-[#214D38] block">
              7
            </span>
            <span className="text-[13px] text-[#303B34]/70 font-medium mt-1 block">Parameter Sensor IoT</span>
          </div>
        </div>
      </section>

      {/* ==================== 6. SECTION #PAKET-LAYANAN ==================== */}
      <section id="paket-layanan" className="scroll-mt-16 bg-[#F3EEDF] text-[#303B34] py-24 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto text-center">
          <span className="font-mono text-[12px] uppercase tracking-widest text-[#214D38] font-semibold">
            PAKET LAYANAN
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#303B34] leading-tight mt-3 mb-4">
            Pilih Paket untuk Lahan Anda
          </h2>
          <p className="text-[16px] text-[#303B34]/75">
            Mulai dari pemeriksaan sensor dasar gratis atau buka seluruh fitur agronomi untuk 22 komoditas.
          </p>
        </div>

        {/* 2 Kartu Paket */}
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8 mt-12">
          {/* Paket Gratis */}
          <div className="bg-white rounded-xl border border-[#303B34]/12 p-7 flex flex-col">
            <div className="flex items-center justify-between gap-2 mb-2">
              <h3 className="font-serif text-[24px] font-semibold text-[#303B34]">Paket Gratis</h3>
              <span className="text-[12px] font-mono font-semibold text-[#214D38]">● Dasar</span>
            </div>
            <p className="text-[14px] text-[#303B34]/70 mb-5">
              Pantau kondisi dasar lahan Anda secara langsung dari sensor ESP32.
            </p>
            <div className="border-y border-[#303B34]/10 py-4 mb-6 flex items-baseline gap-2">
              <span className="font-mono tabular-nums text-3xl font-bold text-[#303B34]">Rp 0</span>
              <span className="text-[14px] text-[#303B34]/65">/ selamanya</span>
            </div>

            <ul className="space-y-3 mb-8 flex-1 text-[14px] text-[#303B34]">
              {[
                'Cek 7 parameter sensor ESP32',
                '2 rekomendasi komoditas teratas',
                'Ringkasan takaran pupuk',
                'Cetak laporan dasar',
              ].map((feat) => (
                <li key={feat} className="flex items-start gap-2.5">
                  <span className="material-symbols-outlined text-[18px] text-[#214D38] mt-0.5 shrink-0">check</span>
                  <span>{feat}</span>
                </li>
              ))}
            </ul>

            <Link
              href="/dashboard"
              className="w-full h-12 rounded-lg border border-[#303B34]/20 bg-[#F3EEDF]/60 hover:bg-[#F3EEDF] text-[#303B34] text-[15px] font-semibold flex items-center justify-center transition-colors"
            >
              Mulai Gratis
            </Link>
          </div>

          {/* Paket Pro */}
          <div className="bg-white rounded-xl border-2 border-[#B58B58] p-7 flex flex-col">
            <div className="flex items-center justify-between gap-2 mb-2">
              <h3 className="font-serif text-[24px] font-semibold text-[#214D38]">Paket Pro</h3>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#B58B58]/15 border border-[#B58B58]/45 text-[#704E22] text-[11px] font-mono font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-[#B58B58]" />
                Paling Disarankan
              </span>
            </div>
            <p className="text-[14px] text-[#303B34]/70 mb-5">
              Akses penuh seluruh rekomendasi komoditas, dosis pupuk tepat luas lahan, dan panduan hama.
            </p>
            <div className="border-y border-[#303B34]/10 py-4 mb-6 flex items-baseline gap-2">
              <span className="font-mono tabular-nums text-3xl font-bold text-[#214D38]">Rp 49.000</span>
              <span className="text-[14px] text-[#303B34]/65">/ bulan</span>
            </div>

            <ul className="space-y-3 mb-8 flex-1 text-[14px] text-[#303B34]">
              {[
                'Semua fitur Gratis',
                'Buka seluruh 22 komoditas',
                'Kalkulator pupuk presisi penuh per m²',
                'Panduan lengkap hama & pestisida aman',
                'Cetak laporan A4 tanpa batas',
              ].map((feat, idx) => (
                <li key={feat} className="flex items-start gap-2.5">
                  <span className="material-symbols-outlined text-[18px] text-[#214D38] mt-0.5 shrink-0">check</span>
                  <span className={idx === 0 ? 'font-semibold' : ''}>{feat}</span>
                </li>
              ))}
            </ul>

            <Link
              href="/pricing"
              className="w-full h-12 rounded-lg bg-[#214D38] hover:bg-[#163325] text-[#F3EEDF] text-[15px] font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <span>Lihat Detail Paket Pro</span>
              <span aria-hidden="true">&rarr;</span>
            </Link>
          </div>
        </div>

        {/* Baris metode pembayaran ringkas */}
        <div className="max-w-5xl mx-auto mt-10 pt-6 border-t border-[#303B34]/12 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[13px] text-[#303B34]/75">
          <span className="font-semibold text-[#303B34]">Metode Pembayaran:</span>
          <span>QRIS</span>
          <span>&bull;</span>
          <span>Transfer Bank (BRI, BCA, Mandiri)</span>
          <span>&bull;</span>
          <span>GoPay &amp; DANA</span>
          <span>&bull;</span>
          <span>Bayar Kolektif Kelompok Tani / Koperasi</span>
        </div>
      </section>

      {/* ==================== 7. FOOTER ==================== */}
      <footer className="bg-[#12291E] text-[#F3EEDF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Kolom 1: Brand Agridose AI */}
          <div className="md:col-span-5">
            <div className="inline-flex bg-[#F3EEDF] px-3 py-1 rounded-full mb-4">
              <BrandLogo className="h-7 w-auto" />
            </div>
            <p className="text-[14px] text-[#F3EEDF]/75 leading-relaxed max-w-sm">
              Platform pemantauan tanah IoT ESP32 dan AI Random Forest untuk menghitung takaran pupuk tepat serta rekomendasi tanaman sesuai lahan Anda.
            </p>
          </div>

          {/* Kolom 2: Navigasi */}
          <div className="md:col-span-3">
            <h4 className="font-mono text-[11px] uppercase tracking-widest text-[#91AA82] font-semibold mb-4">
              Navigasi
            </h4>
            <ul className="space-y-2.5 text-[14px]">
              {NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <a href={item.href} className="text-[#F3EEDF]/80 hover:text-[#F3EEDF] transition-colors">
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Kolom 3: Akses Platform */}
          <div className="md:col-span-4">
            <h4 className="font-mono text-[11px] uppercase tracking-widest text-[#91AA82] font-semibold mb-4">
              Akses Platform
            </h4>
            <ul className="space-y-2.5 text-[14px]">
              <li>
                <Link href="/dashboard" className="text-[#F3EEDF]/80 hover:text-[#F3EEDF] transition-colors">
                  Buka Dashboard
                </Link>
              </li>
              <li>
                <Link href="/login" className="text-[#F3EEDF]/80 hover:text-[#F3EEDF] transition-colors">
                  Masuk
                </Link>
              </li>
              <li>
                <Link href="/register" className="text-[#F3EEDF]/80 hover:text-[#F3EEDF] transition-colors">
                  Daftar Akun
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="text-[#F3EEDF]/80 hover:text-[#F3EEDF] transition-colors">
                  Paket Pro
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Garis bawah */}
        <div className="border-t border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 text-center text-[12px] text-[#F3EEDF]/65">
            &copy; 2026 Agridose AI. Pertanian Presisi Berbasis IoT &amp; AI.
          </div>
        </div>
      </footer>
    </div>
  );
}
