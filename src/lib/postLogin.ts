
// Remembers where a visitor was heading before they were sent to /login, so
// they can be taken there after the Google sign-in redirect comes back.
const KEY = 'postLoginPath'

export function rememberPostLoginPath(path: string) {
  try {
    sessionStorage.setItem(KEY, path)
  } catch {
    // Storage can be blocked (private mode); the redirect is only a convenience.
  }
}

export function takePostLoginPath(): string | null {
  try {
    const path = sessionStorage.getItem(KEY)

    if (path === null) return null

    sessionStorage.removeItem(KEY)

    // Only same-site paths are allowed, never full URLs.
    return path.startsWith('/') && !path.startsWith('//') ? path : null
  } catch {
    return null
  }
}
