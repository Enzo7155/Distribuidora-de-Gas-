import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AuthProvider } from '../context/AuthContext.jsx'
import { CarritoProvider } from '../context/CarritoContext.jsx'

/** Renderiza `ui` dentro de un Router en memoria y del proveedor del carrito. */
export function renderConProveedores(ui, { route = '/', conAuth = true } = {}) {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <CarritoProvider>{conAuth ? <AuthProvider>{ui}</AuthProvider> : ui}</CarritoProvider>
    </MemoryRouter>,
  )
}
