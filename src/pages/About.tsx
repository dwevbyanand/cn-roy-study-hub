import { Glyph } from '../lib/Glyph'
import { YOUTUBE_CHANNEL } from '../lib/constants'

export function About() {
  return (
    <section className="profile" aria-labelledby="profile-name">
      <h1 id="profile-name">CN ROY</h1>
      <blockquote lang="sa">तमसो मा ज्योतिर्गमय...</blockquote>
      <a
        className="profile-channel"
        href={YOUTUBE_CHANNEL}
        target="_blank"
        rel="noopener noreferrer"
      >
        <span className="profile-channel-icon"><Glyph name="video" /></span>
        <span>
          <strong>YouTube</strong>
          <span>@cn-roy</span>
        </span>
      </a>
    </section>
  )
}
