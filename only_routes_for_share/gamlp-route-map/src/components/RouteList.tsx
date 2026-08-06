/**
 * RouteList - Lista de rutas de recolección mostrada debajo del mapa.
 *
 * Cada elemento de la lista muestra:
 * - Nombre de la ruta
 * - Días de operación
 * - Horario (hora inicio - hora fin)
 * - Cantidad de contenedores
 * - Distancia aproximada
 * - Estado (activa/inactiva) con indicador visual
 *
 * Al hacer click en una ruta, se ejecuta onRouteSelect y la ruta se resalta.
 *
 * NOTA: Este componente NO depende de lucide-react. Usa SVG inline
 * para los iconos, minimizando las dependencias del package.
 */
import { RouteListProps, RutaRecoleccion } from '../types';

/**
 * Iconos SVG inline (minimalistas, sin dependencias externas).
 * Se usan en lugar de lucide-react para mantener el package ligero.
 */
const Icons = {
  Clock: () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  ),
  Trash: () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
    </svg>
  ),
  Ruler: () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z" />
      <path d="m14.5 12.5 2-2" /><path d="m11.5 9.5 2-2" /><path d="m8.5 6.5 2-2" />
    </svg>
  ),
  MapPin: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  ),
  ChevronRight: () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m9 18 6-6-6-6" />
    </svg>
  ),
};

/**
 * Formatea el horario de una ruta para mostrarlo de forma legible.
 * Entrada: "06:00:00" → Salida: "06:00"
 */
function formatHora(hora: string | null): string {
  if (!hora) return '--:--';
  return hora.substring(0, 5);
}

/**
 * Indicador visual del estado de la ruta.
 */
function EstadoBadge({ estado }: { estado: string }) {
  const isActive = estado === 'activa';
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
      isActive
        ? 'bg-emerald-100 text-emerald-700'
        : 'bg-neutral-100 text-neutral-500'
    }`}>
      <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-emerald-500' : 'bg-neutral-400'}`} />
      {isActive ? 'Activa' : 'Inactiva'}
    </span>
  );
}

/**
 * Elemento individual de la lista de rutas.
 */
function RouteListItem({
  ruta,
  isSelected,
  onSelect,
}: {
  ruta: RutaRecoleccion;
  isSelected: boolean;
  onSelect: (ruta: RutaRecoleccion) => void;
}) {
  return (
    <button
      onClick={() => onSelect(ruta)}
      className={`w-full text-left p-3 rounded-xl transition-all border ${
        isSelected
          ? 'bg-emerald-50 border-emerald-200 shadow-sm'
          : 'bg-white border-neutral-100 hover:bg-neutral-50 hover:border-neutral-200'
      }`}
    >
      {/* Encabezado: nombre + estado */}
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className={isSelected ? 'text-emerald-600' : 'text-emerald-500'}>
            <Icons.MapPin />
          </span>
          <span className="text-xs font-bold text-neutral-800 truncate">{ruta.nombre}</span>
        </div>
        <EstadoBadge estado={ruta.estado_ruta} />
      </div>

      {/* Descripción */}
      {ruta.descripcion && (
        <p className="text-[10px] text-neutral-500 mb-2 line-clamp-1">{ruta.descripcion}</p>
      )}

      {/* Metadata: horario, contenedores, distancia */}
      <div className="flex items-center gap-3 text-[10px] text-neutral-500">
        {/* Horario */}
        <span className="flex items-center gap-1">
          <Icons.Clock />
          {formatHora(ruta.hora_inicio)} - {formatHora(ruta.hora_fin)}
        </span>

        {/* Contenedores */}
        <span className="flex items-center gap-1">
          <Icons.Trash />
          {ruta.num_contenedores}
        </span>

        {/* Distancia */}
        <span className="flex items-center gap-1">
          <Icons.Ruler />
          {ruta.distancia_km} km
        </span>
      </div>

      {/* Días de operación */}
      {ruta.dias_semana && (
        <div className="mt-1.5 text-[9px] text-neutral-400 font-mono uppercase tracking-wider">
          {ruta.dias_semana}
        </div>
      )}

      {/* Indicador de selección */}
      {isSelected && (
        <div className="mt-2 flex items-center gap-1 text-[10px] text-emerald-600 font-semibold">
          <Icons.ChevronRight />
          Seleccionada
        </div>
      )}
    </button>
  );
}

/**
 * RouteList - Componente de lista de rutas.
 *
 * Muestra un header con el total de rutas y un scrollable list con
 * información detallada de cada una.
 */
export default function RouteList({
  rutas,
  selectedRoute,
  onRouteSelect,
}: RouteListProps) {
  const activas = rutas.filter(r => r.estado_ruta === 'activa').length;

  return (
    <div className="w-full bg-white rounded-2xl border border-emerald-100 shadow-sm overflow-hidden">
      {/* Header de la lista */}
      <div className="px-4 py-3 border-b border-neutral-100 bg-neutral-50/50">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-neutral-800 uppercase tracking-wider">
            Rutas de Recolección
          </h3>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono text-neutral-500">
              {rutas.length} total
            </span>
            <span className="text-[10px] font-mono text-emerald-600">
              {activas} activas
            </span>
          </div>
        </div>
      </div>

      {/* Lista vertical scrollable */}
      <div className="flex flex-col max-h-[300px] overflow-y-auto p-3 gap-2">
        {rutas.length === 0 ? (
          <div className="text-center py-8 text-neutral-400 text-xs">
            No hay rutas disponibles
          </div>
        ) : (
          rutas.map(ruta => (
            <RouteListItem
              key={ruta.id_ruta}
              ruta={ruta}
              isSelected={selectedRoute?.id_ruta === ruta.id_ruta}
              onSelect={onRouteSelect}
            />
          ))
        )}
      </div>
    </div>
  );
}
