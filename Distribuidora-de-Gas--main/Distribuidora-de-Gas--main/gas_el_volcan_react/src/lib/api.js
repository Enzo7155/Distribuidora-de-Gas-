const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1'
let renovando
export function limpiarSesion(){sessionStorage.removeItem('gas-token');sessionStorage.removeItem('gas-refresh');window.dispatchEvent(new Event('gas-sesion-expirada'))}
export async function renovar(){
 if(!renovando) renovando=(async()=>{const anterior=sessionStorage.getItem('gas-refresh');if(!anterior)throw new Error('Sesión expirada');const res=await fetch(`${BASE}/auth/refresh`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({refreshToken:anterior})});if(!res.ok)throw new Error('Sesión expirada');const d=await res.json();if(sessionStorage.getItem('gas-refresh')!==anterior)throw new Error('Sesión modificada');sessionStorage.setItem('gas-token',d.token);sessionStorage.setItem('gas-refresh',d.refreshToken);return d.token})().finally(()=>{renovando=null})
 return renovando
}
export async function api(path, opciones = {}) {
 const enviar=token=>fetch(`${BASE}${path}`,{...opciones,headers:{'Content-Type':'application/json',...(token?{Authorization:`Bearer ${token}`} : {}),...opciones.headers}})
 const token=sessionStorage.getItem('gas-token');let res=await enviar(token)
 if(res.status===401 && !path.startsWith('/auth/login') && !path.startsWith('/auth/registro') && (token||sessionStorage.getItem('gas-refresh'))){try{const actual=sessionStorage.getItem('gas-token');res=await enviar(actual&&actual!==token?actual:await renovar())}catch(e){limpiarSesion();throw e}if(res.status===401)limpiarSesion()}
 if(!res.ok){const d=await res.json().catch(()=>({}));throw new Error(d.message||d.error||`Error HTTP ${res.status}`)}
 return res.status===204?null:res.json()
}
export async function cerrarSesion(){const refreshToken=sessionStorage.getItem('gas-refresh');limpiarSesion();if(refreshToken)await fetch(`${BASE}/auth/logout`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({refreshToken})}).catch(()=>{})}
