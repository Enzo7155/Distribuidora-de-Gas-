import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { beforeEach, afterEach, vi } from 'vitest'
import { productos } from '../data/productos.js'

function storage() {
  const data = new Map()
  return { get length() { return data.size }, key: i => [...data.keys()][i] ?? null,
    getItem: k => data.get(String(k)) ?? null,
    setItem: (k,v) => { data.set(String(k), String(v)) },
    removeItem: k => { data.delete(String(k)) }, clear: () => data.clear() }
}
// Aislamos el almacenamiento y las solicitudes HTTP de cada prueba.
export const catalogoAPI = productos.some(p => p.codigo === 'AC004') ? productos : [...productos, {...productos.find(p => p.codigo === 'AC003'), id:15, codigo:'AC004'}]
export const usuarioPrueba = { id: 1, nombre: 'Ana', correo: 'persona@gmail.com', rol: 'USER' }
const respuesta = (data, status=200) => ({ok:status>=200 && status<300,status,json:async()=>data})
beforeEach(() => {
  vi.stubGlobal('localStorage', storage())
  vi.stubGlobal('sessionStorage', storage())
  vi.stubGlobal('fetch', vi.fn(async (url, options={}) => {
    const path = new URL(String(url), 'http://localhost').pathname.replace(/^.*?\/api\/(?:v1\/)?/, '/')
    const method = options.method || 'GET'
    if(path === '/pedidos/seguimiento/EV-1024') return respuesta({codigo:'EV-1024',estado:'EN_CAMINO'})
    if(path === '/productos' && method === 'GET') return respuesta(catalogoAPI)
    if(/^\/productos\/\d+$/.test(path) && method === 'GET') {
      const p = catalogoAPI.find(p=>p.id===Number(path.split('/').pop()))
      return p ? respuesta(p) : respuesta({},404)
    }
    if(path === '/auth/login' && method === 'POST') return respuesta({token:'token-prueba',refreshToken:'refresh-prueba',usuario:usuarioPrueba})
    if(path === '/auth/registro' && method === 'POST') return respuesta({},201)
    if(path === '/auth/me' && method === 'GET') {
      const token = options.headers?.Authorization
      if(token === 'Bearer admin-prueba') return respuesta({...usuarioPrueba,rol:'ADMIN'})
      if(token === 'Bearer token-prueba') return respuesta(usuarioPrueba)
      return respuesta({},401)
    }
    if(path === '/usuarios' && method === 'GET' && options.headers?.Authorization === 'Bearer admin-prueba') return respuesta([usuarioPrueba])
    return respuesta({message:'Solicitud no prevista en la prueba'},404)
  }))
})
afterEach(() => {
  cleanup()
  localStorage.clear()
  sessionStorage.clear()
  vi.unstubAllGlobals()
})
