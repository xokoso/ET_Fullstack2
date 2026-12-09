const CLAVE = 'correosEnviados'
const clp = n => `$${n.toLocaleString('es-CL')}`

// Arma el contenido del correo con la boleta (también lo usa la página de pago para mostrarlo).
export function armarCorreoBoleta(orden) {
  const detalle = orden.items.map(i => `${i.cantidad} × ${i.titulo} — ${clp(i.precio * i.cantidad)}`)
  return {
    para: orden.envio.correo,
    asunto: `Tu boleta N° ${orden.numero} - DISCORAMA`,
    cuerpo: [
      `Hola ${orden.envio.nombre},`,
      '',
      '¡Gracias por tu compra! Este es el detalle de tu boleta:',
      '',
      ...detalle,
      '',
      `Total pagado: ${clp(orden.total)}`,
      `Despacho: ${orden.envio.direccion}, ${orden.envio.comuna}`,
      '',
      'Equipo DISCORAMA',
    ].join('\n'),
  }
}

// SIMULADO: no sale ningún correo real; se guarda en localStorage como "bandeja de enviados".
// Para enviarlo de verdad, reemplaza el cuerpo de esta función por una llamada al backend
// (por ejemplo order-payment-service con JavaMail) o a un servicio como EmailJS.
export async function enviarBoleta(orden) {
  const correo = { ...armarCorreoBoleta(orden), fecha: new Date().toISOString() }
  let enviados = []
  try { enviados = JSON.parse(localStorage.getItem(CLAVE)) || [] } catch { enviados = [] }
  localStorage.setItem(CLAVE, JSON.stringify([...enviados, correo]))
  return correo
}
