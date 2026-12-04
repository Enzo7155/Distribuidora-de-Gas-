import { createContext, useContext, useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { api } from '../lib/api.js'
const Auth = createContext(null)
export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null)
  const [cargando, setCargando] = useState(Boolean(sessionStorage.getItem('gas-token')))
  function salir() { sessionStorage.removeItem('gas-token'); setUsuario(null) }
  useEffect(() => { if (sessionStorage.getItem('gas-token')) api('/auth/me').then(setUsuario).catch(salir).finally(() => setCargando(false)) }, [])
  async function ingresar(datos) {
    const respuesta = await api('/auth/login', { method: 'POST', body: JSON.stringify(datos) })
    sessionStorage.setItem('gas-token', respuesta.token); setUsuario(respuesta.usuario); return respuesta.usuario
  }
  return <Auth.Provider value={{ usuario, cargando, ingresar, salir }}>{children}</Auth.Provider>
}
export function useAuth() { return useContext(Auth) }
export function SoloAdmin({ children }) {
  const { usuario, cargando } = useAuth()
  if (cargando) return <p>Verificando sesión...</p>
  return usuario?.rol === 'ADMIN' ? children : <Navigate to="/login" replace />
}
