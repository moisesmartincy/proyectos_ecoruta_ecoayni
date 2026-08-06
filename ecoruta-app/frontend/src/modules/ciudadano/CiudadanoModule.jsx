import React, { useState, useEffect, useRef, useCallback } from 'react'
import L from 'leaflet'
import confetti from 'canvas-confetti'
import api from '../../api/client'
import {
  MapPin, Award, History, Trash2, CheckCircle, Info,
  ShoppingBag, Phone, Clock, PlusCircle, ArrowRight,
  AlertTriangle, RotateCcw, Sparkles, QrCode, Leaf,
  Package, X, Loader2, ChevronRight, Recycle, Send, Camera
} from 'lucide-react'

// ─── Leaflet Icons ──────────────────────────────────────────────────────────
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

const createIcon = (color, symbol) => L.divIcon({
  className: '',
  html: `<div style="
    width:34px;height:34px;border-radius:50%;background:${color};
    border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,0.25);
    display:flex;align-items:center;justify-content:center;
    font-size:14px;cursor:pointer;transition:transform 0.2s;
  ">${symbol}</div>`,
  iconSize: [34, 34],
  iconAnchor: [17, 17],
  popupAnchor: [0, -18],
})

const containerIcon = (estado) => {
  const colors = { Activo: '#10b981', Lleno: '#dc2626', Medio: '#f59e0b', default: '#6b7280' }
  return createIcon(colors[estado] || colors.default, '🗑️')
}
const recycleIcon = createIcon('#3b82f6', '♻️')
const reportIcon = createIcon('#ef4444', '⚠️')

// ─── Helpers ─────────────────────────────────────────────────────────────────
const fireConfetti = () => {
  confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 },
    colors: ['#059669', '#10b981', '#34d399', '#6ee7b7', '#fbbf24'] })
}

// ─── Chatbot Component ────────────────────────────────────────────────────────
function ChatMessages() {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => scrollToBottom(), [messages])

  const handleSend = async (text, isImage = false) => {
    if (!text && !isImage) return
    const newMsg = { id: Date.now(), text, isUser: true, isImage }
    setMessages(prev => [...prev, newMsg])
    setInput('')
    setLoading(true)

    try {
      // Llamar al LLM backend (Unstructured Data)
      const res = await api.post('/api/webhook/chatbot', {
        mensaje: text,
        tiene_imagen: isImage
      })

      const botMsg = {
        id: Date.now() + 1,
        isUser: false,
        text: res.data.llm_analysis?.descripcion_extraida || res.data.message
      }
      setMessages(prev => [...prev, botMsg])
    } catch (err) {
      console.error(err)
      setMessages(prev => [...prev, { id: Date.now() + 1, isUser: false, text: 'Hubo un error de conexión con la IA.' }])
    }
    setLoading(false)
  }

  return (
    <>
      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 12, padding: '16px 16px 80px 16px' }}>
        {messages.map(m => (
          <div key={m.id} style={{ 
            background: m.isUser ? '#dcf8c6' : '#fff', 
            padding: '8px 12px', 
            borderRadius: m.isUser ? '8px 0 8px 8px' : '0 8px 8px 8px', 
            maxWidth: '85%', 
            alignSelf: m.isUser ? 'flex-end' : 'flex-start',
            boxShadow: '0 1px 2px rgba(0,0,0,0.1)'
          }}>
            {m.isImage ? (
              <div style={{ width: 150, height: 100, background: '#ccc', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 4 }}>
                📷 Imagen adjunta
              </div>
            ) : null}
            <div style={{ fontSize: 14, color: '#303030' }}>{m.text}</div>
            <div style={{ fontSize: 11, color: '#999', textAlign: 'right', marginTop: 4 }}>
              {new Date(m.id).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>
        ))}
        {loading && (
          <div style={{ alignSelf: 'flex-start', fontSize: 12, color: '#666', background: '#fff', padding: '4px 10px', borderRadius: 10 }}>
            Escribiendo...
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div style={{ background: '#f0f0f0', padding: '10px 16px', display: 'flex', gap: 10, alignItems: 'center', position: 'absolute', bottom: 0, left: 0, right: 0 }}>
        <button 
          className="btn btn-secondary" 
          style={{ width: 40, height: 40, borderRadius: '50%', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          onClick={() => handleSend('Te envié una foto de un contenedor lleno.', true)}
          title="Simular subir imagen"
        >
          <Camera size={20} color="#54656f" />
        </button>
        <input 
          style={{ flex: 1, padding: '10px 16px', border: 'none', borderRadius: 20, fontSize: 15, outline: 'none' }} 
          placeholder="Escribe un mensaje..."
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSend(input)}
        />
        <button 
          className="btn btn-primary" 
          style={{ width: 40, height: 40, borderRadius: '50%', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#00a884', border: 'none' }}
          onClick={() => handleSend(input)}
        >
          <Send size={18} color="#fff" />
        </button>
      </div>
    </>
  )
}

export default function CiudadanoModule({ activeTab, onTabChange, balance, setBalance }) {
  // Data
  const [containers, setContainers] = useState([])
  const [reports, setReports] = useState([])
  const [recyclingPoints, setRecyclingPoints] = useState([])
  const [problemTypes, setProblemTypes] = useState([])
  const [storeCategories, setStoreCategories] = useState([])
  const [storeItems, setStoreItems] = useState([])
  const [movements, setMovements] = useState([])
  const [userCanjes, setUserCanjes] = useState([])

  // UI State
  const [selectedContainer, setSelectedContainer] = useState(null)
  const [selectedRecyclingPoint, setSelectedRecyclingPoint] = useState(null)
  const [reportingMode, setReportingMode] = useState(false)
  const [clickedCoords, setClickedCoords] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [redeemedCode, setRedeemedCode] = useState(null)
  const [redeemedItem, setRedeemedItem] = useState(null)

  // Modals
  const [reportModalOpen, setReportModalOpen] = useState(false)
  const [qrModalOpen, setQrModalOpen] = useState(false)
  const [recycleModalOpen, setRecycleModalOpen] = useState(false)
  const [successModalOpen, setSuccessModalOpen] = useState(false)
  const [successData, setSuccessData] = useState(null)

  // Forms
  const [newReport, setNewReport] = useState({ id_tipo_problema: '', direccion_texto: '', comentarios_adicionales: '' })
  const [containerReport, setContainerReport] = useState({ estado: 'Lleno', comentarios: '' })
  const [recycleForm, setRecycleForm] = useState({ materiales: 'Botellas de Plástico (PET)', peso_kg: '' })

  // Map refs
  const mapRef = useRef(null)
  const mapContainerRef = useRef(null)
  const markersRef = useRef(null)
  const tempMarkerRef = useRef(null)

  // ── Fetch data ──────────────────────────────────────────────────────────────
  const fetchProfile = useCallback(async () => {
    try {
      const res = await api.get('/api/citizen/profile')
      setBalance(res.data.balance)
      setMovements(res.data.movements || [])
    } catch (err) { console.error('Profile fetch error:', err) }
  }, [setBalance])

  const fetchMapElements = useCallback(async () => {
    try {
      const res = await api.get('/api/map/elements')
      setContainers(res.data.containers || [])
      setReports(res.data.reports || [])
      setRecyclingPoints(res.data.recycling_points || [])
    } catch (err) { console.error('Map elements error:', err) }
  }, [])

  const fetchProblemTypes = useCallback(async () => {
    try {
      const res = await api.get('/api/tipos-problema')
      setProblemTypes(Array.isArray(res.data) ? res.data : [])
    } catch (err) { console.error('Problem types error:', err) }
  }, [])

  const fetchStore = useCallback(async () => {
    try {
      const res = await api.get('/api/store/items')
      setStoreCategories(res.data.categories || [])
      setStoreItems(res.data.items || [])
    } catch (err) { console.error('Store error:', err) }
  }, [])

  const fetchCanjes = useCallback(async () => {
    try {
      const res = await api.get('/api/citizen/canjes')
      setUserCanjes(Array.isArray(res.data) ? res.data : [])
    } catch (err) { console.error('Canjes error:', err) }
  }, [])

  useEffect(() => {
    const init = async () => {
      setLoading(true)
      await Promise.all([fetchProfile(), fetchMapElements(), fetchProblemTypes(), fetchStore(), fetchCanjes()])
      setLoading(false)
    }
    init()
  }, [])

  // ── Map Initialization ──────────────────────────────────────────────────────
  useEffect(() => {
    if (activeTab !== 'mapa' || !mapContainerRef.current) return
    if (mapRef.current) return // already initialized

    const map = L.map(mapContainerRef.current, {
      center: [-16.495, -68.117],
      zoom: 14,
      zoomControl: true,
    })
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(map)
    markersRef.current = L.layerGroup().addTo(map)
    mapRef.current = map

    map.on('click', (e) => {
      if (!reportingMode) return
      setClickedCoords({ lat: e.latlng.lat, lng: e.latlng.lng })
      if (tempMarkerRef.current) tempMarkerRef.current.remove()
      tempMarkerRef.current = L.marker([e.latlng.lat, e.latlng.lng])
        .addTo(map)
        .bindPopup('📍 Punto seleccionado').openPopup()
      setReportModalOpen(true)
    })

    return () => {
      if (mapRef.current) { mapRef.current.remove(); mapRef.current = null }
    }
  }, [activeTab])

  // Update map markers when data changes
  useEffect(() => {
    if (!mapRef.current || !markersRef.current) return
    markersRef.current.clearLayers()

    containers.forEach((c) => {
      const marker = L.marker([c.ubicacion_lat, c.ubicacion_lng], { icon: containerIcon(c.estado) })
      marker.bindPopup(`
        <div style="min-width:180px;padding:12px;font-family:Inter,sans-serif">
          <div style="font-weight:700;font-size:14px;margin-bottom:4px">Contenedor ${c.codigo_qr}</div>
          <div style="font-size:12px;color:#666;margin-bottom:8px">Capacidad: ${c.capacidad}</div>
          <div style="display:inline-flex;align-items:center;gap:4px;background:${c.estado === 'Activo' ? '#d1fae5' : c.estado === 'Lleno' ? '#fee2e2' : '#fef3c7'};color:${c.estado === 'Activo' ? '#065f46' : c.estado === 'Lleno' ? '#991b1b' : '#92400e'};padding:3px 10px;border-radius:20px;font-size:11px;font-weight:600">
            ${c.estado}
          </div>
          <div style="margin-top:10px;padding-top:10px;border-top:1px solid #eee">
            <button onclick="window.selectContainerForQR && window.selectContainerForQR(${c.id_contenedor})" style="background:#059669;color:white;border:none;padding:6px 14px;border-radius:8px;font-size:12px;cursor:pointer;width:100%;font-weight:600">
              📱 Reportar estado (+50 🌱)
            </button>
          </div>
        </div>
      `)
      marker.addTo(markersRef.current)
    })

    recyclingPoints.forEach((p) => {
      const marker = L.marker([p.latitud, p.longitud], { icon: recycleIcon })
      marker.bindPopup(`
        <div style="min-width:180px;padding:12px;font-family:Inter,sans-serif">
          <div style="font-weight:700;font-size:14px;margin-bottom:4px">${p.nombre}</div>
          <div style="font-size:12px;color:#666;margin-bottom:4px">📍 ${p.direccion}</div>
          <div style="font-size:12px;color:#666;margin-bottom:4px">⏰ ${p.horario_atencion}</div>
          <div style="font-size:12px;color:#666">📞 ${p.telefono}</div>
        </div>
      `)
      marker.addTo(markersRef.current)
    })

    reports.forEach((r) => {
      const marker = L.marker([r.latitud, r.longitud], { icon: reportIcon })
      marker.bindPopup(`
        <div style="min-width:180px;padding:12px;font-family:Inter,sans-serif">
          <div style="font-weight:700;font-size:13px;margin-bottom:4px">⚠️ ${r.tipo_problema || 'Reporte'}</div>
          <div style="font-size:12px;color:#666">${r.comentarios_adicionales || ''}</div>
        </div>
      `)
      marker.addTo(markersRef.current)
    })

    // Bridge for popup buttons
    window.selectContainerForQR = (id) => {
      const c = containers.find(ct => ct.id_contenedor === id)
      if (c) { setSelectedContainer(c); setQrModalOpen(true) }
    }
  }, [containers, recyclingPoints, reports, activeTab])

  // ── Actions ─────────────────────────────────────────────────────────────────
  const handleCreateReport = async () => {
    if (!newReport.id_tipo_problema || !clickedCoords) return
    try {
      await api.post('/api/report/create', {
        id_tipo_problema: Number(newReport.id_tipo_problema),
        latitud: clickedCoords.lat,
        longitud: clickedCoords.lng,
        direccion_texto: newReport.direccion_texto,
        comentarios_adicionales: newReport.comentarios_adicionales,
      })
      setReportModalOpen(false)
      setReportingMode(false)
      setNewReport({ id_tipo_problema: '', direccion_texto: '', comentarios_adicionales: '' })
      if (tempMarkerRef.current) { tempMarkerRef.current.remove(); tempMarkerRef.current = null }
      fetchMapElements()
    } catch (err) { console.error('Report error:', err) }
  }

  const handleContainerReport = async () => {
    if (!selectedContainer) return
    try {
      const res = await api.post('/api/report/container-status', {
        id_contenedor: selectedContainer.id_contenedor,
        estado: containerReport.estado,
      })
      setQrModalOpen(false)
      setBalance(res.data.new_balance)
      setSuccessData({ credits: res.data.credits_earned, message: `¡Contenedor ${selectedContainer.codigo_qr} reportado!` })
      setSuccessModalOpen(true)
      fireConfetti()
      fetchProfile()
    } catch (err) { console.error('Container report error:', err) }
  }

  const handleRecycle = async () => {
    if (!recycleForm.peso_kg || !selectedRecyclingPoint) return
    try {
      const res = await api.post('/api/reciclar', {
        id_punto: selectedRecyclingPoint.id_punto,
        materiales: recycleForm.materiales,
        peso_kg: Number(recycleForm.peso_kg),
      })
      setRecycleModalOpen(false)
      setBalance(res.data.new_balance)
      setSuccessData({ credits: res.data.credits_earned, message: `¡${recycleForm.peso_kg}kg reciclados exitosamente!` })
      setSuccessModalOpen(true)
      fireConfetti()
      fetchProfile()
    } catch (err) { console.error('Recycle error:', err) }
  }

  const handleRedeem = async (item) => {
    if (!recyclingPoints[0]) return
    try {
      const res = await api.post('/api/store/redeem', {
        id_item: item.id_item,
        id_punto: recyclingPoints[0]?.id_punto || 1,
      })
      setRedeemedCode(res.data.validation_code)
      setRedeemedItem(item)
      setBalance(res.data.new_balance)
      fireConfetti()
      fetchProfile()
      fetchCanjes()
    } catch (err) {
      alert(err.response?.data?.error || 'Error al canjear')
    }
  }

  // ── Render ───────────────────────────────────────────────────────────────────
  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
      <div style={{ textAlign: 'center' }}>
        <Loader2 size={32} color="#059669" style={{ animation: 'spin 1s linear infinite', marginBottom: 12 }} />
        <div style={{ color: '#8a8a70', fontSize: 14 }}>Cargando datos del mapa...</div>
      </div>
    </div>
  )

  const filteredItems = selectedCategory === 'all'
    ? storeItems
    : storeItems.filter(i => i.id_categoria === Number(selectedCategory))

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>

      {/* ── MAP TAB ─────────────────────────────────────────────────────── */}
      {activeTab === 'mapa' && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', padding: '16px', gap: 12 }}>
          {/* Toolbar */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: 12, fontSize: 12, color: '#8a8a70', flex: 1, flexWrap: 'wrap' }}>
              <span className="badge badge-gray animate-fade-in" style={{animationDelay: '100ms'}}>🗑️ {containers.length} contenedores</span>
              <span className="badge badge-blue animate-fade-in" style={{animationDelay: '200ms'}}>♻️ {recyclingPoints.length} puntos reciclaje</span>
              <span className="badge badge-red animate-fade-in" style={{animationDelay: '300ms'}}>⚠️ {reports.length} reportes</span>
            </div>
            <button
              id="btn-toggle-report-mode"
              className={`btn btn-sm ${reportingMode ? 'btn-danger' : 'btn-primary'} animate-slide-left`}
              onClick={() => setReportingMode(!reportingMode)}
            >
              {reportingMode ? <><X size={14} /> Cancelar</> : <><PlusCircle size={14} /> Reportar problema</>}
            </button>
          </div>

          {reportingMode && (
            <div className="animate-slide-up glass" style={{
              border: '1px solid #fcd34d',
              borderRadius: 10, padding: '10px 14px',
              fontSize: 13, color: '#92400e', display: 'flex', alignItems: 'center', gap: 8,
            }}>
              <AlertTriangle size={16} className="animate-pulse-eco" />
              <strong>Modo reporte:</strong> Haz clic en el mapa para marcar un problema
            </div>
          )}

          {/* Map */}
          <div className="map-wrapper" style={{ flex: 1, minHeight: 300 }}>
            <div ref={mapContainerRef} style={{ width: '100%', height: '100%', minHeight: 300 }} />
          </div>

          {/* Legend */}
          <div style={{ display: 'flex', gap: 16, fontSize: 11, color: '#8a8a70', flexWrap: 'wrap' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#10b981', display: 'inline-block' }} />
              Activo
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#dc2626', display: 'inline-block' }} />
              Lleno
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#f59e0b', display: 'inline-block' }} />
              Medio
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#3b82f6', display: 'inline-block' }} />
              Reciclaje
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#ef4444', display: 'inline-block' }} />
              Reporte
            </span>
          </div>

          {/* Recycling Points Cards */}
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#5a5a40', marginBottom: 8 }}>
              Puntos de Reciclaje Cercanos
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 8 }}>
              {recyclingPoints.map((p, idx) => (
                <div key={p.id_punto} className="card animate-fade-in" style={{ padding: '12px 14px', cursor: 'pointer', animationDelay: `${idx * 100}ms` }}
                  onClick={() => { setSelectedRecyclingPoint(p); setRecycleModalOpen(true) }}>
                  <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                    <div style={{
                      width: 36, height: 36, borderRadius: 8,
                      background: '#dbeafe', display: 'flex', alignItems: 'center',
                      justifyContent: 'center', flexShrink: 0,
                    }}>
                      <Recycle size={18} color="#2563eb" className="animate-float" />
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 13, color: '#1a1a16', marginBottom: 2 }}>{p.nombre}</div>
                      <div style={{ fontSize: 11, color: '#8a8a70' }}>{p.horario_atencion}</div>
                      <button className="btn btn-primary btn-sm animate-slide-up" style={{ marginTop: 6, fontSize: 11 }}>
                        Entregar residuos
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── STORE TAB ────────────────────────────────────────────────────── */}
      {activeTab === 'tienda' && (
        <div style={{ flex: 1, overflow: 'auto', padding: '16px' }}>
          {/* Header */}
          <div className="card" style={{
            padding: '20px 24px', marginBottom: 16,
            background: 'linear-gradient(135deg, #065f46 0%, #059669 100%)',
            border: 'none',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: 12, marginBottom: 4 }}>
                  Tu saldo disponible
                </div>
                <div style={{
                  color: '#fff', fontSize: 32, fontWeight: 800,
                  fontFamily: 'Space Grotesk', display: 'flex', alignItems: 'center', gap: 8
                }}>
                  <Sparkles size={24} color="#6ee7b7" />
                  {balance?.toLocaleString() || 0} RutAyni
                </div>
                <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: 12, marginTop: 4 }}>
                  ≈ Bs. {((balance || 0) * 0.1).toFixed(2)} en valor
                </div>
              </div>
              <div style={{ fontSize: 48 }}>🛍️</div>
            </div>
          </div>

          {redeemedCode && redeemedItem && (
            <div className="card" style={{
              padding: '16px 20px', marginBottom: 16,
              background: 'linear-gradient(135deg, #ecfdf5, #d1fae5)',
              border: '2px solid #6ee7b7',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div style={{ fontWeight: 700, color: '#065f46', marginBottom: 4 }}>
                    ✅ ¡Canje realizado!
                  </div>
                  <div style={{ fontSize: 13, color: '#047857' }}>{redeemedItem.nombre}</div>
                  <div style={{
                    fontFamily: 'JetBrains Mono', fontSize: 18, fontWeight: 700,
                    color: '#059669', marginTop: 8, letterSpacing: '0.1em',
                  }}>
                    {redeemedCode}
                  </div>
                  <div style={{ fontSize: 11, color: '#8a8a70', marginTop: 4 }}>
                    Código de validación — muéstralo al operador
                  </div>
                </div>
                <button className="btn btn-sm btn-secondary" onClick={() => { setRedeemedCode(null); setRedeemedItem(null) }}>
                  <X size={14} />
                </button>
              </div>
            </div>
          )}

          {/* Categories */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 16, overflowX: 'auto', paddingBottom: 4 }}>
            <button
              className={`btn btn-sm ${selectedCategory === 'all' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setSelectedCategory('all')}
            >
              Todos ({storeItems.length})
            </button>
            {storeCategories.map(cat => (
              <button
                key={cat.id_categoria}
                className={`btn btn-sm ${selectedCategory === String(cat.id_categoria) ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setSelectedCategory(String(cat.id_categoria))}
                style={{ whiteSpace: 'nowrap' }}
              >
                {cat.nombre}
              </button>
            ))}
          </div>

          {/* Items Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 12 }}>
            {filteredItems.map(item => {
              const canRedeem = (balance || 0) >= item.costo_creditos
              return (
                <div key={item.id_item} className="card" style={{ padding: '16px', position: 'relative', overflow: 'hidden' }}>
                  <div style={{
                    position: 'absolute', top: 0, right: 0,
                    background: canRedeem ? '#ecfdf5' : '#f9fafb',
                    borderBottomLeftRadius: 12, padding: '4px 12px',
                    fontSize: 10, fontWeight: 700,
                    color: canRedeem ? '#065f46' : '#9ca3af',
                  }}>
                    {item.stock} disponibles
                  </div>
                  <div style={{ fontSize: 32, marginBottom: 12 }}>
                    {item.categoria_nombre === 'Transporte' ? '🚌' :
                     item.categoria_nombre === 'Alimentación' ? '🥑' :
                     item.categoria_nombre === 'Medioambiente' ? '🌳' : '🏠'}
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: '#1a1a16', marginBottom: 4 }}>
                    {item.nombre}
                  </div>
                  <div style={{ fontSize: 12, color: '#8a8a70', marginBottom: 12, lineHeight: 1.5 }}>
                    {item.descripcion}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Sparkles size={14} color="#059669" />
                      <span style={{ fontWeight: 800, fontSize: 16, color: '#059669' }}>
                        {item.costo_creditos}
                      </span>
                      <span style={{ fontSize: 11, color: '#8a8a70' }}>créditos</span>
                    </div>
                    <button
                      className={`btn btn-sm ${canRedeem ? 'btn-primary' : 'btn-secondary'}`}
                      disabled={!canRedeem || item.stock <= 0}
                      onClick={() => handleRedeem(item)}
                    >
                      {canRedeem ? 'Canjear' : 'Sin saldo'}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* ── HISTORY TAB ─────────────────────────────────────────────────── */}
      {activeTab === 'historial' && (
        <div style={{ flex: 1, overflow: 'auto', padding: '16px' }}>
          {/* Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 12, marginBottom: 20 }}>
            {[
              { label: 'Balance Total', value: `${balance?.toLocaleString() || 0} 🌱`, color: '#059669', bg: '#ecfdf5' },
              { label: 'Transacciones', value: movements.length, color: '#2563eb', bg: '#eff6ff' },
              { label: 'Canjes', value: userCanjes.length, color: '#d97706', bg: '#fffbeb' },
            ].map((stat, i) => (
              <div key={i} className="card" style={{ padding: '16px', background: stat.bg, border: 'none' }}>
                <div style={{ fontSize: 22, fontWeight: 800, color: stat.color, fontFamily: 'Space Grotesk', marginBottom: 4 }}>
                  {stat.value}
                </div>
                <div style={{ fontSize: 11, color: '#8a8a70' }}>{stat.label}</div>
              </div>
            ))}
          </div>

          {/* Movements */}
          <div style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#1a1a16', marginBottom: 12 }}>
              📊 Historial de movimientos
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {movements.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 40, color: '#8a8a70', fontSize: 14 }}>
                  No hay movimientos aún. ¡Empieza a reciclar!
                </div>
              ) : movements.map((m, i) => (
                <div key={i} className="card" style={{
                  padding: '12px 16px',
                  display: 'flex', alignItems: 'center', gap: 12,
                  borderLeft: `3px solid ${m.tipo === 'ingreso' ? '#10b981' : '#ef4444'}`,
                }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: 8, flexShrink: 0,
                    background: m.tipo === 'ingreso' ? '#ecfdf5' : '#fee2e2',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 16,
                  }}>
                    {m.tipo === 'ingreso' ? '➕' : '➖'}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#1a1a16', marginBottom: 2 }}>
                      {m.descripcion}
                    </div>
                    <div style={{ fontSize: 11, color: '#b0b09a' }}>
                      {new Date(m.fecha_hora).toLocaleDateString('es-BO', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                  <div style={{
                    fontWeight: 800, fontSize: 15,
                    color: m.tipo === 'ingreso' ? '#059669' : '#dc2626',
                    fontFamily: 'Space Grotesk',
                    flexShrink: 0,
                  }}>
                    {m.tipo === 'ingreso' ? '+' : '-'}{m.monto} 🌱
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Canjes */}
          {userCanjes.length > 0 && (
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: '#1a1a16', marginBottom: 12 }}>
                🎁 Mis canjes
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {userCanjes.map((c, i) => (
                  <div key={i} className="card" style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 2 }}>{c.item_nombre}</div>
                      <div style={{ fontSize: 11, color: '#8a8a70' }}>{c.punto_nombre}</div>
                      <div style={{
                        fontFamily: 'JetBrains Mono', fontSize: 12, color: '#059669',
                        fontWeight: 600, marginTop: 4,
                      }}>
                        {c.codigo_validacion}
                      </div>
                    </div>
                    <div>
                      <span className={`badge ${c.estado_canje === 'solicitado' ? 'badge-amber' : 'badge-green'}`}>
                        {c.estado_canje}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── CHATBOT TAB ─────────────────────────────────────────────────── */}
      {activeTab === 'chatbot' && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: '#e5ddd5', height: '100%', position: 'relative' }}>
          {/* Header */}
          <div style={{ background: '#075e54', color: '#fff', padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
            <div style={{ width: 40, height: 40, borderRadius: '50%', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              🤖
            </div>
            <div>
              <div style={{ fontWeight: 600, fontSize: 16 }}>GamlpBot IA</div>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.8)' }}>en línea</div>
            </div>
          </div>
          
          {/* Chat Messages */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ background: '#fff', padding: '8px 12px', borderRadius: '0 8px 8px 8px', maxWidth: '85%', alignSelf: 'flex-start', boxShadow: '0 1px 2px rgba(0,0,0,0.1)' }}>
              <div style={{ fontSize: 14, color: '#303030' }}>
                ¡Hola! Soy el asistente virtual de La Paz Limpia impulsado por Inteligencia Artificial. 
                Puedes escribirme si ves un contenedor lleno o tomarle una foto y yo generaré el reporte automáticamente.
              </div>
              <div style={{ fontSize: 11, color: '#999', textAlign: 'right', marginTop: 4 }}>Ahora</div>
            </div>
            
            {/* Simulation of a chat (using state) */}
            <ChatMessages />
          </div>
        </div>
      )}

      {/* ═══ MODALS ══════════════════════════════════════════════════════════ */}

      {/* Report Location Modal */}
      {reportModalOpen && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setReportModalOpen(false)}>
          <div className="modal">
            <div style={{ padding: '24px 24px 0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h3 style={{ fontWeight: 700, fontSize: 17, fontFamily: 'Space Grotesk' }}>⚠️ Nuevo Reporte</h3>
                <button className="btn btn-secondary btn-sm" onClick={() => setReportModalOpen(false)}><X size={16} /></button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#8a8a70', display: 'block', marginBottom: 6 }}>
                    Tipo de problema *
                  </label>
                  <select className="input" value={newReport.id_tipo_problema}
                    onChange={(e) => setNewReport({ ...newReport, id_tipo_problema: e.target.value })}>
                    <option value="">Seleccionar...</option>
                    {problemTypes.map(p => (
                      <option key={p.id_tipo_problema} value={p.id_tipo_problema}>{p.nombre}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#8a8a70', display: 'block', marginBottom: 6 }}>
                    Dirección
                  </label>
                  <input className="input" placeholder="Calle, número, referencia..."
                    value={newReport.direccion_texto}
                    onChange={(e) => setNewReport({ ...newReport, direccion_texto: e.target.value })} />
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#8a8a70', display: 'block', marginBottom: 6 }}>
                    Descripción adicional
                  </label>
                  <textarea className="input" placeholder="Describe el problema..."
                    value={newReport.comentarios_adicionales}
                    onChange={(e) => setNewReport({ ...newReport, comentarios_adicionales: e.target.value })} />
                </div>
              </div>
            </div>
            <div style={{ padding: '16px 24px 24px', display: 'flex', gap: 8, marginTop: 8 }}>
              <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setReportModalOpen(false)}>Cancelar</button>
              <button className="btn btn-primary" style={{ flex: 2 }}
                disabled={!newReport.id_tipo_problema} onClick={handleCreateReport}>
                Enviar Reporte
              </button>
            </div>
          </div>
        </div>
      )}

      {/* QR Container Report Modal */}
      {qrModalOpen && selectedContainer && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setQrModalOpen(false)}>
          <div className="modal">
            <div style={{ padding: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h3 style={{ fontWeight: 700, fontSize: 17, fontFamily: 'Space Grotesk' }}>
                  📱 Reportar Contenedor
                </h3>
                <button className="btn btn-secondary btn-sm" onClick={() => setQrModalOpen(false)}><X size={16} /></button>
              </div>

              <div style={{
                background: '#ecfdf5', borderRadius: 12, padding: '16px', marginBottom: 20,
                border: '1px solid #a7f3d0', display: 'flex', gap: 12, alignItems: 'center',
              }}>
                <div style={{
                  width: 48, height: 48, borderRadius: 10,
                  background: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <QrCode size={24} color="#fff" />
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>{selectedContainer.codigo_qr}</div>
                  <div style={{ fontSize: 12, color: '#8a8a70' }}>Capacidad: {selectedContainer.capacidad}</div>
                  <div style={{ fontSize: 12 }}>
                    Estado actual: <span className={`badge ${selectedContainer.estado === 'Activo' ? 'badge-green' : 'badge-red'}`}>
                      {selectedContainer.estado}
                    </span>
                  </div>
                </div>
              </div>

              <div style={{
                background: '#fef3c7', borderRadius: 10, padding: '12px',
                fontSize: 13, color: '#92400e', marginBottom: 20, border: '1px solid #fcd34d',
              }}>
                <strong>🌱 +50 RutAyni</strong> por reportar el estado de este contenedor
              </div>

              <div style={{ marginBottom: 16 }}>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#8a8a70', display: 'block', marginBottom: 8 }}>
                  Estado actual del contenedor *
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                  {['Lleno', 'Medio', 'Activo'].map(estado => (
                    <button
                      key={estado}
                      onClick={() => setContainerReport({ ...containerReport, estado })}
                      style={{
                        padding: '10px 6px', borderRadius: 10, border: '2px solid',
                        borderColor: containerReport.estado === estado ? '#059669' : '#e5e7eb',
                        background: containerReport.estado === estado ? '#ecfdf5' : '#fff',
                        cursor: 'pointer', fontSize: 13, fontWeight: 600,
                        color: containerReport.estado === estado ? '#065f46' : '#6b7280',
                      }}
                    >
                      {estado === 'Lleno' ? '🔴' : estado === 'Medio' ? '🟡' : '🟢'} {estado}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setQrModalOpen(false)}>Cancelar</button>
                <button className="btn btn-primary" style={{ flex: 2 }} onClick={handleContainerReport}>
                  <Sparkles size={16} /> Reportar y ganar +50 🌱
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Recycle Modal */}
      {recycleModalOpen && selectedRecyclingPoint && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setRecycleModalOpen(false)}>
          <div className="modal">
            <div style={{ padding: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h3 style={{ fontWeight: 700, fontSize: 17, fontFamily: 'Space Grotesk' }}>
                  ♻️ Entregar Residuos
                </h3>
                <button className="btn btn-secondary btn-sm" onClick={() => setRecycleModalOpen(false)}><X size={16} /></button>
              </div>

              <div style={{ background: '#eff6ff', borderRadius: 12, padding: '14px', marginBottom: 20, border: '1px solid #bfdbfe' }}>
                <div style={{ fontWeight: 700, fontSize: 14, color: '#1e40af' }}>{selectedRecyclingPoint.nombre}</div>
                <div style={{ fontSize: 12, color: '#3b82f6', marginTop: 4 }}>
                  ⏰ {selectedRecyclingPoint.horario_atencion} · 📞 {selectedRecyclingPoint.telefono}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#8a8a70', display: 'block', marginBottom: 6 }}>
                    Material a entregar
                  </label>
                  <select className="input" value={recycleForm.materiales}
                    onChange={(e) => setRecycleForm({ ...recycleForm, materiales: e.target.value })}>
                    {['Botellas de Plástico (PET)', 'Cartón y Papel', 'Vidrio', 'Metales', 'Orgánico'].map(m => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#8a8a70', display: 'block', marginBottom: 6 }}>
                    Peso aproximado (kg)
                  </label>
                  <input className="input" type="number" min="0.1" step="0.1"
                    placeholder="Ej: 1.5"
                    value={recycleForm.peso_kg}
                    onChange={(e) => setRecycleForm({ ...recycleForm, peso_kg: e.target.value })} />
                  {recycleForm.peso_kg && (
                    <div style={{ fontSize: 12, color: '#059669', marginTop: 6, fontWeight: 600 }}>
                      🌱 Ganarás +{Math.floor(Number(recycleForm.peso_kg) * 100)} RutAyni
                    </div>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8, marginTop: 20 }}>
                <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setRecycleModalOpen(false)}>Cancelar</button>
                <button className="btn btn-primary" style={{ flex: 2 }}
                  disabled={!recycleForm.peso_kg || Number(recycleForm.peso_kg) <= 0}
                  onClick={handleRecycle}>
                  <Recycle size={16} /> Confirmar entrega
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {successModalOpen && successData && (
        <div className="modal-overlay">
          <div className="modal" style={{ textAlign: 'center', padding: '40px 32px' }}>
            <div style={{ fontSize: 64, marginBottom: 16 }}>🎉</div>
            <h3 style={{ fontWeight: 800, fontSize: 22, fontFamily: 'Space Grotesk', marginBottom: 8 }}>
              ¡Felicidades!
            </h3>
            <p style={{ color: '#8a8a70', marginBottom: 20 }}>{successData.message}</p>
            <div className="credits-badge" style={{ margin: '0 auto 24px', display: 'inline-flex' }}>
              <Sparkles size={20} />
              +{successData.credits} RutAyni
            </div>
            <button className="btn btn-primary" style={{ width: '100%' }}
              onClick={() => setSuccessModalOpen(false)}>
              ¡Genial!
            </button>
          </div>
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
