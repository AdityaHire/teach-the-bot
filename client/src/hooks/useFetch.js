import { useEffect, useState } from 'react'
import { request } from '../lib/request.js'

export default function useFetch(path) {
  const [state, setState] = useState({ path: null, loading: true })

  useEffect(() => {
    let active = true

    async function load() {
      try {
        const data = await request(path)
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

    function reload() {
      load()
    }

    load()
    window.addEventListener('usage-updated', reload)
    return () => {
      active = false
      window.removeEventListener('usage-updated', reload)
    }
  }, [path])

  return state.path === path ? state : { loading: true }
}
