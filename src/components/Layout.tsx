import { useEffect, useRef } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/AuthContext'
import { takePostLoginPath } from '../lib/postLogin'
import { YOUTUBE_CHANNEL } from '../lib/constants'

const topLinks = [
  { to: '/', label: 'Home', end: true },
  { to: '/notes', label: 'Notes' },
  { to: '/lectures', label: 'Lectures' },
  { to: '/calculators', label: 'Calculators' },
  { to: '/store', label: 'Store' },
  { to: '/courses', label: 'Courses' },
  { to: '/about', label: 'About' },
]

const menuLinks = [
  { to: '/', label: 'Home', end: true },
  { to: '/notes', label: 'Notes' },
  { to: '/lectures', label: 'Lectures' },
  { to: '/ga-solutions', label: 'GA Solutions' },
  { to: '/past-papers', label: 'Past papers' },
  { to: '/calculators', label: 'Calculators' },
  { to: '/store', label: 'Notes store' },
  { to: '/courses', label: 'Courses' },
  { to: '/purchases', label: 'My purchases' },
  { to: '/about', label: 'About CN ROY' },
]

const pageTitles: Record<string, string> = {
  '/notes': 'Notes',
  '/lectures': 'Lectures',
  '/ga-solutions': 'GA Solutions',
  '/past-papers': 'Past Papers',
  '/calculators': 'Calculators',
  '/store': 'Notes store',
  '/purchases': 'My purchases',
  '/courses': 'Courses',
  '/about': 'About',
  '/login': 'Sign in',
}

function Brand() {
  return (
    <>
      <img className="brand-avatar" src="/images/portrait.jpg" alt="" width="38" height="38" />
      <span>CN ROY</span>
    </>
  )
}

export function Layout() {
  const { user, isAdmin, loading, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const menu = useRef<HTMLDetailsElement>(null)
  const main = useRef<HTMLElement>(null)

  // After the Google sign-in redirect, continue to the page the visitor wanted.
  useEffect(() => {
    if (!user) return

    const path = takePostLoginPath()
    if (path) navigate(path, { replace: true })
  }, [user, navigate])

  // Each page change: close the menu, reset scroll and set a descriptive title.
  useEffect(() => {
    if (menu.current) menu.current.open = false
    window.scrollTo(0, 0)

    const path = location.pathname.replace(/\/$/, '') || '/'
    const name = path.startsWith('/studio') ? 'Creator Studio' : pageTitles[path]
    document.title = name ? `${name} · CN ROY` : 'CN ROY | Study Hub'
  }, [location.pathname])

  // Close the menu on outside click or Escape.
  useEffect(() => {
    function onClick(event: MouseEvent) {
      const details = menu.current
      if (details?.open && !details.contains(event.target as Node)) {
        details.open = false
      }
    }

    function onKey(event: KeyboardEvent) {
      const details = menu.current
      if (event.key === 'Escape' && details?.open) {
        details.open = false
        details.querySelector('summary')?.focus()
      }
    }

    document.addEventListener('click', onClick)
    document.addEventListener('keydown', onKey)

    return () => {
      document.removeEventListener('click', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [])

  return (
    <>
      <a
        className="skip"
        href="#main"
        onClick={event => {
          event.preventDefault()
          main.current?.focus()
        }}
      >
        Skip to content
      </a>

      <header className="mast">
        <div className="mast-inner">
          <Link className="brand" to="/" aria-label="CN ROY home">
            <Brand />
          </Link>

          <nav className="topnav" aria-label="Primary">
            {topLinks.map(({ to, label, end }) => (
              <NavLink key={to} to={to} end={end}>
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="head-actions">
            <a
              className="channel-btn"
              href={YOUTUBE_CHANNEL}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="yt-mark" aria-hidden="true" />
              <span>YouTube</span>
            </a>

            <details id="site-menu" ref={menu}>
              <summary aria-label="Open navigation menu">
                <span className="menu-bars" aria-hidden="true" />
                <span className="menu-text">Menu</span>
              </summary>

              <nav className="menu-panel" aria-label="All sections">
                {menuLinks.map(({ to, label, end }) => (
                  <NavLink key={to} to={to} end={end}>
                    {label}
                  </NavLink>
                ))}

                <hr />

                {!loading && isAdmin && <NavLink to="/studio">Creator Studio</NavLink>}

                {user ? (
                  <button type="button" onClick={() => void signOut()}>
                    Sign out
                  </button>
                ) : (
                  <NavLink to="/login">Sign in</NavLink>
                )}
              </nav>
            </details>
          </div>
        </div>
      </header>

      <main id="main" tabIndex={-1} ref={main}>
        <Outlet />
      </main>

      <footer>
        <div className="foot-inner">
          <div>
            <Link className="brand" to="/">
              <Brand />
            </Link>
            <p>Independent learning resources for IIT Madras BS students.</p>
          </div>

          <nav aria-label="Footer">
            <NavLink to="/about">About</NavLink>
            <NavLink to="/purchases">My purchases</NavLink>
            {!loading && isAdmin && <NavLink to="/studio">Creator Studio</NavLink>}
            {!loading && !user && <NavLink to="/login">Sign in</NavLink>}
          </nav>
        </div>
      </footer>
    </>
  )
}
