'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '@/lib/context/AppContext';
import BrandLogo from '@/components/BrandLogo';

export default function RegisterPage() {
  const router = useRouter();
  const { login } = useApp();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  // Real-time validation
  const validateConfirm = (value: string) => {
    if (value && value !== password) {
      setErrors(prev => ({ ...prev, confirmPassword: 'Kata sandi tidak sama. Periksa kembali.' }));
    } else {
      setErrors(prev => { const e = { ...prev }; delete e.confirmPassword; return e; });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (!fullName.trim()) newErrors.fullName = 'Nama lengkap wajib diisi.';
    if (!email.trim() || !email.includes('@')) newErrors.email = 'Email tidak valid.';
    if (password.length < 8) newErrors.password = 'Kata sandi minimal 8 karakter.';
    if (password !== confirmPassword) newErrors.confirmPassword = 'Kata sandi tidak sama. Periksa kembali.';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    await new Promise(r => setTimeout(r, 1000));
    login(fullName.split(' ')[0]);
    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen bg-surface flex flex-col items-center justify-center p-4">
      <main className="w-full max-w-[460px] mx-auto py-6">
        <div className="w-full bg-white rounded-xl border border-[#303B34]/12 p-6 sm:p-8">
          {/* Header */}
          <div className="flex flex-col items-center text-center mb-6">
            <BrandLogo className="h-14 w-auto mb-3" />
            <h1 className="font-display text-[26px] font-bold text-[#303B34] tracking-tight mb-1.5">Daftar Akun Baru</h1>
            <p className="text-[14px] text-[#303B34]/75 leading-relaxed max-w-[320px]">
              Hubungkan sensor lahan dan lihat rekomendasi tanam sesuai data tanah Anda.
            </p>
          </div>

          {/* Google Button */}
          <div className="mb-5">
            <button
              type="button"
              className="w-full h-[52px] px-5 rounded-lg bg-[#F3EEDF]/60 hover:bg-[#F3EEDF] border border-[#303B34]/15 transition-colors flex items-center justify-center gap-3 active:scale-[0.99]"
            >
              <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"></path>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"></path>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"></path>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"></path>
              </svg>
              <span className="text-[14px] font-semibold text-[#303B34]">Daftar dengan Google</span>
            </button>
          </div>

          {/* Divider */}
          <div className="relative flex py-4 items-center mb-2">
            <div className="flex-grow h-px bg-[#303B34]/12"></div>
            <span className="flex-shrink mx-4 text-[11px] uppercase font-semibold tracking-wider text-[#303B34]/55">atau daftar dengan email</span>
            <div className="flex-grow h-px bg-[#303B34]/12"></div>
          </div>

          {/* Form */}
          <form className="space-y-4" onSubmit={handleSubmit}>
            {/* Nama */}
            <div>
              <label className="block text-[14px] font-semibold text-[#303B34] mb-1.5" htmlFor="fullName">Nama Lengkap</label>
              <input
                id="fullName"
                type="text"
                value={fullName}
                onChange={e => setFullName(e.target.value)}
                className={`w-full h-[52px] px-4 rounded-lg bg-[#F3EEDF]/50 text-[#303B34] placeholder:text-[#303B34]/45 text-[16px] outline-none border focus:bg-white transition-colors ${errors.fullName ? 'border-[#B58B58] ring-1 ring-[#B58B58]' : 'border-[#303B34]/15 focus:border-[#214D38]'}`}
                placeholder="Contoh: Budi Santoso"
              />
              {errors.fullName && <p className="mt-1 text-[12px] text-[#704E22] font-medium">{errors.fullName}</p>}
            </div>

            {/* Email */}
            <div>
              <label className="block text-[14px] font-semibold text-[#303B34] mb-1.5" htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className={`w-full h-[52px] px-4 rounded-lg bg-[#F3EEDF]/50 text-[#303B34] placeholder:text-[#303B34]/45 text-[16px] outline-none border focus:bg-white transition-colors ${errors.email ? 'border-[#B58B58] ring-1 ring-[#B58B58]' : 'border-[#303B34]/15 focus:border-[#214D38]'}`}
                placeholder="nama@email.com"
              />
              {errors.email && <p className="mt-1 text-[12px] text-[#704E22] font-medium">{errors.email}</p>}
            </div>

            {/* Password */}
            <div>
              <label className="block text-[14px] font-semibold text-[#303B34] mb-1.5" htmlFor="password">Kata Sandi</label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className={`w-full h-[52px] pl-4 pr-24 rounded-lg bg-[#F3EEDF]/50 text-[#303B34] placeholder:text-[#303B34]/45 text-[16px] outline-none border focus:bg-white transition-colors ${errors.password ? 'border-[#B58B58] ring-1 ring-[#B58B58]' : 'border-[#303B34]/15 focus:border-[#214D38]'}`}
                  placeholder="Minimal 8 karakter"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 flex items-center px-3.5 text-[#214D38] text-[12px] font-semibold transition-colors focus:outline-none"
                >
                  <span className="material-symbols-outlined text-[18px] mr-1">{showPassword ? 'visibility_off' : 'visibility'}</span>
                  <span>{showPassword ? 'Tutup' : 'Lihat'}</span>
                </button>
              </div>
              {errors.password && <p className="mt-1 text-[12px] text-[#704E22] font-medium">{errors.password}</p>}
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-[14px] font-semibold text-[#303B34] mb-1.5" htmlFor="confirmPassword">Konfirmasi Kata Sandi</label>
              <div className="relative">
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={e => {
                    setConfirmPassword(e.target.value);
                    validateConfirm(e.target.value);
                  }}
                  className={`w-full h-[52px] pl-4 pr-24 rounded-lg bg-[#F3EEDF]/50 text-[#303B34] placeholder:text-[#303B34]/45 text-[16px] outline-none border focus:bg-white transition-colors ${errors.confirmPassword ? 'border-[#ba1a1a] ring-1 ring-[#ba1a1a]/30' : confirmPassword && confirmPassword === password ? 'border-[#214D38]' : 'border-[#303B34]/15 focus:border-[#214D38]'}`}
                  placeholder="Ulangi kata sandi"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute inset-y-0 right-0 flex items-center px-3.5 text-[#214D38] text-[12px] font-semibold transition-colors focus:outline-none"
                >
                  <span className="material-symbols-outlined text-[18px] mr-1">{showConfirmPassword ? 'visibility_off' : 'visibility'}</span>
                  <span>{showConfirmPassword ? 'Tutup' : 'Lihat'}</span>
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="mt-1.5 text-[12px] text-[#ba1a1a] font-medium flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[15px]">error</span>
                  {errors.confirmPassword}
                </p>
              )}
              {confirmPassword && confirmPassword === password && !errors.confirmPassword && (
                <p className="mt-1.5 text-[12px] text-[#214D38] font-semibold flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#214D38]"></span>
                  Kata sandi cocok
                </p>
              )}
            </div>

            {/* Submit */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full h-[52px] rounded-lg bg-[#214D38] hover:bg-[#214D38]/90 text-[#F3EEDF] text-[16px] font-semibold transition-colors active:scale-[0.99] flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <span className="material-symbols-outlined text-[20px] animate-spin">sync</span>
                    <span>Mendaftarkan...</span>
                  </>
                ) : (
                  <>
                    <span>Daftar Sekarang</span>
                    <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Login link */}
          <div className="mt-6 pt-4 border-t border-[#303B34]/10 text-center">
            <p className="text-[14px] text-[#303B34]/75">
              Sudah punya akun?{' '}
              <Link href="/login" className="text-[14px] font-semibold text-[#214D38] underline ml-1">
                Masuk di sini
              </Link>
            </p>
          </div>
        </div>
        <p className="text-center text-[12px] text-[#303B34]/60 mt-4 font-medium">© 2026 Agridose AI</p>
      </main>
    </div>
  );
}
