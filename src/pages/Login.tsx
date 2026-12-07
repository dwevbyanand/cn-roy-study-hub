
import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/AuthContext'
import { rememberPostLoginPath } from '../lib/postLogin'

export function Login() {
  const { user, isAdmin, loading: authLoading, signOut } = useAuth()
  const location = useLocation()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function signInWithGoogle() {
    if (!supabase) {
      setError('Sign-in is not available right now.')
      return
    }

    setLoading(true)
    setError('')

    // If an admin page sent the visitor here, bring them back to it afterwards.
    const from = (location.state as { from?: string } | null)?.from
    if (from) rememberPostLoginPath(from)

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
      },
    })

    if (error) {
      console.error('Google sign-in failed:', error)
      setError('Could not start Google sign-in. Please try again.')
      setLoading(false)
    }
  }

  if (user) {
    return (
      <section className="login-page">
        <div className="login-card">
          <h1>You are signed in</h1>

          <p>
            {authLoading
              ? 'Checking your account...'
              : isAdmin
                ? 'This account has administrator access.'
                : 'This account is signed in.'}
          </p>

          {!authLoading && isAdmin && (
            <Link className="primary" to="/studio">
              Open Creator Studio
            </Link>
          )}

          <button
            type="button"
            className="outline"
            onClick={() => void signOut()}
          >
            Sign out
          </button>
        </div>
      </section>
    )
  }

  return (
    <section className="login-page">
      <div className="login-card">
        <h1>Sign in</h1>

        <p>
          Use your Google account. For now, signing in is only needed for the
          administrator area (Creator Studio).
        </p>

        <button
          type="button"
          className="primary"
          onClick={signInWithGoogle}
          disabled={loading}
        >
          {loading ? 'Redirecting...' : 'Continue with Google'}
        </button>

        {error && <p role="alert">{error}</p>}
      </div>
    </section>
  )
}
