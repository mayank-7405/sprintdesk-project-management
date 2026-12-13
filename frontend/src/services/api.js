const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api'
const TOKEN_KEY = 'sprintdesk_token'

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
}

/** Single place for backend calls: JSON in, JSON out, errors thrown with a readable message. */
export async function api(path, { method = 'GET', body } = {}) {
  const token = tokenStore.get()
  let response
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: {
        ...(body && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new Error('Cannot reach the server. Check your connection and try again.')
  }

  const payload = await response.json().catch(() => ({}))
  if (!response.ok) {
    // A rejected token means the session is over: tell the auth context to log out.
    if (response.status === 401 && token) window.dispatchEvent(new Event('session-expired'))
    const details = payload.errors?.map((e) => e.message).join('. ')
    const error = new Error(details || payload.message || `Request failed (${response.status})`)
    error.status = response.status
    throw error
  }
  return payload.data
}
