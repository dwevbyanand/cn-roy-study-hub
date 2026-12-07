import { Link } from 'react-router-dom'

export function NotFound() {
  return (
    <section className="not-found">
      <h1 className="page-title">Page not found</h1>
      <p>The page you are looking for does not exist or has moved.</p>
      <Link className="primary" to="/">Back to home</Link>
    </section>
  )
}
