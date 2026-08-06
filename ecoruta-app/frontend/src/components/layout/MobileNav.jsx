import React from 'react'
import { MapPin, ShoppingBag, History, LayoutDashboard, Map, FileText, BarChart3, AlertTriangle, Route, Truck, CheckSquare, List, LogOut } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

const NAV_CONFIG = {
  ciudadano: [
    { id: 'mapa', label: 'Mapa', icon: MapPin },
    { id: 'tienda', label: 'Tienda', icon: ShoppingBag },
    { id: 'historial', label: 'Historial', icon: History },
  ],
  gamlp: [
    { id: 'dashboard', label: 'Panel', icon: LayoutDashboard },
    { id: 'mapa', label: 'Mapa', icon: Map },
    { id: 'incidencias', label: 'Reportes', icon: FileText },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'rutas', label: 'Rutas', icon: Route },
  ],
  lapazlimpia: [
    { id: 'rutas', label: 'Rutas', icon: Route },
    { id: 'incidencias', label: 'Incidencias', icon: Truck },
    { id: 'atencion', label: 'Atender', icon: CheckSquare },
    { id: 'lista-rutas', label: 'Lista', icon: List },
  ],
}

export default function MobileNav({ activeSection, onSectionChange }) {
  const { rol, logout } = useAuth()
  const items = NAV_CONFIG[rol] || []

  return (
    <nav className="mobile-nav" id="mobile-nav">
      {items.map((item) => {
        const Icon = item.icon
        const isActive = activeSection === item.id
        return (
          <button
            key={item.id}
            id={`mobile-nav-${item.id}`}
            className={`mobile-nav-btn ${isActive ? 'active' : ''}`}
            onClick={() => onSectionChange(item.id)}
          >
            <Icon size={20} />
            <span>{item.label}</span>
          </button>
        )
      })}
      <button
        id="mobile-nav-logout"
        className="mobile-nav-btn"
        onClick={logout}
        style={{ color: '#ef4444' }}
      >
        <LogOut size={20} />
        <span>Salir</span>
      </button>
    </nav>
  )
}
