import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ExternalLink, Pencil, Plus, Trash2, Youtube } from 'lucide-react'
import { supabase } from '../lib/supabase'

type Playlist = {
  id: string
  title: string
  playlist_url: string
  playlist_id: string
  first_video_id: string | null
  thumbnail_url: string | null
  is_published: boolean
  sort_order: number
  created_at: string
}

function getPlaylistId(url: string) {
  try {
    const parsed = new URL(url)
    if (!['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtube.com'].includes(parsed.hostname)) return ''
    return parsed.searchParams.get('list') ?? ''
  } catch {
    return ''
  }
}

function getVideoId(value: string) {
  const trimmed = value.trim()
  if (/^[\w-]{11}$/.test(trimmed)) return trimmed
  try {
    const parsed = new URL(trimmed)
    if (parsed.hostname.includes('youtu.be')) return parsed.pathname.slice(1).split('/')[0]
    if (parsed.hostname.includes('youtube.com')) return parsed.searchParams.get('v') ?? ''
  } catch {
    return ''
  }
  return ''
}

export function StudioPlaylists() {
  const [items, setItems] = useState<Playlist[]>([])
  const [editing, setEditing] = useState<Playlist | null>(null)
  const [title, setTitle] = useState('')
  const [url, setUrl] = useState('')
  const [firstVideo, setFirstVideo] = useState('')
  const [published, setPublished] = useState(true)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  async function load() {
    if (!supabase) {
      setMessage('Supabase is not configured.')
      setLoading(false)
      return
    }
    const { data, error } = await supabase
      .from('study_playlists')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false })
    if (error) setMessage(error.message)
    else setItems((data ?? []) as Playlist[])
    setLoading(false)
  }

  useEffect(() => { void load() }, [])

  function reset() {
    setEditing(null)
    setTitle('')
    setUrl('')
    setFirstVideo('')
    setPublished(true)
  }

  function edit(item: Playlist) {
    setEditing(item)
    setTitle(item.title)
    setUrl(item.playlist_url)
    setFirstVideo(item.first_video_id ?? '')
    setPublished(item.is_published)
    setMessage('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase) return setMessage('Supabase is not configured.')
    const playlistId = getPlaylistId(url)
    if (!playlistId) return setMessage('Enter a valid YouTube playlist URL containing a list= ID.')
    if (!title.trim()) return setMessage('Enter a playlist title.')

    const videoId = getVideoId(firstVideo)
    if (firstVideo.trim() && !videoId) return setMessage('Enter a valid YouTube video URL or 11-character video ID.')

    setSaving(true)
    setMessage('')
    const payload = {
      title: title.trim(),
      playlist_url: `https://www.youtube.com/playlist?list=${playlistId}`,
      playlist_id: playlistId,
      first_video_id: videoId || null,
      thumbnail_url: videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : null,
      is_published: published,
    }

    const result = editing
      ? await supabase.from('study_playlists').update(payload).eq('id', editing.id)
      : await supabase.from('study_playlists').insert(payload)

    if (result.error) setMessage(result.error.message)
    else {
      setMessage(editing ? 'Playlist updated.' : 'Playlist added.')
      reset()
      await load()
    }
    setSaving(false)
  }

  async function togglePublished(item: Playlist) {
    if (!supabase) return
    const { error } = await supabase.from('study_playlists')
      .update({ is_published: !item.is_published }).eq('id', item.id)
    if (error) setMessage(error.message)
    else await load()
  }

  
async function move(item: Playlist, direction: -1 | 1) {
  if (!supabase) return

  const index = items.findIndex(entry => entry.id === item.id)
  const targetIndex = index + direction

  if (index === -1 || targetIndex < 0 || targetIndex >= items.length) {
    return
  }

  // Reorder the complete list in memory.
  const reordered = [...items]
  const [selected] = reordered.splice(index, 1)
  reordered.splice(targetIndex, 0, selected)

  setMessage('')

  // Assign unique sequential positions.
  for (const [sortOrder, playlist] of reordered.entries()) {
    const { error } = await supabase
      .from('study_playlists')
      .update({ sort_order: sortOrder })
      .eq('id', playlist.id)

    if (error) {
      setMessage(`Could not reorder playlists: ${error.message}`)
      await load()
      return
    }
  }

  await load()
}


  async function remove(item: Playlist) {
    if (!supabase || !window.confirm(`Delete playlist "${item.title}"?`)) return
    const { error } = await supabase.from('study_playlists').delete().eq('id', item.id)
    if (error) setMessage(error.message)
    else {
      if (editing?.id === item.id) reset()
      setMessage('Playlist deleted.')
      await load()
    }
  }

  return (
    <section className="page">
      <Link to="/studio" className="studio-back"><ArrowLeft size={16} /> Back to Creator Studio</Link>
      <div className="page-heading">
        <div className="eyebrow">CONTENT MANAGEMENT</div>
        <h1>Manage YouTube Playlists</h1>
        <p>Add, edit, publish and organize playlists shown on the public Lectures page.</p>
      </div>

      <div className="panel">
        <h2>{editing ? 'Edit playlist' : 'Add a playlist'}</h2>
        <form className="studio-form" onSubmit={save}>
          <label>Playlist title
            <input required value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Statistics for Qualifiers IIT Madras BS" />
          </label>
          <label>YouTube playlist URL
            <input required type="url" value={url} onChange={e => setUrl(e.target.value)} placeholder="https://www.youtube.com/playlist?list=..." />
          </label>
          <label>First video URL or video ID (for thumbnail)
            <input value={firstVideo} onChange={e => setFirstVideo(e.target.value)} placeholder="Paste the first video's URL or 11-character ID" />
          </label>
          <label className="check-row">
            <input type="checkbox" checked={published} onChange={e => setPublished(e.target.checked)} />
            Publish on the public Lectures page
          </label>
          {firstVideo.trim() && getVideoId(firstVideo) && (
            <div className="resource-card cobalt">
              <img
                src={`https://i.ytimg.com/vi/${getVideoId(firstVideo)}/hqdefault.jpg`}
                alt="Playlist thumbnail preview"
                style={{ width: '100%', maxWidth: 320, aspectRatio: '16 / 9', objectFit: 'cover', borderRadius: 12 }}
              />
            </div>
          )}
          <button className="primary" type="submit" disabled={saving}>
            <Plus size={16} /> {saving ? 'Saving…' : editing ? 'Save changes' : 'Add playlist'}
          </button>
          {editing && <button className="outline" type="button" onClick={reset}>Cancel editing</button>}
          {message && <p role="status">{message}</p>}
        </form>
      </div>

      <section className="section">
        <h2>Playlists ({items.length})</h2>
        {loading ? <p>Loading playlists…</p> : (
          <div className="resource-grid">
            {items.map((item, index) => (
              <article className="resource-card cobalt" key={item.id}>
                {item.thumbnail_url && <img src={item.thumbnail_url} alt="" style={{ width: '100%', aspectRatio: '16 / 9', objectFit: 'cover', borderRadius: 10 }} />}
                <div className="eyebrow">{item.is_published ? 'Published' : 'Draft'}</div>
                <h3>{item.title}</h3>
                <a href={item.playlist_url} target="_blank" rel="noreferrer"><ExternalLink size={14} /> Open playlist</a>
                <div className="actions">
                  <button className="outline" type="button" onClick={() => edit(item)}><Pencil size={15} /> Edit</button>
                  <button className="outline" type="button" onClick={() => void togglePublished(item)}>{item.is_published ? 'Unpublish' : 'Publish'}</button>
                  <button className="outline" type="button" onClick={() => void move(item, -1)} disabled={index === 0}>↑</button>
                  <button className="outline" type="button" onClick={() => void move(item, 1)} disabled={index === items.length - 1}>↓</button>
                  <button className="outline" type="button" onClick={() => void remove(item)}><Trash2 size={15} /> Delete</button>
                </div>
              </article>
            ))}
            {!items.length && <p className="empty">No playlists added yet.</p>}
          </div>
        )}
      </section>
    </section>
  )
}
