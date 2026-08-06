/**
 * GAMLP Route Map - Componente reutilizable de visualización de rutas de recolección.
 *
 * Este es el punto de entrada principal del package.
 * Exporta el componente RouteMap y los tipos necesarios para integración.
 *
 * @example
 * import { RouteMap } from 'gamlp-route-map';
 * import 'gamlp-route-map/dist/index.css';
 *
 * function App() {
 *   return (
 *     <RouteMap
 *       apiUrl="https://mi-api.com"
 *       onRouteSelect={(ruta) => console.log(ruta)}
 *     />
 *   );
 * }
 */

// Estilos (Tailwind CSS + Leaflet + popups)
import './index.css';

// Componente principal (default export)
export { default as RouteMap } from './components/RouteMap';

// Componentes individuales (named exports para uso avanzado)
export { default as MapView } from './components/MapView';
export { default as RouteList } from './components/RouteList';

// Hook de datos
export { useRoutes } from './hooks/useRoutes';

// Tipos para TypeScript
export type { RutaRecoleccion, RouteMapProps, MapViewProps, RouteListProps } from './types';

// Datos de referencia
export { macrodistritos, getNombreMacrodistrito } from './data/referenceData';
