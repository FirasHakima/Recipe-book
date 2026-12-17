import { Link } from 'react-router-dom'
import useDocumentTitle from '../hooks/useDocumentTitle'

function NotFoundPage() {
  useDocumentTitle('Page not found')
  return (
    <div className="mx-auto max-w-5xl p-8 text-center">
      <p className="font-display text-5xl font-bold text-primary">404</p>
      <h1 className="mt-2 text-2xl font-bold">Page not found</h1>
      <p className="mt-1 text-muted">This page does not exist.</p>
      <Link to="/recipes" className="mt-4 inline-block font-semibold text-primary hover:underline">Back to recipes</Link>
    </div>
  )
}

export default NotFoundPage
