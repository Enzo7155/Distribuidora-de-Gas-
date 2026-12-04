import { createContext, useContext, useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { api, cerrarSesion } from '../lib/api.js'
const Auth = createContext(null)
export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null)
  const [cargando, setCargando] = useState(Boolean(sessionStorage.getItem('gas-token')))
  function salir() { cerrarSesion(); setUsuario(null) }
  useEffect(()=>{const expirar=()=>setUsuario(null);window.addEventListener('gas-sesion-expirada',expirar);return()=>window.removeEventListener('gas-sesion-expirada',expirar)},[])
  useEffect(() => { if (sessionStorage.getItem('gas-token')) api('/auth/me').then(setUsuario).catch(salir).finally(() => setCargando(false)) }, [])
  async function ingresar(datos) {
    const respuesta = await api('/auth/login', { method: 'POST', body: JSON.stringify(datos) })
    sessionStorage.setItem('gas-token', respuesta.token); if(respuesta.refreshToken)sessionStorage.setItem('gas-refresh',respuesta.refreshToken); setUsuario(respuesta.usuario); return respuesta.usuario
  }
  return <Auth.Provider value={{ usuario, cargando, ingresar, salir }}>{children}</Auth.Provider>
}
export function useAuth() { return useContext(Auth) }
export function SoloAdmin({ children }) {
  const { usuario, cargando } = useAuth()
  if (cargando) return <p>Verificando sesión...</p>
  return usuario?.rol === 'ADMIN' ? children : <Navigate to="/login" replace />
}

export function SoloPersonal({children}) {const {usuario,cargando}=useAuth();if(cargando)return <p>Verificando sesión...</p>;return ['ADMIN','VENDEDOR'].includes(usuario?.rol)?children:<Navigate to="/login" replace/>}
