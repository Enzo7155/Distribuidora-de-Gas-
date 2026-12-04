import { useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import { Link, useNavigate } from 'react-router-dom'
import Campo from '../components/Campo.jsx'
import Mensaje from '../components/Mensaje.jsx'
import { errorCorreo, errorPassword } from '../lib/validaciones.js'

export default function Login() {
  const { ingresar } = useAuth()
  const navegar = useNavigate()
  const [valores, setValores] = useState({ correo: '', password: '' })
  const [errores, setErrores] = useState({})
  const [mensaje, setMensaje] = useState(null)

  function cambiar(campo, valor) {
    setValores((v) => ({ ...v, [campo]: valor }))
  }

  async function enviar(e) {
    e.preventDefault()
    const nuevos = {
      correo: errorCorreo(valores.correo),
      password: errorPassword(valores.password),
    }
    setErrores(nuevos)
    const ok = !nuevos.correo && !nuevos.password
    if (!ok) { setMensaje({ texto: 'Revise los campos marcados.', ok: false }); return }
    try { const u = await ingresar(valores); navegar(u.rol === 'ADMIN' ? '/admin' : u.rol === 'VENDEDOR' ? '/admin/productos' : '/productos') } catch (e) { setMensaje({ texto: e.message, ok: false }) }
  }

  return (
    <main className="pagina-acceso">
      <section className="contenedor acceso-grid">
        <aside className="acceso-editorial acceso-login"><small>GAS EL VOLCÁN</small><h1>Tu cuenta, a un paso.</h1><p>Consulta el catálogo y accede a tu cuenta de Gas El Volcán.</p><div className="acceso-foto" /></aside>
        <div className="acceso-form"><h2>Inicio de sesión</h2><p>Completa los campos para continuar.</p>
          <form id="form-login" className="tarjeta-formulario" noValidate onSubmit={enviar}>
            <Campo label="Correo electrónico *" htmlFor="correo-login" error={errores.correo}>
              <input
                type="email"
                id="correo-login"
                maxLength={100}
                autoComplete="email"
                placeholder="nombre@duoc.cl"
                value={valores.correo}
                onChange={(e) => cambiar('correo', e.target.value)}
              />
            </Campo>
            <Campo label="Contraseña *" htmlFor="password-login" error={errores.password}>
              <input
                type="password"
                id="password-login"
                maxLength={10}
                autoComplete="current-password"
                placeholder="Entre 4 y 10 caracteres"
                value={valores.password}
                onChange={(e) => cambiar('password', e.target.value)}
              />
            </Campo>
            <button type="submit" className="boton boton-ancho">
              Ingresar
            </button>
            <Mensaje estado={mensaje} />
            <p className="ayuda">
              ¿No tienes cuenta? <Link to="/registro">Regístrate aquí</Link>.
            </p>

          </form>
        </div>
      </section>
    </main>
  )
}
