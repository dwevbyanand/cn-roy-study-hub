
import { useMemo, useState, type ReactNode } from 'react'
import { Glyph } from '../lib/Glyph'
import {
  degreeLabel,
  degrees,
  levels,
  type DegreeKey,
  type Level,
} from '../lib/constants'
import { isHttpUrl } from '../lib/format'
import { subjectsFor } from '../lib/syllabus'
import {
  canonicalSubject,
  openResourceFile,
  resourceSubject,
  useResources,
  type Resource,
} from '../lib/resources'

const CT = 'Computational Thinking'
const MATHS = 'Mathematics for Data Science 2'
const MGMT = 'Management Thought and Practice'

const labels: Record<string, string> = {
  [CT]: 'Computational Thinking (CT)',
  [MATHS]: 'Maths',
  [MGMT]: MGMT,
}

const allWeeks = Array.from({ length: 12 }, (_, index) => index + 1)

function subjectKind(name: string): 'ct' | 'maths' | 'mgmt' | 'other' {
  const value = canonicalSubject(name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

  if (value.includes('computational thinking') || /\bct\b/.test(value)) {
    return 'ct'
  }

  if (value.includes('math')) {
    return 'maths'
  }

  if (value.includes('management')) {
    return 'mgmt'
  }

  return 'other'
}

function weekOf(item: Resource): number | null {
  const storedWeek = Number(item.week)

  if (
    Number.isInteger(storedWeek) &&
    storedWeek >= 1 &&
    storedWeek <= 12
  ) {
    return storedWeek
  }

  const text = `${item.title} ${item.description ?? ''}`
  const match = text.match(/\bweek\s*(\d{1,2})\b/i)

  if (!match) return null

  const detected = Number(match[1])

  return detected >= 1 && detected <= 12 ? detected : null
}

// Identifies duplicate records without relying on their storage paths.
// This keeps the database and both uploaded files untouched.
function resourceSignature(item: Resource, subjectName: string): string {
  const normalize = (value: string | null | undefined) =>
    (value ?? '').toLowerCase().replace(/\s+/g, ' ').trim()

  return [
    subjectKind(subjectName),
    weekOf(item) ?? '',
    normalize(item.title),
    normalize(item.description),
  ].join('|')
}

export function Notes() {
  const { items, subjects, loading, error, patch } = useResources('note')

  const [degree, setDegree] = useState<'all' | DegreeKey>('all')
  const [level, setLevel] = useState<'all' | Level>('all')
  const [subject, setSubject] = useState('')
  const [search, setSearch] = useState('')
  const [busy, setBusy] = useState('')
  const [notice, setNotice] = useState('')

  const query = search.toLowerCase().trim()

  const view = useMemo(() => {
    const matchesDegree = (item: Resource) =>
      degree === 'all' || item.degree === degree || item.degree === 'both'

    const nameOf = (item: Resource) => resourceSubject(item, subjects)

    const choices = [
      ...new Set([
        ...subjectsFor(degree, level === 'all' ? undefined : level),
        ...(level === 'all' || level === 'Foundation'
          ? items.filter(matchesDegree).map(nameOf).filter(Boolean)
          : []),
      ]),
    ].sort((a, b) => a.localeCompare(b))

    const visibleSubject = (name: string) =>
      (!subject ||
        canonicalSubject(name) === canonicalSubject(subject)) &&
      (level === 'all' ||
        choices.some(
          choice => canonicalSubject(choice) === canonicalSubject(name),
        ))

    const filtered = items.filter(item => {
      const name = nameOf(item)

      return (
        matchesDegree(item) &&
        visibleSubject(name) &&
        [item.title, name, item.description ?? '']
          .join(' ')
          .toLowerCase()
          .includes(query)
      )
    })

    const isBundle = (item: Resource) =>
      item.bundle === true &&
      ['ct', 'mgmt'].includes(subjectKind(nameOf(item)))

    const isWeekly = (item: Resource) =>
      !isBundle(item) &&
      subjectKind(nameOf(item)) !== 'other' &&
      weekOf(item) !== null

    const weekly = filtered.filter(isWeekly)

    const bundlesOf = (kind: 'ct' | 'mgmt') =>
      filtered.filter(
        item => isBundle(item) && subjectKind(nameOf(item)) === kind,
      )

    const mathsWeeks = [
      ...new Set(
        items
          .filter(
            item =>
              !item.bundle &&
              subjectKind(nameOf(item)) === 'maths' &&
              matchesDegree(item),
          )
          .map(weekOf)
          .filter((week): week is number => week !== null),
      ),
    ].sort((a, b) => a - b)

    return {
      choices,
      weekly,
      mathsWeeks,
      ctBundles: bundlesOf('ct'),
      mgmtBundles: bundlesOf('mgmt'),
      other: filtered.filter(item => !isWeekly(item) && !isBundle(item)),
      nameOf,
    }
  }, [items, subjects, degree, level, subject, query])

  async function download(item: Resource) {
    setBusy(item.id)
    setNotice('')

    try {
      const count = await openResourceFile(item, 'download')

      if (count !== null) {
        patch(item.id, { download_count: count })
      }
    } catch (err) {
      console.error('Download failed:', err)
      setNotice('That file could not be opened. Please try again.')
    } finally {
      setBusy('')
    }
  }

  function action(item: Resource, label: string) {
    if (item.file_path) {
      return (
        <span className="note-download" key={item.id}>
          <button
            type="button"
            className="primary"
            disabled={busy === item.id}
            onClick={() => void download(item)}
          >
            {busy === item.id ? 'Preparing…' : label}
          </button>

          <small aria-label={`${item.download_count ?? 0} downloads`}>
            <Glyph name="download" />{' '}
            {(item.download_count ?? 0).toLocaleString()}
          </small>
        </span>
      )
    }

    if (isHttpUrl(item.url)) {
      return (
        <a
          key={item.id}
          className="primary"
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          Open resource
        </a>
      )
    }

    return null
  }

  function weekSection(
    name: string,
    id: string,
    weekNumbers: number[],
    intro?: ReactNode,
  ) {
    const kind = subjectKind(name)

    const matches = view.weekly.filter(
      item => subjectKind(view.nameOf(item)) === kind,
    )

    const subjectMatchesQuery =
      !query || labels[name].toLowerCase().includes(query)

    const visibleWeeks = weekNumbers.filter(week => {
      if (!query || subjectMatchesQuery) return true

      return matches.some(item => weekOf(item) === week)
    })

    const shown =
      !subject ||
      canonicalSubject(subject) === canonicalSubject(name) ||
      subjectKind(subject) === kind

    const levelOk =
      level === 'all' ||
      view.choices.some(
        choice => canonicalSubject(choice) === canonicalSubject(name),
      )

    if (!shown || !levelOk || (!intro && !visibleWeeks.length)) {
      return null
    }

    return (
      <section className="notes-subject" aria-labelledby={id} key={id}>
        <div className="sectionhead">
          <h2 id={id}>{labels[name]}</h2>
        </div>

        {intro}

        <div className="grid four items">
          {visibleWeeks.map(week => {
            const resources = matches.filter(item => weekOf(item) === week)

            // Remove duplicate records for the same subject/week/content.
            // The original database records are not deleted.
            const seen = new Set<string>()

            const uniqueResources = resources.filter(item => {
              const signature = resourceSignature(
                item,
                view.nameOf(item),
              )

              if (seen.has(signature)) return false

              seen.add(signature)
              return true
            })

            return (
              <article className="card note-card" key={week}>
                <span className="icon">
                  <Glyph name="notes" />
                </span>

                <h3>Week {week}</h3>

                {uniqueResources.length ? (
                  uniqueResources.map(item =>
                    action(item, 'Download PDF'),
                  )
                ) : (
                  <p>Notes pending</p>
                )}
              </article>
            )
          })}
        </div>
      </section>
    )
  }

  const ctIntro = view.ctBundles.length ? (
    <div className="card ct-combined">
      <div>
        <h3>Weeks 1–8 · Complete CT Notes</h3>
        <p>All eight weeks in one PDF.</p>
      </div>

      <div className="actions">
        {view.ctBundles.map((item, index) =>
          action(
            item,
            view.ctBundles.length === 1
              ? 'Download complete PDF'
              : item.title || `Download ${index + 1}`,
          ),
        )}
      </div>
    </div>
  ) : undefined

  const showMgmtIntro =
    view.mgmtBundles.length > 0 ||
    !query ||
    MGMT.toLowerCase().includes(query)

  const mgmtIntro = showMgmtIntro ? (
    <div className="card ct-combined">
      <div>
        <h3>Weeks 5–12 · Management Notes</h3>
      </div>

      <div className="actions">
        {view.mgmtBundles.length ? (
          view.mgmtBundles.map(item =>
            action(item, 'Download Weeks PDF'),
          )
        ) : (
          <p>Notes pending</p>
        )}
      </div>
    </div>
  ) : undefined

  const sections = [
    weekSection(CT, 'ct-heading', allWeeks, ctIntro),
    weekSection(MATHS, 'maths-heading', view.mathsWeeks),
    degree !== 'ds'
      ? weekSection(MGMT, 'management-heading', allWeeks.slice(4), mgmtIntro)
      : null,
  ].filter(Boolean)

  const cards = view.other.map(item => {
    const week = weekOf(item)

    return (
      <article className="card note-card" key={item.id}>
        <span className="icon" aria-hidden="true">
          <Glyph name="notes" />
        </span>

        <h3>{week ? `Week ${week}` : item.title}</h3>

        {week && <p className="eyebrow">{item.title}</p>}

        {!week && (
          <>
            <div className="eyebrow">{degreeLabel(item.degree)}</div>
            <p>
              {[view.nameOf(item), item.description]
                .filter(Boolean)
                .join(' · ')}
            </p>
          </>
        )}

        {action(item, 'Download PDF')}
      </article>
    )
  })

  return (
    <>
      <h1 className="page-title">Notes</h1>
      <p>Browse notes by degree and subject.</p>

      <div className="grid filter notes-filter">
        <label>
          Degree
          <select
            value={degree}
            onChange={event => {
              setDegree(event.target.value as 'all' | DegreeKey)
              setSubject('')
            }}
          >
            <option value="all">All degrees</option>

            {Object.entries(degrees).map(([key, name]) => (
              <option key={key} value={key}>
                {name}
              </option>
            ))}
          </select>
        </label>

        <label>
          Level
          <select
            value={level}
            onChange={event => {
              setLevel(event.target.value as 'all' | Level)
              setSubject('')
            }}
          >
            <option value="all">All levels</option>

            {levels.map(name => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>

        <label>
          Subject
          <select
            value={subject}
            onChange={event => setSubject(event.target.value)}
          >
            <option value="">All subjects</option>

            {view.choices.map(name => (
              <option key={name}>{name}</option>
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
        {notice && <p role="alert">{notice}</p>}

        {!loading && !error && (
          <>
            {sections}

            {cards.length > 0 && (
              <div className={`grid four items ${sections.length ? 'section' : ''}`}>
                {cards}
              </div>
            )}

            {!sections.length && !cards.length && (
              <div className="empty">
                {items.length
                  ? 'No results for these filters.'
                  : 'Nothing has been published here yet.'}
              </div>
            )}
          </>
        )}
      </div>
    </>
  )
}
