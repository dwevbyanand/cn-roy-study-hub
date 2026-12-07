import { useState } from 'react'
import { ProductCard } from '../components/ProductCard'
import { Glyph } from '../lib/Glyph'
import { degreeLabel, degrees, type DegreeKey } from '../lib/constants'
import { isHttpUrl } from '../lib/format'
import { resourceSubject, useResources } from '../lib/resources'
import { useProducts } from '../lib/store'

export function Courses() {
  const { items, subjects, loading, error } = useResources('course')
  const { products } = useProducts()
  const [degree, setDegree] = useState<'all' | DegreeKey>('all')
  const [search, setSearch] = useState('')

  const query = search.toLowerCase().trim()
  const matchesDegree = (value: string) =>
    degree === 'all' || value === degree || value === 'both'

  const free = items.filter(
    item =>
      matchesDegree(item.degree) &&
      [item.title, resourceSubject(item, subjects), item.description ?? '']
        .join(' ')
        .toLowerCase()
        .includes(query),
  )

  const paid = products.filter(
    item =>
      item.kind === 'course' &&
      matchesDegree(item.degree) &&
      [item.title, item.subject, item.description ?? ''].join(' ').toLowerCase().includes(query),
  )

  const total = items.length + products.filter(item => item.kind === 'course').length

  return (
    <>
      <h1 className="page-title">Courses</h1>
      <p>Explore courses published by CN ROY.</p>

      <div className="grid filter">
        <label>
          Degree
          <select
            value={degree}
            onChange={event => setDegree(event.target.value as 'all' | DegreeKey)}
          >
            <option value="all">All degrees</option>
            {Object.entries(degrees).map(([key, name]) => (
              <option key={key} value={key}>{name}</option>
            ))}
          </select>
        </label>

        <label>
          Search
          <input
            type="search"
            value={search}
            onChange={event => setSearch(event.target.value)}
            placeholder="Search by title or subject"
          />
        </label>
      </div>

      <div aria-live="polite">
        {loading && <p>Loading…</p>}
        {error && <p role="alert">{error}</p>}

        {!loading && !error && (paid.length > 0 || free.length > 0) && (
          <div className="grid items">
            {paid.map(item => <ProductCard key={item.id} item={item} />)}

            {free.map(item => (
              <article className="card" key={item.id}>
                <span className="icon" aria-hidden="true"><Glyph name="cap" /></span>
                <div className="eyebrow">{degreeLabel(item.degree)}</div>
                <h3>{item.title}</h3>
                <p>
                  {[resourceSubject(item, subjects), item.description]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
                {isHttpUrl(item.url) && (
                  <a className="primary" href={item.url} target="_blank" rel="noopener noreferrer">
                    View course
                  </a>
                )}
              </article>
            ))}
          </div>
        )}

        {!loading && !error && !paid.length && !free.length && (
          <div className="empty">
            {total
              ? 'No results for these filters.'
              : 'Courses will appear here when CN ROY opens enrolment.'}
          </div>
        )}
      </div>
    </>
  )
}
