import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { MapContainer, TileLayer, Polyline, CircleMarker, Popup } from 'react-leaflet';

const API_BASE = 'http://localhost:5000';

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

export default function CiudadanoModule({ token, usuario_id }) {
  const [activeTab, setActiveTab] = useState('mapa');
  const [rutas, setRutas] = useState([]);
  const [selectedRuta, setSelectedRuta] = useState(null);
  const [ecocreditos, setEcocreditos] = useState(0);
  const [reportes, setReportes] = useState([]);
  const [formData, setFormData] = useState({
    latitud: '',
    longitud: '',
    direccion_texto: '',
    id_tipo_problema: '1',
    comentarios_adicionales: '',
    foto_url: '',
  });
  const [loading, setLoading] = useState(false);
  const [filePreview, setFilePreview] = useState(null);

  useEffect(() => {
    fetchRutas();
    fetchEcocreditos();
    fetchReportes();
  }, [token]);

  const fetchRutas = async () => {
    try {
      const headers = { 'Authorization': `Bearer ${token}` };
      const res = await axios.get(`${API_BASE}/rutas`, { headers });
      const rutasArray = res.data.rutas || [];
      setRutas(rutasArray);
      if (rutasArray.length > 0) {
        const random = rutasArray[Math.floor(Math.random() * rutasArray.length)];
        setSelectedRuta(random);
      }
    } catch (error) {
      console.error('Error fetching rutas:', error);
    }
  };

  const fetchEcocreditos = async () => {
    try {
      const headers = { 'Authorization': `Bearer ${token}` };
      const res = await axios.get(`${API_BASE}/usuario/${usuario_id}/creditos`, { headers });
      setEcocreditos(res.data.creditos || 0);
    } catch (error) {
      console.error('Error fetching creditos:', error);
    }
  };

  const fetchReportes = async () => {
    try {
      const headers = { 'Authorization': `Bearer ${token}` };
      const res = await axios.get(`${API_BASE}/reportes?usuario_id=${usuario_id}`, { headers });
      setReportes(res.data.reportes || []);
    } catch (error) {
      console.error('Error fetching reportes:', error);
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      setFilePreview(URL.createObjectURL(file));
      
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result;
        
        try {
          const headers = { 'Authorization': `Bearer ${token}` };
          const res = await axios.post(`${API_BASE}/upload`, { image: base64 }, { headers });
          setFormData({
            ...formData,
            foto_url: res.data.url
          });
        } catch (error) {
          console.error('Error uploading image:', error);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    if (!formData.foto_url) {
      alert('Por favor sube una imagen');
      return;
    }

    setLoading(true);
    try {
      const headers = { 'Authorization': `Bearer ${token}` };
      await axios.post(`${API_BASE}/reportes`, {
        id_usuario: usuario_id,
        ...formData,
      }, { headers });
      
      alert('Reporte enviado exitosamente');
      setFormData({
        latitud: '',
        longitud: '',
        direccion_texto: '',
        id_tipo_problema: '1',
        comentarios_adicionales: '',
        foto_url: '',
      });
      setFilePreview(null);
      fetchReportes();
    } catch (error) {
      console.error('Error submitting report:', error);
      alert('Error al enviar reporte');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid #e5e7eb', paddingBottom: '12px' }}>
        <button
          onClick={() => setActiveTab('mapa')}
          style={{
            padding: '8px 16px',
            border: 'none',
            borderBottom: activeTab === 'mapa' ? '3px solid #059669' : 'none',
            backgroundColor: 'transparent',
            color: activeTab === 'mapa' ? '#059669' : '#999',
            fontWeight: activeTab === 'mapa' ? '600' : '400',
            cursor: 'pointer',
            fontSize: '14px',
          }}
        >
          Mapa de Rutas
        </button>
        <button
          onClick={() => setActiveTab('reporte')}
          style={{
            padding: '8px 16px',
            border: 'none',
            borderBottom: activeTab === 'reporte' ? '3px solid #059669' : 'none',
            backgroundColor: 'transparent',
            color: activeTab === 'reporte' ? '#059669' : '#999',
            fontWeight: activeTab === 'reporte' ? '600' : '400',
            cursor: 'pointer',
            fontSize: '14px',
          }}
        >
          Reportar Problema
        </button>
        <button
          onClick={() => setActiveTab('mis-reportes')}
          style={{
            padding: '8px 16px',
            border: 'none',
            borderBottom: activeTab === 'mis-reportes' ? '3px solid #059669' : 'none',
            backgroundColor: 'transparent',
            color: activeTab === 'mis-reportes' ? '#059669' : '#999',
            fontWeight: activeTab === 'mis-reportes' ? '600' : '400',
            cursor: 'pointer',
            fontSize: '14px',
          }}
        >
          Mis Reportes ({reportes.length})
        </button>
      </div>

      <div style={{ display: 'flex', gap: '12px', marginBottom: '12px' }}>
        <div style={{
          backgroundColor: 'white',
          padding: '12px 16px',
          borderRadius: '8px',
          border: '1px solid #e5e7eb',
          flex: 1,
        }}>
          <div style={{ fontSize: '12px', color: '#999', marginBottom: '4px' }}>EcoCréditos</div>
          <div style={{ fontSize: '24px', fontWeight: '700', color: '#059669' }}>{ecocreditos}</div>
        </div>
      </div>

      {activeTab === 'mapa' && (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          height: '600px',
        }}>
          <div style={{
            flex: 1,
            borderRadius: '12px',
            overflow: 'hidden',
            border: '1px solid #e5e7eb',
          }}>
            {selectedRuta && (
              <MapContainer
                center={[selectedRuta.origen_lat, selectedRuta.origen_lng]}
                zoom={13}
                scrollWheelZoom={true}
                zoomControl={true}
                style={{ width: '100%', height: '100%' }}
              >
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                
                {rutas.map(ruta => {
                  const path = buildRoutePath(ruta);
                  const isSelected = selectedRuta?.id_ruta === ruta.id_ruta;
                  const color = isSelected ? '#059669' : '#10b981';

                  return (
                    <div key={`route-${ruta.id_ruta}`}>
                      <Polyline
                        positions={path}
                        pathOptions={{
                          color,
                          weight: isSelected ? 5 : 3,
                          opacity: isSelected ? 1 : 0.6,
                        }}
                        eventHandlers={{ click: () => setSelectedRuta(ruta) }}
                      >
                        <Popup>
                          <div style={{ minWidth: 180, fontSize: 11 }}>
                            <div style={{ fontWeight: 700, marginBottom: 4 }}>{ruta.nombre}</div>
                            <div style={{ color: '#666', fontSize: 10 }}>
                              {formatTime(ruta.hora_inicio)} - {formatTime(ruta.hora_fin)}
                            </div>
                          </div>
                        </Popup>
                      </Polyline>

                      <CircleMarker
                        center={[ruta.origen_lat, ruta.origen_lng]}
                        radius={isSelected ? 7 : 5}
                        fillColor="#059669"
                        fillOpacity={0.9}
                        color="white"
                        weight={2}
                        eventHandlers={{ click: () => setSelectedRuta(ruta) }}
                      />

                      <CircleMarker
                        center={[ruta.destino_lat, ruta.destino_lng]}
                        radius={isSelected ? 7 : 5}
                        fillColor="#dc2626"
                        fillOpacity={0.9}
                        color="white"
                        weight={2}
                        eventHandlers={{ click: () => setSelectedRuta(ruta) }}
                      />
                    </div>
                  );
                })}
              </MapContainer>
            )}
          </div>

          {selectedRuta && (
            <div style={{
              backgroundColor: 'white',
              padding: '16px',
              borderRadius: '8px',
              border: '1px solid #e5e7eb',
            }}>
              <h3 style={{ fontSize: '14px', fontWeight: '700', color: '#1f2937', marginBottom: '8px' }}>
                {selectedRuta.nombre}
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '12px', color: '#666' }}>
                <div>Horario: {formatTime(selectedRuta.hora_inicio)} - {formatTime(selectedRuta.hora_fin)}</div>
                <div>Contenedores: {selectedRuta.num_contenedores}</div>
                <div>Distancia: {selectedRuta.distancia_km} km</div>
                {selectedRuta.dias_semana && <div>Días: {selectedRuta.dias_semana}</div>}
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'reporte' && (
        <form onSubmit={handleReportSubmit} style={{
          backgroundColor: 'white',
          padding: '20px',
          borderRadius: '8px',
          border: '1px solid #e5e7eb',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
        }}>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', marginBottom: '4px' }}>
              Dirección
            </label>
            <input
              type="text"
              value={formData.direccion_texto}
              onChange={(e) => setFormData({ ...formData, direccion_texto: e.target.value })}
              placeholder="Calle y número"
              required
              style={{
                width: '100%',
                padding: '8px',
                border: '1px solid #d1d5db',
                borderRadius: '6px',
                fontSize: '14px',
              }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', marginBottom: '4px' }}>
                Latitud
              </label>
              <input
                type="number"
                step="0.0001"
                value={formData.latitud}
                onChange={(e) => setFormData({ ...formData, latitud: e.target.value })}
                placeholder="-16.5"
                required
                style={{
                  width: '100%',
                  padding: '8px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontSize: '14px',
                }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', marginBottom: '4px' }}>
                Longitud
              </label>
              <input
                type="number"
                step="0.0001"
                value={formData.longitud}
                onChange={(e) => setFormData({ ...formData, longitud: e.target.value })}
                placeholder="-68.13"
                required
                style={{
                  width: '100%',
                  padding: '8px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontSize: '14px',
                }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', marginBottom: '4px' }}>
              Tipo de Problema
            </label>
            <select
              value={formData.id_tipo_problema}
              onChange={(e) => setFormData({ ...formData, id_tipo_problema: e.target.value })}
              style={{
                width: '100%',
                padding: '8px',
                border: '1px solid #d1d5db',
                borderRadius: '6px',
                fontSize: '14px',
              }}
            >
              <option value="1">Contenedor Lleno</option>
              <option value="2">Basura Fuera del Contenedor</option>
              <option value="3">Otro</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', marginBottom: '4px' }}>
              Foto
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              required
              style={{
                width: '100%',
                padding: '8px',
                border: '1px solid #d1d5db',
                borderRadius: '6px',
                fontSize: '14px',
              }}
            />
            {filePreview && (
              <img
                src={filePreview}
                alt="preview"
                style={{
                  maxWidth: '200px',
                  marginTop: '8px',
                  borderRadius: '6px',
                }}
              />
            )}
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', marginBottom: '4px' }}>
              Comentarios Adicionales
            </label>
            <textarea
              value={formData.comentarios_adicionales}
              onChange={(e) => setFormData({ ...formData, comentarios_adicionales: e.target.value })}
              placeholder="Describe el problema..."
              style={{
                width: '100%',
                padding: '8px',
                border: '1px solid #d1d5db',
                borderRadius: '6px',
                fontSize: '14px',
                minHeight: '80px',
              }}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              padding: '10px 20px',
              backgroundColor: loading ? '#ccc' : '#059669',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              fontWeight: '600',
              cursor: loading ? 'not-allowed' : 'pointer',
              fontSize: '14px',
            }}
          >
            {loading ? 'Enviando...' : 'Enviar Reporte'}
          </button>
        </form>
      )}

      {activeTab === 'mis-reportes' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {reportes.length === 0 ? (
            <div style={{ textAlign: 'center', color: '#999', padding: '32px' }}>
              No hay reportes aún
            </div>
          ) : (
            reportes.map(reporte => (
              <div
                key={reporte.id_reporte}
                style={{
                  backgroundColor: 'white',
                  padding: '16px',
                  borderRadius: '8px',
                  border: '1px solid #e5e7eb',
                  borderLeft: `4px solid ${reporte.prioridad === 'alta' ? '#dc2626' : '#fbbf24'}`,
                }}
              >
                <div style={{ fontWeight: '700', color: '#1f2937', marginBottom: '8px' }}>
                  {reporte.direccion_texto}
                </div>
                <div style={{ fontSize: '12px', color: '#666', marginBottom: '8px' }}>
                  {reporte.comentarios_adicionales}
                </div>
                <div style={{ display: 'flex', gap: '16px', fontSize: '12px', color: '#999' }}>
                  <span>Prioridad: <strong>{reporte.prioridad}</strong></span>
                  <span>Estado: <strong>{reporte.id_estado === 1 ? 'Pendiente' : 'Revisión'}</strong></span>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
