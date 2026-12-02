import { WeatherInfo } from './types';

export interface GeocodeResult {
  id: string;
  label: string;
  lat: number;
  lng: number;
}

export const QUICK_LOCATIONS: GeocodeResult[] = [
  {
    id: 'purwokerto',
    label: 'Purwokerto, Banyumas (Jawa Tengah)',
    lat: -7.4244,
    lng: 109.2302,
  },
  {
    id: 'tabanan',
    label: 'Tabanan, Subak Bali',
    lat: -8.5413,
    lng: 115.1252,
  },
];

export function mapWmoCodeToIndonesian(code: number): string {
  if (code === 0) return 'Cerah';
  if (code === 1 || code === 2) return 'Cerah Berawan';
  if (code === 3) return 'Berawan';
  if (code === 45 || code === 48) return 'Berkabut';
  if ([51, 53, 55, 56, 57].includes(code)) return 'Gerimis';
  if ([61, 63, 80, 81].includes(code)) return 'Hujan Ringan';
  if ([65, 66, 67, 82, 95, 96, 99].includes(code)) return 'Hujan Deras';
  return 'Cerah Berawan';
}

export function getFertilizeWeatherAdvice(
  weatherCode: number,
  precipitationMm: number,
  windSpeedKmh: number
): { advice: string; isHeavyRain: boolean } {
  const heavyCodes = [65, 66, 67, 82, 95, 96, 99];
  if (heavyCodes.includes(weatherCode) || precipitationMm >= 4) {
    return {
      isHeavyRain: true,
      advice:
        'Hujan deras — tunda tebar pupuk sementara agar unsur hara tidak hanyut terbawa air.',
    };
  }

  const lightRainCodes = [51, 53, 55, 56, 57, 61, 63, 80, 81];
  if (lightRainCodes.includes(weatherCode) || precipitationMm > 0.4) {
    return {
      isHeavyRain: false,
      advice:
        'Hujan ringan — tabur pupuk dekat pangkal akar atau tunggu rintik reda.',
    };
  }

  if (windSpeedKmh >= 28) {
    return {
      isHeavyRain: false,
      advice:
        'Angin cukup kencang — hindari penyemprotan daun agar semprotan tetap merata.',
    };
  }

  return {
    isHeavyRain: false,
    advice:
      'Cuaca mendukung — waktu baik untuk pemupukan bertahap pada pagi atau sore hari.',
  };
}

export function getFallbackWeather(): WeatherInfo {
  return {
    temperatureC: 27.8,
    humidityPct: 74,
    precipitationMm: 0.2,
    windSpeedKmh: 8.5,
    weatherCode: 2,
    conditionLabel: 'Cerah Berawan',
    monthlyRainfallMm: 165,
    fertilizeAdvice:
      'Cuaca mendukung — waktu baik untuk pemupukan bertahap pada pagi atau sore hari.',
    isHeavyRain: false,
    isFallback: true,
    updatedAt: new Date().toISOString(),
  };
}

export async function fetchLocationWeather(
  lat: number,
  lng: number
): Promise<WeatherInfo> {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(
      5
    )}&longitude=${lng.toFixed(
      5
    )}&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code&daily=precipitation_sum&timezone=auto`;

    const res = await fetch(url, {
      signal: AbortSignal.timeout(6500),
    });

    if (!res.ok) {
      return getFallbackWeather();
    }

    const data = await res.json();
    const current = data?.current ?? {};
    const dailyPrecip: number[] = Array.isArray(data?.daily?.precipitation_sum)
      ? data.daily.precipitation_sum.filter(
          (n: unknown): n is number => typeof n === 'number' && !Number.isNaN(n)
        )
      : [];

    const temperatureC =
      typeof current.temperature_2m === 'number'
        ? Math.round(current.temperature_2m * 10) / 10
        : 27.8;
    const humidityPct =
      typeof current.relative_humidity_2m === 'number'
        ? Math.round(current.relative_humidity_2m)
        : 74;
    const precipitationMm =
      typeof current.precipitation === 'number'
        ? Math.round(current.precipitation * 10) / 10
        : 0;
    const windSpeedKmh =
      typeof current.wind_speed_10m === 'number'
        ? Math.round(current.wind_speed_10m * 10) / 10
        : 8.5;
    const weatherCode =
      typeof current.weather_code === 'number' ? current.weather_code : 2;

    // Estimasi curah hujan bulanan (mm/bulan) dari rata-rata harian prakiraan Open-Meteo
    let monthlyRainfallMm = 150;
    if (dailyPrecip.length > 0) {
      const sum = dailyPrecip.reduce((acc, v) => acc + v, 0);
      const avgDaily = sum / dailyPrecip.length;
      monthlyRainfallMm = Math.max(30, Math.round(avgDaily * 30));
    }

    const conditionLabel = mapWmoCodeToIndonesian(weatherCode);
    const { advice, isHeavyRain } = getFertilizeWeatherAdvice(
      weatherCode,
      precipitationMm,
      windSpeedKmh
    );

    return {
      temperatureC,
      humidityPct,
      precipitationMm,
      windSpeedKmh,
      weatherCode,
      conditionLabel,
      monthlyRainfallMm,
      fertilizeAdvice: advice,
      isHeavyRain,
      isFallback: false,
      updatedAt: new Date().toISOString(),
    };
  } catch {
    return getFallbackWeather();
  }
}

export async function fetchReverseGeocode(lat: number, lng: number): Promise<string> {
  const fallback = `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat.toFixed(
      6
    )}&lon=${lng.toFixed(6)}&accept-language=id`;
    const res = await fetch(url, {
      signal: AbortSignal.timeout(4500),
    });
    if (!res.ok) return fallback;

    const data = await res.json();
    const addr = data?.address ?? {};
    const district =
      addr.village ||
      addr.suburb ||
      addr.town ||
      addr.city_district ||
      addr.municipality;
    const regency = addr.county || addr.city || addr.state;

    if (district && regency && district !== regency) {
      return `${district}, ${regency}`;
    }
    if (district || regency) {
      return String(district || regency);
    }
    if (typeof data?.display_name === 'string' && data.display_name.trim()) {
      return data.display_name.split(',').slice(0, 2).join(',').trim();
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export async function searchIndonesianLocations(
  query: string
): Promise<GeocodeResult[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
      trimmed
    )}&countrycodes=id&limit=5&accept-language=id`;
    const res = await fetch(url, {
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return [];

    const rows = await res.json();
    if (!Array.isArray(rows)) return [];

    return rows
      .map((item, idx) => {
        const lat = parseFloat(item?.lat);
        const lng = parseFloat(item?.lon);
        if (Number.isNaN(lat) || Number.isNaN(lng)) return null;
        const shortName =
          typeof item?.display_name === 'string'
            ? item.display_name.split(',').slice(0, 3).join(', ')
            : `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
        return {
          id: `${item?.place_id ?? idx}`,
          label: shortName,
          lat,
          lng,
        };
      })
      .filter((r): r is GeocodeResult => r !== null);
  } catch {
    return [];
  }
}
