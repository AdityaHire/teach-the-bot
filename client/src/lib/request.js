import { apiUrl } from './api.js'

export async function request(path, options = {}) {
  const response = await fetch(apiUrl(path), {
    ...options,
    credentials: 'include',
  })

  if (response.status === 401) {
    window.dispatchEvent(new Event('session-expired'))
    throw new Error('Your session ended. Log in again.')
  }

  if (response.status === 429) {
    const wait = response.headers.get('Retry-After')
    const when = wait ? `in ${wait} seconds` : 'shortly'
    throw new Error(`Too many requests. Try again ${when}.`)
  }

  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(
      typeof data?.error === 'string'
        ? data.error
        : typeof data?.message === 'string'
          ? data.message
          : 'Request failed',
    )
  }

  return data
}
