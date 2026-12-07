import { useMemo } from 'react'
import { YouTubeCard } from '../components/YouTubeCard'
import { GA_PLAYLIST_ID, GA_PLAYLIST_URL } from '../lib/constants'
import { youtubeThumbnail } from '../lib/format'
import { resourceSubject, useResources } from '../lib/resources'

type Entry = {
  id: string
  title: string
  week: number | null
  url: string | null
  thumbnail: string | null
}

// Shown only until the first GA solution is published in Creator Studio.
const seed: { name: string; playlist: string; lectures: { week: number; id: string; title: string }[] }[] = [
  {
    name: 'Statistics for Data Science 1',
    playlist: GA_PLAYLIST_URL,
    lectures: [
      { week: 1, id: 'AQYM0wHb7TI', title: 'Week 1 Graded Assignment Statistics Complete Explanation' },
      { week: 2, id: 'oFDf8jInwh8', title: 'Week 2 graded assignment Statistics Complete Explanation' },
      { week: 3, id: 'PRAXsshWyZU', title: 'Week 3 Graded Assignment Statistics Complete Explanation' },
      { week: 4, id: 'pZfMgqrAog0', title: 'Week 4 Graded Assignment Statistics Complete Explanation' },
    ],
  },
]

export function GASolutions() {
  const { items, subjects, loading, error } = useResources('ga_solution')

  const groups = useMemo(() => {
    if (items.length === 0) {
      return seed.map(subject => ({
        name: subject.name,
        playlist: subject.playlist as string | null,
        entries: subject.lectures.map<Entry>(lecture => ({
          id: lecture.id,
          title: lecture.title,
          week: lecture.week,
          url: `https://www.youtube.com/watch?v=${lecture.id}&list=${GA_PLAYLIST_ID}`,
          thumbnail: `https://i.ytimg.com/vi/${lecture.id}/hqdefault.jpg`,
        })),
      }))
    }

    const byName = new Map<string, Entry[]>()

    for (const item of items) {
      const name = resourceSubject(item, subjects) || 'Other subjects'
      const list = byName.get(name) ?? []
      list.push({
        id: item.id,
        title: item.title,
        week: item.week,
        url: item.url,
        thumbnail: youtubeThumbnail(item.url),
      })
      byName.set(name, list)
    }

    return [...byName.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([name, entries]) => ({
        name,
        playlist: null as string | null,
        entries: entries.sort((a, b) => (a.week ?? 99) - (b.week ?? 99)),
      }))
  }, [items, subjects])

  return (
    <>
      <h1 className="page-title">GA Solutions</h1>
      <p>Graded Assignment solution lectures organized by subject and week.</p>

      {loading && <p>Loading…</p>}
      {error && <p role="alert">{error}</p>}

      {!loading && !error && groups.map(group => (
        <section className="section" key={group.name}>
          <div className="sectionhead">
            <h2>{group.name}</h2>
            {group.playlist && (
              <a className="outline" href={group.playlist} target="_blank" rel="noopener noreferrer">
                Open YouTube playlist
              </a>
            )}
          </div>

          <div className="grid lecture-grid">
            {group.entries.map(entry => (
              <YouTubeCard
                key={entry.id}
                title={entry.title}
                label={entry.week !== null ? `Week ${entry.week}` : 'GA solution'}
                url={entry.url}
                thumbnail={entry.thumbnail}
              />
            ))}
          </div>
        </section>
      ))}
    </>
  )
}
