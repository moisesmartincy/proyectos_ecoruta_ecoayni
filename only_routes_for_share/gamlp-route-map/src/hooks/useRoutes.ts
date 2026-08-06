/**
 * Hook para obtener la lista de rutas de recolección desde la API Flask.
 *
 * Usa React Query para:
 * - Fetch con cache automático (staleTime: 30s)
 * - Re-fetch periódico cada 60 segundos
 * - Re-intento automático en caso de error
 *
 * @param apiUrl - URL base de la API (ej: 'https://api.example.com')
 * @param filtroEstado - Filtro opcional por estado: 'activa' | 'inactiva' | 'todas'
 * @returns Query con lista de rutas
 *
 * @example
 * const { data, isLoading, error } = useRoutes('http://localhost:5000', 'activa');
 */
import { useQuery } from '@tanstack/react-query';
import { RutaRecoleccion } from '../types';

interface RutasResponse {
  rutas: RutaRecoleccion[];
}

export function useRoutes(apiUrl: string, filtroEstado?: string) {
  return useQuery<RutasResponse>({
    queryKey: ['rutas', filtroEstado],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filtroEstado && filtroEstado !== 'todas') {
        params.set('estado', filtroEstado);
      }
      const url = `${apiUrl}/api/rutas${params.toString() ? '?' + params.toString() : ''}`;
      const res = await fetch(url);
      if (!res.ok) {
        throw new Error(`Error al obtener rutas: ${res.statusText}`);
      }
      return res.json();
    },
    staleTime: 30000,
    refetchInterval: 60000,
  });
}
