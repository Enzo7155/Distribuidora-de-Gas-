import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from './App.jsx'
import { renderConProveedores } from './test/utils.jsx'

const rutas = [
  { ruta: '/', titulo: /El gas que necesitas/  },
  { ruta: '/productos', titulo: 'Productos y tarifas' },
  { ruta: '/detalle-producto/2', titulo: 'Cilindro GLP 11 kg' },
  { ruta: '/seguimiento', titulo: 'Seguimiento de entrega' },
  { ruta: '/nosotros', titulo: /Energía cercana/ },
  { ruta: '/blog', titulo: 'Blog' },
  { ruta: '/blog/seguridad', titulo: '5 cuidados básicos al usar un cilindro de gas' },
  { ruta: '/blog/seguimiento', titulo: 'Cómo funciona el seguimiento de pedidos' },
  { ruta: '/contacto', titulo: 'Estamos para ayudarte.' },
  { ruta: '/login', titulo: 'Tu cuenta, a un paso.' },
  { ruta: '/registro', titulo: 'Bienvenido a El Volcán.' },
  { ruta: '/admin', titulo: 'Panel de administración' },
  { ruta: '/admin/productos', titulo: 'Mantenedor de productos' },
  { ruta: '/admin/usuarios', titulo: 'Mantenedor de usuarios' },
  { ruta: '/ruta-que-no-existe', titulo: 'Página no encontrada' },
]

describe('App (routing)', () => {
  it.each(rutas)('renderiza $ruta con el título "$titulo"', async ({ ruta, titulo }) => {
    if (ruta.startsWith('/admin')) sessionStorage.setItem('gas-token', 'admin-prueba')
    renderConProveedores(<App />, { route: ruta, conAuth: false })
    expect(await screen.findByRole('heading', { level: 1, name: titulo })).toBeInTheDocument()
  })
  it('rechaza el acceso administrativo de un usuario normal', async () => {
    sessionStorage.setItem('gas-token', 'token-prueba')
    renderConProveedores(<App />, {route:'/admin', conAuth:false})
    expect(await screen.findByRole('heading',{name:'Inicio de sesión'})).toBeInTheDocument()
    expect(screen.queryByRole('heading',{name:'Panel de administración'})).not.toBeInTheDocument()
  })
})
