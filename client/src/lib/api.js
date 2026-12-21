const apiBaseUrl = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, '')

export function apiUrl(path) {
  if (!apiBaseUrl) {
    throw new Error(
      'VITE_API_URL is missing. Set it in client/.env.local (for example, http://localhost:5000).',
    )
  }

  return `${apiBaseUrl}${path}`
}
