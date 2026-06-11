import { useEffect, useState } from 'react'

/** Returns the current hash path (without the leading '#'), reactively. */
export function useHashRoute(): string {
  const [hash, setHash] = useState(() =>
    typeof window !== 'undefined' ? window.location.hash.slice(1) : '',
  )
  useEffect(() => {
    const onChange = () => setHash(window.location.hash.slice(1))
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return hash
}

export function closeRoute(): void {
  // drop the hash but keep scroll position
  history.pushState('', '', window.location.pathname + window.location.search)
  window.dispatchEvent(new HashChangeEvent('hashchange'))
}
