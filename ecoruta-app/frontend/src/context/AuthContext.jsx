import React, { createContext, useContext, useState, useCallback } from 'react'
import api from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token'))
  const [rol, setRol] = useState(() => localStorage.getItem('rol'))
  const [usuario, setUsuario] = useState(() => {
    const stored = localStorage.getItem('usuario')
    return stored ? JSON.parse(stored) : null
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const login = useCallback(async (rolSeleccionado, usuario_id) => {
    setLoading(true)
    setError(null)
    try {
      const res = await api.post('/auth/login', {
        rol: rolSeleccionado,
        usuario_id: usuario_id || `user_${Date.now()}`
      })
      const data = res.data
      localStorage.setItem('token', data.token)
      localStorage.setItem('rol', data.rol)
      localStorage.setItem('usuario_id', data.usuario_id)
      localStorage.setItem('usuario', JSON.stringify({ nombre: data.nombre, rol: data.rol, id: data.usuario_id }))
      setToken(data.token)
      setRol(data.rol)
      setUsuario({ nombre: data.nombre, rol: data.rol, id: data.usuario_id })
      return data
    } catch (err) {
      const msg = err.response?.data?.error || 'Error al conectar con el servidor'
      setError(msg)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const logout = useCallback(() => {
    localStorage.clear()
    setToken(null)
    setRol(null)
    setUsuario(null)
    setError(null)
  }, [])

  const isAuthenticated = Boolean(token && rol)

  return (
    <AuthContext.Provider value={{ token, rol, usuario, loading, error, isAuthenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
