import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ProductCard } from '../components/ProductCard'
import { Glyph } from '../lib/Glyph'
import { degrees, levels, type DegreeKey, type Level } from '../lib/constants'
import { subjectsFor } from '../lib/syllabus'
import { useProducts } from '../lib/store'

export function Store() {
  const [params] = useSearchParams()
  const initial = params.get('degree')
  const { products, loading, error, retry } = useProducts()
  const [degree, setDegree] = useState<'all' | DegreeKey>(
    initial === 'ds' || initial === 'mg' ? initial : 'all',
  )
  const [level, setLevel] = useState<'all' | Level>('Foundation')
  const [search, setSearch] = useState('')
  const [selection, setSelection] = useState('')

  const query = search.trim().toLowerCase()
  const eligible = products.filter(
    item =>
      item.kind === 'note' &&
      (degree === 'all' || item.degree === 'both' || item.degree === degree),
  )

  const activeLevel = level === 'all' || query ? undefined : level
  const available = subjectsFor(degree, activeLevel)
  const anyDegree = subjectsFor('both', activeLevel)

  // A product whose subject belongs to another level should still be reachable.
  for (const item of eligible) {
    if (anyDegree.includes(item.subject) && !available.includes(item.subject)) {
      available.push(item.subject)
    }
  }

  const list = available.filter(
    subject =>
      !query ||
      subject.toLowerCase().includes(query) ||
      eligible.some(
        item =>
          item.subject === subject &&
          [item.title, item.description ?? ''].join(' ').toLowerCase().includes(query),
      ),
  )

  const chosen = list.includes(selection) ? selection : ''

  const filtered = eligible.filter(
    item =>
      (!chosen || item.subject === chosen) &&
      list.includes(item.subject) &&
      (!query ||
        [item.title, item.subject, item.description ?? ''].join(' ').toLowerCase().includes(query)),
  )

  return (
    <>
      <div className="shop-heading">
        <div>
          <h1 className="page-title">Notes store</h1>
          <p>Find CN ROY’s paid notes by degree and subject.</p>
        </div>
        <Link className="outline" to="/purchases">
          <Glyph name="bag" /> My purchases
        </Link>
      </div>

      <div className="shop-filter">
        <div className="grid">
          <label>
            Degree
            <select
              value={degree}
              onChange={event => {
                setDegree(event.target.value as 'all' | DegreeKey)
                setSelection('')
              }}
            >
              <option value="all">All degrees</option>
              {Object.entries(degrees).map(([key, name]) => (
                <option key={key} value={key}>{name}</option>
              ))}
            </select>
          </label>

          <label>
            Level
            <select
              value={level}
              onChange={event => {
                setLevel(event.target.value as 'all' | Level)
                setSelection('')
              }}
            >
              {levels.map(name => <option key={name} value={name}>{name}</option>)}
              <option value="all">All levels</option>
            </select>
          </label>

          <label>
            Search subjects or notes
            <input
              type="search"
              value={search}
              onChange={event => {
                setSearch(event.target.value)
                setSelection('')
              }}
              placeholder="e.g. Computational Thinking"
            />
          </label>
        </div>
      </div>

      <section>
        <div className="sectionhead"><h2>Subjects</h2></div>
        <div className="subject-grid">
          {list.length ? (
            list.map(subject => (
              <button
                key={subject}
                className="subject-choice"
                type="button"
                aria-pressed={chosen === subject}
                onClick={() => setSelection(subject)}
              >
                <Glyph name="book" />
                <span>{subject}</span>
              </button>
            ))
          ) : (
            <p className="empty">No matching subjects.</p>
          )}
        </div>
      </section>

      <section className="shop-result" aria-live="polite">
        <div className="sectionhead">
          <h2>{chosen || 'Available notes'}</h2>
          {chosen && (
            <button type="button" className="outline" onClick={() => setSelection('')}>
              Show all notes
            </button>
          )}
        </div>

        {error ? (
          <p className="empty">
            The store could not load.{' '}
            <button type="button" className="outline" onClick={retry}>Try again</button>
          </p>
        ) : loading ? (
          <p>Loading notes…</p>
        ) : filtered.length ? (
          <div className="grid">
            {filtered.map(item => <ProductCard key={item.id} item={item} />)}
          </div>
        ) : (
          <p className="empty">
            {chosen
              ? 'CN ROY hasn’t listed a paid notes pack for this subject yet.'
              : query
                ? 'No paid notes match this search.'
                : 'Paid notes will appear here when CN ROY publishes a pack.'}
          </p>
        )}
      </section>

      <p className="shop-links">
        <Link to="/notes">Free notes</Link>
        <span aria-hidden="true">·</span>
        <Link to="/courses">Courses</Link>
      </p>
    </>
  )
}
