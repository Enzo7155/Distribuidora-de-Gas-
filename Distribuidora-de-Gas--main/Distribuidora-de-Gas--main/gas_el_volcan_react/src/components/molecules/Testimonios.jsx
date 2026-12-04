import { Link } from 'react-router-dom'
import { asset } from '../../lib/assets.js'

const testimonios = [
  {
    titulo: 'Gas para el hogar',
    nombre: "Mateo O'Algo",
    tipo: 'Cliente residencial',
    ubicacion: 'Talcahuano, Chile',
    foto: 'assets/moderno/testimonios/mateo-oalgo.png',
    alt: "Foto de perfil de Mateo O'Algo",
    texto:
      'Me resulta práctico consultar los precios y encontrar el cilindro que necesito antes de solicitar un despacho o algo.',
  },
  {
    titulo: 'Energía para mi negocio',
    nombre: 'Nilson Zahit Quispe Mamani',
    tipo: 'Cliente comercial',
    ubicacion: 'Chillán, Chile',
    foto: 'assets/moderno/testimonios/nilson-zahit-quispe-mamani.png',
    alt: 'Foto de perfil de Nilson Zahit Quispe Mamani',
    texto:
      'Tener el catálogo y los accesorios en un mismo lugar facilita la planificación de las compras del negocio.',
  },
  {
    titulo: 'Seguimiento de entrega',
    nombre: 'Charger González Instárez',
    tipo: 'Cliente residencial',
    ubicacion: 'Punto Muerto, Savannah, Chile',
    foto: 'assets/moderno/testimonios/charger-gonzalez-instarez.png',
    alt: 'Foto de perfil de Charger González Instárez',
    texto:
      'Poder consultar el estado del pedido con un código ayuda a organizar mejor el día.',
  },
]

export default function Testimonios() {
  return (
    <section className="seccion testimonios-nuevos" aria-labelledby="titulo-testimonios">
      <div className="contenedor">
        <div className="testimonios-intro">
          <div>
            <span className="testimonios-kicker">NUESTRA COMUNIDAD</span>
            <h2 id="titulo-testimonios">
              Energía que acompaña
              <br />
              tu día a día.
            </h2>
            <p>
              Conoce cómo nuestros servicios acompañan a hogares y comercios de Chillán y sus
              alrededores.
            </p>
            <Link to="/contacto" className="boton">
              Cuéntanos tu experiencia →
            </Link>
          </div>
          <img
            src={asset('assets/moderno/blog-despacho.webp')}
            alt="Ilustración de un despacho de gas a domicilio"
            loading="lazy"
          />
        </div>

        <div className="testimonios-encabezado">
          <h3>Experiencias de clientes</h3>
          
        </div>

        <div className="testimonios-grilla">
          {testimonios.map((t) => (
            <article className="testimonio-card" key={t.nombre}>
              <span className="testimonio-comilla" aria-hidden="true">
                “
              </span>
              <h4>{t.titulo}</h4>
              <blockquote>{t.texto}</blockquote>
              <div className="testimonio-perfil">
                <img className="testimonio-avatar" src={asset(t.foto)} alt={t.alt} loading="lazy" />
                <div className="testimonio-meta">
                  <strong>{t.nombre}</strong>
                  <small>{t.tipo}</small>
                  <small>{t.ubicacion}</small>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
