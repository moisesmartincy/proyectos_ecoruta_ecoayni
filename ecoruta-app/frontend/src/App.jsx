import React, { useState, useEffect } from 'react'
import { AuthProvider, useAuth } from './context/AuthContext'
import LoginPage from './modules/auth/LoginPage'
import Sidebar from './components/layout/Sidebar'
import MobileNav from './components/layout/MobileNav'
import CiudadanoModule from './modules/ciudadano/CiudadanoModule'
import GamlpModule from './modules/gamlp/GamlpModule'
import OperativoModule from './modules/operativo/OperativoModule'
import api from './api/client'

// ─── Default sections per role ───────────────────────────────────────────────
const DEFAULT_SECTION = {
  ciudadano: 'mapa',
  gamlp: 'dashboard',
  lapazlimpia: 'rutas',
}

// ─── Top Bar ─────────────────────────────────────────────────────────────────
function TopBar({ activeSection, balance }) {
  const { rol, usuario } = useAuth()

  const sectionLabels = {
    mapa: '🗺️ Mapa Interactivo',
    tienda: '🛍️ Tienda de Canjes',
    historial: '📊 Mi Historial',
    dashboard: '📋 Panel Principal',
    incidencias: '⚠️ Incidencias',
    analytics: '📈 Analytics',
    rutas: '🛣️ Rutas',
    alertas: '🔔 Alertas',
    'lista-rutas': '📋 Lista de Rutas',
    atencion: '✅ Atención',
    simulacion: '🚚 Simulación de Rutas',
  }

  return (
    <header style={{
      height: 56, borderBottom: '1px solid #e8e8e0',
      display: 'flex', alignItems: 'center',
      padding: '0 20px', gap: 12,
      background: '#fff',
      flexShrink: 0,
    }}>
      <div style={{ flex: 1, fontWeight: 600, fontSize: 15, color: '#1a1a16' }}>
        {sectionLabels[activeSection] || activeSection}
      </div>

      {rol === 'ciudadano' && balance !== undefined && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 6,
          background: 'linear-gradient(135deg, #ecfdf5, #d1fae5)',
          border: '1px solid #a7f3d0',
          borderRadius: 20, padding: '5px 14px',
          fontSize: 13, fontWeight: 700, color: '#065f46',
        }}>
          🌱 {balance?.toLocaleString() || 0}
        </div>
      )}

      <div style={{
        display: 'flex', alignItems: 'center', gap: 8,
        padding: '6px 12px', borderRadius: 20,
        background: '#f5f5f0',
      }}>
        <div style={{
          width: 28, height: 28, borderRadius: '50%',
          background: rol === 'ciudadano' ? '#059669' : rol === 'gamlp' ? '#2563eb' : '#d97706',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: '#fff', fontSize: 12, fontWeight: 700,
        }}>
          {(usuario?.nombre || 'U')[0].toUpperCase()}
        </div>
        <div>
          <div style={{ fontSize: 12, fontWeight: 600, color: '#1a1a16', lineHeight: 1.2 }}>
            {usuario?.nombre || 'Usuario'}
          </div>
          <div style={{ fontSize: 10, color: '#8a8a70' }}>
            {rol === 'ciudadano' ? 'Ciudadano' : rol === 'gamlp' ? 'Gestión Municipal' : 'Operativo'}
          </div>
        </div>
      </div>
    </header>
  )
}

// ─── Main App Shell ───────────────────────────────────────────────────────────
function AppShell() {
  const { isAuthenticated, rol } = useAuth()
  const [activeSection, setActiveSection] = useState(DEFAULT_SECTION[rol] || 'mapa')
  const [balance, setBalance] = useState(0)

  // Reset section when role changes
  useEffect(() => {
    if (rol) setActiveSection(DEFAULT_SECTION[rol] || 'mapa')
  }, [rol])

  // Fetch balance for ciudadano
  useEffect(() => {
    if (rol !== 'ciudadano') return
    const fetchBalance = async () => {
      try {
        const res = await api.get('/api/citizen/profile')
        setBalance(res.data.balance || 0)
      } catch {}
    }
    fetchBalance()
  }, [rol])

  if (!isAuthenticated) return <LoginPage />

  return (
    <div style={{
      display: 'flex',
      height: '100vh',
      overflow: 'hidden',
      background: '#f5f5f0',
    }}>
      {/* Sidebar - desktop only (hidden on mobile via CSS) */}
      <Sidebar
        activeSection={activeSection}
        onSectionChange={setActiveSection}
        balance={balance}
      />

      {/* Main content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>
        <TopBar activeSection={activeSection} balance={balance} />

        <main
          className="main-content"
          style={{ flex: 1, overflow: 'hidden', position: 'relative' }}
        >
          {rol === 'ciudadano' && (
            <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              {/* Tab bar for ciudadano */}
              <div style={{ padding: '10px 16px', borderBottom: '1px solid #e8e8e0', background: '#fff' }}>
                <div className="tab-bar" style={{ maxWidth: 400 }}>
                  {[
                    { id: 'mapa', label: '🗺️ Mapa', icon: null },
                    { id: 'tienda', label: '🛍️ Tienda', icon: null },
                    { id: 'historial', label: '📊 Historial', icon: null },
                    { id: 'chatbot', label: '🤖 IA Chat', icon: null },
                  ].map(tab => (
                    <button
                      key={tab.id}
                      id={`tab-${tab.id}`}
                      className={`tab-btn ${activeSection === tab.id ? 'active' : ''}`}
                      onClick={() => setActiveSection(tab.id)}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>
              <div style={{ flex: 1, overflow: 'hidden' }}>
                <CiudadanoModule
                  activeTab={activeSection}
                  onTabChange={setActiveSection}
                  balance={balance}
                  setBalance={setBalance}
                />
              </div>
            </div>
          )}

          {rol === 'gamlp' && (
            <div style={{ height: '100%', overflow: 'hidden' }}>
              <GamlpModule activeSection={activeSection} />
            </div>
          )}

          {rol === 'lapazlimpia' && (
            <div style={{ height: '100%', overflow: 'hidden' }}>
              <OperativoModule activeSection={activeSection} />
            </div>
          )}
        </main>

        {/* Mobile Navigation */}
        <MobileNav activeSection={activeSection} onSectionChange={setActiveSection} />
      </div>
    </div>
  )
}

// ─── Root with Providers ──────────────────────────────────────────────────────
export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  )
}
