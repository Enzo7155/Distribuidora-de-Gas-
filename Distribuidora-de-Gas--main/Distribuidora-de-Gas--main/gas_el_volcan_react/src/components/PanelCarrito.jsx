import {useState} from 'react'
import {api} from '../lib/api.js'
import {useAuth} from '../context/AuthContext.jsx'
import {imagenProducto} from '../lib/assets.js'
import { Link } from 'react-router-dom'
import { useCarrito } from '../context/CarritoContext.jsx'
import { formatoDinero } from '../lib/dinero.js'

export default function PanelCarrito() {
  const { carrito, abierto, cerrar, eliminar, vaciar, total } = useCarrito()

  const auth=useAuth();const [mensaje,setMensaje]=useState(''),[ocupado,setOcupado]=useState(false)
  async function comprar(){setOcupado(true);setMensaje('');try{const p=await api('/pedidos',{method:'POST',body:JSON.stringify({items:carrito.map(x=>({productoId:x.id,cantidad:x.cantidad}))})});vaciar();setMensaje(`Pedido registrado: ${p.codigo}`)}catch(e){setMensaje(e.message)}finally{setOcupado(false)}}
  return (
    <aside
      id="panel-carrito"
      className={`panel-carrito ${abierto ? '' : 'oculto'}`}
      aria-label="Carrito de compras"
    >
      <div className="panel-cabecera">
        <h2>Mi carrito</h2>
        <button id="cerrar-carrito" className="btn-cerrar" aria-label="Cerrar carrito" onClick={cerrar}>
          ×
        </button>
      </div>

      <div id="lista-carrito">
        {carrito.length === 0 ? (
          <p>El carrito está vacío.</p>
        ) : (
          carrito.map((p) => (
            <div className="item-carrito" key={p.id}><img src={imagenProducto(p)} alt=""/>
              <div>
                <strong>{p.nombre}</strong>
                <p>Cantidad: {p.cantidad}</p>
                <p>Subtotal: ${formatoDinero(p.precio * p.cantidad)}</p>
              </div>
              <button onClick={() => eliminar(p.id)}>Eliminar</button>
            </div>
          ))
        )}
      </div>

      <div className="resumen-carrito">
        <strong>
          Total: $<span id="total-carrito">{formatoDinero(total)}</span>
        </strong>
        <button id="vaciar-carrito" className="boton boton-peligro" onClick={vaciar}>
          Vaciar carrito
        </button>
        {auth?.usuario ? <button className="boton boton-ancho" disabled={ocupado||!carrito.length} onClick={comprar}>Confirmar pedido</button> : <Link className="boton boton-ancho" to="/login" onClick={cerrar}>Iniciar sesión para comprar</Link>}
        {mensaje && <p role="status">{mensaje}</p>}
        <Link to="/seguimiento" onClick={cerrar}>Consultar seguimiento</Link>
      </div>
    </aside>
  )
}
