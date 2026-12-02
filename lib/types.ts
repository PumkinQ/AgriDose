export type UserPlan = 'free' | 'pro';

export interface SoilData {
  moisture: number;
  temperature: number;
  ph: number;
  ec: number;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  timestamp: string;
}

export interface Field {
  id: string;
  name: string;
  area: number; // in m²
  soilType: string;
}

export type LandMeasurementMode = 'box' | 'polygon' | 'manual';

export interface LatLngPoint {
  lat: number;
  lng: number;
}

export interface LandMeasurement {
  mode: LandMeasurementMode;
  lengthM: number;
  widthM: number;
  areaM2: number;
  areaHa: number;
  centerLat: number;
  centerLng: number;
  locationName: string;
  points: LatLngPoint[];
}

export type LandCheckStatus = 'BELUM_DICEK' | 'SUDAH_DICEK';

export interface LandSensorReading {
  N: number;
  P: number;
  K: number;
  ph: number;
  temperature: number;
  humidity: number;
  ec: number;
}

export interface LandWeatherData {
  tempC: number;
  humidity: number;
  rainfallMm: number;
  conditionLabel: string;
  locationName: string;
  windSpeedKmh?: number;
  fertilizeAdvice?: string;
  isHeavyRain?: boolean;
  isFallback?: boolean;
  updatedAt?: string;
}

export interface SavedLand {
  id: string;
  name: string;
  soilType: string;
  points: [number, number][];
  center: [number, number];
  lengthM: number;
  widthM: number;
  areaM2: number;
  checkStatus: LandCheckStatus;
  lastCheckedAt?: string;
  sensorReading?: LandSensorReading;
  weather?: LandWeatherData;
}

export interface WeatherInfo {
  temperatureC: number;
  humidityPct: number;
  precipitationMm: number;
  windSpeedKmh: number;
  weatherCode: number;
  conditionLabel: string;
  monthlyRainfallMm: number;
  fertilizeAdvice: string;
  isHeavyRain: boolean;
  isFallback: boolean;
  updatedAt: string;
}

export interface SensorPreset {
  id: string;
  name: string;
  description: string;
  icon: string;
  moisture: number;
  temperature: number;
  ph: number;
  ec: number;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
}

export interface CropData {
  slug: string;
  name: string;
  emoji: string;
  imageUrl: string;
  season: string;
  harvestDays: string;
  waterNeed: string;
  bestSeason: string;
  // Optimal ranges for ML scoring
  optimalN: [number, number]; // min, max
  optimalP: [number, number];
  optimalK: [number, number];
  optimalPh: [number, number];
  optimalTemp: [number, number];
  optimalMoisture: [number, number];
  // Detailed content
  whyMatch: string;
  phases: {
    name: string;
    month: string;
    duration: string;
    description: string;
    icon: string;
  }[];
  pests: {
    name: string;
    riskLevel: 'tinggi' | 'sedang' | 'rendah';
    symptoms: string;
  }[];
  prevention: {
    natural: string;
    trap: string;
    pesticide: string;
  };
  fertilizerPer1000m2: {
    urea: number; // kg
    sp36: number; // kg
    kcl: number;  // kg
    description: string;
  };
}

export interface FertilityAnalysis {
  score: number;
  label: string;
  trend?: number;
  nStatus: 'kurang' | 'cukup' | 'baik' | 'berlebih';
  pStatus: 'kurang' | 'cukup' | 'baik' | 'berlebih';
  kStatus: 'kurang' | 'cukup' | 'baik' | 'berlebih';
  recommendations: FertilizerRecommendation[];
}

export interface FertilizerRecommendation {
  type: 'tambah' | 'tunda' | 'stop';
  fertilizer: string;
  amountKg: number;
  reason: string;
}

export interface CropRecommendation {
  crop: CropData;
  matchScore: number; // 0-100
  reasons: string[];
}
