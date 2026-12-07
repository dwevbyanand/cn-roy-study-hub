import { Link } from 'react-router-dom'
import { Glyph, type GlyphName } from '../lib/Glyph'

const resources: [string, string, string, GlyphName, string][] = [
  ['/notes', 'Notes', 'Download week-wise notes and revision booklets.', 'notes', 'cobalt'],
  ['/ga-solutions', 'GA solutions', 'Work through graded assignments, week by week.', 'video', 'lilac'],
  ['/calculators', 'Grade predictor', 'Find the marks you need in your next exam.', 'calc', 'mint'],
  ['/past-papers', 'Past papers', 'Practise with previous quizzes and end terms.', 'papers', 'sand'],
]

export function Home() {
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <h1>CN ROY</h1>
          <p className="motto" lang="sa">तमसो मा ज्योतिर्गमय...</p>
          <p className="hero-intro">
            Notes, video lessons and exam tools for Data Science and Management students.
          </p>
          <div className="actions">
            <Link className="hero-primary" to="/notes">
              <Glyph name="book" /> Browse notes
            </Link>
            <Link className="hero-secondary" to="/store">
              <Glyph name="bag" /> Explore store
            </Link>
          </div>
        </div>

        <div className="hero-art">
          <div className="banner-photo" role="img" aria-label="CN ROY holding his notes" />
        </div>
      </section>

      <section className="section">
        <div className="sectionhead">
          <h2>Study resources</h2>
        </div>
        <div className="resource-grid">
          {resources.map(([to, name, description, symbol, theme]) => (
            <Link key={to} className={`resource-card ${theme}`} to={to}>
              <span className="tile-icon"><Glyph name={symbol} /></span>
              <h3>{name}</h3>
              <p>{description}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="sectionhead">
          <h2>Browse by degree</h2>
        </div>
        <div className="grid">
          <Link className="degree-card data" to="/store?degree=ds">
            <span className="degree-icon"><Glyph name="chart" /></span>
            <div>
              <small>BS programme</small>
              <h3>Data Science and Applications</h3>
              <p>Explore subjects and notes</p>
            </div>
          </Link>
          <Link className="degree-card management" to="/store?degree=mg">
            <span className="degree-icon"><Glyph name="bars" /></span>
            <div>
              <small>BS programme</small>
              <h3>Management and Data Science</h3>
              <p>Explore subjects and notes</p>
            </div>
          </Link>
        </div>
      </section>

      <section className="home-bottom home-courses" aria-labelledby="home-courses-title">
        <div className="course-intro">
          <span className="degree-icon"><Glyph name="cap" /></span>
          <div>
            <h2 id="home-courses-title">Courses</h2>
            <p>Browse courses and enrol when registration opens.</p>
          </div>
        </div>
        <Link className="primary" to="/courses">Browse courses</Link>
      </section>
    </>
  )
}
