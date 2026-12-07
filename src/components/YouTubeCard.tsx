import { Glyph } from '../lib/Glyph'
import { isHttpUrl } from '../lib/format'

type Props = {
  title: string
  label: string
  url: string | null
  thumbnail: string | null
}

export function YouTubeCard({ title, label, url, thumbnail }: Props) {
  const body = (
    <>
      <div className="lecture-cover">
        {thumbnail ? <img src={thumbnail} loading="lazy" alt="" /> : <Glyph name="video" />}
      </div>
      <div className="lecture-label">
        <div className="eyebrow">{label}</div>
        <h3>{title}</h3>
      </div>
    </>
  )

  return isHttpUrl(url) ? (
    <a className="card lecture-card" href={url} target="_blank" rel="noopener noreferrer">
      {body}
    </a>
  ) : (
    <div className="card lecture-card">{body}</div>
  )
}
