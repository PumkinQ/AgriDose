'use client';

import { useState } from 'react';
import AppShell from '@/components/AppShell';
import { useApp } from '@/lib/context/AppContext';
import { SENSOR_PRESETS } from '@/lib/sensor-presets';
import { useRouter } from 'next/navigation';

export default function AccountPage() {
  const { userName, userPlan, soilData, activePreset, applyPreset, logout, upgradeToProSimulation, downgradeToFreeSimulation } = useApp();
  const router = useRouter();
  const [appliedPreset, setAppliedPreset] = useState<string | null>(activePreset);
  const [applySuccess, setApplySuccess] = useState(false);

  const handleApplyPreset = (preset: typeof SENSOR_PRESETS[0]) => {
    applyPreset(preset);
    setAppliedPreset(preset.id);
    setApplySuccess(true);
    setTimeout(() => {
      setApplySuccess(false);
      router.push('/dashboard');
    }, 1200);
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <AppShell>
      <div className="max-w-2xl mx-auto px-4 py-5 flex flex-col gap-5">
        {/* Profile & Last Sensor Panel */}
        <section className="bg-white rounded-xl border border-[#303B34]/12 p-5">
          <div className="flex items-center gap-4 pb-4 mb-4 border-b border-[#303B34]/10">
            <div className="w-14 h-14 rounded-lg bg-[#214D38] flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[#F3EEDF] text-[28px]">person</span>
            </div>
            <div>
              <h1 className="font-display text-[22px] font-bold text-[#303B34] leading-tight">{userName}</h1>
              <div className="flex items-center gap-2 mt-1">
                {userPlan === 'pro' ? (
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#B58B58]/15 border border-[#B58B58]/45 text-[#704E22] text-[11px] font-mono font-semibold uppercase">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#B58B58]" />
                    Paket Pro
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#303B34]/75">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#214D38]" />
                    Paket Gratis
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* ESP32 Status row */}
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#303B34]/10">
            <div>
              <p className="text-[12px] font-semibold text-[#303B34]/65 uppercase tracking-wider">Status Sensor ESP32</p>
              <p className="text-[15px] font-semibold text-[#214D38] mt-0.5">Terhubung & Aktif</p>
            </div>
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#91AA82] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#214D38]"></span>
            </span>
          </div>

          {/* Unified Divided Sensor Readout Grid (No Card-in-Card) */}
          <div>
            <p className="text-[12px] font-semibold text-[#303B34]/65 uppercase tracking-wider mb-2.5">Data Sensor Terakhir</p>
            <div className="grid grid-cols-3 border border-[#303B34]/12 rounded-lg overflow-hidden">
              {[
                { label: 'Suhu', value: `${soilData.temperature}°C`, border: 'border-r border-b' },
                { label: 'Kelembaban', value: `${soilData.moisture}%`, border: 'border-r border-b' },
                { label: 'pH Tanah', value: soilData.ph.toFixed(1), border: 'border-b' },
                { label: 'Nitrogen (N)', value: `${soilData.nitrogen}/50`, border: 'border-r' },
                { label: 'Fosfor (P)', value: `${soilData.phosphorus}/50`, border: 'border-r' },
                { label: 'Kalium (K)', value: `${soilData.potassium}/50`, border: '' },
              ].map((s, i) => (
                <div key={i} className={`p-3 text-center border-[#303B34]/12 ${s.border}`}>
                  <span className="text-[11px] text-[#303B34]/65 block mb-0.5">{s.label}</span>
                  <span className="font-mono tabular-nums text-[15px] font-bold text-[#214D38]">{s.value}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Simulasi Sensor ESP32 */}
        <section className="bg-white rounded-xl border border-[#303B34]/12 p-5">
          <div className="flex items-center gap-2.5 mb-4">
            <span className="material-symbols-outlined text-[#214D38] text-[22px]">developer_mode</span>
            <div>
              <h2 className="font-display text-[18px] font-bold text-[#303B34]">Simulasi Sensor ESP32</h2>
              <p className="text-[12px] text-[#303B34]/65">Gunakan untuk demo jika perangkat sensor belum terhubung Wi-Fi</p>
            </div>
          </div>

          {applySuccess && (
            <div className="border border-[#214D38]/30 bg-[#214D38]/10 text-[#214D38] rounded-lg p-3 mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-[19px]">check_circle</span>
              <span className="text-[13px] font-semibold">Preset diterapkan. Mengarahkan ke Dashboard...</span>
            </div>
          )}

          <div className="flex flex-col gap-3">
            {SENSOR_PRESETS.map((preset) => {
              const isActive = appliedPreset === preset.id;
              return (
                <div
                  key={preset.id}
                  className={`rounded-lg p-4 border transition-colors ${isActive ? 'border-[#214D38] bg-[#214D38]/5' : 'border-[#303B34]/15 bg-white'}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5 flex-1">
                      <span className={`material-symbols-outlined text-[20px] mt-0.5 shrink-0 ${isActive ? 'text-[#214D38]' : 'text-[#303B34]/65'}`}>
                        {preset.icon}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-display text-[15px] font-bold text-[#303B34]">{preset.name}</h3>
                          {isActive && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-[#214D38]">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#214D38]" />
                              Aktif
                            </span>
                          )}
                        </div>
                        <p className="text-[13px] text-[#303B34]/75 mt-0.5">{preset.description}</p>
                        <div className="flex flex-wrap gap-3 mt-2 font-mono tabular-nums text-[12px] font-medium text-[#303B34]/75">
                          <span>N:{preset.nitrogen} P:{preset.phosphorus} K:{preset.potassium}</span>
                          <span>pH {preset.ph}</span>
                          <span>{preset.temperature}°C</span>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => handleApplyPreset(preset)}
                      className={`shrink-0 h-10 px-4 rounded-lg text-[13px] font-semibold transition-colors ${
                        isActive
                          ? 'border border-[#214D38]/30 bg-[#F3EEDF] text-[#214D38]'
                          : 'bg-[#214D38] text-[#F3EEDF] hover:bg-[#214D38]/92'
                      }`}
                    >
                      {isActive ? 'Aktif' : 'Terapkan'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <p className="text-[12px] text-[#303B34]/60 text-center mt-3">
            Setelah preset diterapkan, hasil pembacaan dan rekomendasi tanaman di Dashboard ikut diperbarui.
          </p>
        </section>

        {/* Simulasi upgrade/downgrade */}
        <section className="bg-white rounded-xl border border-[#303B34]/12 p-5">
          <h2 className="font-display text-[18px] font-bold text-[#303B34] mb-3.5">Simulasi Paket Layanan</h2>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={downgradeToFreeSimulation}
              className={`h-11 rounded-lg text-[14px] font-semibold transition-colors border ${
                userPlan === 'free'
                  ? 'bg-[#214D38] text-[#F3EEDF] border-[#214D38]'
                  : 'bg-white text-[#303B34] border-[#303B34]/15 hover:bg-[#F3EEDF]/60'
              }`}
            >
              Paket Gratis
            </button>
            <button
              onClick={upgradeToProSimulation}
              className={`h-11 rounded-lg text-[14px] font-semibold transition-colors border ${
                userPlan === 'pro'
                  ? 'bg-[#214D38] text-[#F3EEDF] border-[#214D38]'
                  : 'bg-white text-[#303B34] border-[#303B34]/15 hover:bg-[#F3EEDF]/60'
              }`}
            >
              Paket Pro
            </button>
          </div>
          <p className="text-[12px] text-[#303B34]/65 text-center mt-3">
            Simulasi untuk melihat perbedaan akses fitur di Dashboard
          </p>
        </section>

        {/* Account settings (Hairline Divided List, No Nested Boxes) */}
        <section className="bg-white rounded-xl border border-[#303B34]/12 p-5">
          <h2 className="font-display text-[18px] font-bold text-[#303B34] mb-3">Pengaturan Akun</h2>
          <div className="divide-y divide-[#303B34]/10 border-t border-[#303B34]/10">
            {[
              { icon: 'edit', label: 'Ubah Nama & Email' },
              { icon: 'notifications', label: 'Notifikasi Sensor' },
              { icon: 'groups', label: 'Bayar Kolektif Kelompok Tani' },
              { icon: 'help_outline', label: 'Bantuan & Dukungan' },
              { icon: 'policy', label: 'Kebijakan Privasi' },
            ].map((item, i) => (
              <button key={i} className="flex items-center justify-between py-3.5 hover:bg-[#F3EEDF]/50 transition-colors w-full text-left px-1">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-[20px] text-[#214D38]">{item.icon}</span>
                  <span className="text-[15px] font-medium text-[#303B34]">{item.label}</span>
                </div>
                <span className="material-symbols-outlined text-[18px] text-[#303B34]/50">chevron_right</span>
              </button>
            ))}
          </div>
        </section>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="w-full h-[50px] rounded-lg border border-[#ba1a1a]/30 bg-[#ffdad6]/60 text-[#93000a] text-[15px] font-semibold flex items-center justify-center gap-2 hover:bg-[#ffdad6] transition-colors"
        >
          <span className="material-symbols-outlined text-[20px]">logout</span>
          <span>Keluar dari Akun</span>
        </button>

        {/* Model Spec Note */}
        <p className="text-center text-[11px] font-mono text-[#303B34]/55 pt-1">
          Model Random Forest • 22 Komoditas • Akurasi uji 99,55%
        </p>
      </div>
    </AppShell>
  );
}
