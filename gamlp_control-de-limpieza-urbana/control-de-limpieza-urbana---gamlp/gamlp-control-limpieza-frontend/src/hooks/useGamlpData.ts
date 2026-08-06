import { useQuery } from '@tanstack/react-query';
import { Reporte, ContenedorBasura, VehiculoRecoleccion, PuntoPrioritario } from '../types';
import { useSystemAlerts } from '../data/store';

// API Base URL from environment variable
const API_BASE_URL = import.meta.env.VITE_API_URL || '';

let lastErrorTime = 0;
const ERROR_COOLDOWN = 30000;

const fetcher = async (endpoint: string) => {
  try {
    const url = `${API_BASE_URL}${endpoint}`;
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`API error: ${res.statusText}`);
    }
    return res.json();
  } catch (error) {
    const now = Date.now();
    if (now - lastErrorTime > ERROR_COOLDOWN) {
      lastErrorTime = now;
      const { addAlert } = useSystemAlerts.getState();
      
      if (error instanceof TypeError && error.message.includes('fetch')) {
        addAlert(
          'Error de Conexión',
          `No se pudo establecer conexión con el servidor para el endpoint ${endpoint}. Verifique que el servidor esté activo.`,
          'error'
        );
      } else {
        addAlert(
          'Error de API',
          `Error al obtener datos de ${endpoint}: ${error instanceof Error ? error.message : 'Error desconocido'}`,
          'warning'
        );
      }
    }
    throw error;
  }
};

export function useReportes() {
  return useQuery<Reporte[]>({
    queryKey: ['reportes'],
    queryFn: () => fetcher('/api/reportes'),
    refetchInterval: 5000,
  });
}

export function useContenedores() {
  return useQuery<ContenedorBasura[]>({
    queryKey: ['contenedores'],
    queryFn: () => fetcher('/api/contenedores'),
    refetchInterval: 10000,
  });
}

export function useVehiculos() {
  return useQuery<VehiculoRecoleccion[]>({
    queryKey: ['vehiculos'],
    queryFn: () => fetcher('/api/vehiculos'),
    refetchInterval: 15000,
  });
}

export function usePuntosPrioritarios() {
  return useQuery<PuntoPrioritario[]>({
    queryKey: ['puntos_prioritarios'],
    queryFn: () => fetcher('/api/puntos_prioritarios'),
  });
}

export function useAnalitica() {
  return useQuery<any>({
    queryKey: ['analitica'],
    queryFn: () => fetcher('/api/analitica'),
    refetchInterval: 5000,
  });
}
