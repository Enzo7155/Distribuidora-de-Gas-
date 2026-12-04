import { useAuth } from '../../context/AuthContext.jsx'
import { Outlet, Navigate, useLocation } from 'react-router-dom'
import Header from '../organisms/Header.jsx'
import Footer from '../Footer.jsx'
import PanelCarrito from '../PanelCarrito.jsx'

export default function Layout() {
  const auth=useAuth(); const location=useLocation();
  if(auth?.usuario?.rol==='VENDEDOR'){ if(!['/admin/productos','/admin/pedidos'].includes(location.pathname))return <Navigate to="/admin/productos" replace/>; return <Outlet/> }
  return (
    <>
      <Header />
      <Outlet />
      <PanelCarrito />
      <Footer />
    </>
  )
}
