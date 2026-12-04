import { Link, NavLink } from 'react-router-dom'

const claseMenu = ({ isActive }) => (isActive ? 'activo' : '')

export default function AdminLayout({ etiqueta = 'Administración', titulo, children }) {
  return (
    <main>
      <section className="seccion admin-nueva"><div className="contenedor admin-layout">
          <aside className="menu-admin"><div className="admin-marca">GESTIÓN EL VOLCÁN</div>
            <NavLink to="/admin" end className={claseMenu}>
              Resumen
            </NavLink>
            <NavLink to="/admin/productos" className={claseMenu}>
              Productos
            </NavLink>
            <NavLink to="/admin/usuarios" className={claseMenu}>
              Usuarios
            </NavLink>
            <Link to="/">Volver a la tienda</Link>
          </aside>
          <div className="admin-workspace"><small>{etiqueta}</small><h1>{titulo}</h1>{children}</div>
        </div>
      </section>
    </main>
  )
}
