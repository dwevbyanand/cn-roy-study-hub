
import { useState } from 'react'
import { YouTubeCard } from '../components/YouTubeCard'
import { YOUTUBE_CHANNEL } from '../lib/constants'
import { youtubeThumbnail } from '../lib/format'
import { resourceSubject, useResources } from '../lib/resources'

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
  const [search, setSearch] = useState('')

  const query = search.toLowerCase().trim()

  const visible = items.filter(item =>
    [item.title, resourceSubject(item, subjects), item.description ?? '']
      .join(' ')
      .toLowerCase()
      .includes(query),
  )

  const showFeaturedPlaylist = featuredPlaylists.filter(playlist =>
    [playlist.title, 'youtube playlist statistics qualifiers extra activity']
      .join(' ')
      .toLowerCase()
      .includes(query),
  )

  return (
    <>
      <h1 className="page-title">Lectures</h1>
      <p>Watch CN ROY lectures and playlists on YouTube.</p>

      {(items.length + featuredPlaylists.length > 6) && (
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
        {loading && <p>Loading…</p>}
        {error && <p role="alert">{error}</p>}

        {!loading && (
          <div className="grid lecture-grid">
            {showFeaturedPlaylist.map(playlist => (
              <a
                className="card lecture-card"
                href={playlist.url}
                target="_blank"
                rel="noopener noreferrer"
                key={playlist.id}
              >
                <div className="lecture-cover">
                  <img
                    src={playlist.thumbnail}
                    alt={`${playlist.title} thumbnail`}
                    loading="lazy"
                    onError={event => {
                      event.currentTarget.style.display = 'none'
                    }}
                  />
                </div>

                <div className="lecture-label">
                  <div className="eyebrow">YouTube playlist</div>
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

        {!loading && !error && showFeaturedPlaylist.length === 0 && visible.length === 0 && (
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

        {!loading && !error && items.length === 0 && showFeaturedPlaylist.length > 0 && (
          <p className="muted">
            More individual lectures will appear here as they are published in Creator Studio.
          </p>
        )}
      </div>
    </>
  )
}
