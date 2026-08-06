/**
 * Tipos TypeScript para el componente RouteMap.
 *
 * Estos tipos definen la estructura de datos que el componente espera
 * recibir desde la API del backend Flask.
 */

/**
 * Interfaz que representa una ruta de recolección de residuos.
 * Coincide con el esquema de la tabla RutaRecoleccion en la BD.
 */
export interface RutaRecoleccion {
  /** ID único de la ruta */
  id_ruta: number;
  /** Nombre descriptivo de la ruta */
  nombre: string;
  /** Descripción opcional de la ruta */
  descripcion: string | null;
  /** Latitud del punto de origen */
  origen_lat: number;
  /** Longitud del punto de origen */
  origen_lng: number;
  /** Latitud del punto de destino */
  destino_lat: number;
  /** Longitud del punto de destino */
  destino_lng: number;
  /**
   * GeoJSON LineString como JSON string.
   * Formato: '{"type": "LineString", "coordinates": [[lng, lat], ...]}'
   */
  puntos_intermedios: string | null;
  /** Días de operación: "Lun,Mar,Mie,Jue,Vie" */
  dias_semana: string | null;
  /** Hora de inicio: "HH:MM:SS" */
  hora_inicio: string | null;
  /** Hora de fin: "HH:MM:SS" */
  hora_fin: string | null;
  /** Estado de la ruta: 'activa' | 'inactiva' */
  estado_ruta: 'activa' | 'inactiva';
  /** Cantidad de contenedores asociados a esta ruta */
  num_contenedores: number;
  /** Distancia aproximada en kilómetros (calculada euclidianamente) */
  distancia_km: number;
}

/**
 * Props del componente principal RouteMap.
 */
export interface RouteMapProps {
  /** URL base de la API Flask (ej: 'https://api.example.com' o 'http://localhost:5000') */
  apiUrl: string;
  /** Centro del mapa [latitud, longitud]. Default: La Paz, Bolivia [-16.5, -68.117] */
  center?: [number, number];
  /** Nivel de zoom inicial. Default: 13 */
  zoom?: number;
  /** Filtrar rutas por estado: 'activa' | 'inactiva' | 'todas' (default) */
  filtroEstado?: 'activa' | 'inactiva' | 'todas';
  /** Callback ejecutado al seleccionar una ruta en la lista o en el mapa */
  onRouteSelect?: (ruta: RutaRecoleccion) => void;
  /** Clases CSS adicionales para el contenedor principal */
  className?: string;
}

/**
 * Props del componente MapView (mapa Leaflet interno).
 */
export interface MapViewProps {
  /** Lista de rutas a mostrar en el mapa */
  rutas: RutaRecoleccion[];
  /** Centro del mapa */
  center: [number, number];
  /** Zoom del mapa */
  zoom: number;
  /** Ruta actualmente seleccionada (resaltada) */
  selectedRoute: RutaRecoleccion | null;
  /** Callback al hacer click en una ruta */
  onRouteClick: (ruta: RutaRecoleccion) => void;
}

/**
 * Props del componente RouteList (lista de rutas debajo del mapa).
 */
export interface RouteListProps {
  /** Lista de rutas a mostrar */
  rutas: RutaRecoleccion[];
  /** Ruta actualmente seleccionada */
  selectedRoute: RutaRecoleccion | null;
  /** Callback al seleccionar una ruta */
  onRouteSelect: (ruta: RutaRecoleccion) => void;
}
