export async function loginConGoogle(credential) {
  const res = await fetch(`${import.meta.env.VITE_API_AUTH_URL}/auth/google`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ credential }),
  })
  if (!res.ok) throw new Error('No se pudo iniciar sesión con Google')
  return res.json()
}