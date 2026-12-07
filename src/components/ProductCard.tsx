import { degreeLabel } from '../lib/constants'
import { isHttpUrl, money } from '../lib/format'
import type { Product } from '../lib/store'

export function ProductCard({ item }: { item: Product }) {
  const label = item.kind === 'course' ? 'Buy course' : 'Buy notes'

  return (
    <article className="product-card">
      <span className="subject-meta">{item.subject}</span>
      <h3>{item.title}</h3>
      <p>{degreeLabel(item.degree)}</p>
      {item.description && <p>{item.description}</p>}
      <p className="price">{money(item.amount)}</p>

      <div className="actions">
        {isHttpUrl(item.payment_url) ? (
          <a
            className="primary"
            href={item.payment_url}
            target="_blank"
            rel="noopener noreferrer"
          >
            {label}
          </a>
        ) : (
          <button type="button" className="primary" disabled>
            Checkout opening soon
          </button>
        )}
      </div>

      <p className="support-text">
        {isHttpUrl(item.payment_url)
          ? 'Payment and access through the creator’s checkout.'
          : 'This product is listed but its checkout is not connected yet.'}
      </p>
    </article>
  )
}
