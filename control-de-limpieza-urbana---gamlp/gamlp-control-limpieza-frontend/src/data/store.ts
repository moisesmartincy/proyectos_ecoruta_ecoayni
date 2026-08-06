/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { create } from 'zustand';
import { OperatorActionLog } from '../types';

interface AppState {
  operatorLogs: OperatorActionLog[];
  addOperatorLog: (usuario: string, accion: string, detalles: string, tipo?: 'info' | 'sync' | 'error') => void;
}

const generateId = () => Math.random().toString(36).substring(2, 9);

const safeGetLocalStorage = (key: string, defaultValue: any) => {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : defaultValue;
  } catch {
    return defaultValue;
  }
};

const saveToStorage = (key: string, data: any) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.error('Error saving to localStorage', e);
  }
};

export const useAppStore = create<AppState>((set, get) => {
  const initialLogs = safeGetLocalStorage('gamlp_logs_ui', []);

  return {
    operatorLogs: initialLogs,

    addOperatorLog: (usuario: string, accion: string, detalles: string, tipo: 'info' | 'sync' | 'error' = 'info') => {
      const newLog: OperatorActionLog = {
        id: generateId(),
        usuario,
        accion,
        detalles,
        timestamp: new Date().toISOString(),
        tipo
      };
      const updatedLogs = [newLog, ...get().operatorLogs].slice(0, 100);
      set({ operatorLogs: updatedLogs });
      saveToStorage('gamlp_logs_ui', updatedLogs);
    }
  };
});

export const useSystemAlerts = create<{ alerts: OperatorActionLog[]; addAlert: (accion: string, detalles: string, tipo: 'error' | 'warning') => void }>((set, get) => {
  const initialAlerts: OperatorActionLog[] = safeGetLocalStorage('gamlp_system_alerts', []);

  return {
    alerts: initialAlerts,

    addAlert: (accion: string, detalles: string, tipo: 'error' | 'warning' = 'error') => {
      const newAlert: OperatorActionLog = {
        id: generateId(),
        usuario: 'Sistema',
        accion,
        detalles,
        timestamp: new Date().toISOString(),
        tipo
      };
      const updatedAlerts = [newAlert, ...get().alerts].slice(0, 50);
      set({ alerts: updatedAlerts });
      saveToStorage('gamlp_system_alerts', updatedAlerts);
    }
  };
});
