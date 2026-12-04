import { useEffect, useState } from 'react'
import AdminLayout from '../components/AdminLayout.jsx'
import { api } from '../lib/api.js'
export default function AdminUsuarios() {
 const [usuarios,setUsuarios]=useState([])
 const [error,setError]=useState('')
 useEffect(()=>{api('/usuarios').then(setUsuarios).catch(e=>setError(e.message))},[])
 return <AdminLayout titulo="Mantenedor de usuarios">
 {error && <p role="alert">{error}</p>}
      <div className="tabla-responsive">
        <table>
          <thead>
            <tr>
              <th>RUN</th>
              <th>Nombre</th>
              <th>Correo</th>
              <th>Rol</th>
              <th>Estado</th>
              
            </tr>
          </thead>
          <tbody id="tabla-admin-usuarios">
            {usuarios.map((u) => (
              <tr key={u.id}>
                <td>{u.run}</td>
                <td>{u.nombre}</td>
                <td>{u.correo}</td>
                <td>{u.rol}</td>
                <td>Activo</td>

              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminLayout>
}
