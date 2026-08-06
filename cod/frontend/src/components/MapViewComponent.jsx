import { useEffect } from 'react';
import { MapContainer, TileLayer, Polyline, CircleMarker, Popup, useMap } from 'react-leaflet';

const ZoomInIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
    <line x1="11" y1="8" x2="11" y2="14" /><line x1="8" y1="11" x2="14" y2="11" />
  </svg>
);

const ZoomOutIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
    <line x1="8" y1="11" x2="14" y2="11" />
  </svg>
);

const MaximizeIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M8 3H5a2 2 0 0 0-2 2v3" /><path d="M21 8V5a2 2 0 0 0-2-2h-3" />
    <path d="M3 16v3a2 2 0 0 0 2 2h3" /><path d="M16 21h3a2 2 0 0 0 2-2v-3" />
  </svg>
);

function formatTime(hora) {
  if (!hora) return '--:--';
  return hora.substring(0, 5);
}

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

function FitBounds({ rutas }) {
  const map = useMap();

  useEffect(() => {
    if (rutas.length === 0) return;

    const allPoints = [];
    for (const ruta of rutas) {
      allPoints.push([ruta.origen_lat, ruta.origen_lng]);
      allPoints.push([ruta.destino_lat, ruta.destino_lng]);
      const intermedios = parsePuntosIntermedios(ruta.puntos_intermedios);
      allPoints.push(...intermedios);
    }

    if (allPoints.length > 0) {
      const lats = allPoints.map(p => p[0]);
      const lngs = allPoints.map(p => p[1]);
      const bounds = [
        [Math.min(...lats), Math.min(...lngs)],
        [Math.max(...lats), Math.max(...lngs)],
      ];
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 15 });
    }
  }, [rutas, map]);

  return null;
}

function MapControls({ map }) {
  return (
    <div className="absolute top-3 left-3 z-[1000] flex flex-col gap-1.5">
      <button
        onClick={() => map.zoomIn()}
        className="w-8 h-8 bg-white/95 backdrop-blur-sm rounded-lg shadow-md flex items-center justify-center hover:bg-white active:scale-95 transition-all border border-neutral-200 text-neutral-600"
        title="Acercar"
      >
        <ZoomInIcon />
      </button>
      <button
        onClick={() => map.zoomOut()}
        className="w-8 h-8 bg-white/95 backdrop-blur-sm rounded-lg shadow-md flex items-center justify-center hover:bg-white active:scale-95 transition-all border border-neutral-200 text-neutral-600"
        title="Alejar"
      >
        <ZoomOutIcon />
      </button>
      <button
        onClick={() => {
          if (map) {
            const bounds = map.getBounds();
            map.fitBounds(bounds, { padding: [40, 40] });
          }
        }}
        className="w-8 h-8 bg-white/95 backdrop-blur-sm rounded-lg shadow-md flex items-center justify-center hover:bg-white active:scale-95 transition-all border border-neutral-200 text-neutral-600"
        title="Ajustar vista"
      >
        <MaximizeIcon />
      </button>
    </div>
  );
}

function getRouteColor(estado, isSelected) {
  if (isSelected) return '#059669';
  if (estado === 'activa') return '#10b981';
  return '#9ca3af';
}

function getRouteOpacity(isSelected) {
  return isSelected ? 1.0 : 0.7;
}

function getRouteWeight(isSelected) {
  return isSelected ? 5 : 3;
}

function RouteLayer({ rutas, selectedRoute, onRouteClick }) {
  return (
    <>
      {rutas.map(ruta => {
        const path = buildRoutePath(ruta);
        const isSelected = selectedRoute?.id_ruta === ruta.id_ruta;
        const color = getRouteColor(ruta.estado_ruta, isSelected);

        return (
          <div key={`route-group-${ruta.id_ruta}`}>
            <Polyline
              positions={path}
              pathOptions={{
                color,
                weight: getRouteWeight(isSelected),
                opacity: getRouteOpacity(isSelected),
                dashArray: ruta.estado_ruta === 'inactiva' ? '8 6' : undefined,
              }}
              eventHandlers={{ click: () => onRouteClick(ruta) }}
            >
              <Popup className="gamlp-popup">
                <div style={{ fontFamily: 'system-ui, sans-serif', minWidth: 200 }}>
                  <div style={{
                    display: 'inline-block',
                    fontSize: 10,
                    fontWeight: 700,
                    padding: '2px 8px',
                    borderRadius: 999,
                    marginBottom: 6,
                    backgroundColor: ruta.estado_ruta === 'activa' ? '#059669' : '#9ca3af',
                    color: 'white',
                  }}>
                    {ruta.estado_ruta === 'activa' ? 'ACTIVA' : 'INACTIVA'}
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 14, color: '#1a1a1a', marginBottom: 4 }}>
                    {ruta.nombre}
                  </div>
                  {ruta.descripcion && (
                    <div style={{ fontSize: 11, color: '#666', marginBottom: 8 }}>
                      {ruta.descripcion}
                    </div>
                  )}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 12px', fontSize: 11, color: '#444' }}>
                    <div>
                      <div style={{ fontSize: 9, color: '#999', textTransform: 'uppercase', marginBottom: 2 }}>Horario</div>
                      <div style={{ fontWeight: 600 }}>{formatTime(ruta.hora_inicio)} - {formatTime(ruta.hora_fin)}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 9, color: '#999', textTransform: 'uppercase', marginBottom: 2 }}>Contenedores</div>
                      <div style={{ fontWeight: 600 }}>{ruta.num_contenedores}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 9, color: '#999', textTransform: 'uppercase', marginBottom: 2 }}>Distancia</div>
                      <div style={{ fontWeight: 600 }}>{ruta.distancia_km} km</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 9, color: '#999', textTransform: 'uppercase', marginBottom: 2 }}>Días</div>
                      <div style={{ fontWeight: 600 }}>{ruta.dias_semana || '-'}</div>
                    </div>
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
              stroke={true}
              eventHandlers={{ click: () => onRouteClick(ruta) }}
            >
              <Popup className="gamlp-popup">
                <div style={{ fontFamily: 'system-ui, sans-serif', minWidth: 160 }}>
                  <div style={{
                    display: 'inline-block',
                    fontSize: 10,
                    fontWeight: 700,
                    padding: '2px 8px',
                    borderRadius: 999,
                    marginBottom: 4,
                    backgroundColor: '#059669',
                    color: 'white',
                  }}>
                    ORIGEN
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 13, color: '#1a1a1a' }}>
                    {ruta.nombre}
                  </div>
                  <div style={{ fontSize: 11, color: '#666', marginTop: 2 }}>
                    {ruta.descripcion || 'Sin descripción'}
                  </div>
                </div>
              </Popup>
            </CircleMarker>

            <CircleMarker
              center={[ruta.destino_lat, ruta.destino_lng]}
              radius={isSelected ? 8 : 6}
              fillColor="#dc2626"
              fillOpacity={0.9}
              color="white"
              weight={2}
              stroke={true}
              eventHandlers={{ click: () => onRouteClick(ruta) }}
            >
              <Popup className="gamlp-popup">
                <div style={{ fontFamily: 'system-ui, sans-serif', minWidth: 160 }}>
                  <div style={{
                    display: 'inline-block',
                    fontSize: 10,
                    fontWeight: 700,
                    padding: '2px 8px',
                    borderRadius: 999,
                    marginBottom: 4,
                    backgroundColor: '#dc2626',
                    color: 'white',
                  }}>
                    DESTINO
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 13, color: '#1a1a1a' }}>
                    {ruta.nombre}
                  </div>
                  <div style={{ fontSize: 11, color: '#666', marginTop: 2 }}>
                    {ruta.num_contenedores} contenedor(es) · {ruta.distancia_km} km
                  </div>
                </div>
              </Popup>
            </CircleMarker>
          </div>
        );
      })}
    </>
  );
}

function MapControlsInner() {
  const map = useMap();
  return <MapControls map={map} />;
}

export default function MapViewComponent({ rutas, center = [-16.5, -68.117], zoom = 13, selectedRoute, onRouteClick }) {
  return (
    <MapContainer
      center={center}
      zoom={zoom}
      scrollWheelZoom={true}
      zoomControl={false}
      attributionControl={false}
      style={{ width: '100%', height: '100%', background: '#f5f5f0' }}
      minZoom={11}
      maxZoom={18}
      maxBounds={[[-16.7, -68.3], [-16.3, -67.9]]}
      maxBoundsViscosity={0.8}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxZoom={19}
      />

      {rutas.length > 0 && <FitBounds rutas={rutas} />}

      <MapControlsInner />
      <RouteLayer rutas={rutas} selectedRoute={selectedRoute} onRouteClick={onRouteClick} />
    </MapContainer>
  );
}
