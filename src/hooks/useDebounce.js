import { useEffect, useState } from 'react'

// Custom hook 2: the value only updates once the user stopped typing for `delay` ms.
function useDebounce(value, delay = 250) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])
  return debounced
}

export default useDebounce
