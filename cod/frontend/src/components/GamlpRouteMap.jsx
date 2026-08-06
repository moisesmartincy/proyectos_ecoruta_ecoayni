import { useState } from 'react';
import { MapContainer, TileLayer, Polyline, CircleMarker, Popup } from 'react-leaflet';

function parsePuntosIntermedios(raw) {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (parsed.type === 'LineString' && Array.isArray(parsed.coordinates)) {
      return parsed.coordinates
        .filter(c => Array.isArray(c) && c.length === 2 && typeof c[0] === 'number' && typeof c[1] === 'number')
        .map(([lng, lat]) => [lat, lng]);
    }
  } catch {}
  return [];
}

function buildRoutePath(ruta) {
  const intermedios = parsePuntosIntermedios(ruta.puntos_intermedios);
  return [
    [ruta.origen_lat, ruta.origen_lng],
    ...intermedios,
    [ruta.destino_lat, ruta.destino_lng],
  ];
}

function getPrioridadColor(prioridad) {
  switch(prioridad) {
    case 'alta': return '#dc2626';
    case 'media': return '#ff9800';
    case 'baja': return '#10b981';
    default: return '#059669';
  }
}

function formatHora(hora) {
  if (!hora) return '--:--';
  return hora.substring(0, 5);
}

export function DashboardMapa({
  rutas = [],
  reportes = [],
  contenedores = [],
  selectedRuta = null,
  onRutaSelect = () => {},
}) {
  const [zoom] = useState(13);
  const center = [-16.5, -68.117];

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', gap: '16px', padding: '16px' }}>
      <div style={{ flex: 1, borderRadius: '16px', overflow: 'hidden', border: '1px solid #c7d2e0', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}>
        <MapContainer
          center={center}
          zoom={zoom}
          scrollWheelZoom={true}
          zoomControl={false}
          attributionControl={false}
          style={{ width: '100%', height: '100%' }}
          minZoom={11}
          maxZoom={18}
        >
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" maxZoom={19} />

          {rutas.map(ruta => {
            const path = buildRoutePath(ruta);
            const isSelected = selectedRuta?.id_ruta === ruta.id_ruta;
            const color = isSelected ? '#059669' : (ruta.estado_ruta === 'activa' ? '#10b981' : '#9ca3af');

            return (
              <div key={`route-${ruta.id_ruta}`}>
                <Polyline
                  positions={path}
                  pathOptions={{
                    color,
                    weight: isSelected ? 5 : 3,
                    opacity: isSelected ? 1 : 0.7,
                  }}
                  eventHandlers={{ click: () => onRutaSelect(ruta) }}
                >
                  <Popup>
                    <div style={{ minWidth: 200 }}>
                      <div style={{ fontSize: 12, fontWeight: 700, color: '#1a1a1a', marginBottom: 4 }}>
                        {ruta.nombre}
                      </div>
                      <div style={{ fontSize: 11, color: '#666', marginBottom: 8 }}>
                        {formatHora(ruta.hora_inicio)} - {formatHora(ruta.hora_fin)} • {ruta.num_contenedores} contenedores
                      </div>
                    </div>
                  </Popup>
                </Polyline>

                <CircleMarker
                  center={[ruta.origen_lat, ruta.origen_lng]}
                  radius={isSelected ? 8 : 6}
                  fillColor="#059669"
                  fillOpacity={0.9}
                  color="white"
                  weight={2}
                  eventHandlers={{ click: () => onRutaSelect(ruta) }}
                />

                <CircleMarker
                  center={[ruta.destino_lat, ruta.destino_lng]}
                  radius={isSelected ? 8 : 6}
                  fillColor="#dc2626"
                  fillOpacity={0.9}
                  color="white"
                  weight={2}
                  eventHandlers={{ click: () => onRutaSelect(ruta) }}
                />
              </div>
            );
          })}

          {reportes.map(reporte => (
            <CircleMarker
              key={`report-${reporte.id_reporte}`}
              center={[reporte.latitud, reporte.longitud]}
              radius={6}
              fillColor={getPrioridadColor(reporte.prioridad)}
              fillOpacity={0.8}
              color="white"
              weight={1.5}
            >
              <Popup>
                <div style={{ minWidth: 180, fontSize: 11 }}>
                  <div style={{ fontWeight: 700, marginBottom: 4 }}>{reporte.direccion_texto}</div>
                  <div style={{ color: '#666', marginBottom: 6 }}>{reporte.comentarios_adicionales}</div>
                  <div style={{ fontSize: 9, color: '#999' }}>
                    Prioridad: <span style={{ fontWeight: 600 }}>{reporte.prioridad}</span>
                  </div>
                </div>
              </Popup>
            </CircleMarker>
          ))}

          {contenedores.map(contenedor => (
            <CircleMarker
              key={`container-${contenedor.id_contenedor}`}
              center={[contenedor.ubicacion_lat, contenedor.ubicacion_lng]}
              radius={4}
              fillColor="#fbbf24"
              fillOpacity={0.7}
              color="#92400e"
              weight={1}
            >
              <Popup>
                <div style={{ fontSize: 10 }}>
                  <div style={{ fontWeight: 600, marginBottom: 2 }}>{contenedor.codigo_qr}</div>
                  <div style={{ fontSize: 9, color: '#666' }}>Capacidad: {contenedor.capacidad}</div>
                  <div style={{ fontSize: 9, color: '#666' }}>Estado: {contenedor.estado}</div>
                </div>
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px' }}>
        {selectedRuta && (
          <div style={{ backgroundColor: 'white', borderRadius: '12px', border: '1px solid #c7d2e0', padding: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: '#059669', marginBottom: 8 }}>{selectedRuta.nombre}</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <div style={{ fontSize: 12, color: '#666' }}>Horario: {formatHora(selectedRuta.hora_inicio)} - {formatHora(selectedRuta.hora_fin)}</div>
              <div style={{ fontSize: 12, color: '#666' }}>Contenedores: {selectedRuta.num_contenedores}</div>
              <div style={{ fontSize: 12, color: '#666' }}>Distancia: {selectedRuta.distancia_km} km</div>
              {selectedRuta.dias_semana && <div style={{ fontSize: 12, color: '#666' }}>Días: {selectedRuta.dias_semana}</div>}
            </div>
          </div>
        )}

        <div style={{ backgroundColor: 'white', borderRadius: '12px', border: '1px solid #e5e7eb', padding: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <div style={{ fontSize: 32, fontWeight: 700, color: '#059669' }}>{rutas.length}</div>
          <div style={{ fontSize: 12, color: '#999' }}>Rutas Totales</div>
        </div>

        <div style={{ backgroundColor: 'white', borderRadius: '12px', border: '1px solid #fee2e2', padding: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <div style={{ fontSize: 32, fontWeight: 700, color: '#dc2626' }}>{reportes.filter(r => r.prioridad === 'alta').length}</div>
          <div style={{ fontSize: 12, color: '#999' }}>Reportes Críticos</div>
        </div>
      </div>
    </div>
  );
}

export function RutasList({ rutas, selectedRuta, onSelect }) {
  const activas = rutas.filter(r => r.estado_ruta === 'activa').length;

  return (
    <div style={{ width: '100%', backgroundColor: 'white', borderRadius: '16px', border: '1px solid #c7d2e0', boxShadow: '0 1px 2px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
      <div style={{ padding: '12px 16px', borderBottom: '1px solid #e5e7eb', backgroundColor: '#f9fafb' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h3 style={{ fontSize: 11, fontWeight: 700, color: '#1f2937', textTransform: 'uppercase' }}>Rutas</h3>
          <div style={{ display: 'flex', gap: 8 }}>
            <span style={{ fontSize: 10, fontFamily: 'monospace', color: '#999' }}>{rutas.length} total</span>
            <span style={{ fontSize: 10, fontFamily: 'monospace', color: '#059669' }}>{activas} activas</span>
          </div>
        </div>
      </div>

      <div style={{ maxHeight: '400px', overflowY: 'auto', padding: '12px', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {rutas.map(ruta => (
          <button
            key={ruta.id_ruta}
            onClick={() => onSelect(ruta)}
            style={{
              width: '100%',
              textAlign: 'left',
              padding: '12px',
              borderRadius: '12px',
              transition: 'all 0.2s',
              border: selectedRuta?.id_ruta === ruta.id_ruta ? '1px solid #a7f3d0' : '1px solid #e5e7eb',
              backgroundColor: selectedRuta?.id_ruta === ruta.id_ruta ? '#f0fdf4' : 'white',
              cursor: 'pointer',
            }}
            onMouseOver={(e) => !selectedRuta?.id_ruta === ruta.id_ruta && (e.target.style.backgroundColor = '#f3f4f6')}
            onMouseOut={(e) => !selectedRuta?.id_ruta === ruta.id_ruta && (e.target.style.backgroundColor = 'white')}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#1f2937' }}>{ruta.nombre}</span>
              <span style={{
                fontSize: 10,
                fontWeight: 700,
                padding: '4px 8px',
                borderRadius: '16px',
                backgroundColor: ruta.estado_ruta === 'activa' ? '#d1fae5' : '#f3f4f6',
                color: ruta.estado_ruta === 'activa' ? '#047857' : '#6b7280',
              }}>
                {ruta.estado_ruta === 'activa' ? 'Activa' : 'Inactiva'}
              </span>
            </div>
            <div style={{ display: 'flex', gap: 12, fontSize: 10, color: '#999' }}>
              <span>{formatHora(ruta.hora_inicio)} - {formatHora(ruta.hora_fin)}</span>
              <span>{ruta.num_contenedores} contenedores</span>
              <span>{ruta.distancia_km} km</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
