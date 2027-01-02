import { useEffect, useState } from 'react'

/**
 * Returns the latest value after it has remained unchanged for the delay.
 * Useful for preventing expensive filtering or API requests on every keystroke.
 */
export default function useDebouncedValue(value, delay = 250) {
  const [debouncedValue, setDebouncedValue] = useState(value)

  useEffect(() => {
    const timeoutId = window.setTimeout(() => setDebouncedValue(value), delay)
    return () => window.clearTimeout(timeoutId)
  }, [value, delay])

  return debouncedValue
}
