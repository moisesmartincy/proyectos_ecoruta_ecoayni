import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';
import Navigation from './components/Navigation';
import CiudadanoModule from './components/CiudadanoModule';
import GamlpModule from './components/GamlpModule';
import LaPazLimpiaModule from './components/LaPazLimpiaModule';
import LoginForm from './components/LoginForm';
import { DashboardMapa, RutasList } from './components/GamlpRouteMap';

const API_BASE = 'http://localhost:5000';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [usuario_id, setUsuarioId] = useState(localStorage.getItem('usuario_id'));
  const [rol, setRol] = useState(localStorage.getItem('rol'));
  const [modulo_activo, setModuloActivo] = useState('ciudadano');

  const handleLogin = (datos) => {
    localStorage.setItem('token', datos.token);
    localStorage.setItem('usuario_id', datos.usuario_id);
    localStorage.setItem('rol', datos.rol);
    setToken(datos.token);
    setUsuarioId(datos.usuario_id);
    setRol(datos.rol);
    const modulo = datos.rol === 'ciudadano' ? 'ciudadano' : datos.rol === 'gamlp' ? 'gamlp' : 'lapazlimpia';
    setModuloActivo(modulo);
  };

  const handleLogout = () => {
    localStorage.clear();
    setToken(null);
    setUsuarioId(null);
    setRol(null);
    setModuloActivo('ciudadano');
  };

  if (!token) {
    return <LoginForm onLogin={handleLogin} />;
  }

  return (
    <div className="app">
      <Navigation 
        rol={rol} 
        usuario_id={usuario_id}
        modulo_activo={modulo_activo}
        onModuloChange={setModuloActivo}
        onLogout={handleLogout}
      />
      <main className="modulos-container">
        {rol === 'ciudadano' && modulo_activo === 'ciudadano' && (
          <CiudadanoModule token={token} usuario_id={usuario_id} />
        )}
        {rol === 'gamlp' && modulo_activo === 'gamlp' && (
          <GamlpModule token={token} usuario_id={usuario_id} />
        )}
        {rol === 'gamlp' && modulo_activo === 'rutas' && (
          <div className="gamlp-routes-container">
            <GamlpRouteMapTab token={token} usuario_id={usuario_id} />
          </div>
        )}
        {rol === 'lapazlimpia' && modulo_activo === 'lapazlimpia' && (
          <LaPazLimpiaModule token={token} usuario_id={usuario_id} />
        )}
      </main>
    </div>
  );
}

function GamlpRouteMapTab({ token, usuario_id }) {
  const [rutas, setRutas] = useState([]);
  const [reportes, setReportes] = useState([]);
  const [contenedores, setContenedores] = useState([]);
  const [selectedRuta, setSelectedRuta] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const headers = { 'Authorization': `Bearer ${token}` };
        const [rutasRes, reportesRes, contenedoresRes] = await Promise.all([
          axios.get(`${API_BASE}/rutas`, { headers }),
          axios.get(`${API_BASE}/reportes`, { headers }),
          axios.get(`${API_BASE}/contenedores`, { headers }),
        ]);
        setRutas(rutasRes.data.rutas || []);
        setReportes(reportesRes.data.reportes || []);
        setContenedores(contenedoresRes.data.contenedores || []);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [token]);

  if (loading) {
    return <div className="loading">Cargando...</div>;
  }

  return (
    <div className="gamlp-route-map-wrapper">
      <DashboardMapa 
        rutas={rutas}
        reportes={reportes}
        contenedores={contenedores}
        selectedRuta={selectedRuta}
        onRutaSelect={setSelectedRuta}
      />
    </div>
  );
}

export default App;
