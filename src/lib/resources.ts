import { useCallback, useEffect, useState } from 'react'
import { supabase } from './supabase'
import { STORAGE_BUCKET } from './constants'

export type ResourceType =
  | 'note'
  | 'past_paper'
  | 'course'
  | 'lecture'
  | 'ga_solution'

export type Subject = {
  id: string
  name: string
  degree: string
  term: string
}

export type Resource = {
  id: string
  title: string
  description: string | null
  subject: string | null
  subject_id: string | null
  degree: string
  type: ResourceType
  url: string | null
  file_path: string | null
  week: number | null
  // Added by supabase/migrations/001_redesign.sql. Older rows simply lack them.
  exam?: string | null
  bundle?: boolean | null
  download_count?: number | null
  created_at: string
}

const subjectAliases: Record<string, string> = {
  'Computational Thinking (CT)': 'Computational Thinking',
  Maths: 'Mathematics for Data Science 2',
}

/** Maps older free-text subject names onto the names used in the syllabus. */
export function canonicalSubject(name: string | null | undefined) {
  const trimmed = (name ?? '').trim()
  return subjectAliases[trimmed] ?? trimmed
}

/** The subject name of a resource, whether it was saved by id or as text. */
export function resourceSubject(item: Resource, subjects: Subject[]) {
  const linked = subjects.find(subject => subject.id === item.subject_id)
  return canonicalSubject(linked?.name ?? item.subject)
}

/** Loads the published resources of one type plus the subject list. */
export function useResources(type: ResourceType) {
  const [items, setItems] = useState<Resource[]>([])
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function load() {
      setLoading(true)
      setError('')
      setItems([])

      if (!supabase) {
        setError('The library is not configured.')
        setLoading(false)
        return
      }

      const [resourceResult, subjectResult] = await Promise.all([
        supabase
          .from('study_resources')
          .select('*')
          .eq('type', type)
          .order('created_at', { ascending: false }),
        supabase.from('study_subjects').select('id, name, degree, term'),
      ])

      if (!active) return

      if (resourceResult.error) {
        console.error('Could not load resources:', resourceResult.error)
        setError('Could not load this page right now. Please refresh to try again.')
      } else {
        setItems((resourceResult.data ?? []) as Resource[])
      }

      // Subjects only improve naming; a failure here must not hide the resources.
      if (subjectResult.error) {
        console.error('Could not load subjects:', subjectResult.error)
        setSubjects([])
      } else {
        setSubjects((subjectResult.data ?? []) as Subject[])
      }

      setLoading(false)
    }

    void load()

    return () => {
      active = false
    }
  }, [type])

  const patch = useCallback((id: string, changes: Partial<Resource>) => {
    setItems(current =>
      current.map(item => (item.id === id ? { ...item, ...changes } : item)),
    )
  }, [])

  return { items, subjects, loading, error, patch }
}

function fileNameFor(item: Resource) {
  const extension = item.file_path?.match(/\.([a-zA-Z0-9]{1,5})$/)?.[1] ?? 'pdf'
  const base = item.title.replace(/[^\w\s.-]/g, '').trim().replace(/\s+/g, '-') || 'CN-ROY-notes'
  return `${base}.${extension}`
}

/**
 * Opens (or downloads) an uploaded file through a short-lived signed link.
 * Returns the new download count when the counter is available.
 */
export async function openResourceFile(
  item: Resource,
  mode: 'download' | 'view',
): Promise<number | null> {
  if (!supabase || !item.file_path) return null

  const { data, error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .createSignedUrl(
      item.file_path,
      300,
      mode === 'download' ? { download: fileNameFor(item) } : undefined,
    )

  if (error) throw error

  const link = document.createElement('a')
  link.href = data.signedUrl
  link.rel = 'noopener noreferrer'
  if (mode === 'view') link.target = '_blank'
  document.body.appendChild(link)
  link.click()
  link.remove()

  if (mode !== 'download') return null

  // The counter is optional: before the migration is applied this just no-ops.
  const { data: count, error: countError } = await supabase.rpc(
    'increment_download',
    { resource_id: item.id },
  )

  return countError || typeof count !== 'number' ? null : count
}
