import React, { useState, useEffect } from 'react';
import axios from 'axios';

const GamlpModule = ({ token, usuario_id }) => {
  const [tab, setTab] = useState('dashboard');
  const [reportes, setReportes] = useState([]);
  const [indicadores, setIndicadores] = useState({});
  const [zonas, setZonas] = useState([]);
  const [loading, setLoading] = useState(false);

  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = () => {
    setLoading(true);
    Promise.all([
      axios.get('http://localhost:5000/gamlp/dashboard', { headers }),
      axios.get('http://localhost:5000/gamlp/zonas-criticas', { headers }),
      axios.get('http://localhost:5000/gamlp/reportes', { headers })
    ]).then(([res1, res2, res3]) => {
      setIndicadores(res1.data.indicadores || {});
      setZonas(res2.data.zonas_criticas || []);
      setReportes(res3.data.reportes || []);
    }).catch(err => console.error(err))
    .finally(() => setLoading(false));
  };

  const priorizar = async (id) => {
    try {
      await axios.put(`http://localhost:5000/gamlp/priorizar/${id}`, {}, { headers });
      cargarDatos();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="gamlp-module">
      <div className="module-tabs">
        <button 
          className={`tab-btn ${tab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setTab('dashboard')}
        >
          Dashboard
        </button>
        <button 
          className={`tab-btn ${tab === 'reportes' ? 'active' : ''}`}
          onClick={() => setTab('reportes')}
        >
          Reportes
        </button>
        <button 
          className={`tab-btn ${tab === 'zonas' ? 'active' : ''}`}
          onClick={() => setTab('zonas')}
        >
          Zonas Críticas
        </button>
      </div>

      <div className="tab-content">
        {tab === 'dashboard' && (
          <div>
            <h2>Dashboard de Gestión</h2>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="label">Total de Reportes</div>
                <div className="number">{indicadores.total_reportes || 0}</div>
              </div>
              <div className="stat-card">
                <div className="label">Ciudadanos Participantes</div>
                <div className="number">{indicadores.participacion_ciudadana || 0}</div>
              </div>
              <div className="stat-card">
                <div className="label">Tiempo Promedio</div>
                <div className="number">{indicadores.tiempo_promedio_atencion || '-'}</div>
              </div>
            </div>

            <h3>Reportes por Estado</h3>
            <div className="stats-grid">
              {indicadores.por_estado && Object.entries(indicadores.por_estado).map(([estado, cantidad]) => (
                <div key={estado} className="stat-card">
                  <div className="label">{estado}</div>
                  <div className="number" style={{ fontSize: '24px' }}>{cantidad}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'reportes' && (
          <div>
            <h2>Gestión de Reportes</h2>
            <button onClick={cargarDatos} style={{ marginBottom: '20px' }}>Actualizar</button>
            
            {loading ? (
              <div className="loading">
                <div className="spinner"></div>
                Cargando reportes...
              </div>
            ) : (
              <div>
                {reportes.length === 0 ? (
                  <div className="alert alert-info">No hay reportes</div>
                ) : (
                  <div className="grid">
                    {reportes.map(r => (
                      <div key={r.id} className={`card status-${r.estado.toLowerCase()}`}>
                        <h3>{r.tipo}</h3>
                        <p><strong>Reportante:</strong> {r.ciudadano_id}</p>
                        <p><strong>Estado:</strong> <span className="badge badge-estado">{r.estado}</span></p>
                        <p><strong>Descripción:</strong> {r.descripcion || 'N/A'}</p>
                        <p><strong>Ubicación:</strong> ({r.ubicacion.lat.toFixed(4)}, {r.ubicacion.lng.toFixed(4)})</p>
                        <p><strong>Fecha:</strong> {new Date(r.fecha).toLocaleDateString()}</p>
                        
                        {r.estado === 'Reportado' && (
                          <button onClick={() => priorizar(r.id)} style={{ marginTop: '10px' }}>
                            Priorizar
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {tab === 'zonas' && (
          <div>
            <h2>Zonas Críticas - Concentración de Problemas</h2>
            {zonas.length === 0 ? (
              <div className="alert alert-info">Sin datos de zonas críticas</div>
            ) : (
              <div className="zone-list">
                {zonas.map((zona, idx) => (
                  <div key={idx} className="zone-card">
                    <div className="zone-rank">#{idx + 1}</div>
                    <div className="zone-info">
                      <strong>{zona[0]}</strong>
                      <p>{zona[1]} incidencias</p>
                    </div>
                    <div className="zone-bar">
                      <div 
                        style={{
                          width: `${(zona[1] / (zonas[0]?.[1] || 1)) * 100}%`,
                          height: '20px',
                          background: '#0ea655',
                          borderRadius: '2px'
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <style>{`
        .gamlp-module {
          animation: fadeIn 0.3s ease-in;
        }

        .module-tabs {
          display: flex;
          gap: 10px;
          margin-bottom: 20px;
          flex-wrap: wrap;
        }

        .tab-btn {
          background: white;
          border: 2px solid #ddd;
          padding: 10px 16px;
          border-radius: 4px;
          cursor: pointer;
          font-size: 14px;
          font-weight: 500;
          color: #333;
          transition: all 0.2s ease;
        }

        .tab-btn:hover {
          border-color: #0ea655;
          color: #0ea655;
        }

        .tab-btn.active {
          background: #0ea655;
          color: white;
          border-color: #0ea655;
        }

        .zone-list {
          display: flex;
          flex-direction: column;
          gap: 15px;
        }

        .zone-card {
          background: white;
          padding: 16px;
          border-radius: 8px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.1);
          display: flex;
          gap: 20px;
          align-items: center;
        }

        .zone-rank {
          background: #0ea655;
          color: white;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          flex-shrink: 0;
        }

        .zone-info {
          flex: 1;
        }

        .zone-info strong {
          display: block;
          color: #333;
          margin-bottom: 4px;
        }

        .zone-info p {
          color: #666;
          font-size: 13px;
          margin: 0;
        }

        .zone-bar {
          flex: 1;
          min-width: 200px;
        }
      `}</style>
    </div>
  );
};

export default GamlpModule;
