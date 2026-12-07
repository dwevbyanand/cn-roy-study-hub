import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../lib/AuthContext'
import { money } from '../lib/format'
import { supabase } from '../lib/supabase'
import type { Order } from '../lib/store'

const statusText: Record<Order['status'], string> = {
  paid: 'Payment confirmed',
  pending: 'Payment pending',
  expired: 'Checkout expired',
  cancelled: 'Checkout cancelled',
}

export function Purchases() {
  const { user, loading: authLoading } = useAuth()
  const location = useLocation()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!user || !supabase) return

    const client = supabase
    let active = true

    async function load() {
      setLoading(true)
      setError(false)

      const { data, error } = await client
        .from('store_orders')
        .select('id, status, amount, created_at, store_products(title, kind)')
        .order('created_at', { ascending: false })

      if (!active) return

      if (error) {
        console.error('Could not load orders:', error)
        setError(true)
      } else {
        setOrders((data ?? []) as unknown as Order[])
      }

      setLoading(false)
    }

    void load()

    return () => {
      active = false
    }
  }, [user, attempt])

  return (
    <>
      <h1 className="page-title">My purchases</h1>
      <p>
        Notes and courses bought through this site’s checkout. For purchases made on an
        external store, use its receipt.
      </p>

      <div aria-live="polite">
        {authLoading || loading ? (
          <p>Loading purchases…</p>
        ) : !user ? (
          <Link className="primary" to="/login" state={{ from: location.pathname }}>
            Sign in to see purchases
          </Link>
        ) : error ? (
          <p className="empty">
            Purchases could not load.{' '}
            <button type="button" className="outline" onClick={() => setAttempt(n => n + 1)}>
              Try again
            </button>
          </p>
        ) : orders.length === 0 ? (
          <>
            <p className="empty">Your purchased notes and courses will appear here.</p>
            <div className="actions filter">
              <Link className="outline" to="/store">Browse notes store</Link>
              <Link className="outline" to="/courses">Browse courses</Link>
            </div>
          </>
        ) : (
          <div className="grid">
            {orders.map(order => (
              <article className="product-card" key={order.id}>
                <div className="subject-meta">
                  {order.store_products?.kind === 'course' ? 'Course' : 'Notes'}
                </div>
                <h3>{order.store_products?.title ?? 'Purchased item'}</h3>
                <p>{money(order.amount)}</p>
                <p>
                  <span className={`order-status ${order.status}`}>
                    {statusText[order.status] ?? order.status}
                  </span>
                </p>
              </article>
            ))}
          </div>
        )}
      </div>
    </>
  )
}
