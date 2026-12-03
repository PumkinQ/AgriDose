export type PricingPlanId = 'FREE' | 'PRO_RENT_IOT' | 'PRO_BUY_IOT';
export type ProTierId = 'PRO_RENT_IOT' | 'PRO_BUY_IOT';

export interface PricingPlan {
  id: PricingPlanId;
  title: string;
  badge?: string;
  target: string;
  priceDisplay: string;
  periodDisplay: string;
  features: string[];
  limitNote?: string;
  ctaLabel: string;
}

export interface AddonService {
  id: string;
  title: string;
  priceDisplay: string;
  unitDisplay: string;
  description: string;
}

export interface PaymentChannel {
  id: string;
  name: string;
  detail: string;
  category: 'qris' | 'va' | 'ewallet' | 'kolektif';
}

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: 'FREE',
    title: 'Paket Gratis',
    badge: 'Dasar',
    target: 'Petani Mandiri & Penyuluh',
    priceDisplay: 'Rp 0',
    periodDisplay: '/ selamanya',
    features: [
      'Input parameter tanah manual (7 parameter)',
      'Ringkasan status kesuburan & pH tanah',
      '2 rekomendasi komoditas teratas AI',
      'Pratinjau ringkas takaran pupuk',
    ],
    limitNote: 'Tanpa koneksi alat IoT ESP32 & cetak Rapor Tanah penuh.',
    ctaLabel: 'Mulai Gratis',
  },
  {
    id: 'PRO_RENT_IOT',
    title: 'Mitra Pro: Sewa IoT',
    badge: 'Paling Diminati',
    target: 'Kios Tani, Gapoktan, & BUMDes',
    priceDisplay: 'Rp 1.500.000',
    periodDisplay: '/ 1 Tahun',
    features: [
      'Sewa 1 unit sensor tanah IoT ESP32 (7-in-1)',
      'Sinkronisasi otomatis data sensor ke Web Pro',
      'Buka seluruh 22 rekomendasi komoditas AI',
      'Kalkulator dosis pupuk anti over-fertilization (kg/m²)',
      'Panduan musim tanam, hama, & pestisida aman',
      'Akses cetak PDF "Rapor Tanah" (skema bagi hasil Rp 5.000/laporan)',
    ],
    ctaLabel: 'Pilih Paket Sewa',
  },
  {
    id: 'PRO_BUY_IOT',
    title: 'Mitra Pro: Beli Putus IoT',
    badge: 'Hak Milik Penuh',
    target: 'Desa Mandiri, Koperasi, & Kios Tani Aktif',
    priceDisplay: 'Rp 2.200.000',
    periodDisplay: 'sekali beli perangkat + akses Pro',
    features: [
      'Hak milik 1 unit perangkat sensor IoT ESP32',
      'Seluruh fitur Web Pro & pemetaan zona lahan AI',
      'Buka seluruh 22 komoditas + panduan budidaya lengkap',
      'Cetak PDF "Rapor Tanah" A4 untuk layanan uji tanah petani',
      'Pelatihan penggunaan untuk operator desa/kios',
    ],
    ctaLabel: 'Pilih Beli Putus',
  },
];

export const ADDON_SERVICES: AddonService[] = [
  {
    id: 'addon-iot-extra',
    title: 'Unit IoT Ekstra & Kalibrasi Tahunan',
    priceDisplay: 'Rp 1.250.000',
    unitDisplay: '/ unit',
    description:
      'Penambahan perangkat sensor IoT ESP32 ekstra untuk ekspansi wilayah layanan beserta sertifikasi kalibrasi tahunan.',
  },
  {
    id: 'addon-rapor-desa',
    title: 'Cetak Rapor Tanah & Analitik Desa',
    priceDisplay: 'Rp 5.000',
    unitDisplay: '/ laporan',
    description:
      'Skema bagi hasil cetak fisik PDF "Rapor Tanah" A4 dan analitik kesuburan lahan desa yang mudah dibawa pulang petani.',
  },
];

export const PAYMENT_CHANNELS: PaymentChannel[] = [
  {
    id: 'qris',
    name: 'QRIS',
    detail: 'Semua e-Wallet & M-Banking',
    category: 'qris',
  },
  {
    id: 'va',
    name: 'Virtual Account',
    detail: 'BRI, BCA, Mandiri',
    category: 'va',
  },
  {
    id: 'ewallet',
    name: 'GoPay & DANA',
    detail: 'Melalui Midtrans Instan',
    category: 'ewallet',
  },
  {
    id: 'kolektif',
    name: 'Kolektif BUMDes / Kelompok Tani',
    detail: 'Pembayaran Bersama & Invoice Resmi',
    category: 'kolektif',
  },
];

export const B2B_PARTNERSHIP_NOTE =
  'Tersedia program kemitraan sarana tani (pupuk berimbang & pestisida anjuran) bagi Kios Tani & BUMDes mitra.';
