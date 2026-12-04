import { Link } from 'react-router-dom'
import { asset } from '../lib/assets.js'

export default function Nosotros() {
  return (
    <main className="empresa-nueva">
      <section className="contenedor empresa-editorial">
        <div>
          <small>DESDE 1998 · CHILLÁN</small>
          <h1>
            Energía cercana.
            <br />
            Una historia familiar.
          </h1>
          <p>Distribuidora de Gas El Volcán abastece a hogares y comercios de Chillán y comunas aledañas.</p>
          <Link className="boton" to="/contacto">
            Conócenos →
          </Link>
        </div>
        <img src={asset('assets/moderno/empresa.webp')} alt="Imagen ilustrativa de gas licuado" />
      </section>

      <section className="empresa-cifras">
        <div className="contenedor">
          <div>
            <strong>1998</strong>
            <span>Inicio de la empresa</span>
          </div>
          <div>
            <strong>2</strong>
            <span>Camiones de reparto</span>
          </div>
          <div>
            <strong>3</strong>
            <span>Repartidores</span>
          </div>
        </div>
      </section>

      <section className="seccion">
        <div className="contenedor empresa-historia">
          <h2>Una nueva forma de atender a nuestros clientes.</h2>
          <p>
            La plataforma centraliza el catálogo, el seguimiento de entregas, el control de stock y
            la atención comercial de la distribuidora para ofrecer una experiencia más rápida y
            ordenada.
          </p>
          <div>
            <h3>Equipo de desarrollo</h3>
            <p>Sebastián Sellao · Carlos Salazar · Enzo Muñoz</p>
          </div>
        </div>
      </section>
    </main>
  )
}
