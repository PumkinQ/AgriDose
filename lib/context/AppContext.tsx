'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  useMemo,
  ReactNode,
} from 'react';
import {
  SoilData,
  SensorPreset,
  Field,
  UserPlan,
  LandMeasurement,
  WeatherInfo,
  SavedLand,
  LandWeatherData,
} from '@/lib/types';
import { ProTierId } from '@/lib/pricing-data';
import { SENSOR_PRESETS } from '@/lib/sensor-presets';
import {
  createDefaultSavedLands,
  FREE_MAX_LANDS,
  landWeatherToWeatherInfo,
  loadSavedLands,
  loadSelectedLandId,
  readingToSoilData,
  savedLandToMeasurement,
  saveSavedLands,
  saveSelectedLandId,
  soilDataToReading,
  weatherInfoToLandWeather,
} from '@/lib/lands-storage';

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
  // Saved lands (multi-land management)
  savedLands: SavedLand[];
  selectedLandId: string;
  activeLand: SavedLand;
  canAddMoreLands: boolean;
  selectLand: (id: string) => void;
  addSavedLand: (land: SavedLand) => { ok: boolean; reason?: string };
  deleteSavedLand: (id: string) => void;
  recordLandCheck: (landId: string, soil: SoilData, weather?: LandWeatherData) => void;
  updateLandWeather: (landId: string, weather: LandWeatherData) => void;
  // Active Land Settings (derived & synced with activeLand)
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

const INITIAL_DEFAULT_LANDS = createDefaultSavedLands();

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
  const [activePreset, setActivePreset] = useState<string | null>(null);

  const [savedLands, setSavedLands] = useState<SavedLand[]>(INITIAL_DEFAULT_LANDS);
  const [selectedLandId, setSelectedLandId] = useState<string>(INITIAL_DEFAULT_LANDS[0].id);
  const hasHydratedRef = useRef(false);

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
          if (state.activePreset) setActivePreset(state.activePreset);
        } catch {
          // ignore parse error
        }
      }

      const loadedLands = loadSavedLands();
      const loadedSelected = loadSelectedLandId(loadedLands);
      setSavedLands(loadedLands);
      setSelectedLandId(loadedSelected);
      hasHydratedRef.current = true;
    }
  }, []);

  // Persist user/session state
  useEffect(() => {
    if (!hasHydratedRef.current || typeof window === 'undefined') return;
    localStorage.setItem(
      'agridose-state',
      JSON.stringify({
        isLoggedIn,
        userPlan,
        proTier,
        userName,
        userContact,
        userOrg,
        userRegion,
        userCategory,
        deviceCode,
        activePreset,
      })
    );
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
    activePreset,
  ]);

  // Persist saved lands & selected land ID
  useEffect(() => {
    if (!hasHydratedRef.current) return;
    saveSavedLands(savedLands);
  }, [savedLands]);

  useEffect(() => {
    if (!hasHydratedRef.current) return;
    saveSelectedLandId(selectedLandId);
  }, [selectedLandId]);

  const activeLand = useMemo(
    () => savedLands.find((l) => l.id === selectedLandId) ?? savedLands[0] ?? INITIAL_DEFAULT_LANDS[0],
    [savedLands, selectedLandId]
  );

  const canAddMoreLands = userPlan === 'pro' || savedLands.length < FREE_MAX_LANDS;

  const soilType = activeLand.soilType;
  const fieldArea = activeLand.areaM2;

  const landMeasurement = useMemo(() => savedLandToMeasurement(activeLand), [activeLand]);

  const weatherInfo = useMemo(
    () => landWeatherToWeatherInfo(activeLand.weather),
    [activeLand.weather]
  );

  const soilData = useMemo(
    () => readingToSoilData(activeLand.sensorReading, activeLand.lastCheckedAt),
    [activeLand.sensorReading, activeLand.lastCheckedAt]
  );

  const currentField: Field = useMemo(
    () => ({
      id: activeLand.id,
      name: activeLand.name,
      area: activeLand.areaM2,
      soilType: activeLand.soilType,
    }),
    [activeLand.id, activeLand.name, activeLand.areaM2, activeLand.soilType]
  );

  const selectLand = (id: string) => {
    if (savedLands.some((l) => l.id === id)) {
      setSelectedLandId(id);
    }
  };

  const addSavedLand = (land: SavedLand): { ok: boolean; reason?: string } => {
    if (userPlan === 'free' && savedLands.length >= FREE_MAX_LANDS) {
      return {
        ok: false,
        reason:
          'Akun Gratis maksimal menyimpan 2 lahan. Hapus salah satu petak atau buka lahan tanpa batas di Paket Mitra Pro.',
      };
    }
    setSavedLands((prev) => [...prev, land]);
    setSelectedLandId(land.id);
    return { ok: true };
  };

  const deleteSavedLand = (id: string) => {
    setSavedLands((prev) => {
      if (prev.length <= 1) return prev;
      const next = prev.filter((l) => l.id !== id);
      if (selectedLandId === id && next[0]) {
        setSelectedLandId(next[0].id);
      }
      return next;
    });
  };

  const recordLandCheck = (
    landId: string,
    soil: SoilData,
    weather?: LandWeatherData
  ) => {
    const checkedIso = soil.timestamp || new Date().toISOString();
    setSavedLands((prev) =>
      prev.map((l) =>
        l.id === landId
          ? {
              ...l,
              checkStatus: 'SUDAH_DICEK',
              lastCheckedAt: checkedIso,
              sensorReading: soilDataToReading(soil),
              weather: weather ?? l.weather,
            }
          : l
      )
    );
    setActivePreset(null);
  };

  const updateLandWeather = (landId: string, weather: LandWeatherData) => {
    setSavedLands((prev) =>
      prev.map((l) => (l.id === landId ? { ...l, weather } : l))
    );
  };

  const setSoilType = (type: string) => {
    setSavedLands((prev) =>
      prev.map((l) => (l.id === activeLand.id ? { ...l, soilType: type } : l))
    );
  };

  const setFieldArea = (area: number) => {
    const safeArea = Math.max(0, Math.round(area));
    if (safeArea <= 0) return;
    const side = Math.round(Math.sqrt(safeArea));
    const other = Math.max(1, Math.round(safeArea / Math.max(1, side)));
    setSavedLands((prev) =>
      prev.map((l) =>
        l.id === activeLand.id
          ? {
              ...l,
              lengthM: Math.max(side, other),
              widthM: Math.min(side, other),
              areaM2: safeArea,
            }
          : l
      )
    );
  };

  const setWeatherInfo = (weather: WeatherInfo) => {
    const landWeather = weatherInfoToLandWeather(
      weather,
      activeLand.weather?.locationName || activeLand.name
    );
    updateLandWeather(activeLand.id, landWeather);
  };

  const applyLandMapping = (measurement: LandMeasurement, weather: WeatherInfo) => {
    const pointsTuple: [number, number][] = measurement.points.map((p) => [p.lat, p.lng]);
    const landWeather = weatherInfoToLandWeather(weather, measurement.locationName);
    setSavedLands((prev) =>
      prev.map((l) =>
        l.id === activeLand.id
          ? {
              ...l,
              points: pointsTuple.length >= 3 ? pointsTuple : l.points,
              center: [measurement.centerLat, measurement.centerLng],
              lengthM: measurement.lengthM,
              widthM: measurement.widthM,
              areaM2: measurement.areaM2,
              weather: landWeather,
            }
          : l
      )
    );
  };

  const setSoilData = (data: SoilData) => {
    recordLandCheck(activeLand.id, data);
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
    const presetSoil: SoilData = {
      moisture: preset.moisture,
      temperature: preset.temperature,
      ph: preset.ph,
      ec: preset.ec,
      nitrogen: preset.nitrogen,
      phosphorus: preset.phosphorus,
      potassium: preset.potassium,
      timestamp: new Date().toISOString(),
    };
    recordLandCheck(activeLand.id, presetSoil);
    setActivePreset(preset.id);
  };

  return (
    <AppContext.Provider
      value={{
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
        savedLands,
        selectedLandId,
        activeLand,
        canAddMoreLands,
        selectLand,
        addSavedLand,
        deleteSavedLand,
        recordLandCheck,
        updateLandWeather,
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
      }}
    >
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
