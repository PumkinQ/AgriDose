'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import BottomNav from '@/components/BottomNav';
import DashboardSidebar from '@/components/DashboardSidebar';
import { useApp } from '@/lib/context/AppContext';
import { PRICING_PLANS } from '@/lib/pricing-data';
import { SENSOR_PRESETS } from '@/lib/sensor-presets';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'PB';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export default function AccountPage() {
  const router = useRouter();
  const {
    userName,
    userContact,
    userOrg,
    userRegion,
    userCategory,
    userPlan,
    proTier,
    deviceCode,
    setDeviceCode,
    updateProfile,
    activePreset,
    applyPreset,
    logout,
    activateProTier,
    downgradeToFreeSimulation,
  } = useApp();

  const [fullName, setFullName] = useState(userName);
  const [contact, setContact] = useState(userContact);
  const [orgName, setOrgName] = useState(userOrg);
  const [region, setRegion] = useState(userRegion);
  const [deviceInput, setDeviceInput] = useState(deviceCode);

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);

  const [profileToast, setProfileToast] = useState<string | null>(null);
  const [deviceToast, setDeviceToast] = useState<string | null>(null);
  const [passwordToast, setPasswordToast] = useState<{ ok: boolean; msg: string } | null>(null);

  useEffect(() => {
    setFullName(userName);
    setContact(userContact);
    setOrgName(userOrg);
    setRegion(userRegion);
    setDeviceInput(deviceCode);
  }, [userName, userContact, userOrg, userRegion, deviceCode]);

  const isPro = userPlan === 'pro';
  const activePlanObj =
    PRICING_PLANS.find((p) => p.id === (isPro ? proTier : 'FREE')) ?? PRICING_PLANS[0];

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      userName: fullName.trim() || 'Pak Budi',
      userContact: contact.trim(),
      userOrg: orgName.trim(),
      userRegion: region.trim(),
    });
    setProfileToast('Perubahan profil & data mitra berhasil disimpan.');
    setTimeout(() => setProfileToast(null), 3000);
  };

  const handleSaveDevice = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = deviceInput.trim().toUpperCase() || 'ESP-AGRI-001';
    setDeviceCode(cleaned);
    setDeviceInput(cleaned);
    setDeviceToast(`Kode perangkat ${cleaned} ditautkan ke sesi aktif.`);
    setTimeout(() => setDeviceToast(null), 3000);
  };

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      setPasswordToast({ ok: false, msg: 'Kata sandi baru minimal 8 karakter.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordToast({ ok: false, msg: 'Konfirmasi kata sandi belum cocok.' });
      return;
    }
    setNewPassword('');
    setConfirmPassword('');
    setPasswordToast({ ok: true, msg: 'Kata sandi berhasil diperbarui.' });
    setTimeout(() => setPasswordToast(null), 3000);
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const inputClass =
    'w-full bg-[#F5F7F5] border border-transparent focus:border-[#1B4332]/40 focus:bg-white rounded-xl h-12 pl-11 pr-4 text-[15px] text-[#173326] placeholder:text-[#2A342E]/40 outline-none transition-all';

  const activePresetObj = SENSOR_PRESETS.find((p) => p.id === activePreset) ?? null;

  return (
    <>
      <div className="lg:flex min-h-screen bg-[#F6F7F5] text-[#173326] font-sans">
        {/* Sidebar Kiri Desktop */}
        <DashboardSidebar
          activeItem="account"
          isPro={isPro}
          activePresetName={activePresetObj?.name}
          onLogout={logout}
        />

        {/* Top Header Mobile (< 1024px) */}
        <header className="lg:hidden sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#153226]/10 px-4 h-16 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center">
            <img
              src="/images/logo-agridose.png"
              alt="Agridose AI"
              className="h-8 w-auto object-contain mix-blend-multiply select-none"
            />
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
          <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 space-y-6">
            {/* Tombol Kembali ke Dashboard */}
            <div className="flex items-center justify-between gap-3">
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
              <span className="text-xs font-mono text-[#2A342E]/60">
                Pengaturan Akun &amp; Alat
              </span>
            </div>

            {/* Kartu Banner Profil */}
            <section className="rounded-2xl overflow-hidden relative bg-[#153226] text-white p-6 sm:p-8 shadow-[0_12px_40px_rgba(21,50,38,0.08)]">
              <img
                src="https://images.unsplash.com/photo-1514922604607-efc5beaa88a7?auto=format&fit=crop&w=1600&q=80"
                alt="Sawah terasering hijau Indonesia"
                className="object-cover absolute inset-0 w-full h-full opacity-35"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-r from-[#0F241B]/95 via-[#153226]/85 to-[#153226]/75"
              />

              <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-white/15 border border-white/25 backdrop-blur-sm text-[#A8D663] font-mono text-xl font-bold flex items-center justify-center shrink-0">
                    {getInitials(userName)}
                  </div>
                  <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-white">
                      {userName}
                    </h1>
                    <p className="text-sm text-white/80 mt-0.5">
                      {userCategory === 'mitra'
                        ? 'Mitra Kios / Desa'
                        : 'Kelompok Tani / Petani Mandiri'}{' '}
                      &bull; {userOrg}
                    </p>
                    <div className="mt-2.5 inline-flex items-center gap-2">
                      {isPro ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#A8D663] text-[#153226] text-xs font-semibold">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#153226]" aria-hidden="true" />
                          Mitra Pro &bull; Aktif
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-white text-xs font-medium">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#A8D663]" aria-hidden="true" />
                          Paket Gratis
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <Link
                  href="/pricing"
                  className="w-fit inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-[#F5F7F5] text-[#153226] text-sm font-semibold transition-colors shrink-0"
                >
                  <span>Kelola Paket</span>
                  <span aria-hidden="true">&rarr;</span>
                </Link>
              </div>
            </section>

            {/* Kartu 1 — Informasi Profil & Mitra */}
            <section className="bg-white rounded-2xl p-6 sm:p-8 border border-[#153226]/8 shadow-[0_8px_30px_rgba(21,50,38,0.04)]">
              <div className="mb-6">
                <h2 className="text-lg font-semibold text-[#173326]">
                  Informasi Profil &amp; Mitra
                </h2>
                <p className="text-sm text-[#2A342E]/65 mt-0.5">
                  Identitas pemilik lahan yang ditampilkan pada laporan cetak A4.
                </p>
              </div>

              <form onSubmit={handleSaveProfile} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Nama Lengkap */}
                  <div>
                    <label
                      htmlFor="acc-name"
                      className="block text-sm font-medium text-[#173326] mb-1.5"
                    >
                      Nama Lengkap
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#2A342E]/45 pointer-events-none">
                        <svg
                          className="w-[18px] h-[18px]"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        >
                          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                          <circle cx="12" cy="7" r="4" />
                        </svg>
                      </span>
                      <input
                        id="acc-name"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  {/* Email / No. WA */}
                  <div>
                    <label
                      htmlFor="acc-contact"
                      className="block text-sm font-medium text-[#173326] mb-1.5"
                    >
                      Email / No. WA
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#2A342E]/45 pointer-events-none">
                        <svg
                          className="w-[18px] h-[18px]"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        >
                          <rect x="2" y="4" width="20" height="16" rx="2" />
                          <path d="M22 7l-10 7L2 7" />
                        </svg>
                      </span>
                      <input
                        id="acc-contact"
                        type="text"
                        value={contact}
                        onChange={(e) => setContact(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  {/* Nama Desa / Kios Tani */}
                  <div>
                    <label
                      htmlFor="acc-org"
                      className="block text-sm font-medium text-[#173326] mb-1.5"
                    >
                      Nama Desa / Kios Tani
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#2A342E]/45 pointer-events-none">
                        <svg
                          className="w-[18px] h-[18px]"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        >
                          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                          <polyline points="9 22 9 12 15 12 15 22" />
                        </svg>
                      </span>
                      <input
                        id="acc-org"
                        type="text"
                        value={orgName}
                        onChange={(e) => setOrgName(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  {/* Kabupaten / Provinsi */}
                  <div>
                    <label
                      htmlFor="acc-region"
                      className="block text-sm font-medium text-[#173326] mb-1.5"
                    >
                      Kabupaten / Provinsi
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#2A342E]/45 pointer-events-none">
                        <svg
                          className="w-[18px] h-[18px]"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        >
                          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                          <circle cx="12" cy="10" r="3" />
                        </svg>
                      </span>
                      <input
                        id="acc-region"
                        type="text"
                        value={region}
                        onChange={(e) => setRegion(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <button
                    type="submit"
                    className="bg-[#1B4332] hover:bg-[#153226] text-white font-medium rounded-xl px-6 h-11 text-[15px] transition-colors active:scale-[0.99]"
                  >
                    Simpan Perubahan
                  </button>
                  {profileToast && (
                    <span className="text-sm font-medium text-[#1B4332]">
                      {profileToast}
                    </span>
                  )}
                </div>
              </form>
            </section>

            {/* Kartu 2 — Paket Layanan & Perangkat IoT ESP32 */}
            <section className="bg-white rounded-2xl p-6 sm:p-8 border border-[#153226]/8 shadow-[0_8px_30px_rgba(21,50,38,0.04)] space-y-6">
              {/* Ringkasan Paket Aktif + Toggle Demo */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#153226]/10">
                <div>
                  <h2 className="text-lg font-semibold text-[#173326]">
                    Paket Layanan &amp; Perangkat IoT ESP32
                  </h2>
                  <p className="text-sm text-[#2A342E]/70 mt-1">
                    Paket aktif:{' '}
                    <strong className="text-[#173326]">{activePlanObj.title}</strong> (
                    <span className="font-mono tabular-nums font-semibold text-[#1B4332]">
                      {activePlanObj.priceDisplay}
                    </span>{' '}
                    {activePlanObj.periodDisplay})
                  </p>
                </div>

                <Link
                  href="/pricing"
                  className="text-sm font-semibold text-[#1B4332] hover:underline shrink-0"
                >
                  Buka Halaman Paket &rarr;
                </Link>
              </div>

              {/* Toggle Demo Gratis / Mitra Pro */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                  <span className="text-sm font-medium text-[#173326]">
                    Ganti Mode Gratis / Pro (Simulasi Uji Coba)
                  </span>
                  <span className="text-xs text-[#2A342E]/60">
                    Untuk pratinjau fitur 22 komoditas &amp; cetak penuh
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={downgradeToFreeSimulation}
                    className={`rounded-xl px-4 py-3 border text-left transition-all ${
                      !isPro
                        ? 'bg-[#1B4332] text-white border-[#1B4332]'
                        : 'bg-[#F5F7F5] text-[#173326] border-transparent hover:border-[#1B4332]/25'
                    }`}
                  >
                    <div className="text-sm font-semibold">Paket Gratis</div>
                    <div className={`font-mono tabular-nums text-xs mt-0.5 ${!isPro ? 'text-white/80' : 'text-[#2A342E]/65'}`}>
                      Rp 0 / selamanya
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => activateProTier('PRO_RENT_IOT')}
                    className={`rounded-xl px-4 py-3 border text-left transition-all ${
                      isPro && proTier === 'PRO_RENT_IOT'
                        ? 'bg-[#1B4332] text-white border-[#1B4332]'
                        : 'bg-[#F5F7F5] text-[#173326] border-transparent hover:border-[#1B4332]/25'
                    }`}
                  >
                    <div className="text-sm font-semibold">Mitra Pro: Sewa IoT</div>
                    <div className={`font-mono tabular-nums text-xs mt-0.5 ${isPro && proTier === 'PRO_RENT_IOT' ? 'text-white/80' : 'text-[#2A342E]/65'}`}>
                      Rp 1.500.000 / 2 musim
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => activateProTier('PRO_BUY_IOT')}
                    className={`rounded-xl px-4 py-3 border text-left transition-all ${
                      isPro && proTier === 'PRO_BUY_IOT'
                        ? 'bg-[#1B4332] text-white border-[#1B4332]'
                        : 'bg-[#F5F7F5] text-[#173326] border-transparent hover:border-[#1B4332]/25'
                    }`}
                  >
                    <div className="text-sm font-semibold">Mitra Pro: Beli Putus</div>
                    <div className={`font-mono tabular-nums text-xs mt-0.5 ${isPro && proTier === 'PRO_BUY_IOT' ? 'text-white/80' : 'text-[#2A342E]/65'}`}>
                      Rp 2.200.000 sekali beli
                    </div>
                  </button>
                </div>
              </div>

              {/* Sub-bagian Tautkan Perangkat IoT (ESP32) */}
              <div className="pt-5 border-t border-[#153226]/10">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h3 className="text-base font-semibold text-[#173326]">
                    Tautkan Perangkat IoT (ESP32)
                  </h3>
                  <span className="inline-flex items-center gap-2 text-xs font-medium text-[#1B4332] bg-[#F5F7F5] px-3 py-1 rounded-full">
                    <span className="w-2 h-2 rounded-full bg-[#214D38]" aria-hidden="true" />
                    {activePresetObj ? 'Mode Simulasi' : 'Terhubung'}
                  </span>
                </div>

                <form onSubmit={handleSaveDevice} className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#2A342E]/45 pointer-events-none">
                      <svg
                        className="w-[18px] h-[18px]"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      >
                        <rect x="4" y="4" width="16" height="16" rx="2" />
                        <rect x="9" y="9" width="6" height="6" />
                      </svg>
                    </span>
                    <input
                      type="text"
                      value={deviceInput}
                      onChange={(e) => setDeviceInput(e.target.value)}
                      placeholder="ESP-AGRI-001"
                      aria-label="Kode perangkat IoT ESP32"
                      className={`${inputClass} font-mono uppercase`}
                    />
                  </div>
                  <button
                    type="submit"
                    className="bg-[#1B4332] hover:bg-[#153226] text-white font-medium rounded-xl px-6 h-12 text-sm transition-colors shrink-0"
                  >
                    Simpan Kode Alat
                  </button>
                </form>

                {deviceToast && (
                  <p className="text-xs font-medium text-[#1B4332] mt-2">{deviceToast}</p>
                )}

                {/* Preset Simulasi Lapangan Cepat */}
                <div className="mt-4 pt-4 border-t border-[#153226]/8">
                  <span className="text-xs font-medium text-[#2A342E]/65 block mb-2">
                    Preset Simulasi Pembacaan Sensor ESP32:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {SENSOR_PRESETS.map((preset) => {
                      const active = activePreset === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => applyPreset(preset)}
                          className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                            active
                              ? 'bg-[#1B4332] text-white border-[#1B4332]'
                              : 'bg-[#F5F7F5] text-[#173326] border-transparent hover:border-[#1B4332]/25'
                          }`}
                        >
                          {preset.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>

            {/* Kartu 3 — Keamanan & Sesi */}
            <section className="bg-white rounded-2xl p-6 sm:p-8 border border-[#153226]/8 shadow-[0_8px_30px_rgba(21,50,38,0.04)]">
              <div className="mb-5">
                <h2 className="text-lg font-semibold text-[#173326]">
                  Keamanan &amp; Sesi
                </h2>
                <p className="text-sm text-[#2A342E]/65 mt-0.5">
                  Perbarui kata sandi akun Anda atau akhiri sesi login aktif.
                </p>
              </div>

              <form onSubmit={handleUpdatePassword} className="space-y-4 pb-6 border-b border-[#153226]/10">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Kata Sandi Baru */}
                  <div>
                    <label
                      htmlFor="acc-new-pass"
                      className="block text-sm font-medium text-[#173326] mb-1.5"
                    >
                      Kata Sandi Baru
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#2A342E]/45 pointer-events-none">
                        <svg
                          className="w-[18px] h-[18px]"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        >
                          <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                        </svg>
                      </span>
                      <input
                        id="acc-new-pass"
                        type={showNewPass ? 'text' : 'password'}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Minimal 8 karakter"
                        className="w-full bg-[#F5F7F5] border border-transparent focus:border-[#1B4332]/40 focus:bg-white rounded-xl h-12 pl-11 pr-12 text-[15px] text-[#173326] placeholder:text-[#2A342E]/40 outline-none transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPass((p) => !p)}
                        aria-label="Lihat sandi baru"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#2A342E]/50 hover:text-[#173326] p-1"
                      >
                        <svg
                          className="w-[18px] h-[18px]"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        >
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                      </button>
                    </div>
                  </div>

                  {/* Konfirmasi Kata Sandi */}
                  <div>
                    <label
                      htmlFor="acc-confirm-pass"
                      className="block text-sm font-medium text-[#173326] mb-1.5"
                    >
                      Konfirmasi Kata Sandi
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#2A342E]/45 pointer-events-none">
                        <svg
                          className="w-[18px] h-[18px]"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        >
                          <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                        </svg>
                      </span>
                      <input
                        id="acc-confirm-pass"
                        type={showConfirmPass ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Ulangi kata sandi baru"
                        className="w-full bg-[#F5F7F5] border border-transparent focus:border-[#1B4332]/40 focus:bg-white rounded-xl h-12 pl-11 pr-12 text-[15px] text-[#173326] placeholder:text-[#2A342E]/40 outline-none transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPass((p) => !p)}
                        aria-label="Lihat konfirmasi sandi"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#2A342E]/50 hover:text-[#173326] p-1"
                      >
                        <svg
                          className="w-[18px] h-[18px]"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        >
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="submit"
                    className="bg-[#1B4332] hover:bg-[#153226] text-white font-medium rounded-xl px-6 h-11 text-sm transition-colors"
                  >
                    Perbarui Sandi
                  </button>
                  {passwordToast && (
                    <span
                      className={`text-sm font-medium ${
                        passwordToast.ok ? 'text-[#1B4332]' : 'text-red-600'
                      }`}
                    >
                      {passwordToast.msg}
                    </span>
                  )}
                </div>
              </form>

              {/* Baris Keluar Akun */}
              <div className="pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <span className="text-xs text-[#2A342E]/65">
                  Model AI Random Forest &bull; 22 Komoditas &bull; Akurasi uji 99,55%
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="border border-red-200 text-red-700 hover:bg-red-50 rounded-xl px-5 h-11 text-sm font-medium transition-colors w-fit"
                >
                  Keluar dari Akun
                </button>
              </div>
            </section>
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
