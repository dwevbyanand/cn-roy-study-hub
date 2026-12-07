
import { useEffect, useState } from 'react'
import { YouTubeCard } from '../components/YouTubeCard'
import { YOUTUBE_CHANNEL } from '../lib/constants'
import { supabase } from '../lib/supabase'
import { youtubeThumbnail } from '../lib/format'
import { resourceSubject, useResources } from '../lib/resources'

type Playlist = {
  id: string
  title: string
  playlist_url: string
  thumbnail_url: string | null
}

const featuredPlaylists = [
  {
    id: 'statistics-qualifiers',
    title: 'Statistics for Qualifiers IIT Madras BS',
    url: 'https://www.youtube.com/playlist?list=PLXdpR0658Fo4',
    thumbnail: 'https://i.ytimg.com/vi/BRqcQwVu_Ok/hqdefault.jpg',
  },
  {
    id: 'statistics-extra-activity-4',
    title: 'Extra Activity 4 Statistics – Best Way to Do It (IITM BS)',
    url: 'https://www.youtube.com/playlist?list=PLWAC7QKwsTnTuDg7JN_uuT5FoH6ENHLvI',
    thumbnail: 'https://i.ytimg.com/vi/Y_cEleh2GwU/hqdefault.jpg',
  },
]

export function Lectures() {
  const { items, subjects, loading, error } = useResources('lecture')
  const [playlists, setPlaylists] = useState<Playlist[]>([])
  const [playlistLoading, setPlaylistLoading] = useState(true)
  const [playlistError, setPlaylistError] = useState('')
  const [search, setSearch] = useState('')

  useEffect(() => {
    let active = true

    async function loadPlaylists() {
      if (!supabase) {
        setPlaylistLoading(false)
        return
      }

      const { data, error: queryError } = await supabase
        .from('study_playlists')
        .select('id, title, playlist_url, thumbnail_url')
        .eq('is_published', true)
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: false })

      if (!active) return

      if (queryError) {
        console.error('Could not load published playlists:', queryError)
        setPlaylistError('Published playlists could not be loaded right now.')
      } else {
        setPlaylists((data ?? []) as Playlist[])
      }

      setPlaylistLoading(false)
    }

    void loadPlaylists()

    return () => {
      active = false
    }
  }, [])

  const query = search.toLowerCase().trim()

  const visible = items.filter(item =>
    [item.title, resourceSubject(item, subjects), item.description ?? '']
      .join(' ')
      .toLowerCase()
      .includes(query),
  )

  const managedPlaylists = playlists.map(playlist => ({
    id: playlist.id,
    title: playlist.title,
    url: playlist.playlist_url,
    thumbnail: playlist.thumbnail_url,
  }))

  const knownPlaylistUrls = new Set(
    managedPlaylists.map(item => item.url),
  )

  const allPlaylists = [
    ...managedPlaylists,
    ...featuredPlaylists.filter(
      item => !knownPlaylistUrls.has(item.url),
    ),
  ]

  const shownPlaylists = allPlaylists.filter(playlist =>
    playlist.title.toLowerCase().includes(query),
  )

  const isLoading = loading || playlistLoading

  return (
    <>
      <h1 className="page-title">Lectures</h1>
      <p>Watch CN ROY lectures and playlists on YouTube.</p>

      {(items.length + allPlaylists.length > 6) && (
        <div className="grid filter">
          <label>
            Search
            <input
              type="search"
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder="Search lectures or playlists"
            />
          </label>
        </div>
      )}

      <div aria-live="polite">
        {isLoading && <p>Loading…</p>}

        {error && <p role="alert">{error}</p>}

        {playlistError && (
          <p className="muted">{playlistError}</p>
        )}

        {!isLoading && (
          <div className="grid lecture-grid">
            {shownPlaylists.map(playlist => (
              <a
                className="card lecture-card"
                href={playlist.url}
                target="_blank"
                rel="noopener noreferrer"
                key={playlist.id}
              >
                <div className="lecture-cover">
                  {playlist.thumbnail && (
                    <img
                      src={playlist.thumbnail}
                      alt={`${playlist.title} thumbnail`}
                      loading="lazy"
                      onError={event => {
                        event.currentTarget.style.display = 'none'
                      }}
                    />
                  )}
                </div>

                <div className="lecture-label">
                  <div className="eyebrow">
                    YouTube playlist
                  </div>
                  <h3>{playlist.title}</h3>
                </div>
              </a>
            ))}

            {!error && visible.map(item => (
              <YouTubeCard
                key={item.id}
                title={item.title}
                label={resourceSubject(item, subjects) || 'YouTube lecture'}
                url={item.url}
                thumbnail={youtubeThumbnail(item.url)}
              />
            ))}
          </div>
        )}

        {!isLoading &&
          !error &&
          shownPlaylists.length === 0 &&
          visible.length === 0 && (
            <p className="empty">
              No lectures or playlists match this search.{' '}
              <a
                className="outline"
                href={YOUTUBE_CHANNEL}
                target="_blank"
                rel="noopener noreferrer"
              >
                Visit the YouTube channel
              </a>
            </p>
          )}

        {!isLoading &&
          !error &&
          items.length === 0 &&
          shownPlaylists.length > 0 && (
            <p className="muted">
              More individual lectures will appear here as they are published in Creator Studio.
            </p>
          )}
      </div>
    </>
  )
}
 
