import React, { useState, useEffect, useRef, useCallback } from 'react'
import L from 'leaflet'
import { MapContainer, TileLayer, Polyline, CircleMarker, Popup, Marker } from 'react-leaflet'
import api from '../../api/client'
import {
  Route, List, Truck, CheckSquare, Loader2, CheckCircle,
  Clock, MapPin, RefreshCw, AlertTriangle, ChevronRight, Play, X
} from 'lucide-react'

// ─── Parse route path ─────────────────────────────────────────────────────
function buildPath(ruta) {
  const pts = []
  try {
    const parsed = JSON.parse(ruta.puntos_intermedios)
    if (parsed?.type === 'LineString') {
      parsed.coordinates.forEach(([lng, lat]) => pts.push([lat, lng]))
    }
  } catch {}
  return [[ruta.origen_lat, ruta.origen_lng], ...pts, [ruta.destino_lat, ruta.destino_lng]]
}

// ─── Truck Icon ───────────────────────────────────────────────────────────
const truckIcon = L.divIcon({
  className: '',
  html: `<div style="
    width:40px;height:40px;background:#f59e0b;border-radius:50%;
    display:flex;align-items:center;justify-content:center;
    box-shadow:0 4px 12px rgba(0,0,0,0.3);border:3px solid #fff;
    font-size:18px;transition:all 0.5s linear;
  ">🚛</div>`,
  iconSize: [40, 40],
  iconAnchor: [20, 20],
})

// ─── Route Map Component ──────────────────────────────────────────────────
function OperativoMap({ rutas, selectedRuta, onSelect, drivingState }) {
  const [truckPos, setTruckPos] = useState(null)
  
  // Driving Simulation logic
  useEffect(() => {
    if (!drivingState?.isDriving || !selectedRuta) {
      setTruckPos(null)
      return
    }
    const path = drivingState.currentPath || buildPath(selectedRuta)
    if (!path.length) return

    setTruckPos(path[0])
    let i = 0
    const timer = setInterval(() => {
      i++
      if (i >= path.length) {
        clearInterval(timer)
      } else {
        setTruckPos(path[i])
      }
    }, 1500)
    
    return () => clearInterval(timer)
  }, [drivingState?.isDriving, drivingState?.currentPath, selectedRuta])

  return (
    <MapContainer
      center={[-16.495, -68.117]}
      zoom={14}
      style={{ width: '100%', height: '100%' }}
      scrollWheelZoom
    >
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" maxZoom={19} />

      {rutas.map((r) => {
        // Si es la ruta actual y hay desvío activo, mostramos el desvío
        let path = buildPath(r)
        const isSelected = selectedRuta?.id_ruta === r.id_ruta
        
        if (isSelected && drivingState?.currentPath) {
          path = drivingState.currentPath
        }

        const color = isSelected ? '#f59e0b' : (r.estado_ruta === 'activa' ? '#10b981' : '#9ca3af')

        return (
          <React.Fragment key={r.id_ruta}>
            <Polyline
              positions={path}
              pathOptions={{ color, weight: isSelected ? 6 : 3.5, opacity: isSelected ? 1 : 0.75 }}
              eventHandlers={{ click: () => onSelect(r) }}
            >
              <Popup>
                <div style={{ minWidth: 180, padding: '4px 0', fontFamily: 'Inter,sans-serif' }}>
                  <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 4 }}>{r.nombre}</div>
                  <div style={{ fontSize: 11, color: '#666' }}>
                    {r.hora_inicio?.substring(0,5)} – {r.hora_fin?.substring(0,5)}
                  </div>
                  <div style={{ fontSize: 11, color: '#666' }}>
                    {r.num_contenedores} contenedores · {r.distancia_km} km
                  </div>
                </div>
              </Popup>
            </Polyline>
            <CircleMarker center={[r.origen_lat, r.origen_lng]} radius={isSelected ? 8 : 6}
              fillColor="#059669" fillOpacity={0.9} color="#fff" weight={2}
              eventHandlers={{ click: () => onSelect(r) }} />
            <CircleMarker center={[r.destino_lat, r.destino_lng]} radius={isSelected ? 8 : 6}
              fillColor="#dc2626" fillOpacity={0.9} color="#fff" weight={2}
              eventHandlers={{ click: () => onSelect(r) }} />
          </React.Fragment>
        )
      })}
      
      {/* Truck Marker */}
      {truckPos && <Marker position={truckPos} icon={truckIcon} />}
    </MapContainer>
  )
}

// ─── Main Operativo Module ────────────────────────────────────────────────
export default function OperativoModule({ activeSection }) {
  const [rutas, setRutas] = useState([])
  const [incidencias, setIncidencias] = useState([])
  const [selectedRuta, setSelectedRuta] = useState(null)
  const [loading, setLoading] = useState(true)
  const [refresh, setRefresh] = useState(0)
  const [atencionId, setAtencionId] = useState(null)
  const [observaciones, setObservaciones] = useState('')
  const [drivingState, setDrivingState] = useState({ isDriving: false, currentPath: null, rerouted: false })

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const [rutasRes, incRes] = await Promise.all([
        api.get('/api/rutas'),
        api.get('/api/lapazlimpia/incidencias'),
      ])
      setRutas(rutasRes.data.rutas || [])
      setIncidencias(incRes.data.incidencias || [])
    } catch (err) { console.error('Operativo fetch error:', err) }
    setLoading(false)
  }, [])

  useEffect(() => { fetchData() }, [refresh])

  const handleAtencion = async (id) => {
    try {
      await api.post('/api/lapazlimpia/registrar-atencion', {
        reporte_id: id,
        observaciones: observaciones,
      })
      setAtencionId(null)
      setObservaciones('')
      setRefresh(r => r + 1)
    } catch (err) { console.error('Atencion error:', err) }
  }

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
      <Loader2 size={32} color="#d97706" style={{ animation: 'spin 1s linear infinite' }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )

  // ── Mapa de Rutas ─────────────────────────────────────────────────────
  if (activeSection === 'rutas') return (
    <div style={{ display: 'flex', height: '100%', overflow: 'hidden', gap: 0 }}>
      {/* Sidebar de rutas */}
      <div style={{ width: 280, borderRight: '1px solid #e8e8e0', overflow: 'auto', padding: 12, flexShrink: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <div style={{ fontSize: 13, fontWeight: 700 }}>Rutas ({rutas.length})</div>
          <button className="btn btn-sm btn-secondary" onClick={() => setRefresh(r => r + 1)}>
            <RefreshCw size={12} />
          </button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {rutas.map((r) => (
            <button
              key={r.id_ruta}
              onClick={() => setSelectedRuta(r)}
              style={{
                textAlign: 'left', padding: '10px 12px', borderRadius: 10,
                border: `2px solid ${selectedRuta?.id_ruta === r.id_ruta ? '#f59e0b' : '#e8e8e0'}`,
                background: selectedRuta?.id_ruta === r.id_ruta ? '#fffbeb' : '#fff',
                cursor: 'pointer', transition: 'all 0.15s',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <span style={{ fontWeight: 700, fontSize: 13 }}>{r.nombre}</span>
                <span className={`badge ${r.estado_ruta === 'activa' ? 'badge-green' : 'badge-gray'}`} style={{ fontSize: 9 }}>
                  {r.estado_ruta}
                </span>
              </div>
              <div style={{ fontSize: 10, color: '#8a8a70' }}>
                ⏰ {r.hora_inicio?.substring(0,5)} – {r.hora_fin?.substring(0,5)}
              </div>
              <div style={{ fontSize: 10, color: '#8a8a70' }}>
                📦 {r.num_contenedores} contenedores · {r.distancia_km} km
              </div>
            </button>
          ))}
        </div>

        {selectedRuta && (
          <div style={{
            marginTop: 12, padding: 12, borderRadius: 10,
            background: drivingState.isDriving ? 'linear-gradient(135deg, #ecfdf5, #d1fae5)' : 'linear-gradient(135deg, #fffbeb, #fef3c7)',
            border: drivingState.isDriving ? '1px solid #6ee7b7' : '1px solid #fcd34d',
          }}>
            <div style={{ fontWeight: 700, fontSize: 13, color: drivingState.isDriving ? '#065f46' : '#92400e', marginBottom: 6 }}>
              {selectedRuta.nombre} {drivingState.isDriving && '(En Ruta)'}
            </div>
            
            {!drivingState.isDriving ? (
              <>
                <div style={{ fontSize: 11, color: '#78350f', lineHeight: 1.5, marginBottom: 10 }}>
                  <div>📅 {selectedRuta.dias_semana}</div>
                  <div>⏰ {selectedRuta.hora_inicio?.substring(0,5)} – {selectedRuta.hora_fin?.substring(0,5)}</div>
                  <div>📍 {selectedRuta.distancia_km} km recorridos</div>
                  <div>🗑️ {selectedRuta.num_contenedores} contenedores</div>
                </div>
                <button
                  className="btn btn-primary"
                  style={{ width: '100%', fontSize: 12 }}
                  onClick={() => setDrivingState({ isDriving: true, currentPath: buildPath(selectedRuta), rerouted: false })}
                >
                  <Play size={14} /> Iniciar Conducción
                </button>
              </>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ fontSize: 12, color: '#065f46', fontWeight: 600 }}>
                  🚚 En progreso... {drivingState.rerouted && '(Ruta alternativa)'}
                </div>
                
                <button
                  className="btn btn-danger"
                  style={{ width: '100%', fontSize: 12, background: '#dc2626', color: '#fff' }}
                  onClick={async () => {
                    // SOS Reroute simulation
                    alert("Accidente/Bloqueo reportado. Recalculando ruta con IA Logística...")
                    try {
                      const res = await api.post('/api/lapazlimpia/reportar-incidente', {
                        id_ruta: selectedRuta.id_ruta,
                        lat: -16.495,
                        lng: -68.117
                      })
                      const base = drivingState.currentPath || buildPath(selectedRuta)
                      // Inject detour
                      const newPath = [...base.slice(0, 2), ...res.data.nueva_ruta_fragmento, ...base.slice(2)]
                      setDrivingState({ ...drivingState, currentPath: newPath, rerouted: true })
                    } catch (e) {
                      console.error("SOS error", e)
                    }
                  }}
                >
                  <AlertTriangle size={14} /> Reportar Bloqueo (SOS)
                </button>
                
                <button
                  className="btn btn-secondary"
                  style={{ width: '100%', fontSize: 12 }}
                  onClick={() => setDrivingState({ isDriving: false, currentPath: null, rerouted: false })}
                >
                  <X size={14} /> Finalizar Ruta
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Map */}
      <div className="map-wrapper" style={{ flex: 1, borderRadius: 0 }}>
        <OperativoMap rutas={rutas} selectedRuta={selectedRuta} onSelect={setSelectedRuta} drivingState={drivingState} />
      </div>
    </div>
  )

  // ── Lista de Rutas ────────────────────────────────────────────────────
  if (activeSection === 'lista-rutas') return (
    <div style={{ padding: '16px', overflow: 'auto', height: '100%' }}>
      <h2 style={{ fontSize: 18, fontWeight: 700, fontFamily: 'Space Grotesk', marginBottom: 16 }}>
        Lista de Rutas de Recolección
      </h2>
      <div style={{ overflow: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ background: '#f9fafb' }}>
              {['Ruta', 'Horario', 'Días', 'Contenedores', 'Distancia', 'Estado'].map(h => (
                <th key={h} style={{ padding: '10px 12px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: '#8a8a70', borderBottom: '1px solid #e8e8e0' }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rutas.map((r, i) => (
              <tr key={r.id_ruta} style={{ background: i % 2 === 0 ? '#fff' : '#fafaf8', borderBottom: '1px solid #f0f0ea' }}>
                <td style={{ padding: '10px 12px', fontWeight: 600 }}>{r.nombre}</td>
                <td style={{ padding: '10px 12px', color: '#5a5a40' }}>
                  {r.hora_inicio?.substring(0,5)} – {r.hora_fin?.substring(0,5)}
                </td>
                <td style={{ padding: '10px 12px', color: '#5a5a40', fontSize: 11 }}>{r.dias_semana}</td>
                <td style={{ padding: '10px 12px' }}>{r.num_contenedores}</td>
                <td style={{ padding: '10px 12px' }}>{r.distancia_km} km</td>
                <td style={{ padding: '10px 12px' }}>
                  <span className={`badge ${r.estado_ruta === 'activa' ? 'badge-green' : 'badge-gray'}`}>
                    {r.estado_ruta}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )

  // ── Incidencias Operativo ─────────────────────────────────────────────
  if (activeSection === 'incidencias') return (
    <div style={{ padding: '16px', overflow: 'auto', height: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, fontFamily: 'Space Grotesk', margin: 0 }}>
          Incidencias Operativas
        </h2>
        <button className="btn btn-sm btn-secondary" onClick={() => setRefresh(r => r + 1)}>
          <RefreshCw size={14} /> Actualizar
        </button>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {incidencias.filter(i => i.estado !== 'Atendido').map((inc) => (
          <div key={inc.id} className="card" style={{
            padding: '14px 16px',
            borderLeft: `4px solid ${inc.prioridad === 'alta' ? '#dc2626' : '#f59e0b'}`,
          }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: 180 }}>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{inc.titulo}</div>
                <div style={{ fontSize: 12, color: '#8a8a70', margin: '4px 0' }}>
                  📍 {inc.direccion} · {inc.macrodistrito}
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <span className={`badge ${inc.prioridad === 'alta' ? 'badge-red' : 'badge-amber'}`}>
                    {inc.prioridad}
                  </span>
                  <span className="badge badge-gray">{inc.estado}</span>
                </div>
              </div>
              {atencionId === inc.id ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 200 }}>
                  <textarea className="input" placeholder="Observaciones..." value={observaciones}
                    onChange={(e) => setObservaciones(e.target.value)}
                    style={{ minHeight: 60, fontSize: 12 }} />
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn btn-sm btn-secondary" onClick={() => setAtencionId(null)}>Cancelar</button>
                    <button className="btn btn-sm btn-primary" onClick={() => handleAtencion(inc.id)}>
                      <CheckCircle size={12} /> Confirmar
                    </button>
                  </div>
                </div>
              ) : (
                <button className="btn btn-primary btn-sm" onClick={() => setAtencionId(inc.id)}>
                  <Truck size={12} /> Atender
                </button>
              )}
            </div>
          </div>
        ))}

        {incidencias.filter(i => i.estado === 'Atendido').map((inc) => (
          <div key={inc.id} className="card" style={{
            padding: '12px 16px', opacity: 0.6,
            borderLeft: '4px solid #10b981',
          }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <CheckCircle size={18} color="#10b981" />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{inc.titulo}</div>
                <div style={{ fontSize: 11, color: '#8a8a70' }}>{inc.direccion}</div>
              </div>
              <span className="badge badge-green">Atendido</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )

  // ── Atención ──────────────────────────────────────────────────────────
  if (activeSection === 'atencion') return (
    <div style={{ padding: '16px', overflow: 'auto', height: '100%' }}>
      <h2 style={{ fontSize: 18, fontWeight: 700, fontFamily: 'Space Grotesk', marginBottom: 16 }}>
        Registro de Atención
      </h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12, marginBottom: 20 }}>
        {[
          { label: 'Pendientes', value: incidencias.filter(i => i.estado !== 'Atendido').length, color: '#dc2626', bg: '#fee2e2' },
          { label: 'Atendidos hoy', value: incidencias.filter(i => i.estado === 'Atendido').length, color: '#059669', bg: '#ecfdf5' },
          { label: 'Total rutas', value: rutas.length, color: '#7c3aed', bg: '#ede9fe' },
        ].map((s, i) => (
          <div key={i} className="card" style={{ padding: '16px', background: s.bg, border: 'none' }}>
            <div style={{ fontSize: 28, fontWeight: 800, color: s.color, fontFamily: 'Space Grotesk' }}>{s.value}</div>
            <div style={{ fontSize: 12, color: '#5a5a40' }}>{s.label}</div>
          </div>
        ))}
      </div>
      <div style={{ color: '#8a8a70', fontSize: 13, textAlign: 'center', marginTop: 40 }}>
        Usa la sección "Incidencias" para registrar atenciones
      </div>
    </div>
  )

  return null
}
