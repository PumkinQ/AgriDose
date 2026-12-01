'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import AppShell from '@/components/AppShell';
import { useApp } from '@/lib/context/AppContext';

export default function PricingPage() {
  const { userPlan, upgradeToProSimulation, downgradeToFreeSimulation } = useApp();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleUpgrade = async () => {
    setLoading(true);
    await new Promise(r => setTimeout(r, 1200));
    upgradeToProSimulation();
    setLoading(false);
    router.push('/dashboard');
  };

  const handleDowngrade = () => {
    downgradeToFreeSimulation();
  };

  const isPro = userPlan === 'pro';

  return (
    <AppShell>
      <div className="max-w-5xl mx-auto px-4 py-6">
        {/* Header bar */}
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <button
            onClick={() => router.back()}
            className="inline-flex items-center gap-2 h-11 px-4 rounded-lg bg-white border border-[#303B34]/15 text-[#303B34] text-[14px] font-semibold hover:bg-[#F3EEDF]/60 transition-colors"
          >
            <span className="material-symbols-outlined text-[18px] text-[#214D38]">arrow_back</span>
            <span>Kembali ke Dashboard</span>
          </button>

          {/* Demo toggle */}
          <div className="flex items-center gap-2.5 bg-white border border-[#303B34]/15 rounded-lg px-3 py-1.5">
            <span className="text-[12px] font-semibold text-[#303B34]/75">Simulasi Paket:</span>
            <div className="flex rounded border border-[#303B34]/15 overflow-hidden">
              <button
                onClick={handleDowngrade}
                className={`px-3 py-1 text-[12px] font-semibold transition-colors ${!isPro ? 'bg-[#214D38] text-[#F3EEDF]' : 'bg-transparent text-[#303B34]/75 hover:bg-[#F3EEDF]'}`}
              >
                Gratis
              </button>
              <button
                onClick={handleUpgrade}
                disabled={loading}
                className={`px-3 py-1 text-[12px] font-semibold transition-colors ${isPro ? 'bg-[#214D38] text-[#F3EEDF]' : 'bg-transparent text-[#303B34]/75 hover:bg-[#F3EEDF]'}`}
              >
                Pro
              </button>
            </div>
          </div>
        </div>

        {/* Centered header */}
        <div className="text-center max-w-2xl mx-auto mb-8">
          <h1 className="font-display text-[30px] sm:text-[34px] font-bold text-[#303B34] tracking-tight mb-2.5">
            Pilih Paket Layanan
          </h1>
          <p className="text-[15px] text-[#303B34]/75 leading-relaxed">
            Buka seluruh rekomendasi <span className="font-mono">22</span> komoditas tanaman dan panduan takaran pupuk sesuai luas lahan Anda.
          </p>
        </div>

        {/* Current plan visual anchor banner */}
        {isPro && (
          <div className="bg-[#214D38] text-[#F3EEDF] rounded-xl p-4 mb-6 flex items-center gap-3">
            <span className="material-symbols-outlined text-[24px] text-[#B58B58]" style={{ fontVariationSettings: "'FILL' 1" }}>workspace_premium</span>
            <div>
              <p className="font-display text-[16px] font-bold">Anda sedang menggunakan Paket Pro</p>
              <p className="text-[13px] text-[#F3EEDF]/80">Semua fitur rekomendasi tanaman dan kalkulator pupuk terbuka.</p>
            </div>
          </div>
        )}

        {/* Pricing cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch mb-8">
          {/* Paket Gratis */}
          <div className="flex flex-col bg-white rounded-xl border border-[#303B34]/12 p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="font-display text-[20px] font-bold text-[#303B34]">Paket Gratis</span>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold text-[#303B34]/70">
                <span className="w-1.5 h-1.5 rounded-full bg-[#214D38]" />
                Dasar
              </span>
            </div>
            <p className="text-[14px] text-[#303B34]/75 mb-4 min-h-[44px]">
              Memantau pembacaan data sensor dasar lahan pertanian Anda secara nyata.
            </p>

            {/* Price */}
            <div className="border-y border-[#303B34]/10 py-4 mb-5">
              <div className="flex items-baseline gap-2">
                <span className="font-mono tabular-nums text-[28px] font-bold text-[#303B34]">Rp 0</span>
                <span className="text-[13px] font-semibold text-[#303B34]/65">/ bulan</span>
              </div>
              <p className="text-[12px] text-[#214D38] font-medium mt-1">Gratis selamanya tanpa syarat</p>
            </div>

            {/* Features */}
            <div className="space-y-3 mb-6 flex-1">
              <p className="text-[11px] font-semibold text-[#303B34]/60 uppercase tracking-wider">Cakupan Fitur</p>
              {[
                'Pembacaan suhu, kelembaban, pH, EC & NPK dari sensor ESP32',
                'Analisis tingkat kesuburan tanah dasar',
                '2 rekomendasi komoditas utama',
                'Cetak laporan ringkas hasil cek tanah',
              ].map((f, i) => (
                <div key={i} className="flex items-start gap-2.5">
                  <span className="material-symbols-outlined text-[18px] text-[#214D38] shrink-0 mt-0.5">check</span>
                  <span className="text-[14px] text-[#303B34]">{f}</span>
                </div>
              ))}
            </div>

            {/* CTA */}
            <div>
              {!isPro ? (
                <button disabled className="w-full h-[50px] rounded-lg border border-[#303B34]/15 bg-[#F3EEDF]/60 text-[#303B34]/70 text-[14px] font-semibold flex items-center justify-center gap-2 cursor-default">
                  <span className="material-symbols-outlined text-[18px]">done</span>
                  <span>Paket Saat Ini</span>
                </button>
              ) : (
                <button onClick={handleDowngrade} className="w-full h-[50px] rounded-lg border border-[#303B34]/15 bg-white hover:bg-[#F3EEDF]/60 text-[#303B34] text-[14px] font-semibold transition-colors flex items-center justify-center gap-2">
                  <span className="material-symbols-outlined text-[18px]">arrow_downward</span>
                  <span>Simulasi Turun ke Gratis</span>
                </button>
              )}
              <p className="text-center text-[12px] text-[#303B34]/60 mt-2">Dapat beralih ke Pro kapan saja</p>
            </div>
          </div>

          {/* Paket Pro */}
          <div className="flex flex-col bg-white rounded-xl border-2 border-[#214D38] p-6 relative">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="font-display text-[20px] font-bold text-[#214D38]">Paket Pro</span>
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#B58B58]/15 border border-[#B58B58]/45 text-[#704E22] text-[11px] font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-[#B58B58]" />
                Rekomendasi
              </span>
            </div>
            <p className="text-[14px] text-[#303B34]/75 mb-4 min-h-[44px]">
              Cocok untuk petani yang ingin memaksimalkan hasil panen dan menghemat biaya pupuk.
            </p>

            {/* Price */}
            <div className="border-y border-[#303B34]/10 py-4 mb-5">
              <div className="flex items-baseline gap-2">
                <span className="font-mono tabular-nums text-[28px] font-bold text-[#214D38]">Rp 49.000</span>
                <span className="text-[13px] font-semibold text-[#303B34]/65">/ bulan</span>
              </div>
              <p className="text-[12px] text-[#214D38] font-medium mt-1">Transparan • Dapat dibatalkan kapan saja</p>
            </div>

            {/* Features */}
            <div className="space-y-3 mb-6 flex-1">
              <p className="text-[11px] font-semibold text-[#214D38] uppercase tracking-wider">Fitur Lengkap</p>
              {[
                { text: 'Semua pembacaan sensor Paket Gratis', icon: 'done_all' },
                { text: 'Semua 22 rekomendasi tanaman bernilai jual tinggi (cabai, melon, bawang merah, dll)', icon: 'check' },
                { text: 'Deteksi dini risiko hama & cara penanganan di lapangan', icon: 'check' },
                { text: 'Kalkulator takaran pupuk NPK bertahap per luas lahan m²', icon: 'check' },
                { text: 'Cetak laporan lengkap 5 komoditas teratas & panduan budidaya', icon: 'check' },
              ].map((f, i) => (
                <div key={i} className="flex items-start gap-2.5">
                  <span className="material-symbols-outlined text-[18px] text-[#214D38] shrink-0 mt-0.5">{f.icon}</span>
                  <span className={`text-[14px] text-[#303B34] ${i === 0 ? 'font-semibold' : ''}`}>{f.text}</span>
                </div>
              ))}
            </div>

            {/* CTA */}
            <div>
              {isPro ? (
                <button disabled className="w-full h-[50px] rounded-lg border border-[#214D38]/30 bg-[#F3EEDF] text-[#214D38] text-[15px] font-semibold flex items-center justify-center gap-2 cursor-default">
                  <span className="material-symbols-outlined text-[19px]">workspace_premium</span>
                  <span>Paket Pro Aktif</span>
                </button>
              ) : (
                <button
                  onClick={handleUpgrade}
                  disabled={loading}
                  className="w-full h-[50px] rounded-lg bg-[#214D38] hover:bg-[#214D38]/92 text-[#F3EEDF] text-[15px] font-semibold flex items-center justify-center gap-2 transition-colors active:scale-[0.99] disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <span className="material-symbols-outlined text-[20px] animate-spin">sync</span>
                      <span>Menyiapkan Tagihan...</span>
                    </>
                  ) : (
                    <>
                      <span>Upgrade ke Paket Pro</span>
                      <span className="material-symbols-outlined text-[19px]">arrow_forward</span>
                    </>
                  )}
                </button>
              )}
              <p className="text-center text-[12px] text-[#303B34]/65 mt-2">
                Aktivasi langsung setelah pembayaran terkonfirmasi
              </p>
            </div>
          </div>
        </div>

        {/* Payment methods - Unified Divided Panel */}
        <div className="bg-white rounded-xl border border-[#303B34]/12 p-5 sm:p-6 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-4 border-b border-[#303B34]/10">
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-[#214D38] text-[22px]">verified_user</span>
              <div>
                <h2 className="font-display text-[17px] font-bold text-[#303B34]">Metode Pembayaran</h2>
                <p className="text-[12px] text-[#303B34]/70">Kanal perbankan dan dompet digital resmi</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-[#214D38] text-[12px] font-semibold">
              <span className="material-symbols-outlined text-[16px]">lock</span>
              <span>Transaksi Terenkripsi</span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 border border-[#303B34]/12 rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-[#303B34]/12 overflow-hidden">
            {[
              { icon: 'qr_code_scanner', name: 'QRIS', desc: 'Semua e-Wallet' },
              { icon: 'account_balance', name: 'Virtual Account', desc: 'BRI, BCA, Mandiri, BNI' },
              { icon: 'account_balance_wallet', name: 'GoPay', desc: 'Konfirmasi Langsung' },
              { icon: 'payments', name: 'DANA', desc: 'Bayar Sekali Klik' },
              { icon: 'shopping_bag', name: 'ShopeePay', desc: 'Terverifikasi' },
            ].map((m, i) => (
              <div key={i} className="p-3.5 flex flex-col items-center text-center">
                <span className="material-symbols-outlined text-[22px] text-[#214D38] mb-1.5">{m.icon}</span>
                <span className="text-[13px] font-semibold text-[#303B34]">{m.name}</span>
                <span className="text-[11px] text-[#303B34]/65 mt-0.5">{m.desc}</span>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-3 border-t border-[#303B34]/10 flex items-center justify-center gap-2 text-center text-[#303B34]/70 text-[12px]">
            <span className="material-symbols-outlined text-[15px] text-[#214D38]">shield</span>
            <span>Bukti pembayaran dikirimkan ke kontak terdaftar setelah transaksi selesai.</span>
          </div>
        </div>

        {/* Kolektif info */}
        <div className="bg-white rounded-xl border border-[#303B34]/12 p-5 mb-6 flex items-start gap-3">
          <span className="material-symbols-outlined text-[#214D38] text-[22px] mt-0.5 shrink-0">groups</span>
          <div>
            <h3 className="font-display text-[16px] font-bold text-[#303B34] mb-1">Bayar Kolektif Kelompok Tani</h3>
            <p className="text-[14px] text-[#303B34]/75">
              Tersedia opsi pembayaran bersama untuk kelompok tani. Daftar minimal <span className="font-mono font-semibold">5</span> anggota untuk tarif khusus kelompok melalui halaman Akun.
            </p>
          </div>
        </div>

        {/* Value props */}
        <div className="grid grid-cols-1 md:grid-cols-3 border border-[#303B34]/12 rounded-xl bg-white divide-y md:divide-y-0 md:divide-x divide-[#303B34]/12 overflow-hidden">
          {[
            { icon: 'compost', title: 'Hemat Biaya Pupuk', desc: 'Kurangi pemakaian NPK berlebih hingga 28% berkat takaran sesuai data sensor.' },
            { icon: 'devices', title: 'Terhubung ESP32', desc: 'Langsung bekerja dengan modul sensor tanah ESP32 Anda.' },
            { icon: 'support_agent', title: 'Panduan Lapangan', desc: 'Rekomendasi hama dan jadwal tanam memakai bahasa lapangan yang jelas.' },
          ].map((v, i) => (
            <div key={i} className="p-4 flex items-start gap-3">
              <span className="material-symbols-outlined text-[#214D38] text-[20px] mt-0.5 shrink-0">{v.icon}</span>
              <div>
                <span className="font-display text-[14px] font-bold text-[#303B34] block">{v.title}</span>
                <span className="text-[12px] text-[#303B34]/70 mt-0.5 block leading-relaxed">{v.desc}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
