'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { SoilData, SensorPreset, Field, UserPlan, LandMeasurement, WeatherInfo } from '@/lib/types';
import { ProTierId } from '@/lib/pricing-data';
import { SENSOR_PRESETS } from '@/lib/sensor-presets';
import { getFallbackWeather } from '@/lib/weather-service';

export type AccountCategory = 'petani' | 'mitra';

interface UserProfileUpdate {
  userName?: string;
  userContact?: string;
  userOrg?: string;
  userRegion?: string;
  userCategory?: AccountCategory;
}

interface AppContextType {
  // User state
  isLoggedIn: boolean;
  userPlan: UserPlan;
  proTier: ProTierId;
  userName: string;
  userContact: string;
  userOrg: string;
  userRegion: string;
  userCategory: AccountCategory;
  deviceCode: string;
  setDeviceCode: (code: string) => void;
  updateProfile: (profile: UserProfileUpdate) => void;
  // Active Land Settings (Current Session)
  soilType: string;
  setSoilType: (type: string) => void;
  fieldArea: number;
  setFieldArea: (area: number) => void;
  currentField: Field;
  landMeasurement: LandMeasurement;
  weatherInfo: WeatherInfo;
  applyLandMapping: (measurement: LandMeasurement, weather: WeatherInfo) => void;
  setWeatherInfo: (weather: WeatherInfo) => void;
  // Soil data
  soilData: SoilData;
  setSoilData: (data: SoilData) => void;
  // Actions
  login: (name: string) => void;
  logout: () => void;
  upgradeToProSimulation: () => void;
  activateProTier: (tier: ProTierId) => void;
  downgradeToFreeSimulation: () => void;
  applyPreset: (preset: SensorPreset) => void;
  activePreset: string | null;
}

const defaultSoilData: SoilData = {
  moisture: 64,
  temperature: 26.5,
  ph: 6.5,
  ec: 1.2,
  nitrogen: 18,
  phosphorus: 35,
  potassium: 48,
  timestamp: new Date().toISOString(),
};

const defaultLandMeasurement: LandMeasurement = {
  mode: 'box',
  lengthM: 40,
  widthM: 25,
  areaM2: 1000,
  areaHa: 0.1,
  centerLat: -7.4244,
  centerLng: 109.2302,
  locationName: 'Purwokerto, Banyumas (Jawa Tengah)',
  points: [
    { lat: -7.42429, lng: 109.23002 },
    { lat: -7.42429, lng: 109.23038 },
    { lat: -7.42451, lng: 109.23038 },
    { lat: -7.42451, lng: 109.23002 },
  ],
};

const defaultWeatherInfo: WeatherInfo = getFallbackWeather();

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userPlan, setUserPlan] = useState<UserPlan>('free');
  const [proTier, setProTier] = useState<ProTierId>('PRO_RENT_IOT');
  const [userName, setUserName] = useState('Pak Budi');
  const [userContact, setUserContact] = useState('0812-3456-7890');
  const [userOrg, setUserOrg] = useState('Kelompok Tani Makmur Jaya');
  const [userRegion, setUserRegion] = useState('Kab. Banyumas, Jawa Tengah');
  const [userCategory, setUserCategory] = useState<AccountCategory>('petani');
  const [deviceCode, setDeviceCode] = useState('ESP-AGRI-001');
  const [soilType, setSoilType] = useState('Lempung');
  const [fieldArea, setFieldAreaState] = useState(1000);
  const [landMeasurement, setLandMeasurement] = useState<LandMeasurement>(defaultLandMeasurement);
  const [weatherInfo, setWeatherInfo] = useState<WeatherInfo>(defaultWeatherInfo);
  const [soilData, setSoilData] = useState<SoilData>(defaultSoilData);
  const [activePreset, setActivePreset] = useState<string | null>(null);

  // Load from localStorage on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('agridose-state');
      if (stored) {
        try {
          const state = JSON.parse(stored);
          if (state.isLoggedIn) setIsLoggedIn(state.isLoggedIn);
          if (state.userPlan) setUserPlan(state.userPlan);
          if (state.proTier === 'PRO_RENT_IOT' || state.proTier === 'PRO_BUY_IOT') {
            setProTier(state.proTier);
          }
          if (state.userName) setUserName(state.userName);
          if (state.userContact) setUserContact(state.userContact);
          if (state.userOrg) setUserOrg(state.userOrg);
          if (state.userRegion) setUserRegion(state.userRegion);
          if (state.userCategory === 'petani' || state.userCategory === 'mitra') {
            setUserCategory(state.userCategory);
          }
          if (state.deviceCode) setDeviceCode(state.deviceCode);
          if (state.soilData) setSoilData(state.soilData);
          if (state.soilType) setSoilType(state.soilType);
          if (state.fieldArea) setFieldAreaState(Number(state.fieldArea) || 1000);
          if (state.landMeasurement) setLandMeasurement(state.landMeasurement);
          if (state.weatherInfo) setWeatherInfo(state.weatherInfo);
          if (state.activePreset) setActivePreset(state.activePreset);
        } catch {
          // ignore parse error
        }
      }
    }
  }, []);

  // Persist state
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('agridose-state', JSON.stringify({
        isLoggedIn,
        userPlan,
        proTier,
        userName,
        userContact,
        userOrg,
        userRegion,
        userCategory,
        deviceCode,
        soilData,
        soilType,
        fieldArea,
        landMeasurement,
        weatherInfo,
        activePreset,
      }));
    }
  }, [
    isLoggedIn,
    userPlan,
    proTier,
    userName,
    userContact,
    userOrg,
    userRegion,
    userCategory,
    deviceCode,
    soilData,
    soilType,
    fieldArea,
    landMeasurement,
    weatherInfo,
    activePreset,
  ]);

  const setFieldArea = (area: number) => {
    const safeArea = Math.max(0, Math.round(area));
    setFieldAreaState(safeArea);
    if (safeArea > 0) {
      const side = Math.round(Math.sqrt(safeArea));
      const other = Math.max(1, Math.round(safeArea / Math.max(1, side)));
      setLandMeasurement((prev) => ({
        ...prev,
        mode: 'manual',
        lengthM: Math.max(side, other),
        widthM: Math.min(side, other),
        areaM2: safeArea,
        areaHa: Math.round((safeArea / 10000) * 100) / 100,
      }));
    }
  };

  const applyLandMapping = (measurement: LandMeasurement, weather: WeatherInfo) => {
    setLandMeasurement(measurement);
    setFieldAreaState(measurement.areaM2);
    setWeatherInfo(weather);
  };

  const currentField: Field = {
    id: 'active',
    name: 'Lahan Aktif',
    area: fieldArea,
    soilType: soilType,
  };

  const login = (name: string) => {
    setIsLoggedIn(true);
    setUserName(name || 'Pak Budi');
  };

  const updateProfile = (profile: UserProfileUpdate) => {
    if (profile.userName !== undefined) setUserName(profile.userName);
    if (profile.userContact !== undefined) setUserContact(profile.userContact);
    if (profile.userOrg !== undefined) setUserOrg(profile.userOrg);
    if (profile.userRegion !== undefined) setUserRegion(profile.userRegion);
    if (profile.userCategory !== undefined) setUserCategory(profile.userCategory);
  };

  const logout = () => {
    setIsLoggedIn(false);
    setUserPlan('free');
  };

  const upgradeToProSimulation = () => {
    setUserPlan('pro');
  };

  const activateProTier = (tier: ProTierId) => {
    setProTier(tier);
    setUserPlan('pro');
  };

  const downgradeToFreeSimulation = () => {
    setUserPlan('free');
  };

  const applyPreset = (preset: SensorPreset) => {
    setSoilData({
      moisture: preset.moisture,
      temperature: preset.temperature,
      ph: preset.ph,
      ec: preset.ec,
      nitrogen: preset.nitrogen,
      phosphorus: preset.phosphorus,
      potassium: preset.potassium,
      timestamp: new Date().toISOString(),
    });
    setActivePreset(preset.id);
  };

  return (
    <AppContext.Provider value={{
      isLoggedIn,
      userPlan,
      proTier,
      userName,
      userContact,
      userOrg,
      userRegion,
      userCategory,
      deviceCode,
      setDeviceCode,
      updateProfile,
      soilType,
      setSoilType,
      fieldArea,
      setFieldArea,
      currentField,
      landMeasurement,
      weatherInfo,
      applyLandMapping,
      setWeatherInfo,
      soilData,
      setSoilData,
      login,
      logout,
      upgradeToProSimulation,
      activateProTier,
      downgradeToFreeSimulation,
      applyPreset,
      activePreset,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
