'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { SoilData, SensorPreset, Field, UserPlan } from '@/lib/types';
import { SENSOR_PRESETS } from '@/lib/sensor-presets';

interface AppContextType {
  // User state
  isLoggedIn: boolean;
  userPlan: UserPlan;
  userName: string;
  // Active Land Settings (Current Session)
  soilType: string;
  setSoilType: (type: string) => void;
  fieldArea: number;
  setFieldArea: (area: number) => void;
  currentField: Field;
  // Soil data
  soilData: SoilData;
  setSoilData: (data: SoilData) => void;
  // Actions
  login: (name: string) => void;
  logout: () => void;
  upgradeToProSimulation: () => void;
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

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userPlan, setUserPlan] = useState<UserPlan>('free');
  const [userName, setUserName] = useState('Pak Budi');
  const [soilType, setSoilType] = useState('Lempung');
  const [fieldArea, setFieldArea] = useState(1000);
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
          if (state.userName) setUserName(state.userName);
          if (state.soilData) setSoilData(state.soilData);
          if (state.soilType) setSoilType(state.soilType);
          if (state.fieldArea) setFieldArea(Number(state.fieldArea) || 1000);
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
        userName,
        soilData,
        soilType,
        fieldArea,
        activePreset,
      }));
    }
  }, [isLoggedIn, userPlan, userName, soilData, soilType, fieldArea, activePreset]);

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

  const logout = () => {
    setIsLoggedIn(false);
    setUserPlan('free');
  };

  const upgradeToProSimulation = () => {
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
      userName,
      soilType,
      setSoilType,
      fieldArea,
      setFieldArea,
      currentField,
      soilData,
      setSoilData,
      login,
      logout,
      upgradeToProSimulation,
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
