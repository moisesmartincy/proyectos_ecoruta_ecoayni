/**
 * RouteMap - Componente principal reutilizable para visualización de rutas de recolección.
 *
 * Este es el componente de entrada que se exporta para uso externo.
 * Compone MapView (mapa) + RouteList (lista) en un layout vertical.
 *
 * CARACTERÍSTICAS:
 * - Mapa Leaflet interactivo con polylines de rutas
 * - Markers de origen (verde) y destino (rojo) por cada ruta
 * - Lista debajo del mapa con info de cada ruta (horario, contenedores, distancia)
 * - Selección de ruta sincronizada entre mapa y lista
 * - Filtro por estado de ruta (activa/inactiva/todas)
 * - Callback onRouteSelect para integración con la app padre
 * - Loading y error states integrados
 * - Responsive: se adapta al contenedor padre
 *
 * REQUISITOS:
 * - La app padre debe tener QueryClientProvider de React Query en su árbol
 * - Importar leaflet CSS: import 'leaflet/dist/leaflet.css'
 *   o importar gamlp-route-map/dist/index.css que lo incluye
 *
 * @example
 * // Uso básico
 * <RouteMap apiUrl="https://mi-api.com" />
 *
 * @example
 * // Uso completo con opciones
 * <RouteMap
 *   apiUrl="https://mi-api.com"
 *   center={[-16.5, -68.117]}
 *   zoom={14}
 *   filtroEstado="activa"
 *   onRouteSelect={(ruta) => console.log('Seleccionada:', ruta.nombre)}
 *   className="my-custom-class"
 * />
 */
import { useState, useCallback } from 'react';
import { RouteMapProps, RutaRecoleccion } from '../types';
import { useRoutes } from '../hooks/useRoutes';
import MapView from './MapView';
import RouteList from './RouteList';

/**
 * Icono SVG inline para el botón de reintentar.
 */
const RefreshIcon = ({ className = '' }: { className?: string }) => (
  <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
    <path d="M3 3v5h5" /><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
    <path d="M16 16h5v5" />
  </svg>
);

/**
 * RouteMap - Componente principal de visualización de rutas.
 *
 * @param apiUrl - URL base de la API Flask (requerido)
 * @param center - Centro del mapa [lat, lng] (default: La Paz)
 * @param zoom - Zoom inicial (default: 13)
 * @param filtroEstado - Filtro por estado: 'activa' | 'inactiva' | 'todas'
 * @param onRouteSelect - Callback al seleccionar una ruta
 * @param className - Clases CSS adicionales para el contenedor
 */
export default function RouteMap({
  apiUrl,
  center = [-16.5, -68.117],
  zoom = 13,
  filtroEstado = 'todas',
  onRouteSelect,
  className = '',
}: RouteMapProps) {
  const [selectedRoute, setSelectedRoute] = useState<RutaRecoleccion | null>(null);
  const { data, isLoading, error, refetch } = useRoutes(apiUrl, filtroEstado);

  const rutas = data?.rutas ?? [];

  /**
   * Maneja la selección de una ruta desde el mapa o la lista.
   * Sincroniza el estado y ejecuta el callback del padre si se proporcionó.
   */
  const handleRouteSelect = useCallback(
    (ruta: RutaRecoleccion) => {
      const isDeselecting = selectedRoute?.id_ruta === ruta.id_ruta;
      const newSelection = isDeselecting ? null : ruta;
      setSelectedRoute(newSelection);
      onRouteSelect?.(newSelection as RutaRecoleccion);
    },
    [selectedRoute, onRouteSelect]
  );

  /**
   * Estado de carga: skeleton animado
   */
  if (isLoading) {
    return (
      <div className={`relative z-10 w-full flex flex-col gap-4 ${className}`}>
        <div className="w-full h-[500px] rounded-2xl border border-emerald-100 bg-neutral-100 animate-pulse flex items-center justify-center shrink-0">
          <div className="text-center">
            <RefreshIcon className="w-6 h-6 text-emerald-600 animate-spin mx-auto mb-2" />
            <p className="text-xs text-neutral-500">Cargando rutas...</p>
          </div>
        </div>
      </div>
    );
  }

  /**
   * Estado de error: mensaje con opción de reintentar
   */
  if (error) {
    return (
      <div className={`relative z-10 w-full flex flex-col gap-4 ${className}`}>
        <div className="w-full h-[500px] rounded-2xl border border-red-200 bg-red-50 flex items-center justify-center shrink-0">
          <div className="text-center p-6">
            <p className="text-sm font-bold text-red-700 mb-1">Error al cargar rutas</p>
            <p className="text-xs text-red-500 mb-3">
              {error instanceof Error ? error.message : 'Error desconocido'}
            </p>
            <button
              onClick={() => refetch()}
              className="px-4 py-2 bg-red-600 text-white text-xs font-bold rounded-lg hover:bg-red-700 transition-colors"
            >
              Reintentar
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative z-10 w-full flex flex-col gap-4 ${className}`}>
      {/* Mapa */}
      <div className="w-full h-[500px] rounded-2xl border border-emerald-100 shadow-inner overflow-hidden shrink-0">
        <MapView
          rutas={rutas}
          center={center}
          zoom={zoom}
          selectedRoute={selectedRoute}
          onRouteClick={handleRouteSelect}
        />
      </div>

      {/* Lista de rutas debajo del mapa */}
      <RouteList
        rutas={rutas}
        selectedRoute={selectedRoute}
        onRouteSelect={handleRouteSelect}
      />

      {/* Contador flotante sobre el mapa */}
      <div className="absolute top-3 right-3 z-[1000] flex bg-white/90 backdrop-blur-md p-0.5 rounded-full shadow-md border border-emerald-50">
        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-800 text-white">
          Rutas ({rutas.length})
        </span>
        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold text-emerald-800">
          Activas ({rutas.filter(r => r.estado_ruta === 'activa').length})
        </span>
      </div>

      {/* Estilos inline para popups de Leaflet (mismos del proyecto original) */}
      <style>{`
        .gamlp-popup .leaflet-popup-content-wrapper {
          border-radius: 12px !important;
          box-shadow: 0 8px 30px rgba(0,0,0,0.12) !important;
          border: 1px solid #f0fdf4 !important;
          padding: 0 !important;
        }
        .gamlp-popup .leaflet-popup-content {
          margin: 12px 14px !important;
          line-height: 1.4 !important;
        }
        .gamlp-popup .leaflet-popup-tip {
          box-shadow: 0 4px 12px rgba(0,0,0,0.08) !important;
        }
      `}</style>
    </div>
  );
}
