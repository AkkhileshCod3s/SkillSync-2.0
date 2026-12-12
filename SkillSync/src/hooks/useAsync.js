import { useCallback, useEffect, useRef, useState } from 'react'

// Custom hook: "run this async function, give me data / loading / error".
//  - deps       : when one of these changes, the data is fetched again
//  - intervalMs : if > 0 the data is refreshed automatically (simple polling)
export default function useAsync(fn, deps = [], intervalMs = 0) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fnRef = useRef(fn)      // always points to the newest function
  fnRef.current = fn
  const lastCall = useRef(0)    // numbers every request so an old, slow answer is ignored

  const load = useCallback(async () => {
    const myCall = ++lastCall.current
    try {
      const result = await fnRef.current()
      if (myCall !== lastCall.current) return
      setData(result)
      setError('')
    } catch (e) {
      if (myCall === lastCall.current) setError(e.message)
    } finally {
      if (myCall === lastCall.current) setLoading(false)
    }
  }, [])

  useEffect(() => {
    setLoading(true)
    load()
    if (!intervalMs) return undefined
    const timer = setInterval(load, intervalMs)
    return () => clearInterval(timer)   // cleanup: stop the timer when the component goes away
  }, [...deps, intervalMs, load]) // eslint-disable-line react-hooks/exhaustive-deps

  return { data, loading, error, reload: load }
}
