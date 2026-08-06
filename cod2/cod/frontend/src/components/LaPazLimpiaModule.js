import React, { useState, useEffect } from 'react';
import axios from 'axios';
import MapViewComponent from './MapViewComponent';

const LaPazLimpiaModule = ({ token, usuario_id }) => {
  const [tab, setTab] = useState('mapa');
  const [incidencias, setIncidencias] = useState([]);
  const [rutas, setRutas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [selectedRuta, setSelectedRuta] = useState(null);
  const [filtroEstado, setFiltroEstado] = useState('todas');
  const [formData, setFormData] = useState({
    reporte_id: '',
    observaciones: ''
  });

  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    cargarIncidencias();
    cargarRutas();
  }, []);

  const cargarIncidencias = () => {
    setLoading(true);
    axios.get('http://localhost:5000/lapazlimpia/incidencias', { headers })
      .then(res => setIncidencias(res.data.incidencias || []))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  };

  const cargarRutas = () => {
    axios.get('http://localhost:5000/api/rutas', { headers })
      .then(res => setRutas(res.data.rutas || []))
      .catch(err => console.error('Error cargando rutas:', err));
  };

  const actualizarEstado = async (id, nuevoEstado) => {
    try {
      await axios.put(`http://localhost:5000/lapazlimpia/actualizar/${id}`, 
        { estado: nuevoEstado }, 
        { headers }
      );
      setMensaje(`Estado actualizado a ${nuevoEstado}`);
      cargarIncidencias();
      setTimeout(() => setMensaje(''), 3000);
    } catch (err) {
      setMensaje('Error al actualizar estado');
      console.error(err);
    }
  };

  const registrarAtencion = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await axios.post('http://localhost:5000/lapazlimpia/registrar-atencion',
        formData,
        { headers }
      );
      setMensaje('Atención registrada correctamente');
      setFormData({ reporte_id: '', observaciones: '' });
      cargarIncidencias();
      setTimeout(() => setMensaje(''), 3000);
    } catch (err) {
      setMensaje('Error al registrar atención');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getEstadosSiguientes = (estado) => {
    const flujo = {
      'Reportado': ['En revisión'],
      'En revisión': ['Priorizado'],
      'Priorizado': ['Atendido'],
      'Atendido': []
    };
    return flujo[estado] || [];
  };

  const rutasFiltradas = rutas.filter(r => {
    if (filtroEstado === 'todas') return true;
    return r.estado_ruta === filtroEstado;
  });

  return (
    <div className="lapazlimpia-module">
      <div className="module-tabs">
        <button 
          className={`tab-btn ${tab === 'mapa' ? 'active' : ''}`}
          onClick={() => setTab('mapa')}
        >
          Rutas en Mapa
        </button>
        <button 
          className={`tab-btn ${tab === 'incidencias' ? 'active' : ''}`}
          onClick={() => setTab('incidencias')}
        >
          Incidencias ({incidencias.length})
        </button>
        <button 
          className={`tab-btn ${tab === 'registrar' ? 'active' : ''}`}
          onClick={() => setTab('registrar')}
        >
          Registrar Atención
        </button>
      </div>

      <div className="tab-content">
        {tab === 'mapa' && (
          <div className="mapa-container">
            <div className="mapa-header">
              <h2>Rutas de Recolección</h2>
              <div className="mapa-filtros">
                <select 
                  value={filtroEstado} 
                  onChange={(e) => setFiltroEstado(e.target.value)}
                  className="filtro-select"
                >
                  <option value="todas">Todas las rutas</option>
                  <option value="activa">Rutas Activas</option>
                  <option value="inactiva">Rutas Inactivas</option>
                </select>
              </div>
            </div>
            
            <div className="mapa-grid">
              <div className="mapa-map">
                {rutasFiltradas.length > 0 ? (
                  <MapViewComponent 
                    rutas={rutasFiltradas}
                    selectedRoute={selectedRuta}
                    onRouteClick={setSelectedRuta}
                  />
                ) : (
                  <div className="mapa-empty">
                    <p>No hay rutas para mostrar</p>
                  </div>
                )}
              </div>
              
              <div className="mapa-info">
                {selectedRuta ? (
                  <div className="ruta-detalle">
                    <div className="detalle-header">
                      <h3>{selectedRuta.nombre}</h3>
                      <span className={`badge badge-${selectedRuta.estado_ruta}`}>
                        {selectedRuta.estado_ruta === 'activa' ? 'ACTIVA' : 'INACTIVA'}
                      </span>
                    </div>
                    {selectedRuta.descripcion && (
                      <p className="detalle-desc">{selectedRuta.descripcion}</p>
                    )}
                    <div className="detalle-grid">
                      <div className="detalle-item">
                        <span className="detalle-label">Horario</span>
                        <span className="detalle-valor">
                          {selectedRuta.hora_inicio?.substring(0, 5)} - {selectedRuta.hora_fin?.substring(0, 5)}
                        </span>
                      </div>
                      <div className="detalle-item">
                        <span className="detalle-label">Contenedores</span>
                        <span className="detalle-valor">{selectedRuta.num_contenedores}</span>
                      </div>
                      <div className="detalle-item">
                        <span className="detalle-label">Distancia</span>
                        <span className="detalle-valor">{selectedRuta.distancia_km} km</span>
                      </div>
                      <div className="detalle-item">
                        <span className="detalle-label">Días</span>
                        <span className="detalle-valor">{selectedRuta.dias_semana || '-'}</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="ruta-empty">
                    <p>Selecciona una ruta en el mapa para ver detalles</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {tab === 'incidencias' && (
          <div>
            <h2>Incidencias Priorizadas para Atención</h2>
            {mensaje && (
              <div className={`alert ${mensaje.includes('Error') ? 'alert-error' : 'alert-success'}`}>
                {mensaje}
              </div>
            )}
            
            <button onClick={cargarIncidencias} style={{ marginBottom: '20px' }}>Actualizar</button>

            {loading ? (
              <div className="loading">
                <div className="spinner"></div>
                Cargando incidencias...
              </div>
            ) : (
              <div>
                {incidencias.length === 0 ? (
                  <div className="alert alert-info">No hay incidencias asignadas</div>
                ) : (
                  <div className="grid">
                    {incidencias.map((inc, idx) => (
                      <div key={inc.id} className={`card status-${inc.estado.toLowerCase()}`}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                          <div>
                            <h3>#{idx + 1} - {inc.tipo}</h3>
                            <p><strong>Estado:</strong> <span className="badge badge-estado">{inc.estado}</span></p>
                            <p><strong>Descripción:</strong> {inc.descripcion || 'N/A'}</p>
                            <p><strong>Ubicación:</strong> ({inc.ubicacion.lat.toFixed(4)}, {inc.ubicacion.lng.toFixed(4)})</p>
                            <p><strong>Reportante:</strong> {inc.ciudadano_id}</p>
                            <p><strong>Fecha:</strong> {new Date(inc.fecha).toLocaleDateString()}</p>
                          </div>
                        </div>

                        <div style={{ marginTop: '15px', borderTop: '1px solid #eee', paddingTop: '15px' }}>
                          <p style={{ fontSize: '12px', color: '#999', marginBottom: '10px' }}>Acciones:</p>
                          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                            {getEstadosSiguientes(inc.estado).map(estado => (
                              <button
                                key={estado}
                                onClick={() => actualizarEstado(inc.id, estado)}
                                style={{ 
                                  fontSize: '12px', 
                                  padding: '8px 12px',
                                  background: '#2196f3'
                                }}
                              >
                                → {estado}
                              </button>
                            ))}
                            {inc.estado === 'Priorizado' && (
                              <button
                                onClick={() => actualizarEstado(inc.id, 'Atendido')}
                                style={{ 
                                  fontSize: '12px', 
                                  padding: '8px 12px',
                                  background: '#4caf50'
                                }}
                              >
                                ✓ Atendido
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {tab === 'registrar' && (
          <div className="form-container">
            <h2>Registrar Atención Realizada</h2>
            {mensaje && (
              <div className={`alert ${mensaje.includes('Error') ? 'alert-error' : 'alert-success'}`}>
                {mensaje}
              </div>
            )}

            <form onSubmit={registrarAtencion}>
              <div className="form-group">
                <label>ID del Reporte a Atender</label>
                <input 
                  type="number"
                  placeholder="Ej: 1, 2, 3..."
                  value={formData.reporte_id}
                  onChange={(e) => setFormData({ ...formData, reporte_id: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Observaciones de la Atención</label>
                <textarea 
                  placeholder="Describe qué se hizo, materiales utilizados, etc..."
                  value={formData.observaciones}
                  onChange={(e) => setFormData({ ...formData, observaciones: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Equipo de Trabajo</label>
                <input 
                  type="text"
                  readOnly
                  value={usuario_id}
                  placeholder="Tu ID"
                />
              </div>

              <button type="submit" disabled={loading}>
                {loading ? 'Registrando...' : 'Registrar Atención'}
              </button>
            </form>

            <div style={{ marginTop: '30px', padding: '20px', background: '#f0f7ff', borderRadius: '8px' }}>
              <h3 style={{ color: '#1976d2' }}>Pasos para Atender</h3>
              <ol style={{ color: '#333', fontSize: '14px', lineHeight: '1.8' }}>
                <li>Selecciona el reporte de la incidencia asignada</li>
                <li>Dirígete al punto exacto usando la ubicación registrada</li>
                <li>Realiza la limpieza o intervención necesaria</li>
                <li>Documenta el trabajo realizado en "Observaciones"</li>
                <li>Registra la atención completada en el sistema</li>
              </ol>
              <p style={{ marginTop: '10px', fontSize: '13px', color: '#1976d2' }}>
                Una vez registrada, el ciudadano recibirá EcoCréditos como confirmación
              </p>
            </div>
          </div>
        )}
      </div>

      <style>{`
        .lapazlimpia-module {
          animation: fadeIn 0.3s ease-in;
        }

        .module-tabs {
          display: flex;
          gap: 10px;
          margin-bottom: 20px;
          flex-wrap: wrap;
        }

        .tab-btn {
          background: var(--color-natural-bg, white);
          border: 2px solid #d4d4d0;
          padding: 10px 16px;
          border-radius: 6px;
          cursor: pointer;
          font-size: 14px;
          font-weight: 500;
          color: var(--color-natural-dark, #333);
          transition: all 0.2s ease;
          font-family: var(--font-sans, system-ui);
        }

        .tab-btn:hover {
          border-color: #059669;
          color: #059669;
        }

        .tab-btn.active {
          background: #059669;
          color: white;
          border-color: #059669;
        }

        .mapa-container {
          display: flex;
          flex-direction: column;
          height: 100%;
          gap: 20px;
        }

        .mapa-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 10px;
        }

        .mapa-header h2 {
          margin: 0;
          color: var(--color-natural-dark, #2d2d2a);
          font-family: var(--font-display, sans-serif);
        }

        .mapa-filtros {
          display: flex;
          gap: 10px;
        }

        .filtro-select {
          padding: 8px 12px;
          border: 1px solid #d4d4d0;
          border-radius: 6px;
          background: white;
          font-size: 14px;
          cursor: pointer;
          font-family: var(--font-sans, system-ui);
        }

        .mapa-grid {
          display: grid;
          grid-template-columns: 1fr 300px;
          gap: 20px;
          flex: 1;
          min-height: 500px;
        }

        .mapa-map {
          border: 1px solid #d4d4d0;
          border-radius: 8px;
          overflow: hidden;
          background: #f5f5f0;
          min-height: 400px;
        }

        .mapa-empty {
          display: flex;
          align-items: center;
          justify-content: center;
          height: 100%;
          color: #8a8a70;
          font-size: 14px;
        }

        .mapa-info {
          border: 1px solid #d4d4d0;
          border-radius: 8px;
          padding: 20px;
          background: var(--color-natural-bg, #f5f5f0);
          overflow-y: auto;
        }

        .ruta-detalle {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .detalle-header {
          display: flex;
          justify-content: space-between;
          align-items: start;
          gap: 10px;
        }

        .detalle-header h3 {
          margin: 0;
          color: var(--color-natural-dark, #2d2d2a);
          font-size: 16px;
          font-weight: 600;
        }

        .badge-activa {
          background: #059669;
          color: white;
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 11px;
          font-weight: 600;
          white-space: nowrap;
        }

        .badge-inactiva {
          background: #9ca3af;
          color: white;
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 11px;
          font-weight: 600;
          white-space: nowrap;
        }

        .detalle-desc {
          font-size: 13px;
          color: #5a5a40;
          margin: 0;
          line-height: 1.5;
        }

        .detalle-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }

        .detalle-item {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .detalle-label {
          font-size: 11px;
          color: #8a8a70;
          text-transform: uppercase;
          font-weight: 600;
        }

        .detalle-valor {
          font-size: 14px;
          color: var(--color-natural-dark, #2d2d2a);
          font-weight: 500;
        }

        .ruta-empty {
          display: flex;
          align-items: center;
          justify-content: center;
          height: 100%;
          color: #8a8a70;
          font-size: 14px;
          min-height: 200px;
        }

        @media (max-width: 768px) {
          .mapa-grid {
            grid-template-columns: 1fr;
          }

          .mapa-header {
            flex-direction: column;
            align-items: flex-start;
            gap: 10px;
          }
        }
      `}</style>
    </div>
  );
};

export default LaPazLimpiaModule;
