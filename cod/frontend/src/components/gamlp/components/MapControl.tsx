/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet';
import { RefreshCw, Info, ZoomIn, ZoomOut, Maximize2 } from 'lucide-react';
import { useReportes, useContenedores } from '../hooks/useGamlpData';
import { Reporte, ContenedorBasura } from '../types';
import { getNombreMacrodistrito, getNombreTipoProblema } from '../data/referenceData';
import 'leaflet/dist/leaflet.css';

const LA_PAZ_CENTER: [number, number] = [-16.5, -68.117];

const estadoToFill = (estado: string): number => {
  switch (estado) {
    case 'Saturado': return 85;
    case 'Dañado': return 65;
    case 'Mantenimiento': return 50;
    default: return 25;
  }
};

const prioridadToFill = (p: string): number => {
  switch (p) {
    case 'critica': return 90;
    case 'alta': return 70;
    case 'media': return 50;
    default: return 30;
  }
};

const getMarkerColor = (level: number) => {
  if (level < 50) return '#388E3C';
  if (level <= 80) return '#F9A825';
  return '#D32F2F';
};

type ContainerData = ContenedorBasura & { fillLevel: number; macroName: string; linkedReports: Reporte[] };

type SelectedItem =
  | { kind: 'container'; data: ContainerData }
  | { kind: 'report'; data: Reporte & { macroName: string; problemName: string } };

function MapControls({ map }: { map: ReturnType<typeof useMap> }) {
  return (
    <div className="absolute top-3 left-3 z-[1000] flex flex-col gap-1.5">
      <button
        onClick={() => map.zoomIn()}
        className="w-8 h-8 bg-white/95 backdrop-blur-sm rounded-lg shadow-md flex items-center justify-center hover:bg-white active:scale-95 transition-all border border-neutral-200 text-neutral-600"
        title="Acercar"
      >
        <ZoomIn className="w-4 h-4" />
      </button>
      <button
        onClick={() => map.zoomOut()}
        className="w-8 h-8 bg-white/95 backdrop-blur-sm rounded-lg shadow-md flex items-center justify-center hover:bg-white active:scale-95 transition-all border border-neutral-200 text-neutral-600"
        title="Alejar"
      >
        <ZoomOut className="w-4 h-4" />
      </button>
      <button
        onClick={() => map.setView(LA_PAZ_CENTER, 13)}
        className="w-8 h-8 bg-white/95 backdrop-blur-sm rounded-lg shadow-md flex items-center justify-center hover:bg-white active:scale-95 transition-all border border-neutral-200 text-neutral-600"
        title="Vista completa"
      >
        <Maximize2 className="w-4 h-4" />
      </button>
      <button
        onClick={() => window.location.reload()}
        className="w-8 h-8 bg-emerald-700/95 backdrop-blur-sm rounded-lg shadow-md flex items-center justify-center hover:bg-emerald-800 active:scale-95 transition-all border border-emerald-600 text-white mt-1"
        title="Actualizar datos"
      >
        <RefreshCw className="w-4 h-4" />
      </button>
    </div>
  );
}

function MarkerLayer({ setSelected, selected }: {
  setSelected: (item: SelectedItem | null) => void;
  selected: SelectedItem | null;
}) {
  const { data: reportes = [] } = useReportes();
  const { data: contenedores = [] } = useContenedores();

  const handleSelectContainer = (c: ContenedorBasura) => {
    const fill = estadoToFill(c.estado);
    const linked = reportes.filter(r => r.id_contenedor === c.id_contenedor);
    setSelected({
      kind: 'container',
      data: {
        ...c,
        fillLevel: fill,
        macroName: getNombreMacrodistrito(c.id_macrodistrito),
        linkedReports: linked
      }
    });
  };

  const selectReport = (r: Reporte) => {
    setSelected({
      kind: 'report',
      data: {
        ...r,
        macroName: getNombreMacrodistrito(r.id_macrodistrito),
        problemName: getNombreTipoProblema(r.id_tipo_problema)
      }
    });
  };

  return (
    <>
      {contenedores.map(c => {
        const fill = estadoToFill(c.estado);
        const color = getMarkerColor(fill);
        const isRed = fill > 80;
        const linked = reportes.filter(r => r.id_contenedor === c.id_contenedor);

        return (
          <CircleMarker
            key={`c-${c.id_contenedor}`}
            center={[c.ubicacion_lat, c.ubicacion_lng]}
            radius={isRed ? 14 : 10}
            fillColor={color}
            fillOpacity={0.9}
            color="white"
            weight={2.5}
            stroke={true}
            className={isRed ? 'animate-pulse-marker' : ''}
            eventHandlers={{
              click: () => {
                const isSelected = selected?.kind === 'container' && selected.data.id_contenedor === c.id_contenedor;
                if (isSelected) {
                  setSelected(null);
                } else {
                  handleSelectContainer(c);
                }
              }
            }}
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
                  backgroundColor: color,
                  color: 'white'
                }}>
                  {c.estado}
                </div>
                <div style={{ fontWeight: 700, fontSize: 13, color: '#1a1a1a' }}>
                  {c.codigo_qr}
                </div>
                <div style={{ fontSize: 11, color: '#666', marginTop: 2 }}>
                  {getNombreMacrodistrito(c.id_macrodistrito)} · {c.capacidad}
                </div>
                <div style={{ marginTop: 8, fontSize: 11, color: '#444' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span>Saturacion:</span>
                    <span style={{ fontWeight: 700 }}>{fill}%</span>
                  </div>
                  <div style={{ width: '100%', height: 8, backgroundColor: '#e5e7eb', borderRadius: 4, overflow: 'hidden' }}>
                    <div style={{ width: `${fill}%`, height: '100%', backgroundColor: color, borderRadius: 4 }} />
                  </div>
                </div>
                {linked.length > 0 && (
                  <div style={{ marginTop: 6, fontSize: 10, color: '#888' }}>
                    {linked.length} incidencia(s) vinculada(s)
                  </div>
                )}
                <div style={{ marginTop: 8, fontSize: 9, color: '#aaa', textAlign: 'center' }}>
                  Vista de solo lectura
                </div>
              </div>
            </Popup>
          </CircleMarker>
        );
      })}

      {reportes.map(r => {
        const fill = prioridadToFill(r.prioridad);
        const color = r.id_estado === 3 ? '#388E3C' : getMarkerColor(fill);

        return (
          <CircleMarker
            key={`rpt-${r.id_reporte}`}
            center={[r.latitud, r.longitud]}
            radius={5}
            fillColor={color}
            fillOpacity={0.85}
            color="white"
            weight={2}
            stroke={true}
            eventHandlers={{
              click: () => selectReport(r)
            }}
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
                  backgroundColor: r.id_estado === 3 ? '#388E3C' : (r.prioridad === 'critica' ? '#D32F2F' : r.prioridad === 'alta' ? '#F9A825' : '#e5e7eb'),
                  color: (r.prioridad === 'media' || r.id_estado === 3) ? 'white' : 'white'
                }}>
                  #{r.id_reporte} · {r.id_estado === 3 ? 'Resuelto' : r.id_estado === 2 ? 'En Proceso' : 'Abierto'}
                </div>
                <div style={{ fontWeight: 700, fontSize: 13, color: '#1a1a1a' }}>
                  {getNombreTipoProblema(r.id_tipo_problema)}
                </div>
                <div style={{ fontSize: 11, color: '#666', marginTop: 2 }}>
                  {r.direccion_texto || 'Sin direccion registrada'}
                </div>
                <div style={{ marginTop: 6, fontSize: 10, color: '#888' }}>
                  <span>Prioridad: </span>
                  <span style={{ fontWeight: 700, color: r.prioridad === 'critica' ? '#D32F2F' : r.prioridad === 'alta' ? '#F9A825' : '#444' }}>
                    {r.prioridad.toUpperCase()}
                  </span>
                </div>
                {r.comentarios_adicionales && (
                  <div style={{ marginTop: 6, padding: '6px 8px', backgroundColor: '#f9f9f9', borderRadius: 6, fontSize: 10, color: '#555', fontStyle: 'italic' }}>
                    "{r.comentarios_adicionales}"
                  </div>
                )}
                <div style={{ marginTop: 8, fontSize: 9, color: '#aaa', textAlign: 'center' }}>
                  Vista de solo lectura
                </div>
              </div>
            </Popup>
          </CircleMarker>
        );
      })}
    </>
  );
}

export default function MapControl() {
  const { data: reportes = [] } = useReportes();
  const { data: contenedores = [] } = useContenedores();

  const [selected, setSelected] = useState<SelectedItem | null>(null);
  const [showTooltip, setShowTooltip] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setShowTooltip(false), 8000);
    return () => clearTimeout(t);
  }, []);

  const activeReports = reportes.filter(r => r.id_estado !== 3);

  return (
    <div id="gamlp-map-control" className="relative z-10 w-full h-[520px] rounded-2xl border border-emerald-100 shadow-inner">

      <MapContainer
        center={LA_PAZ_CENTER}
        zoom={13}
        scrollWheelZoom={true}
        zoomControl={false}
        attributionControl={false}
        className="w-full h-full bg-neutral-100"
        minZoom={11}
        maxZoom={18}
        maxBounds={[[-16.7, -68.3], [-16.3, -67.9]]}
        maxBoundsViscosity={0.8}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
        />

        <MapControlsInner setSelected={setSelected} selected={selected} />
      </MapContainer>

      {/* ── CONTROLS OVERLAY (outside MapContainer for z-index) ── */}
      <div className="absolute top-3 right-3 z-[1000] flex bg-white/90 backdrop-blur-md p-0.5 rounded-full shadow-md border border-emerald-50">
        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-800 text-white">
          Contenedores ({contenedores.length})
        </span>
        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold text-emerald-800">
          Incidencias ({activeReports.length})
        </span>
      </div>

      {/* ── LEGEND ── */}
      <div className="absolute bottom-4 right-4 z-[1000] bg-white/90 backdrop-blur-md p-2.5 rounded-xl shadow-md border border-emerald-50 text-[9px] font-semibold space-y-1">
        <p className="text-neutral-500 uppercase tracking-wider mb-1 text-[8px]">Gravedad</p>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-[#D32F2F] border border-white shadow-sm" />
          <span className="text-neutral-700">Saturado (&gt;80%)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-[#F9A825] border border-white shadow-sm" />
          <span className="text-neutral-700">Preventivo (50-80%)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-[#388E3C] border border-white shadow-sm" />
          <span className="text-neutral-700">Optimo (&lt;50%)</span>
        </div>
        <div className="flex items-center gap-1.5 pt-1 border-t border-neutral-100">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-500 border border-white shadow-sm" />
          <span className="text-neutral-500">Incidencia</span>
        </div>
      </div>

      {/* ── TOOLTIP ── */}
      {showTooltip && (
        <div
          className="absolute top-14 left-1/2 -translate-x-1/2 w-[280px] bg-emerald-900 text-white text-xs px-3 py-2 rounded-xl shadow-2xl flex items-start gap-2 border border-emerald-700/50 z-[1001] transition-all"
          style={{ animation: 'tooltip-in 0.3s ease-out' }}
        >
          <Info className="w-4 h-4 text-[#F9A825] shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-bold leading-tight">Monitoreo en Tiempo Real</p>
            <p className="text-[10px] text-emerald-100 mt-0.5 leading-tight">
              Usa scroll para <strong>acercar/alejar</strong>. Arrastra para mover. Los circulos grandes son <strong>contenedores</strong>, los pequenos <strong>incidencias</strong>. Toca cualquiera para ver detalles.
            </p>
          </div>
          <button
            onClick={() => setShowTooltip(false)}
            className="text-emerald-300 hover:text-white font-bold text-[10px] shrink-0"
          >
            ✕
          </button>
        </div>
      )}

      {/* ── STYLES ── */}
      <style>{`
        @keyframes tooltip-in {
          from { opacity: 0; transform: translateX(-50%) translateY(-8px); }
          to { opacity: 1; transform: translateX(-50%) translateY(0); }
        }
        @keyframes pulse-marker {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.15); }
        }
        .animate-pulse-marker {
          animation: pulse-marker 2s ease-in-out infinite;
        }
        #gamlp-map-control .leaflet-container {
          border-radius: 1rem;
        }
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

function MapControlsInner({ setSelected, selected }: {
  setSelected: (item: SelectedItem | null) => void;
  selected: SelectedItem | null;
}) {
  const map = useMap();

  return (
    <>
      <MapControls map={map} />
      <MarkerLayer setSelected={setSelected} selected={selected} />
    </>
  );
}
