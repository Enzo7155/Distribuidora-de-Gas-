import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import Productos from './Productos.jsx'
import { renderConProveedores } from '../test/utils.jsx'

const tarjetas = () => document.querySelectorAll('.producto')

describe('Productos', () => {
  it('muestra los 15 productos del catálogo', async () => {
    renderConProveedores(<Productos />)
    await waitFor(() => expect(tarjetas()).toHaveLength(15))
  })

  it('filtra por categoría', async () => {
    const user = userEvent.setup()
    renderConProveedores(<Productos />)

    await screen.findByText('Regulador doméstico estándar')
    await user.click(screen.getByRole('button', { name: /Reguladores/ }))

    await waitFor(() => expect(tarjetas()).toHaveLength(3))
    expect(screen.getByText('Regulador doméstico estándar')).toBeInTheDocument()
    expect(screen.queryByText('Cilindro GLP 5 kg')).not.toBeInTheDocument()
  })
})
