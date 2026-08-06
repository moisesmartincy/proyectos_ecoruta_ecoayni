import React, { useState, useEffect, useRef, useCallback } from 'react'
import L from 'leaflet'
import api from '../../api/client'
import {
  LayoutDashboard, Map, FileText, BarChart3, AlertTriangle,
  Route, TrendingUp, TrendingDown, RefreshCw, Filter, Download,
  CheckCircle, Clock, AlertCircle, Zap, Building2, Loader2, X,
  Play, Truck, Database
} from 'lucide-react'

// ─── Stat Card ───────────────────────────────────────────────────────────────
function StatCard({ label, value, sub, icon: Icon, color, bg, trend }) {
  return (
    <div className="card animate-fade-in" style={{ padding: '18px 20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
        <div style={{
          width: 40, height: 40, borderRadius: 10,
          background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Icon size={20} color={color} />
        </div>
        {trend !== undefined && (
          <div style={{ fontSize: 11, color: trend >= 0 ? '#dc2626' : '#059669', fontWeight: 600 }}>
            {trend >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {' '}{Math.abs(trend)}%
          </div>
        )}
      </div>
      <div style={{ fontSize: 28, fontWeight: 800, color: '#1a1a16', fontFamily: 'Space Grotesk', lineHeight: 1 }}>
        {value}
      </div>
      <div style={{ fontSize: 12, color: '#8a8a70', marginTop: 4 }}>{label}</div>
      {sub && <div style={{ fontSize: 11, color: color, marginTop: 4, fontWeight: 600 }}>{sub}</div>}
    </div>
  )
}

// ─── Map Component ──────────────────────────────────────────────────────────
function GamlpMap({ incidencias, rutas }) {
  const mapRef = useRef(null)
  const containerRef = useRef(null)
  const markersRef = useRef(null)

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return
    const map = L.map(containerRef.current, { center: [-16.495, -68.117], zoom: 13 })
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(map)
    markersRef.current = L.layerGroup().addTo(map)
    mapRef.current = map
    return () => { if (mapRef.current) { mapRef.current.remove(); mapRef.current = null } }
  }, [])

  useEffect(() => {
    if (!mapRef.current || !markersRef.current) return
    markersRef.current.clearLayers()

    incidencias.forEach((inc) => {
      const color = inc.prioridad === 'alta' ? '#dc2626' : inc.prioridad === 'media' ? '#f59e0b' : '#10b981'
      const icon = L.divIcon({
        className: '',
        html: `<div style="width:28px;height:28px;border-radius:50%;background:${color};border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.2);display:flex;align-items:center;justify-content:center;font-size:12px">⚠️</div>`,
        iconSize: [28, 28], iconAnchor: [14, 14],
      })
      L.marker([inc.lat, inc.lng], { icon })
        .bindPopup(`
          <div style="min-width:180px;padding:12px;font-family:Inter,sans-serif">
            <div style="font-weight:700;font-size:13px;margin-bottom:6px">${inc.titulo}</div>
            <div style="font-size:11px;color:#666;margin-bottom:4px">${inc.direccion}</div>
            <div style="display:flex;gap:6px;margin-top:8px">
              <span style="background:${color}22;color:${color};padding:2px 8px;border-radius:10px;font-size:10px;font-weight:700">${inc.prioridad}</span>
              <span style="background:#f3f4f6;color:#374151;padding:2px 8px;border-radius:10px;font-size:10px;font-weight:700">${inc.estado}</span>
            </div>
          </div>
        `)
        .addTo(markersRef.current)
    })

    rutas.forEach((r) => {
      try {
        const pts = JSON.parse(r.puntos_intermedios)
        if (pts?.type === 'LineString') {
          const coords = [[r.origen_lat, r.origen_lng], ...pts.coordinates.map(([lng, lat]) => [lat, lng]), [r.destino_lat, r.destino_lng]]
          L.polyline(coords, { color: '#059669', weight: 3, opacity: 0.8, dashArray: '8 4' }).addTo(markersRef.current)
        }
      } catch {}
    })
  }, [incidencias, rutas])

  return <div ref={containerRef} style={{ width: '100%', height: '100%', minHeight: 400 }} />
}

// ─── Route Simulation Map ───────────────────────────────────────────────────
function RouteSimulationMap({ onSimulationEnd }) {
  const mapRef = useRef(null)
  const containerRef = useRef(null)
  const truckMarkerRef = useRef(null)
  const routeLayerRef = useRef(null)
  const [ruta, setRuta] = useState([])
  const [loading, setLoading] = useState(false)
  const [simulating, setSimulating] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return
    const map = L.map(containerRef.current, { center: [-16.5, -68.12], zoom: 13 })
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(map)
    routeLayerRef.current = L.layerGroup().addTo(map)
    mapRef.current = map
    return () => { if (mapRef.current) { mapRef.current.remove(); mapRef.current = null } }
  }, [])

  const startSimulation = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await api.post('/api/simular-ruta', { start_lat: -16.5000, start_lng: -68.1200 })
      if (!res.data.ruta || res.data.ruta.length === 0) {
        setError('No hay contenedores llenos para recoger en este momento.')
        setLoading(false)
        return
      }
      setRuta(res.data.ruta)
      drawRouteAndAnimate(res.data.ruta)
    } catch (err) {
      setError('Error al conectar con la API de simulación')
    }
    setLoading(false)
  }

  const drawRouteAndAnimate = (routePoints) => {
    if (!mapRef.current || !routeLayerRef.current) return
    routeLayerRef.current.clearLayers()
    setSimulating(true)

    // Dibujar contenedores
    routePoints.forEach((pt, i) => {
      const icon = L.divIcon({
        className: '',
        html: `<div style="width:24px;height:24px;border-radius:50%;background:#ef4444;border:2px solid white;display:flex;align-items:center;justify-content:center;color:white;font-size:10px;font-weight:bold">${i+1}</div>`,
        iconSize: [24, 24], iconAnchor: [12, 12]
      })
      L.marker([pt.ubicacion_lat, pt.ubicacion_lng], { icon })
        .bindPopup(`Contenedor Lleno<br/>${pt.codigo_qr}`)
        .addTo(routeLayerRef.current)
    })

    // Dibujar la línea
    const coords = routePoints.map(pt => [pt.ubicacion_lat, pt.ubicacion_lng])
    L.polyline(coords, { color: '#3b82f6', weight: 4, opacity: 0.7, dashArray: '10 10' }).addTo(routeLayerRef.current)

    // Animación del camión
    const truckIcon = L.divIcon({
      className: '',
      html: `<div style="width:36px;height:36px;background:white;border-radius:50%;border:3px solid #2563eb;display:flex;align-items:center;justify-content:center;font-size:18px;box-shadow:0 4px 10px rgba(0,0,0,0.3)">🚛</div>`,
      iconSize: [36, 36], iconAnchor: [18, 18]
    })
    
    if (truckMarkerRef.current) {
      mapRef.current.removeLayer(truckMarkerRef.current)
    }
    
    truckMarkerRef.current = L.marker(coords[0], { icon: truckIcon }).addTo(mapRef.current)
    
    let currentIndex = 0
    const interval = setInterval(() => {
      currentIndex++
      if (currentIndex >= coords.length) {
        clearInterval(interval)
        setSimulating(false)
        if (onSimulationEnd) onSimulationEnd()
        return
      }
      // Animación simple saltando al siguiente punto
      truckMarkerRef.current.setLatLng(coords[currentIndex])
      mapRef.current.panTo(coords[currentIndex])
    }, 1500) // 1.5 segundos por contenedor
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontWeight: 700 }}>IA - Optimización de Ruta de Recolección</div>
          <div style={{ fontSize: 12, color: '#8a8a70' }}>El algoritmo calculará la ruta óptima para recoger solo los contenedores llenos.</div>
        </div>
        <button 
          className="btn btn-primary" 
          onClick={startSimulation} 
          disabled={loading || simulating}
          style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 16px', borderRadius: 8 }}
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : <Play size={16} />}
          {simulating ? 'Simulando...' : 'Iniciar Simulación'}
        </button>
      </div>
      
      {error && <div style={{ color: '#dc2626', fontSize: 13, background: '#fee2e2', padding: 8, borderRadius: 6 }}>{error}</div>}
      
      <div style={{ flex: 1, borderRadius: 12, overflow: 'hidden', border: '1px solid #e5e7eb', position: 'relative' }}>
        <div ref={containerRef} style={{ width: '100%', height: '100%', minHeight: 400 }} />
      </div>
    </div>
  )
}

// ─── Analytics Charts ────────────────────────────────────────────────────────
function BarChartSimple({ data, label, colorKey }) {
  const max = Math.max(...data.map(d => d.value), 1)
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {data.map((d, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 100, fontSize: 12, color: '#5a5a40', textAlign: 'right', flexShrink: 0 }}>
            {d.label}
          </div>
          <div style={{ flex: 1, height: 20, background: '#f0f0ea', borderRadius: 4, overflow: 'hidden' }}>
            <div style={{
              height: '100%', width: `${(d.value / max) * 100}%`,
              background: d.color || '#059669',
              borderRadius: 4, transition: 'width 0.6s ease',
              display: 'flex', alignItems: 'center', paddingLeft: 6,
            }}>
              <span style={{ fontSize: 10, color: '#fff', fontWeight: 600, whiteSpace: 'nowrap' }}>
                {d.value}
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

// ─── Main GAMLP Module ───────────────────────────────────────────────────────
export default function GamlpModule({ activeSection }) {
  const [dashboard, setDashboard] = useState(null)
  const [incidencias, setIncidencias] = useState([])
  const [rutas, setRutas] = useState([])
  const [zonas, setZonas] = useState([])
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedInc, setSelectedInc] = useState(null)
  const [filterStatus, setFilterStatus] = useState('all')
  const [refresh, setRefresh] = useState(0)

  const fetchAll = useCallback(async () => {
    setLoading(true)
    try {
      const [dashRes, incRes, rutasRes, zonasRes, analyticsRes] = await Promise.all([
        api.get('/api/gamlp/dashboard'),
        api.get('/api/gamlp/reportes'),
        api.get('/api/rutas'),
        api.get('/api/gamlp/zonas-criticas'),
        api.get('/api/analytics/prediction').catch(() => null),
      ])
      setDashboard(dashRes.data.indicadores)
      setIncidencias(incRes.data.reportes || [])
      setRutas(rutasRes.data.rutas || [])
      setZonas(zonasRes.data.zonas_criticas || [])
      if (analyticsRes) setAnalytics(analyticsRes.data)
    } catch (err) { console.error('GAMLP fetch error:', err) }
    setLoading(false)
  }, [])

  useEffect(() => { fetchAll() }, [refresh])

  const handlePriorizar = async (id) => {
    try {
      await api.put(`/api/gamlp/priorizar/${id}`)
      setRefresh(r => r + 1)
    } catch (err) { console.error('Priorizar error:', err) }
  }

  const handleActualizar = async (id, estado) => {
    try {
      await api.put(`/api/incidents/${id}`, { estado })
      setRefresh(r => r + 1)
    } catch (err) { console.error('Update error:', err) }
  }

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
      <Loader2 size={32} color="#2563eb" style={{ animation: 'spin 1s linear infinite' }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )

  const filteredInc = filterStatus === 'all'
    ? incidencias
    : incidencias.filter(i => i.estado.toLowerCase().includes(filterStatus))

  // ── Dashboard ─────────────────────────────────────────────────────────────
  if (activeSection === 'dashboard') return (
    <div style={{ padding: '16px', overflow: 'auto', height: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 800, fontFamily: 'Space Grotesk', margin: 0 }}>Panel GAMLP</h2>
          <div style={{ fontSize: 12, color: '#8a8a70' }}>Gestión Autónoma Municipal de La Paz</div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button 
            className="btn btn-secondary btn-sm" 
            onClick={async () => {
              try {
                await api.post('/api/seed')
                setRefresh(r => r + 1)
                alert('Base de datos poblada con éxito')
              } catch (e) {
                alert('Error al poblar base de datos')
              }
            }}
          >
            <Database size={14} /> Poblar Datos (Simulación)
          </button>
          <button className="btn btn-secondary btn-sm" onClick={() => setRefresh(r => r + 1)}>
            <RefreshCw size={14} /> Actualizar
          </button>
        </div>
      </div>

      {dashboard && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 12, marginBottom: 20 }}>
          <StatCard label="Total Incidencias" value={dashboard.total_incidencias} icon={FileText} color="#2563eb" bg="#eff6ff" />
          <StatCard label="Críticas" value={dashboard.incidencias_criticas} icon={AlertCircle} color="#dc2626" bg="#fee2e2" />
          <StatCard label="Atendidas" value={dashboard.incidencias_atendidas} icon={CheckCircle} color="#059669" bg="#ecfdf5" sub={`${dashboard.tasa_atencion}% tasa`} />
          <StatCard label="Rutas Activas" value={dashboard.rutas_activas} icon={Route} color="#7c3aed" bg="#ede9fe" />
          <StatCard label="Contenedores" value={dashboard.contenedores_activos} icon={Building2} color="#d97706" bg="#fffbeb" />
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 12 }}>
        {/* Zonas Críticas */}
        <div className="card" style={{ padding: '16px 20px' }}>
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
            <AlertTriangle size={16} color="#dc2626" /> Zonas Críticas
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {zonas.map((z, i) => (
              <div key={i} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '8px 12px', borderRadius: 8,
                background: i === 0 ? '#fee2e2' : i === 1 ? '#fef3c7' : '#f9fafb',
              }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{z.macrodistrito}</div>
                  <div style={{ fontSize: 11, color: '#8a8a70' }}>{z.total} incidencias</div>
                </div>
                <span className={`badge ${i === 0 ? 'badge-red' : i === 1 ? 'badge-amber' : 'badge-gray'}`}>
                  {z.criticos} críticos
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Incidents */}
        <div className="card" style={{ padding: '16px 20px' }}>
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
            <Clock size={16} color="#2563eb" /> Incidencias Recientes
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {incidencias.slice(0, 5).map((inc) => (
              <div key={inc.id} style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '8px', borderRadius: 8, cursor: 'pointer',
                borderLeft: `3px solid ${inc.prioridad === 'alta' ? '#dc2626' : '#f59e0b'}`,
                background: '#f9fafb',
              }} onClick={() => setSelectedInc(inc)}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12, fontWeight: 600 }}>{inc.titulo}</div>
                  <div style={{ fontSize: 10, color: '#8a8a70' }}>{inc.macrodistrito}</div>
                </div>
                <span className={`badge ${inc.estado === 'Atendido' ? 'badge-green' : inc.estado === 'Reportado' ? 'badge-red' : 'badge-amber'}`}>
                  {inc.estado}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )

  // ── Map ───────────────────────────────────────────────────────────────────
  if (activeSection === 'mapa') return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', padding: '16px', gap: 12 }}>
      <div style={{ display: 'flex', gap: 12, fontSize: 12, color: '#8a8a70', alignItems: 'center' }}>
        <span>⚠️ {incidencias.length} incidencias</span>
        <span>🛣️ {rutas.length} rutas</span>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 12, fontSize: 11 }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#dc2626', display: 'inline-block' }} /> Alta
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#f59e0b', display: 'inline-block' }} /> Media
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#10b981', display: 'inline-block' }} /> Baja
          </span>
        </div>
      </div>
      <div className="map-wrapper" style={{ flex: 1 }}>
        <GamlpMap incidencias={incidencias} rutas={rutas} />
      </div>
    </div>
  )

  // ── Incidencias ───────────────────────────────────────────────────────────
  if (activeSection === 'incidencias') return (
    <div style={{ padding: '16px', overflow: 'auto', height: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 8 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, fontFamily: 'Space Grotesk', margin: 0 }}>Gestión de Incidencias</h2>
        <div style={{ display: 'flex', gap: 8 }}>
          {['all', 'Reportado', 'En revision', 'Priorizado', 'Atendido'].map(s => (
            <button key={s}
              className={`btn btn-sm ${filterStatus === s ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setFilterStatus(s === 'all' ? 'all' : s.toLowerCase())}>
              {s === 'all' ? 'Todos' : s}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {filteredInc.map((inc) => (
          <div key={inc.id} className="card" style={{
            padding: '14px 16px',
            borderLeft: `4px solid ${inc.prioridad === 'alta' ? '#dc2626' : inc.prioridad === 'media' ? '#f59e0b' : '#10b981'}`,
          }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: 200 }}>
                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>{inc.titulo}</div>
                <div style={{ fontSize: 12, color: '#8a8a70', marginBottom: 8 }}>
                  📍 {inc.direccion} · {inc.macrodistrito}
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <span className={`badge ${inc.prioridad === 'alta' ? 'badge-red' : inc.prioridad === 'media' ? 'badge-amber' : 'badge-green'}`}>
                    {inc.prioridad}
                  </span>
                  <span className={`badge ${inc.estado === 'Atendido' ? 'badge-green' : inc.estado === 'Reportado' ? 'badge-red' : 'badge-amber'}`}>
                    {inc.estado}
                  </span>
                  <span className="badge badge-gray">{inc.tipo}</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                {inc.prioridad !== 'alta' && inc.estado !== 'Atendido' && (
                  <button className="btn btn-sm btn-danger" onClick={() => handlePriorizar(inc.id)}>
                    <Zap size={12} /> Priorizar
                  </button>
                )}
                {inc.estado !== 'Atendido' && (
                  <button className="btn btn-sm btn-primary" onClick={() => handleActualizar(inc.id, 'Atendido')}>
                    <CheckCircle size={12} /> Atender
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )

  // ── Analytics ─────────────────────────────────────────────────────────────
  if (activeSection === 'analytics') return (
    <div style={{ padding: '16px', overflow: 'auto', height: '100%' }}>
      <h2 style={{ fontSize: 18, fontWeight: 700, fontFamily: 'Space Grotesk', marginBottom: 16 }}>
        Analytics & Predicción IA
      </h2>

      {analytics && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12, marginBottom: 20 }}>
          <div className="card" style={{ padding: '20px', background: 'linear-gradient(135deg, #1e3a5f, #2563eb)', border: 'none' }}>
            <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: 11, marginBottom: 8 }}>IEDC Score</div>
            <div style={{ color: '#fff', fontSize: 32, fontWeight: 800, fontFamily: 'Space Grotesk' }}>
              {analytics.prediccion.iedc_score}
            </div>
            <div style={{ color: '#93c5fd', fontSize: 12, marginTop: 4 }}>Índice Eficiencia Distribución Contenedores</div>
          </div>
          <div className="card" style={{ padding: '20px', background: 'linear-gradient(135deg, #065f46, #059669)', border: 'none' }}>
            <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: 11, marginBottom: 8 }}>FDEF Index</div>
            <div style={{ color: '#fff', fontSize: 32, fontWeight: 800, fontFamily: 'Space Grotesk' }}>
              {(analytics.prediccion.fdef_index * 100).toFixed(0)}%
            </div>
            <div style={{ color: '#6ee7b7', fontSize: 12, marginTop: 4 }}>Factor Demanda Eficiencia Frecuencia</div>
          </div>
          <div className="card" style={{ padding: '20px' }}>
            <div style={{ color: '#8a8a70', fontSize: 11, marginBottom: 8 }}>Zona Mayor Riesgo</div>
            <div style={{ fontSize: 20, fontWeight: 800, fontFamily: 'Space Grotesk', color: '#dc2626' }}>
              {analytics.prediccion.zona_mayor_riesgo}
            </div>
            <div style={{ color: '#5a5a40', fontSize: 12, marginTop: 4 }}>
              {analytics.prediccion.recomendacion}
            </div>
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 12 }}>
        <div className="card" style={{ padding: '16px 20px' }}>
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 14 }}>Distribución por Tipo</div>
          <BarChartSimple data={[
            { label: 'Residuos', value: incidencias.filter(i => i.tipo === 'residuos').length, color: '#059669' },
            { label: 'Contaminación', value: incidencias.filter(i => i.tipo === 'contaminacion').length, color: '#dc2626' },
            { label: 'Escombros', value: incidencias.filter(i => i.tipo === 'escombros').length, color: '#f59e0b' },
          ]} />
        </div>
        <div className="card" style={{ padding: '16px 20px' }}>
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 14 }}>Por Macrodistrito</div>
          <BarChartSimple data={
            [...new Set(incidencias.map(i => i.macrodistrito))].map(m => ({
              label: m,
              value: incidencias.filter(i => i.macrodistrito === m).length,
              color: '#3b82f6',
            }))
          } />
        </div>
      </div>
    </div>
  )

  // ── Rutas ─────────────────────────────────────────────────────────────────
  if (activeSection === 'rutas') return (
    <div style={{ padding: '16px', overflow: 'auto', height: '100%' }}>
      <h2 style={{ fontSize: 18, fontWeight: 700, fontFamily: 'Space Grotesk', marginBottom: 16 }}>
        Rutas de Recolección
      </h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
        {rutas.map((r) => (
          <div key={r.id_ruta} className="card" style={{ padding: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
              <div style={{ fontWeight: 700, fontSize: 15, fontFamily: 'Space Grotesk' }}>{r.nombre}</div>
              <span className={`badge ${r.estado_ruta === 'activa' ? 'badge-green' : 'badge-gray'}`}>
                {r.estado_ruta}
              </span>
            </div>
            <div style={{ fontSize: 12, color: '#8a8a70', marginBottom: 10, lineHeight: 1.5 }}>
              {r.descripcion}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 12 }}>
              <div style={{ background: '#f9fafb', borderRadius: 8, padding: '6px 10px' }}>
                ⏰ {r.hora_inicio?.substring(0,5)} - {r.hora_fin?.substring(0,5)}
              </div>
              <div style={{ background: '#f9fafb', borderRadius: 8, padding: '6px 10px' }}>
                📦 {r.num_contenedores} contenedores
              </div>
              <div style={{ background: '#f9fafb', borderRadius: 8, padding: '6px 10px' }}>
                📍 {r.distancia_km} km
              </div>
              <div style={{ background: '#f9fafb', borderRadius: 8, padding: '6px 10px', fontSize: 10 }}>
                📅 {r.dias_semana}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )

  // ── Alertas ───────────────────────────────────────────────────────────────
  if (activeSection === 'alertas') return (
    <div style={{ padding: '16px', overflow: 'auto', height: '100%' }}>
      <h2 style={{ fontSize: 18, fontWeight: 700, fontFamily: 'Space Grotesk', marginBottom: 16 }}>
        Alertas del Sistema
      </h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {incidencias.filter(i => i.prioridad === 'alta' && i.estado !== 'Atendido').map((inc) => (
          <div key={inc.id} className="card" style={{
            padding: '14px 16px', borderLeft: '4px solid #dc2626',
            background: '#fff5f5',
          }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <AlertCircle size={20} color="#dc2626" />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 13, color: '#991b1b' }}>{inc.titulo}</div>
                <div style={{ fontSize: 11, color: '#8a8a70' }}>{inc.direccion} · {inc.macrodistrito}</div>
              </div>
              <button className="btn btn-primary btn-sm" onClick={() => handleActualizar(inc.id, 'En revision')}>
                Gestionar
              </button>
            </div>
          </div>
        ))}
        {incidencias.filter(i => i.prioridad === 'alta' && i.estado !== 'Atendido').length === 0 && (
          <div style={{ textAlign: 'center', padding: 60, color: '#8a8a70' }}>
            <CheckCircle size={40} color="#10b981" style={{ marginBottom: 12 }} />
            <div style={{ fontSize: 16, fontWeight: 600 }}>¡Sin alertas críticas!</div>
            <div style={{ fontSize: 13, marginTop: 4 }}>El sistema funciona correctamente</div>
          </div>
        )}
      </div>
    </div>
  )

  // ── Simulación IA ─────────────────────────────────────────────────────────
  if (activeSection === 'simulacion') return (
    <div style={{ padding: '16px', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <h2 style={{ fontSize: 18, fontWeight: 700, fontFamily: 'Space Grotesk', marginBottom: 16 }}>
        Simulador de Recolección (TSP)
      </h2>
      <div className="card" style={{ padding: '16px', flex: 1, display: 'flex', flexDirection: 'column' }}>
        <RouteSimulationMap onSimulationEnd={() => alert("Simulación completada con éxito.")} />
      </div>
    </div>
  )

  return null
}
