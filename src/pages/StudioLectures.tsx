import { Link } from 'react-router-dom'

export function StudioLectures() {
  return (
    <section className="page">
      <Link to="/studio">← Back to Creator Studio</Link>
      <h1>Manage Lectures</h1>
      <p>
        Lecture management is not yet connected to the redesigned
        Creator Studio. Your existing lecture data has not been changed.
      </p>
    </section>
  )
}