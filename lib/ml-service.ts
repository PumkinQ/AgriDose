import { SoilData, CropData, CropRecommendation, FertilityAnalysis, FertilizerRecommendation } from './types';
import { CROPS_DATA } from './crops-data';

const ML_API_URL = process.env.ML_API_URL || '';

// NPK weight in scoring: 43.2% of total score
const NPK_WEIGHT = 0.432;
const PH_WEIGHT = 0.15;
const TEMP_WEIGHT = 0.15;
const MOISTURE_WEIGHT = 0.15;
const OTHER_WEIGHT = 1 - NPK_WEIGHT - PH_WEIGHT - TEMP_WEIGHT - MOISTURE_WEIGHT;

function rangeScore(value: number, min: number, max: number): number {
  if (value >= min && value <= max) return 100;
  const range = max - min;
  if (value < min) {
    const deficit = min - value;
    return Math.max(0, 100 - (deficit / range) * 120);
  } else {
    const excess = value - max;
    return Math.max(0, 100 - (excess / range) * 120);
  }
}

function getIdealRainfallRange(waterNeed: string): [number, number] {
  const lower = waterNeed.toLowerCase();
  if (lower.includes('rendah')) return [60, 180];
  if (lower.includes('tinggi')) return [150, 320];
  return [100, 240];
}

function calculateCropScore(soil: SoilData, crop: CropData, rainfallMm = 150): number {
  const nScore = rangeScore(soil.nitrogen, crop.optimalN[0], crop.optimalN[1]);
  const pScore = rangeScore(soil.phosphorus, crop.optimalP[0], crop.optimalP[1]);
  const kScore = rangeScore(soil.potassium, crop.optimalK[0], crop.optimalK[1]);
  const npkScore = (nScore + pScore + kScore) / 3;

  const phScore = rangeScore(soil.ph, crop.optimalPh[0], crop.optimalPh[1]);
  const tempScore = rangeScore(soil.temperature, crop.optimalTemp[0], crop.optimalTemp[1]);
  const moistureScore = rangeScore(soil.moisture, crop.optimalMoisture[0], crop.optimalMoisture[1]);
  const rainRange = getIdealRainfallRange(crop.waterNeed);
  const rainfallScore = rangeScore(rainfallMm, rainRange[0], rainRange[1]);

  const totalScore =
    npkScore * NPK_WEIGHT +
    phScore * PH_WEIGHT +
    tempScore * TEMP_WEIGHT +
    moistureScore * MOISTURE_WEIGHT +
    rainfallScore * OTHER_WEIGHT;

  // Normalize to 0-100
  return Math.round(Math.min(100, Math.max(0, totalScore)));
}

function buildReasons(soil: SoilData, crop: CropData, score: number, rainfallMm = 150): string[] {
  const reasons: string[] = [];

  const phOk = soil.ph >= crop.optimalPh[0] && soil.ph <= crop.optimalPh[1];
  const tempOk = soil.temperature >= crop.optimalTemp[0] && soil.temperature <= crop.optimalTemp[1];
  const moistureOk = soil.moisture >= crop.optimalMoisture[0] && soil.moisture <= crop.optimalMoisture[1];
  const nOk = soil.nitrogen >= crop.optimalN[0] && soil.nitrogen <= crop.optimalN[1];
  const kOk = soil.potassium >= crop.optimalK[0] && soil.potassium <= crop.optimalK[1];
  const rainRange = getIdealRainfallRange(crop.waterNeed);
  const rainOk = rainfallMm >= rainRange[0] && rainfallMm <= rainRange[1];

  if (phOk) reasons.push(`pH ${soil.ph} pas untuk ${crop.name}`);
  if (tempOk) reasons.push(`Suhu ${soil.temperature}°C mendukung pertumbuhan`);
  if (moistureOk) reasons.push(`Kelembaban ${soil.moisture}% cukup untuk akar`);
  if (nOk) reasons.push('Kandungan Nitrogen (N) mencukupi');
  if (kOk) reasons.push('Kandungan Kalium (K) optimal');
  if (rainOk && reasons.length < 3) {
    reasons.push(`Curah hujan lokal (${rainfallMm} mm/bln) sesuai kebutuhan air`);
  }

  return reasons.slice(0, 3);
}

export async function getTopCropRecommendations(
  soilData: SoilData,
  limit = 22,
  rainfallMm = 150
): Promise<CropRecommendation[]> {
  // Try remote ML API first
  if (ML_API_URL) {
    try {
      const payload = {
        N: soilData.nitrogen,
        P: soilData.phosphorus,
        K: soilData.potassium,
        temperature: soilData.temperature,
        humidity: soilData.moisture,
        ph: soilData.ph,
        rainfall: rainfallMm,
      };
      const res = await fetch(`${ML_API_URL}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(5000),
      });
      if (res.ok) {
        await res.json(); // result ignored, using local scoring fallback
      }
    } catch {
      // Fallback to local engine
    }
  }

  // Local fallback engine
  const recommendations: CropRecommendation[] = CROPS_DATA.map((crop) => {
    const matchScore = calculateCropScore(soilData, crop, rainfallMm);
    return {
      crop,
      matchScore,
      reasons: buildReasons(soilData, crop, matchScore, rainfallMm),
    };
  });

  recommendations.sort((a, b) => b.matchScore - a.matchScore);

  return recommendations.slice(0, limit);
}

export function calculateFertility(soilData: SoilData, fieldArea: number): FertilityAnalysis {
  // Fertility score based on NPK balance + pH + moisture
  const nNorm = Math.min(soilData.nitrogen / 50, 1);
  const pNorm = Math.min(soilData.phosphorus / 50, 1);
  const kNorm = Math.min(soilData.potassium / 50, 1);
  const npkScore = (nNorm + pNorm + kNorm) / 3 * 100;

  const phIdeal = soilData.ph >= 6.0 && soilData.ph <= 7.0;
  const phScore = phIdeal ? 100 : soilData.ph >= 5.5 && soilData.ph <= 7.5 ? 70 : 40;

  const moistureIdeal = soilData.moisture >= 55 && soilData.moisture <= 75;
  const moistureScore = moistureIdeal ? 100 : soilData.moisture >= 40 && soilData.moisture <= 85 ? 65 : 30;

  const score = Math.round(npkScore * 0.5 + phScore * 0.3 + moistureScore * 0.2);

  let label = 'Kurang Subur';
  if (score >= 85) label = 'Sangat Subur';
  else if (score >= 70) label = 'Cukup Subur';
  else if (score >= 50) label = 'Perlu Perbaikan';

  // Status per nutrient
  const nStatus = soilData.nitrogen < 15 ? 'kurang' : soilData.nitrogen < 30 ? 'cukup' : soilData.nitrogen < 45 ? 'baik' : 'berlebih';
  const pStatus = soilData.phosphorus < 15 ? 'kurang' : soilData.phosphorus < 28 ? 'cukup' : soilData.phosphorus < 42 ? 'baik' : 'berlebih';
  const kStatus = soilData.potassium < 20 ? 'kurang' : soilData.potassium < 35 ? 'cukup' : soilData.potassium < 45 ? 'baik' : 'berlebih';

  // Fertilizer recommendations per area
  const areaFactor = fieldArea / 1000; // relative to 1000 m²
  const recommendations: FertilizerRecommendation[] = [];

  if (nStatus === 'kurang') {
    recommendations.push({
      type: 'tambah',
      fertilizer: 'Urea',
      amountKg: Math.round(10 * areaFactor * 10) / 10,
      reason: `Nitrogen (N) rendah (${soilData.nitrogen}/50). Tambahkan Urea ${Math.round(10 * areaFactor * 10) / 10} kg atau pupuk kandang matang ${Math.round(200 * areaFactor)} kg.`,
    });
  }

  if (pStatus === 'kurang') {
    recommendations.push({
      type: 'tambah',
      fertilizer: 'SP-36',
      amountKg: Math.round(8 * areaFactor * 10) / 10,
      reason: `Fosfor (P) rendah (${soilData.phosphorus}/50). Tambahkan SP-36 ${Math.round(8 * areaFactor * 10) / 10} kg.`,
    });
  }

  if (kStatus === 'berlebih') {
    recommendations.push({
      type: 'tunda',
      fertilizer: 'KCL',
      amountKg: 0,
      reason: `Kalium (K) sudah ${soilData.potassium}/50 — terlalu tinggi. Tunda pupuk KCl untuk hemat modal dan cegah kerusakan akar.`,
    });
  } else if (kStatus === 'kurang') {
    recommendations.push({
      type: 'tambah',
      fertilizer: 'KCL',
      amountKg: Math.round(8 * areaFactor * 10) / 10,
      reason: `Kalium (K) rendah (${soilData.potassium}/50). Tambahkan KCl ${Math.round(8 * areaFactor * 10) / 10} kg.`,
    });
  }

  return {
    score,
    label,
    trend: 8, // simulated trend vs last month
    nStatus,
    pStatus,
    kStatus,
    recommendations,
  };
}

export function getNPKStatus(value: number, max = 50): 'kurang' | 'cukup' | 'baik' | 'berlebih' {
  const pct = value / max;
  if (pct < 0.3) return 'kurang';
  if (pct < 0.6) return 'cukup';
  if (pct < 0.9) return 'baik';
  return 'berlebih';
}
