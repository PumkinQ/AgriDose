'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import AuthSplitLayout from '@/components/AuthSplitLayout';
import { AccountCategory, useApp } from '@/lib/context/AppContext';

export default function RegisterPage() {
  const router = useRouter();
  const { login, updateProfile } = useApp();

  const [fullName, setFullName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [category, setCategory] = useState<AccountCategory>('petani');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const passwordsMatch =
    confirmPassword.length > 0 && confirmPassword === password;
  const passwordsMismatch =
    confirmPassword.length > 0 && confirmPassword !== password;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!fullName.trim()) {
      setError('Nama lengkap wajib diisi.');
      return;
    }
    if (!identifier.trim()) {
      setError('Email atau No. HP wajib diisi.');
      return;
    }
    if (password.length < 8) {
      setError('Kata sandi minimal 8 karakter.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Kata sandi belum cocok. Periksa kembali.');
      return;
    }

    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    login(fullName.trim());
    updateProfile({
      userName: fullName.trim(),
      userContact: identifier.trim(),
      userCategory: category,
      userOrg:
        category === 'mitra' ? 'Kios Tani / BUMDes Mitra' : 'Kelompok Tani Mandiri',
    });
    router.push('/dashboard');
  };

  const handleGoogleDemoRegister = async () => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 500));
    login('Pak Budi');
    router.push('/dashboard');
  };

  const inputClass =
    'w-full bg-[#F5F7F5] border border-transparent focus:border-[#1B4332]/40 focus:bg-white rounded-xl h-12 pl-11 pr-4 text-[15px] text-[#173326] placeholder:text-[#2A342E]/40 outline-none transition-all';

  return (
    <AuthSplitLayout>
      <div className="bg-white rounded-2xl p-8 sm:p-10 border border-[#153226]/8 shadow-[0_12px_40px_rgba(21,50,38,0.06)]">
        <h1 className="text-2xl font-semibold tracking-tight text-[#173326]">
          Buat Akun Agridose
        </h1>
        <p className="text-sm text-[#2A342E]/65 mt-1.5 mb-7 leading-relaxed">
          Mulai analisis kesuburan tanah dan takaran pupuk presisi.
        </p>

        <form className="space-y-4" onSubmit={handleSubmit}>
          {error && (
            <div className="bg-[#B58B58]/15 border border-[#B58B58]/40 text-[#704E22] rounded-xl px-4 py-3 text-sm font-medium flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#B58B58] shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {/* Nama Lengkap */}
          <div>
            <label
              htmlFor="fullName"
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
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </span>
              <input
                id="fullName"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Contoh: Budi Santoso"
                className={inputClass}
              />
            </div>
          </div>

          {/* Email atau No. HP */}
          <div>
            <label
              htmlFor="identifier"
              className="block text-sm font-medium text-[#173326] mb-1.5"
            >
              Email atau No. HP
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#2A342E]/45 pointer-events-none">
                <svg
                  className="w-[18px] h-[18px]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.75}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="2" y="4" width="20" height="16" rx="2" />
                  <path d="M22 7l-10 7L2 7" />
                </svg>
              </span>
              <input
                id="identifier"
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="0812xxxx atau nama@email.com"
                className={inputClass}
              />
            </div>
          </div>

          {/* Kategori Akun */}
          <div>
            <span className="block text-sm font-medium text-[#173326] mb-1.5">
              Kategori Akun
            </span>
            <div className="grid grid-cols-2 gap-2 bg-[#F5F7F5] p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setCategory('petani')}
                className={`h-10 rounded-lg text-sm font-medium transition-all ${
                  category === 'petani'
                    ? 'bg-[#1B4332] text-white'
                    : 'text-[#2A342E]/75 hover:text-[#173326]'
                }`}
              >
                Petani Mandiri
              </button>
              <button
                type="button"
                onClick={() => setCategory('mitra')}
                className={`h-10 rounded-lg text-sm font-medium transition-all ${
                  category === 'mitra'
                    ? 'bg-[#1B4332] text-white'
                    : 'text-[#2A342E]/75 hover:text-[#173326]'
                }`}
              >
                Mitra Kios / Desa
              </button>
            </div>
          </div>

          {/* Kata Sandi */}
          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-[#173326] mb-1.5"
            >
              Kata Sandi
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#2A342E]/45 pointer-events-none">
                <svg
                  className="w-[18px] h-[18px]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.75}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
              </span>
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 8 karakter"
                className="w-full bg-[#F5F7F5] border border-transparent focus:border-[#1B4332]/40 focus:bg-white rounded-xl h-12 pl-11 pr-12 text-[15px] text-[#173326] placeholder:text-[#2A342E]/40 outline-none transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#2A342E]/50 hover:text-[#173326] p-1 transition-colors"
              >
                {showPassword ? (
                  <svg
                    className="w-[18px] h-[18px]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.75}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                    <line x1="1" y1="1" x2="23" y2="23" />
                  </svg>
                ) : (
                  <svg
                    className="w-[18px] h-[18px]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.75}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* Konfirmasi Kata Sandi */}
          <div>
            <label
              htmlFor="confirmPassword"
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
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
              </span>
              <input
                id="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ulangi kata sandi"
                className={`w-full bg-[#F5F7F5] border rounded-xl h-12 pl-11 pr-12 text-[15px] text-[#173326] placeholder:text-[#2A342E]/40 outline-none transition-all focus:bg-white ${
                  passwordsMismatch
                    ? 'border-red-400 focus:border-red-500'
                    : passwordsMatch
                      ? 'border-[#1B4332]/50 focus:border-[#1B4332]'
                      : 'border-transparent focus:border-[#1B4332]/40'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={
                  showConfirmPassword
                    ? 'Sembunyikan konfirmasi kata sandi'
                    : 'Tampilkan konfirmasi kata sandi'
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#2A342E]/50 hover:text-[#173326] p-1 transition-colors"
              >
                {showConfirmPassword ? (
                  <svg
                    className="w-[18px] h-[18px]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.75}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                    <line x1="1" y1="1" x2="23" y2="23" />
                  </svg>
                ) : (
                  <svg
                    className="w-[18px] h-[18px]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.75}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
            {passwordsMatch && (
              <p className="mt-1.5 text-xs font-medium text-[#1B4332]">
                Kata sandi cocok
              </p>
            )}
            {passwordsMismatch && (
              <p className="mt-1.5 text-xs font-medium text-red-600">
                Kata sandi belum cocok
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 bg-[#1B4332] hover:bg-[#153226] text-white font-medium rounded-xl mt-2 transition-colors active:scale-[0.99] disabled:opacity-60"
          >
            {loading ? 'Mendaftarkan Akun...' : 'Daftar & Buka Dashboard'}
          </button>
        </form>

        {/* Pemisah ATAU */}
        <div className="relative flex items-center justify-center my-6">
          <div className="w-full h-px bg-[#153226]/10" />
          <span className="absolute bg-white px-3 text-xs tracking-wider text-[#2A342E]/45 font-medium">
            ATAU
          </span>
        </div>

        {/* Tombol Google */}
        <button
          type="button"
          disabled={loading}
          onClick={handleGoogleDemoRegister}
          className="w-full h-11 bg-white border border-[#153226]/15 hover:bg-[#F5F7F5] text-[#173326] font-medium rounded-xl inline-flex items-center justify-center gap-2.5 text-[15px] transition-colors active:scale-[0.99]"
        >
          <svg className="w-[18px] h-[18px] shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              fill="#4285F4"
            />
            <path
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              fill="#34A853"
            />
            <path
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              fill="#FBBC05"
            />
            <path
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              fill="#EA4335"
            />
          </svg>
          <span>Daftar dengan Google</span>
        </button>

        {/* Tautan Masuk */}
        <p className="text-sm text-[#2A342E]/70 mt-6 text-center">
          Sudah memiliki akun?{' '}
          <Link href="/login" className="font-semibold text-[#1B4332] hover:underline">
            Masuk di sini
          </Link>
        </p>
      </div>
    </AuthSplitLayout>
  );
}
