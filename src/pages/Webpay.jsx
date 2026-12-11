const API_ORDER = import.meta.env.VITE_API_ORDER_URL || 'http://localhost:8083/api/v1'

// Dentro de pagar(), después de descontarStock(aprobada.items):
try {
  const resBoleta = await fetch(`${API_ORDER}/boletas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      items: aprobada.items,
      total: aprobada.total,
      usuarioId: usuario?.id ?? null,
      cliente: aprobada.envio?.nombre || usuario?.nombre || 'Cliente',
    }),
  })
  if (resBoleta.ok) {
    const creada = await resBoleta.json()
    aprobada.numero = creada.numero
  }
} catch { /* continúa al comprobante */ }