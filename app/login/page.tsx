'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '@/lib/context/AppContext';
import BrandLogo from '@/components/BrandLogo';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useApp();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!identifier) {
      setError('Email atau nomor HP wajib diisi.');
      return;
    }
    if (!password || password.length < 6) {
      setError('Kata sandi minimal 6 karakter.');
      return;
    }
    setLoading(true);
    // Demo login simulation
    await new Promise(r => setTimeout(r, 800));
    login(identifier.includes('@') ? identifier.split('@')[0] : 'Pak Budi');
    router.push('/dashboard');
  };

  const handleDemoLogin = () => {
    login('Pak Budi');
    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen bg-surface flex flex-col items-center justify-center p-4">
      <main className="w-full max-w-[420px] mx-auto py-6">
        {/* Card */}
        <div className="w-full bg-white rounded-xl border border-[#303B34]/12 p-6 sm:p-7">
          {/* Brand Header */}
          <div className="flex flex-col items-center text-center mb-6">
            <BrandLogo className="h-14 w-auto mb-3" />
            <h1 className="font-display text-[26px] font-bold text-[#303B34] leading-tight tracking-tight">Masuk ke Agridose AI</h1>
            <p className="text-[14px] text-[#303B34]/75 mt-1.5 max-w-[280px]">
              Pantau kondisi tanah dan rekomendasi tanaman lahan Anda.
            </p>
          </div>

          {/* Google Button */}
          <div className="mb-5">
            <button className="w-full h-[52px] bg-[#F3EEDF]/60 hover:bg-[#F3EEDF] text-[#303B34] border border-[#303B34]/15 rounded-lg flex items-center justify-center gap-3 transition-colors active:scale-[0.99]" type="button">
              <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"></path>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"></path>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"></path>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"></path>
              </svg>
              <span className="text-[14px] font-semibold">Masuk dengan Google</span>
            </button>
          </div>

          {/* Divider */}
          <div className="relative flex items-center justify-center mb-5">
            <div className="w-full h-px bg-[#303B34]/12"></div>
            <span className="absolute bg-white px-3 text-[11px] font-semibold text-[#303B34]/60 uppercase tracking-wider">atau pakai akun</span>
          </div>

          {/* Form */}
          <form className="space-y-4" onSubmit={handleSubmit}>
            {error && (
              <div className="bg-[#B58B58]/15 border border-[#B58B58]/40 text-[#704E22] rounded-lg px-4 py-3 text-[13px] font-medium flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#B58B58] shrink-0"></span>
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-[14px] font-semibold text-[#303B34] mb-1.5" htmlFor="identifier">
                Email atau Nomor HP
              </label>
              <input
                id="identifier"
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="w-full h-[52px] bg-[#F3EEDF]/50 text-[#303B34] placeholder:text-[#303B34]/45 border border-[#303B34]/15 rounded-lg px-4 text-[16px] outline-none focus:bg-white focus:border-[#214D38] transition-colors"
                placeholder="0812xxxx atau nama@email.com"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[14px] font-semibold text-[#303B34]" htmlFor="password">
                  Kata Sandi
                </label>
                <a className="text-[12px] font-semibold text-[#214D38] underline" href="#">Lupa kata sandi?</a>
              </div>
              <div className="relative flex items-center">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-[52px] bg-[#F3EEDF]/50 text-[#303B34] placeholder:text-[#303B34]/45 border border-[#303B34]/15 rounded-lg pl-4 pr-24 text-[16px] outline-none focus:bg-white focus:border-[#214D38] transition-colors"
                  placeholder="Masukkan kata sandi"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 h-9 px-2 rounded-lg flex items-center gap-1 text-[#214D38] hover:bg-[#303B34]/5 transition-colors"
                >
                  <span className="material-symbols-outlined text-[18px]">{showPassword ? 'visibility_off' : 'visibility'}</span>
                  <span className="text-[12px] font-semibold">{showPassword ? 'Tutup' : 'Lihat'}</span>
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-[52px] bg-[#214D38] text-[#F3EEDF] text-[16px] font-semibold rounded-lg flex items-center justify-center gap-2 hover:bg-[#214D38]/90 active:scale-[0.99] transition-all mt-2 disabled:opacity-60"
            >
              {loading ? (
                <>
                  <span className="material-symbols-outlined text-[20px] animate-spin">sync</span>
                  <span>Memverifikasi...</span>
                </>
              ) : (
                <>
                  <span>Masuk</span>
                  <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
                </>
              )}
            </button>
          </form>

          {/* Demo Login */}
          <div className="mt-3">
            <button
              onClick={handleDemoLogin}
              className="w-full h-[48px] bg-white border border-[#303B34]/15 text-[#303B34] text-[14px] font-semibold rounded-lg flex items-center justify-center gap-2 hover:bg-[#F3EEDF]/60 transition-colors"
            >
              <span className="material-symbols-outlined text-[18px] text-[#214D38]">play_arrow</span>
              <span>Masuk Demo (Tanpa Akun)</span>
            </button>
          </div>

          {/* Register link */}
          <div className="mt-5 text-center">
            <span className="text-[14px] text-[#303B34]/75">Belum punya akun? </span>
            <Link href="/register" className="text-[14px] font-semibold text-[#214D38] underline ml-1">
              Daftar Akun Baru
            </Link>
          </div>

          {/* Trust note */}
          <div className="mt-5 pt-4 border-t border-[#303B34]/10 flex items-center justify-center gap-2 text-center">
            <span className="material-symbols-outlined text-[#214D38] text-[16px] shrink-0">verified_user</span>
            <p className="text-[12px] text-[#303B34]/70">Data lahan dan sensor ESP32 Anda tersimpan aman.</p>
          </div>
        </div>
        <p className="text-center text-[12px] text-[#303B34]/60 mt-4 font-medium">© 2026 Agridose AI</p>
      </main>
    </div>
  );
}
