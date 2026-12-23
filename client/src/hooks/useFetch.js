import { useEffect, useState } from 'react'
import { apiUrl } from '../lib/api.js'

export default function useFetch(path) {
  const [state, setState] = useState({ path: null, loading: true })

  useEffect(() => {
    let active = true

    async function load() {
      try {
        const response = await fetch(apiUrl(path), {
          credentials: 'include',
        })
        const data = await response.json()

        if (!response.ok) {
          throw new Error(
            typeof data?.error === 'string' ? data.error : 'Request failed',
          )
        }

        if (active) setState({ path, data })
      } catch (err) {
        if (active) {
          setState({
            path,
            error: err instanceof Error ? err.message : 'Request failed',
          })
        }
      }
    }

    load()
    return () => {
      active = false
    }
  }, [path])

  return state.path === path ? state : { loading: true }
}
