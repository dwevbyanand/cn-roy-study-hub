import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Glyph, type GlyphName } from '../lib/Glyph'
import { degrees, levels, paperExams, type DegreeKey, type Level } from '../lib/constants'
import { isHttpUrl } from '../lib/format'
import { subjectsFor } from '../lib/syllabus'
import { openResourceFile, resourceSubject, useResources, type Resource } from '../lib/resources'

const examIcons: GlyphName[] = ['papers', 'calc', 'cap']

export function PastPapers() {
  const [params] = useSearchParams()
  const { items, subjects, loading, error } = useResources('past_paper')
  const [degree, setDegree] = useState<DegreeKey>(params.get('degree') === 'mg' ? 'mg' : 'ds')
  const [level, setLevel] = useState<Level>('Foundation')
  const [subject, setSubject] = useState('Computational Thinking')
  const [notice, setNotice] = useState('')

  const choices = useMemo(() => subjectsFor(degree, level), [degree, level])

  // Keep the chosen subject valid when degree or level changes.
  useEffect(() => {
    setSubject(previous =>
      choices.includes(previous)
        ? previous
        : choices.includes('Computational Thinking')
          ? 'Computational Thinking'
          : choices[0] ?? '',
    )
  }, [choices])

  const available = items.filter(item => item.degree === degree || item.degree === 'both')
  const matching = available.filter(
    item => resourceSubject(item, subjects).toLowerCase() === subject.toLowerCase(),
  )
  const uncategorised = available.filter(
    item => !Object.hasOwn(paperExams, item.exam ?? ''),
  )

  async function open(item: Resource) {
    setNotice('')

    try {
      await openResourceFile(item, 'view')
    } catch (err) {
      console.error('Could not open paper:', err)
      setNotice('That paper could not be opened. Please try again.')
    }
  }

  function paperLink(item: Resource) {
    if (item.file_path) {
      return (
        <button type="button" className="outline" key={item.id} onClick={() => void open(item)}>
          {item.title}
        </button>
      )
    }

    return isHttpUrl(item.url) ? (
      <a
        className="outline"
        key={item.id}
        href={item.url}
        target="_blank"
        rel="noopener noreferrer"
      >
        {item.title}
      </a>
    ) : null
  }

  const emptyText = loading
    ? 'Loading papers…'
    : error
      ? 'Could not load papers. Refresh to try again.'
      : 'Papers coming soon.'

  return (
    <>
      <h1 className="page-title">Past Papers</h1>
      <p>Choose your degree, level and subject to find Quiz 1, Quiz 2 and End Term papers.</p>

      <div className="shop-filter">
        <div className="grid papers-filter">
          <label>
            Degree
            <select value={degree} onChange={event => setDegree(event.target.value as DegreeKey)}>
              {Object.entries(degrees).map(([key, name]) => (
                <option key={key} value={key}>{name}</option>
              ))}
            </select>
          </label>

          <label>
            Level
            <select value={level} onChange={event => setLevel(event.target.value as Level)}>
              {levels.map(name => <option key={name}>{name}</option>)}
            </select>
          </label>

          <label>
            Subject
            <select value={subject} onChange={event => setSubject(event.target.value)}>
              {choices.map(name => <option key={name}>{name}</option>)}
            </select>
          </label>
        </div>
      </div>

      <div aria-live="polite">
        {notice && <p role="alert">{notice}</p>}

        <div className="sectionhead"><h2>{subject}</h2></div>
        <div className="exam-grid">
          {Object.entries(paperExams).map(([key, label], index) => {
            const entries = matching.filter(item => item.exam === key)

            return (
              <article className={`exam-card exam-${key}`} key={key}>
                <span className="exam-icon"><Glyph name={examIcons[index]} /></span>
                <h3>{label}</h3>
                {entries.length ? (
                  <div className="exam-links">{entries.map(paperLink)}</div>
                ) : (
                  <p>{emptyText}</p>
                )}
              </article>
            )
          })}
        </div>

        {uncategorised.length > 0 && (
          <section className="section">
            <div className="sectionhead"><h2>Other published papers</h2></div>
            <div className="actions">{uncategorised.map(paperLink)}</div>
          </section>
        )}
      </div>
    </>
  )
}
