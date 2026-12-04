import { useAuth } from '../../context/AuthContext.jsx'
import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useCarrito } from '../../context/CarritoContext.jsx'
import { asset } from '../../lib/assets.js'
const enlaces = [['/','Inicio'],['/productos','Productos'],['/seguimiento','Mi pedido'],['/nosotros','Nosotros'],['/blog','Blog'],['/contacto','Contacto']]
export default function Header(){
 const auth=useAuth(), {cantidad,abrir}=useCarrito(), navegar=useNavigate()
 const [menu,setMenu]=useState(false),[q,setQ]=useState('')
 return <header className="cabecera tienda-header"><div className="tienda-top"><div className="contenedor"><span>Distribución de gas · Chillán y alrededores</span><Link to="/seguimiento">Consulta tu entrega →</Link></div></div>
 <div className="contenedor tienda-mainbar"><Link className="marca-nueva" to="/" aria-label="Ir al inicio"><img src={asset('assets/moderno/logo-compacto.webp')} alt=""/><span className="marca-texto"><strong>Gas El Volcán</strong><small>Gas licuado a domicilio</small></span><img className="mascota-mini" src={asset('assets/moderno/mascota.webp')} alt=""/></Link>
 <form className="buscador-global" onSubmit={e=>{e.preventDefault();navegar('/productos?q='+encodeURIComponent(q.trim()));setMenu(false)}}><input aria-label="Buscar en la tienda" placeholder="¿Qué producto estás buscando?" value={q} onChange={e=>setQ(e.target.value)}/><button type="submit">Buscar</button></form>
 <div className="acciones-header">{auth?.usuario?<>{auth.usuario.rol==='ADMIN'&&<Link className="enlace-login" to="/admin">Administración</Link>}<button className="enlace-login" onClick={auth.salir}>Cerrar sesión</button></>:<Link className="enlace-login" to="/login">Iniciar sesión</Link>}<button className="btn-carrito" id="btn-carrito" onClick={abrir}>Carrito (<span id="contador-carrito">{cantidad}</span>)</button></div>
 <button className="btn-menu" id="btn-menu" aria-label="Abrir menú" aria-expanded={menu} onClick={()=>setMenu(!menu)}>☰</button></div>
 <div className="tienda-nav"><nav id="nav-principal" className={'contenedor '+(menu?'abierto':'')} aria-label="Navegación principal"><Link className="nav-catalogo" to="/productos" onClick={()=>setMenu(false)}>☰ &nbsp; Todas las categorías</Link><ul>{enlaces.map(([to,label])=><li key={to}><NavLink to={to} end={to==='/'} onClick={()=>setMenu(false)} className={({isActive})=>isActive?'activo':''}>{label}</NavLink></li>)}</ul></nav></div></header>
}
