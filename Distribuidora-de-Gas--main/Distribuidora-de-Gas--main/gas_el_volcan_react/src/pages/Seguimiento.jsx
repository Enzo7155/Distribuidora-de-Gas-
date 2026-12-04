import { useState } from 'react'
import {api} from '../lib/api.js'
import Mensaje from '../components/Mensaje.jsx'

export default function Seguimiento() {
  const [codigo, setCodigo] = useState('')
  const [mensaje, setMensaje] = useState(null)
  const [mostrarEstado, setMostrarEstado] = useState(false)
  const [estado,setEstado]=useState(0)
  const estados=['REGISTRADO','ASIGNADO','EN_CAMINO','ENTREGADO']

  async function consultar() {
    const limpio = codigo.trim().toUpperCase()
    if (!limpio) {
      setMensaje({ texto: 'Ingrese un código de pedido.', ok: false })
      setMostrarEstado(false)
      return
    }
    try{const p=await api(`/pedidos/seguimiento/${encodeURIComponent(limpio)}`);setEstado(estados.indexOf(p.estado));setMensaje({texto:`Pedido ${p.codigo}: ${p.estado.replaceAll("_"," ")}.`,ok:true});setMostrarEstado(true)}catch(e){setMensaje({texto:e.message,ok:false});setMostrarEstado(false)}
  }

  return (
    <main className="tracking-nuevo">
      <section className="cabecera-pagina">
        <div className="contenedor">
          <span className="etiqueta">Pedido</span>
          <h1>Seguimiento de entrega</h1>
          <p>Consulta el estado de tu pedido con tu código de pedido.</p>
        </div>
      </section>
      <section className="seccion">
        <div className="contenedor seguimiento-grid">
          <div className="tarjeta-formulario">
            <div className="campo">
              <label htmlFor="codigo-pedido">Código de pedido</label>
              <input
                id="codigo-pedido"
                placeholder="Ejemplo: EV-1024"
                value={codigo}
                onChange={(e) => setCodigo(e.target.value)}
              />
            </div>
            <button id="buscar-pedido" className="boton boton-ancho" onClick={consultar}>
              Consultar estado
            </button>
            <Mensaje estado={mensaje} />
            <div id="estado-pedido" className={`estado-pedido ${mostrarEstado ? '' : 'oculto'}`}>
              <div className="pasos">
                <div className={`paso ${estado>=0?"completado":""}`}>
                  <span>✓</span>
                  <p>Pedido registrado</p>
                </div>
                <div className={`paso ${estado>=1?"completado":""}`}>
                  <span>✓</span>
                  <p>Asignado</p>
                </div>
                <div className={`paso ${estado===2?"activo":estado>2?"completado":""}`}>
                  <span>3</span>
                  <p>En camino</p>
                </div>
                <div className={`paso ${estado===3?"completado":""}`}>
                  <span>4</span>
                  <p>Entregado</p>
                </div>
              </div>
            </div>
          </div>
          <div className="mapa-simulado">
            <div className="pin bodega">Bodega</div>
            <div className="ruta"></div>
            <div className="camion">🚚</div>
            <div className="pin destino">Entrega</div>
            <p>Esquema referencial de entrega; no representa una ubicación GPS en tiempo real.</p>
          </div>
        </div>
      </section>
    </main>
  )
}
