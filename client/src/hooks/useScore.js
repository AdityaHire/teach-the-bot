import { useEffect, useState } from 'react'
import { request } from '../lib/request.js'

export default function useScore(id) {
  const [data, setData] = useState({ status: 'loading' })

  useEffect(() => {
    let timer
    let stopped = false

    async function check() {
      try {
        const next = await request(`/api/sessions/${id}/status`)
        if (stopped) return
        setData(next)
        if (next.status === 'scoring') {
          timer = setTimeout(check, 2000)
        }
      } catch (err) {
        if (!stopped) {
          setData({
            status: 'error',
            error:
              err instanceof Error ? err.message : 'Failed to load score.',
          })
        }
      }
    }

    check()
    return () => {
      stopped = true
      clearTimeout(timer)
    }
  }, [id])

  return data
}
