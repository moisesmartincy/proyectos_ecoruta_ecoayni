import React, { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { Leaf, Users, Building2, Truck, ChevronRight, AlertCircle, Loader2 } from 'lucide-react'

const ROLES = [
  {
    id: 'ciudadano',
    label: 'Ciudadano',
    subtitle: 'Gana RutAyni reciclando',
    icon: Users,
    color: '#059669',
    bg: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)',
    border: '#a7f3d0',
    accent: '#059669',
    perks: ['🗺️ Mapa interactivo', '♻️ Reportar contenedores', '🎁 Canjear premios'],
  },
  {
    id: 'gamlp',
    label: 'GAMLP',
    subtitle: 'Panel de gestión municipal',
    icon: Building2,
    color: '#3b82f6',
    bg: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
    border: '#93c5fd',
    accent: '#2563eb',
    perks: ['📊 Dashboard analítico', '🗺️ Control de incidencias', '📄 Reportes PDF'],
  },
  {
    id: 'lapazlimpia',
    label: 'La Paz Limpia',
    subtitle: 'Módulo operativo de campo',
    icon: Truck,
    color: '#f59e0b',
    bg: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)',
    border: '#fcd34d',
    accent: '#d97706',
    perks: ['🚛 Rutas de recolección', '📍 Mapa de operaciones', '✅ Atención de reportes'],
  },
]

export default function LoginPage() {
  const { login, loading, error } = useAuth()
  const [selected, setSelected] = useState(null)
  const [userId, setUserId] = useState('')
  const [entering, setEntering] = useState(false)

  const handleQuickLogin = async (rolId) => {
    setSelected(rolId)
    await login(rolId, '')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!selected) return
    await login(selected, userId)
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      background: 'linear-gradient(135deg, #0a3d2e 0%, #065f46 30%, #047857 60%, #059669 100%)',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Background decorations */}
      <div style={{
        position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none'
      }}>
        <div style={{
          position: 'absolute', top: '-20%', right: '-10%',
          width: '600px', height: '600px', borderRadius: '50%',
          background: 'rgba(255,255,255,0.04)',
        }} />
        <div style={{
          position: 'absolute', bottom: '-15%', left: '-10%',
          width: '500px', height: '500px', borderRadius: '50%',
          background: 'rgba(255,255,255,0.03)',
        }} />
        <div style={{
          position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
          width: '800px', height: '800px', borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(16,185,129,0.12) 0%, transparent 70%)',
        }} />
        {/* Floating particles */}
        {[...Array(12)].map((_, i) => (
          <div key={i} style={{
            position: 'absolute',
            width: Math.random() * 6 + 2 + 'px',
            height: Math.random() * 6 + 2 + 'px',
            borderRadius: '50%',
            background: 'rgba(255,255,255,' + (Math.random() * 0.15 + 0.05) + ')',
            top: Math.random() * 100 + '%',
            left: Math.random() * 100 + '%',
            animation: `float ${Math.random() * 3 + 3}s ease-in-out ${Math.random() * 2}s infinite`,
          }} />
        ))}
      </div>

      {/* Left panel - Branding */}
      <div style={{
        display: 'none',
        width: '45%',
        padding: '60px 50px',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        zIndex: 1,
      }}
        className="left-panel-lg"
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 60 }}>
            <div style={{
              width: 48, height: 48, borderRadius: 14,
              background: 'rgba(255,255,255,0.15)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Leaf size={26} color="#fff" />
            </div>
            <div>
              <div style={{ color: '#fff', fontFamily: 'Space Grotesk', fontWeight: 700, fontSize: 20 }}>
                RutAyni
              </div>
              <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: 12 }}>La Paz · Bolivia</div>
            </div>
          </div>

          <h1 style={{
            color: '#fff', fontSize: 48, fontWeight: 800, lineHeight: 1.1,
            fontFamily: 'Space Grotesk', marginBottom: 20,
          }}>
            Ciudad más limpia,<br />
            <span style={{ color: '#6ee7b7' }}>futuro más verde</span>
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: 17, lineHeight: 1.7, marginBottom: 40 }}>
            Sistema inteligente de gestión de residuos urbanos. Recicla, reporta y gana recompensas mientras contribuyes a La Paz.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {[
              { icon: '🌱', text: 'Gana RutAyni por cada acción ecológica' },
              { icon: '🗺️', text: 'Mapa interactivo de contenedores y rutas' },
              { icon: '📊', text: 'Analytics en tiempo real para gestores' },
            ].map((item, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <span style={{ fontSize: 22 }}>{item.icon}</span>
                <span style={{ color: 'rgba(255,255,255,0.8)', fontSize: 15 }}>{item.text}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 12 }}>
          © 2024 RutAyni · GAMLP · Hackathon Edition
        </div>
      </div>

      {/* Right panel - Login Form */}
      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '32px 20px',
        position: 'relative',
        zIndex: 1,
      }}>
        <div style={{
          background: 'rgba(255,255,255,0.96)',
          backdropFilter: 'blur(20px)',
          borderRadius: 24,
          padding: '40px 36px',
          width: '100%',
          maxWidth: 460,
          boxShadow: '0 32px 80px rgba(0,0,0,0.35)',
          border: '1px solid rgba(255,255,255,0.8)',
        }} className="animate-fade-in">
          
          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
              <div style={{
                width: 56, height: 56, borderRadius: 16,
                background: 'linear-gradient(135deg, #059669, #10b981)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 4px 20px rgba(5,150,105,0.4)',
              }} className="animate-float">
                <Leaf size={28} color="#fff" />
              </div>
            </div>
            <h2 style={{
              fontSize: 26, fontWeight: 800, color: '#1a1a16',
              fontFamily: 'Space Grotesk', marginBottom: 6,
            }}>
              RutAyni
            </h2>
            <p style={{ color: '#8a8a70', fontSize: 14 }}>
              Selecciona tu rol para continuar
            </p>
          </div>

          {/* Error */}
          {error && (
            <div style={{
              background: '#fee2e2', color: '#dc2626', borderRadius: 10,
              padding: '12px 16px', marginBottom: 20, fontSize: 13,
              display: 'flex', alignItems: 'center', gap: 8,
              border: '1px solid #fecaca',
            }}>
              <AlertCircle size={16} />
              {error}
            </div>
          )}

          {/* Role Cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
            {ROLES.map((role) => {
              const Icon = role.icon
              const isSelected = selected === role.id
              return (
                <button
                  key={role.id}
                  id={`btn-role-${role.id}`}
                  onClick={() => setSelected(role.id)}
                  style={{
                    background: isSelected ? role.bg : '#fafaf8',
                    border: `2px solid ${isSelected ? role.border : 'transparent'}`,
                    borderRadius: 14,
                    padding: '14px 16px',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    textAlign: 'left',
                    outline: isSelected ? `3px solid ${role.color}22` : 'none',
                    transform: isSelected ? 'scale(1.01)' : 'scale(1)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div style={{
                      width: 42, height: 42, borderRadius: 10,
                      background: isSelected ? role.color : '#e8e8e0',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      transition: 'all 0.2s',
                      flexShrink: 0,
                    }}>
                      <Icon size={20} color={isSelected ? '#fff' : '#8a8a70'} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{
                        fontWeight: 700, fontSize: 14, color: '#1a1a16',
                        marginBottom: 2, fontFamily: 'Space Grotesk',
                      }}>
                        {role.label}
                      </div>
                      <div style={{ fontSize: 12, color: '#8a8a70' }}>
                        {role.subtitle}
                      </div>
                      {isSelected && (
                        <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
                          {role.perks.map((p, i) => (
                            <span key={i} style={{
                              fontSize: 10, background: 'rgba(255,255,255,0.8)',
                              borderRadius: 6, padding: '2px 8px', color: role.accent,
                              fontWeight: 600, border: `1px solid ${role.border}`,
                            }}>{p}</span>
                          ))}
                        </div>
                      )}
                    </div>
                    {isSelected && (
                      <ChevronRight size={18} color={role.color} style={{ flexShrink: 0 }} />
                    )}
                  </div>
                </button>
              )
            })}
          </div>

          {/* User ID field (optional) */}
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#8a8a70', marginBottom: 6 }}>
              ID de usuario (opcional)
            </label>
            <input
              id="input-user-id"
              className="input"
              type="text"
              placeholder="Se generará automáticamente"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              style={{ fontSize: 14 }}
            />
          </div>

          {/* Login Button */}
          <button
            id="btn-login-submit"
            className="btn btn-primary"
            style={{ width: '100%', fontSize: 15, padding: '13px' }}
            onClick={handleSubmit}
            disabled={!selected || loading}
          >
            {loading ? (
              <>
                <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} />
                Iniciando sesión...
              </>
            ) : (
              <>
                Ingresar al Sistema
                <ChevronRight size={18} />
              </>
            )}
          </button>

          {/* Quick access */}
          <div style={{ marginTop: 24, paddingTop: 20, borderTop: '1px solid #f0f0ea' }}>
            <p style={{ textAlign: 'center', fontSize: 12, color: '#b0b09a', marginBottom: 12 }}>
              Acceso rápido de demostración
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
              {ROLES.map((role) => (
                <button
                  key={role.id}
                  id={`btn-quick-${role.id}`}
                  onClick={() => handleQuickLogin(role.id)}
                  disabled={loading}
                  style={{
                    padding: '8px 4px',
                    borderRadius: 10,
                    border: `1.5px solid ${role.border}`,
                    background: role.bg,
                    color: role.accent,
                    fontSize: 11,
                    fontWeight: 700,
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    fontFamily: 'Space Grotesk',
                  }}
                >
                  {role.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @media (min-width: 900px) {
          .left-panel-lg { display: flex !important; }
        }
      `}</style>
    </div>
  )
}
