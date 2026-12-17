import { useEffect } from 'react'

// Child -> parent: closes itself by calling onClose after 3 s.
function Toast({ message, variant = 'success', onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000)
    return () => clearTimeout(timer)
  }, [message, onClose])

  const styles = variant === 'danger' ? 'bg-danger-soft text-danger' : 'bg-success-soft text-success'
  return (
    <div role="status" className={`fixed bottom-4 right-4 z-50 flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-semibold shadow-lg ${styles}`}>
      <span>{message}</span>
      <button type="button" onClick={onClose} aria-label="Dismiss" className="text-lg leading-none">×</button>
    </div>
  )
}

export default Toast
