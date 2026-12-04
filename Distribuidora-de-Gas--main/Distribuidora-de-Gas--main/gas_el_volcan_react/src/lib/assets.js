// Prefija una ruta de public/ con el base URL de Vite.
// Así las imágenes siguen funcionando aunque la app se sirva en una subcarpeta.
export function asset(ruta) {
  const reemplazos = { 'assets/logo.svg': 'marca', 'assets/hero.svg': 'portada', 'assets/cilindro.svg': 'cilindro15', 'assets/regulador.svg': 'regulador', 'assets/manguera.svg': 'manguera', 'assets/accesorio.svg': 'sin-foto', 'assets/seguridad.svg': 'sin-foto' }
  if (reemplazos[ruta]) ruta = `assets/moderno/${reemplazos[ruta]}.webp`
  const base = import.meta.env.BASE_URL || '/'
  return `${base}${ruta}`.replace(/([^:]\/)\/+/g, '$1')
}

export function imagenProducto(producto) {
  const fotos = { CL001: 'cilindro15', CL002: 'cilindro15', CL003: 'cilindro15', RG001: 'regulador', MG001: 'manguera', MG002: 'manguera', MG003: 'abrazadera', MG004: 'kit' }
  const antiguos = ['assets/cilindro.svg', 'assets/regulador.svg', 'assets/manguera.svg', 'assets/accesorio.svg', 'assets/logo.svg']
  const ruta = producto?.imagen
  if (ruta && !antiguos.includes(ruta)) return asset(ruta)
  return asset(`assets/moderno/${fotos[producto?.codigo] || 'sin-foto'}.webp`)
}
