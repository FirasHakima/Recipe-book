import { useEffect } from 'react'

// Custom hook 3: sets the browser tab title for the current page.
function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · Recipe Book` : 'Recipe Book'
  }, [title])
}

export default useDocumentTitle
