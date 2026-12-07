import { Link } from 'react-router-dom'

export function StudioGASolutions() {
  return (
    <section className="page">
      <Link to="/studio">← Back to Creator Studio</Link>
      <h1>Manage GA Solutions</h1>
      <p>
        GA Solution management is not yet connected to the redesigned
        Creator Studio. Your existing data has not been changed.
      </p>
    </section>
  )
}