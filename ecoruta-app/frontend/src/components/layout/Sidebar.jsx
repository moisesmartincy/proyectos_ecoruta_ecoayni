import React, { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import {
  Leaf, MapPin, Award, History, ShoppingBag,
  LayoutDashboard, Map, FileText, BarChart3, AlertTriangle, Download,
  Route, Truck, CheckSquare, List,
  LogOut, Menu, X, ChevronRight, Sparkles
} from 'lucide-react'

const NAV_CONFIG = {
  ciudadano: [
    { id: 'mapa', label: 'Mapa Interactivo', icon: MapPin },
    { id: 'tienda', label: 'Tienda de Canjes', icon: ShoppingBag },
    { id: 'historial', label: 'Mi Historial', icon: History },
  ],
  gamlp: [
    { id: 'dashboard', label: 'Panel Principal', icon: LayoutDashboard },
    { id: 'mapa', label: 'Mapa Control', icon: Map },
    { id: 'incidencias', label: 'Incidencias', icon: FileText },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'rutas', label: 'Rutas', icon: Route },
    { id: 'alertas', label: 'Alertas', icon: AlertTriangle },
    { id: 'simulacion', label: 'Simulación de Rutas', icon: Sparkles },
  ],
  lapazlimpia: [
    { id: 'rutas', label: 'Mapa de Rutas', icon: Route },
    { id: 'lista-rutas', label: 'Lista de Rutas', icon: List },
    { id: 'incidencias', label: 'Incidencias', icon: Truck },
    { id: 'atencion', label: 'Atención', icon: CheckSquare },
  ],
}

const ROL_COLORS = {
  ciudadano: { gradient: 'linear-gradient(180deg, #065f46 0%, #047857 50%, #059669 100%)', accent: '#6ee7b7' },
  gamlp: { gradient: 'linear-gradient(180deg, #1e3a5f 0%, #2563eb 50%, #3b82f6 100%)', accent: '#93c5fd' },
  lapazlimpia: { gradient: 'linear-gradient(180deg, #78350f 0%, #d97706 50%, #f59e0b 100%)', accent: '#fcd34d' },
}

const ROL_LABELS = {
  ciudadano: 'Ciudadano',
  gamlp: 'GAMLP Gestión',
  lapazlimpia: 'La Paz Limpia',
}

export default function Sidebar({ activeSection, onSectionChange, balance }) {
  const { rol, usuario, logout } = useAuth()
  const [collapsed, setCollapsed] = useState(false)

  const navItems = NAV_CONFIG[rol] || []
  const colors = ROL_COLORS[rol] || ROL_COLORS.ciudadano

  return (
    <aside
      className="sidebar"
      style={{
        width: collapsed ? 72 : 240,
        minHeight: '100vh',
        background: colors.gradient,
        display: 'flex',
        flexDirection: 'column',
        transition: 'width 0.3s ease',
        position: 'relative',
        zIndex: 10,
        flexShrink: 0,
        boxShadow: '4px 0 24px rgba(0,0,0,0.15)',
      }}
    >
      {/* Header */}
      <div style={{ padding: '20px 16px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'rgba(255,255,255,0.15)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
          }}>
            <Leaf size={20} color="#fff" />
          </div>
          {!collapsed && (
            <div style={{ overflow: 'hidden' }}>
              <div style={{
                color: '#fff', fontFamily: 'Space Grotesk',
                fontWeight: 700, fontSize: 15, whiteSpace: 'nowrap'
              }}>
                RutAyni
              </div>
              <div style={{ color: 'rgba(255,255,255,0.55)', fontSize: 10, marginTop: 1 }}>
                {ROL_LABELS[rol] || rol}
              </div>
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            style={{
              marginLeft: 'auto', background: 'rgba(255,255,255,0.1)',
              border: 'none', borderRadius: 8, padding: '5px',
              cursor: 'pointer', color: '#fff', display: 'flex',
              alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            }}
          >
            {collapsed ? <ChevronRight size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </div>

      {/* Balance (ciudadano only) */}
      {rol === 'ciudadano' && !collapsed && balance !== undefined && (
        <div style={{ padding: '12px 16px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          <div style={{
            background: 'rgba(255,255,255,0.12)',
            borderRadius: 12, padding: '12px 14px',
            border: '1px solid rgba(255,255,255,0.15)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
              <Sparkles size={13} color={colors.accent} />
              <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: 10, fontWeight: 600, letterSpacing: '0.05em' }}>
                RUTAYNI
              </span>
            </div>
            <div style={{
              color: '#fff', fontSize: 24, fontWeight: 800,
              fontFamily: 'Space Grotesk', lineHeight: 1,
            }}>
              {balance.toLocaleString()}
            </div>
            <div style={{ color: colors.accent, fontSize: 10, marginTop: 4 }}>
              ≈ Bs. {(balance * 0.1).toFixed(2)} valor
            </div>
          </div>
        </div>
      )}

      {/* Nav Items */}
      <nav style={{ flex: 1, padding: '12px 10px', display: 'flex', flexDirection: 'column', gap: 2 }}>
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = activeSection === item.id
          return (
            <button
              key={item.id}
              id={`sidebar-${item.id}`}
              className={`sidebar-nav-item ${isActive ? 'active' : ''}`}
              onClick={() => onSectionChange(item.id)}
              title={collapsed ? item.label : undefined}
              style={{ justifyContent: collapsed ? 'center' : 'flex-start' }}
            >
              <Icon size={18} style={{ flexShrink: 0 }} />
              {!collapsed && <span>{item.label}</span>}
              {!collapsed && isActive && (
                <div style={{
                  marginLeft: 'auto', width: 6, height: 6, borderRadius: '50%',
                  background: colors.accent,
                }} />
              )}
            </button>
          )
        })}
      </nav>

      {/* User info & Logout */}
      <div style={{ padding: '12px 10px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
        {!collapsed && (
          <div style={{
            padding: '10px 12px', marginBottom: 8,
            background: 'rgba(255,255,255,0.08)',
            borderRadius: 10,
          }}>
            <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: 10, marginBottom: 2 }}>
              Conectado como
            </div>
            <div style={{ color: '#fff', fontSize: 13, fontWeight: 600, truncate: true }}>
              {usuario?.nombre || 'Usuario'}
            </div>
          </div>
        )}
        <button
          id="btn-logout"
          className="sidebar-nav-item"
          onClick={logout}
          style={{ justifyContent: collapsed ? 'center' : 'flex-start' }}
          title={collapsed ? 'Cerrar sesión' : undefined}
        >
          <LogOut size={17} />
          {!collapsed && <span>Cerrar Sesión</span>}
        </button>
      </div>
    </aside>
  )
}
