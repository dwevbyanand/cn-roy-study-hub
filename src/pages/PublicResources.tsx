
import { useEffect, useMemo, useState } from 'react'
import {
  Search,
  BookOpen,
  ExternalLink,
  FileDown,
} from 'lucide-react'
import { supabase } from '../lib/supabase'

type ResourceType = 'note' | 'past_paper' | 'course'

type StudyLevel =
  | 'foundation_1'
  | 'foundation_2'
  | 'diploma'
  | 'degree'

type Subject = {
  id: string
  name: string
  degree: string
  term: string
}

type Resource = {
  id: string
  title: string
  description: string | null
  subject: string | null
  subject_id: string | null
  degree: string
  type: string
  url: string | null
  file_path: string | null
  week: number | null
}

const headings = {
  note: {
    title: 'Notes',
    description: 'Browse study notes by programme, level, subject and week.',
  },
  past_paper: {
    title: 'Past Papers',
    description: 'Find previous-year question papers by programme and study level.',
  },
  course: {
    title: 'Courses',
    description: 'Explore courses and learning resources.',
  },
}

const studyLevels: { value: StudyLevel; label: string }[] = [
  { value: 'foundation_1', label: 'Foundation Term 1' },
  { value: 'foundation_2', label: 'Foundation Term 2' },
  { value: 'diploma', label: 'Diploma' },
  { value: 'degree', label: 'Degree' },
]

const programmes = [
  { value: 'ds', label: 'Data Science and Applications' },
  { value: 'mg', label: 'Management and Data Science' },
]

function termLabel(value: string): string {
  return (
    studyLevels.find(level => level.value === value)?.label ??
    value
  )
}

function programmeLabel(value: string): string {
  return (
    programmes.find(programme => programme.value === value)?.label ??
    value
  )
}

export function PublicResources({
  type,
}: {
  type: ResourceType
}) {
  const [items, setItems] = useState<Resource[]>([])
  const [subjects, setSubjects] = useState<Subject[]>([])

  const [degree, setDegree] = useState('all')
  const [studyLevel, setStudyLevel] = useState('all')
  const [subjectId, setSubjectId] = useState('all')

  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [openingFile, setOpeningFile] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    async function load() {
      setLoading(true)
      setError('')
      setItems([])
      setSubjects([])

      if (!supabase) {
        setError('Supabase is not configured.')
        setLoading(false)
        return
      }

      const [resourceResult, subjectResult] = await Promise.all([
        supabase
          .from('study_resources')
          .select('*')
          .eq('type', type)
          .order('created_at', { ascending: false }),

        supabase
          .from('study_subjects')
          .select('id, name, degree, term')
          .order('name'),
      ])

      if (!active) return

      if (resourceResult.error) {
        setError(resourceResult.error.message)
      } else {
        setItems((resourceResult.data || []) as Resource[])
      }

      if (subjectResult.error) {
        setError(subjectResult.error.message)
      } else {
        setSubjects((subjectResult.data || []) as Subject[])
      }

      setLoading(false)
    }

    void load()

    return () => {
      active = false
    }
  }, [type])

  function getLinkedSubject(item: Resource): Subject | undefined {
    if (item.subject_id) {
      const linked = subjects.find(
        subject => subject.id === item.subject_id
      )

      if (linked) return linked
    }

    // Backward compatibility for older resources without subject_id.
    return subjects.find(
      subject =>
        subject.name === item.subject &&
        subject.degree === item.degree
    )
  }

  const availableSubjects = useMemo(() => {
    return subjects.filter(subject => {
      const matchesProgramme =
        degree === 'all' || subject.degree === degree

      const matchesLevel =
        studyLevel === 'all' || subject.term === studyLevel

      return matchesProgramme && matchesLevel
    })
  }, [subjects, degree, studyLevel])

  const visible = useMemo(() => {
    const query = search.trim().toLowerCase()

    return items.filter(item => {
      const linkedSubject = getLinkedSubject(item)

      const matchesProgramme =
        degree === 'all' || item.degree === degree

      const matchesLevel =
        studyLevel === 'all' ||
        linkedSubject?.term === studyLevel

      const matchesSubject =
        subjectId === 'all' ||
        item.subject_id === subjectId ||
        (
          !item.subject_id &&
          linkedSubject?.id === subjectId
        )

      const text = [
        item.title,
        item.subject || '',
        item.description || '',
        linkedSubject?.name || '',
        item.week ? `week ${item.week}` : '',
      ].join(' ').toLowerCase()

      const matchesSearch = text.includes(query)

      return (
        matchesProgramme &&
        matchesLevel &&
        matchesSubject &&
        matchesSearch
      )
    })
  }, [items, subjects, degree, studyLevel, subjectId, search])

  async function openFile(item: Resource) {
    if (!supabase || !item.file_path) return

    setOpeningFile(item.id)
    setError('')

    try {
      const { data, error } = await supabase.storage
        .from('study-resources')
        .createSignedUrl(item.file_path, 300)

      if (error) throw error

      window.open(data.signedUrl, '_blank', 'noopener,noreferrer')
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Unable to open this file.'
      )
    } finally {
      setOpeningFile(null)
    }
  }

  function getSubjectName(item: Resource) {
    const linkedSubject = getLinkedSubject(item)

    return linkedSubject?.name || item.subject || 'General resource'
  }

  const heading = headings[type]

  return (
    <section className="page">
      <div className="page-heading">
        <h1>{heading.title}</h1>
        <p>{heading.description}</p>
      </div>

      <div className="resource-filters">
        <label>
          Programme
          <select
            value={degree}
            onChange={e => {
              setDegree(e.target.value)
              setSubjectId('all')
            }}
          >
            <option value="all">All programmes</option>
            {programmes.map(programme => (
              <option
                key={programme.value}
                value={programme.value}
              >
                {programme.label}
              </option>
            ))}
          </select>
        </label>

        <label>
          Study Level
          <select
            value={studyLevel}
            onChange={e => {
              setStudyLevel(e.target.value)
              setSubjectId('all')
            }}
          >
            <option value="all">All study levels</option>
            {studyLevels.map(level => (
              <option key={level.value} value={level.value}>
                {level.label}
              </option>
            ))}
          </select>
        </label>

        <label>
          Subject
          <select
            value={subjectId}
            onChange={e => setSubjectId(e.target.value)}
          >
            <option value="all">All subjects</option>
            {availableSubjects.map(subject => (
              <option value={subject.id} key={subject.id}>
                {subject.name} — {termLabel(subject.term)}
              </option>
            ))}
          </select>
        </label>

        <label>
          Search
          <div className="search-input">
            <Search size={17} />
            <input
              type="search"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search resources..."
            />
          </div>
        </label>
      </div>

      {loading && <p>Loading resources...</p>}

      {error && <p role="alert">{error}</p>}

      {!loading && !error && visible.length === 0 && (
        <div className="empty-state">
          <BookOpen size={26} />
          <h2>
            {items.length === 0
              ? 'No published resources yet'
              : 'No matching resources found'}
          </h2>
          <p>
            {items.length === 0
              ? 'Resources will appear here once they are published.'
              : 'Try changing your search or filters.'}
          </p>
        </div>
      )}

      {!loading && !error && visible.length > 0 && (
        <div className="resource-grid">
          {visible.map(item => {
            const linkedSubject = getLinkedSubject(item)

            return (
              <article className="resource-card" key={item.id}>
                <div className="eyebrow">
                  {programmeLabel(item.degree)}
                </div>

                <h3>{item.title}</h3>

                <p>{getSubjectName(item)}</p>

                {linkedSubject && (
                  <p className="eyebrow">
                    {termLabel(linkedSubject.term)}
                  </p>
                )}

                {item.week && <p>Week {item.week}</p>}

                {item.description && <p>{item.description}</p>}

                {item.url && (
                  <a
                    className="primary"
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <ExternalLink size={15} />
                    Open resource
                  </a>
                )}

                {item.file_path && (
                  <button
                    className="outline"
                    type="button"
                    disabled={openingFile === item.id}
                    onClick={() => void openFile(item)}
                  >
                    <FileDown size={16} />
                    {openingFile === item.id
                      ? 'Preparing file...'
                      : 'View / Download file'}
                  </button>
                )}
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
