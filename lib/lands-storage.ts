import {
  LandMeasurement,
  LandSensorReading,
  LandWeatherData,
  SavedLand,
  SoilData,
  WeatherInfo,
} from './types';

export const SAVED_LANDS_STORAGE_KEY = 'agridose_saved_lands';
export const SELECTED_LAND_STORAGE_KEY = 'agridose_selected_land_id';
export const FREE_MAX_LANDS = 2;

export const SOIL_TYPE_OPTIONS = [
  'Tanah Lempung',
  'Tanah Liat',
  'Tanah Berpasir',
  'Tanah Gambut',
  'Tanah Humus',
] as const;

export const DEFAULT_UNCHECKED_SOIL_DATA: SoilData = {
  moisture: 60,
  temperature: 27.0,
  ph: 6.4,
  ec: 1.1,
  nitrogen: 20,
  phosphorus: 25,
  potassium: 30,
  timestamp: new Date().toISOString(),
};

export function createDefaultSavedLands(): SavedLand[] {
  const nowIso = new Date().toISOString();
  return [
    {
      id: 'land-banyumas-utara',
      name: 'Petak Sawah Utara',
      soilType: 'Tanah Lempung',
      // Sekitar Purwokerto / Banyumas (~45 m x 28 m = 1.260 m²)
      points: [
        [-7.42427, 109.23],
        [-7.42427, 109.23041],
        [-7.42453, 109.23041],
        [-7.42453, 109.23],
      ],
      center: [-7.4244, 109.2302],
      lengthM: 45,
      widthM: 28,
      areaM2: 1260,
      checkStatus: 'SUDAH_DICEK',
      lastCheckedAt: nowIso,
      sensorReading: {
        N: 18,
        P: 35,
        K: 48,
        ph: 6.5,
        temperature: 26.5,
        humidity: 64,
        ec: 1.2,
      },
      weather: {
        tempC: 28.2,
        humidity: 74,
        rainfallMm: 165,
        conditionLabel: 'Cerah Berawan',
        locationName: 'Purwokerto, Banyumas',
        windSpeedKmh: 8.5,
        fertilizeAdvice:
          'Cuaca mendukung — waktu baik untuk pemupukan bertahap pada pagi atau sore hari.',
        isHeavyRain: false,
        isFallback: true,
        updatedAt: nowIso,
      },
    },
    {
      id: 'land-banyumas-timur',
      name: 'Kebun Cabai Timur',
      soilType: 'Tanah Liat',
      // Petak tetangga di sisi timur (~32 m x 24 m = 768 m²)
      points: [
        [-7.42394, 109.23082],
        [-7.42394, 109.23111],
        [-7.42416, 109.23111],
        [-7.42416, 109.23082],
      ],
      center: [-7.42405, 109.23097],
      lengthM: 32,
      widthM: 24,
      areaM2: 768,
      checkStatus: 'BELUM_DICEK',
      weather: {
        tempC: 28.4,
        humidity: 73,
        rainfallMm: 168,
        conditionLabel: 'Cerah Berawan',
        locationName: 'Purwokerto Timur, Banyumas',
        windSpeedKmh: 9.0,
        fertilizeAdvice:
          'Cuaca mendukung — waktu baik untuk pemupukan bertahap pada pagi atau sore hari.',
        isHeavyRain: false,
        isFallback: true,
        updatedAt: nowIso,
      },
    },
  ];
}

export function soilDataToReading(soil: SoilData): LandSensorReading {
  return {
    N: soil.nitrogen,
    P: soil.phosphorus,
    K: soil.potassium,
    ph: soil.ph,
    temperature: soil.temperature,
    humidity: soil.moisture,
    ec: soil.ec,
  };
}

export function readingToSoilData(
  reading?: LandSensorReading,
  timestamp?: string
): SoilData {
  if (!reading) {
    return {
      ...DEFAULT_UNCHECKED_SOIL_DATA,
      timestamp: timestamp || new Date().toISOString(),
    };
  }
  return {
    nitrogen: reading.N,
    phosphorus: reading.P,
    potassium: reading.K,
    ph: reading.ph,
    temperature: reading.temperature,
    moisture: reading.humidity,
    ec: reading.ec,
    timestamp: timestamp || new Date().toISOString(),
  };
}

export function weatherInfoToLandWeather(
  weather: WeatherInfo,
  locationName: string
): LandWeatherData {
  return {
    tempC: weather.temperatureC,
    humidity: weather.humidityPct,
    rainfallMm: weather.monthlyRainfallMm,
    conditionLabel: weather.conditionLabel,
    locationName: locationName || 'Lokasi GPS Lahan',
    windSpeedKmh: weather.windSpeedKmh,
    fertilizeAdvice: weather.fertilizeAdvice,
    isHeavyRain: weather.isHeavyRain,
    isFallback: weather.isFallback,
    updatedAt: weather.updatedAt,
  };
}

export function landWeatherToWeatherInfo(weather?: LandWeatherData): WeatherInfo {
  return {
    temperatureC: weather?.tempC ?? 27.8,
    humidityPct: weather?.humidity ?? 74,
    precipitationMm: 0.2,
    windSpeedKmh: weather?.windSpeedKmh ?? 8.5,
    weatherCode: weather?.isHeavyRain ? 65 : 2,
    conditionLabel: weather?.conditionLabel ?? 'Cerah Berawan',
    monthlyRainfallMm: weather?.rainfallMm ?? 165,
    fertilizeAdvice:
      weather?.fertilizeAdvice ??
      'Cuaca mendukung — waktu baik untuk pemupukan bertahap pada pagi atau sore hari.',
    isHeavyRain: weather?.isHeavyRain ?? false,
    isFallback: weather?.isFallback ?? true,
    updatedAt: weather?.updatedAt ?? new Date().toISOString(),
  };
}

export function savedLandToMeasurement(land: SavedLand): LandMeasurement {
  return {
    mode: land.points.length === 4 ? 'box' : 'polygon',
    lengthM: land.lengthM,
    widthM: land.widthM,
    areaM2: land.areaM2,
    areaHa: Math.round((land.areaM2 / 10000) * 100) / 100,
    centerLat: land.center[0],
    centerLng: land.center[1],
    locationName: land.weather?.locationName || land.name,
    points: land.points.map(([lat, lng]) => ({ lat, lng })),
  };
}

function isValidSavedLand(row: unknown): row is SavedLand {
  if (!row || typeof row !== 'object') return false;
  const obj = row as Record<string, unknown>;
  return (
    typeof obj.id === 'string' &&
    typeof obj.name === 'string' &&
    typeof obj.soilType === 'string' &&
    Array.isArray(obj.points) &&
    obj.points.length >= 3 &&
    Array.isArray(obj.center) &&
    obj.center.length === 2 &&
    typeof obj.lengthM === 'number' &&
    typeof obj.widthM === 'number' &&
    typeof obj.areaM2 === 'number' &&
    (obj.checkStatus === 'BELUM_DICEK' || obj.checkStatus === 'SUDAH_DICEK')
  );
}

export function loadSavedLands(): SavedLand[] {
  if (typeof window === 'undefined') return createDefaultSavedLands();
  try {
    const raw = localStorage.getItem(SAVED_LANDS_STORAGE_KEY);
    if (!raw) return createDefaultSavedLands();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return createDefaultSavedLands();
    const valid = parsed.filter(isValidSavedLand);
    return valid.length > 0 ? valid : createDefaultSavedLands();
  } catch {
    return createDefaultSavedLands();
  }
}

export function saveSavedLands(lands: SavedLand[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(SAVED_LANDS_STORAGE_KEY, JSON.stringify(lands));
  } catch {
    // ignore storage quota errors
  }
}

export function loadSelectedLandId(lands: SavedLand[]): string {
  if (typeof window === 'undefined') return lands[0]?.id ?? 'land-banyumas-utara';
  try {
    const storedId = localStorage.getItem(SELECTED_LAND_STORAGE_KEY);
    if (storedId && lands.some((l) => l.id === storedId)) {
      return storedId;
    }
  } catch {
    // ignore
  }
  return lands[0]?.id ?? 'land-banyumas-utara';
}

export function saveSelectedLandId(id: string): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(SELECTED_LAND_STORAGE_KEY, id);
  } catch {
    // ignore
  }
}
