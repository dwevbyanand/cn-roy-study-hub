import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Pencil, Trash2, X } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { degrees } from '../lib/constants'
import { isHttpUrl, money } from '../lib/format'
import { subjectsFor } from '../lib/syllabus'
import type { Product } from '../lib/store'

export function StudioStore() {
  const [items, setItems] = useState<Product[]>([])
  const [editing, setEditing] = useState<Product | null>(null)
  const [kind, setKind] = useState<'note' | 'course'>('note')
  const [degree, setDegree] = useState('ds')
  const [subject, setSubject] = useState('')
  const [title, setTitle] = useState('')
  const [price, setPrice] = useState('')
  const [paymentUrl, setPaymentUrl] = useState('')
  const [description, setDescription] = useState('')
  const [hidden, setHidden] = useState(false)
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)

  const subjectChoices = [
    ...new Set([
      ...subjectsFor(degree as 'ds' | 'mg' | 'both'),
      ...(subject ? [subject] : []),
    ]),
  ].sort((a, b) => a.localeCompare(b))

  async function load() {
    if (!supabase) return

    // Admins also see hidden products (policy: admin full access).
    const { data, error } = await supabase
      .from('store_products')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      setMessage(error.message)
      return
    }

    setItems((data ?? []) as Product[])
  }

  useEffect(() => {
    void load()
  }, [])

  function reset() {
    setEditing(null)
    setKind('note')
    setDegree('ds')
    setSubject('')
    setTitle('')
    setPrice('')
    setPaymentUrl('')
    setDescription('')
    setHidden(false)
  }

  function edit(item: Product) {
    setEditing(item)
    setKind(item.kind)
    setDegree(item.degree)
    setSubject(item.subject)
    setTitle(item.title)
    setPrice(String(item.amount / 100))
    setPaymentUrl(item.payment_url ?? '')
    setDescription(item.description ?? '')
    setHidden(item.hidden)
    setMessage('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!supabase) {
      setMessage('Supabase is not configured.')
      return
    }

    const amount = Math.round(Number(price) * 100)

    if (!title.trim() || !subject) {
      setMessage('Please enter a title and choose a subject.')
      return
    }

    if (!Number.isFinite(amount) || amount < 100) {
      setMessage('Enter a price of at least ₹1.')
      return
    }

    if (paymentUrl.trim() && !isHttpUrl(paymentUrl.trim())) {
      setMessage('The checkout link must start with https://')
      return
    }

    setSaving(true)
    setMessage('Saving...')

    const row = {
      kind,
      degree,
      subject,
      title: title.trim(),
      description: description.trim() || null,
      amount,
      payment_url: paymentUrl.trim() || null,
      hidden,
    }

    const { error } = editing
      ? await supabase.from('store_products').update(row).eq('id', editing.id)
      : await supabase.from('store_products').insert(row)

    setSaving(false)

    if (error) {
      setMessage(error.message)
      return
    }

    setMessage(editing ? 'Product updated.' : 'Product listed.')
    reset()
    await load()
  }

  async function remove(item: Product) {
    if (!supabase || !confirm(`Delete "${item.title}"?`)) return

    const { error } = await supabase.from('store_products').delete().eq('id', item.id)

    if (error) {
      setMessage(error.message)
      return
    }

    if (editing?.id === item.id) reset()
    setMessage('Product deleted.')
    await load()
  }

  return (
    <section className="page">
      <Link to="/studio" className="studio-back">
        <ArrowLeft size={16} /> Back to Creator Studio
      </Link>

      <div className="page-heading">
        <div className="eyebrow">CONTENT MANAGEMENT</div>
        <h1>Manage Store</h1>
        <p>List paid notes and courses. Paste the Razorpay payment link as the checkout link.</p>
      </div>

      <div className="panel">
        <h2>{editing ? 'Edit product' : 'List a product'}</h2>

        <form className="studio-form" onSubmit={save}>
          <label>
            Product type
            <select value={kind} onChange={e => setKind(e.target.value as 'note' | 'course')}>
              <option value="note">Notes pack</option>
              <option value="course">Course</option>
            </select>
          </label>

          <label>
            Degree
            <select
              value={degree}
              onChange={e => {
                setDegree(e.target.value)
                setSubject('')
              }}
            >
              <option value="ds">{degrees.ds}</option>
              <option value="mg">{degrees.mg}</option>
              <option value="both">Both degrees</option>
            </select>
          </label>

          <label>
            Subject
            <select value={subject} onChange={e => setSubject(e.target.value)} required>
              <option value="">Select a subject</option>
              {subjectChoices.map(name => <option key={name}>{name}</option>)}
            </select>
          </label>

          <label>
            Product title
            <input
              value={title}
              maxLength={120}
              required
              onChange={e => setTitle(e.target.value)}
            />
          </label>

          <label>
            Price in INR (₹)
            <input
              type="number"
              inputMode="decimal"
              step="0.01"
              min="1"
              max="9999999.99"
              required
              value={price}
              onChange={e => setPrice(e.target.value)}
            />
          </label>

          <label>
            Checkout link (optional until payments are connected)
            <input
              type="url"
              value={paymentUrl}
              onChange={e => setPaymentUrl(e.target.value)}
              placeholder="https://rzp.io/..."
            />
          </label>

          <label>
            Description
            <textarea
              rows={3}
              maxLength={600}
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Which weeks, topics or lessons are included?"
            />
          </label>

          <label className="check-row">
            <input type="checkbox" checked={hidden} onChange={e => setHidden(e.target.checked)} />
            Hide this product from the public store
          </label>

          <div className="form-actions">
            <button type="submit" disabled={saving}>
              {saving ? 'Saving...' : editing ? 'Save changes' : 'List product'}
            </button>

            {editing && (
              <button type="button" className="outline" onClick={reset} disabled={saving}>
                <X size={16} /> Cancel editing
              </button>
            )}
          </div>

          {message && <p role="status">{message}</p>}
        </form>
      </div>

      <section className="section">
        <h2>Products ({items.length})</h2>

        <div className="studio-list">
          {items.map(item => (
            <div className="studio-list-item" key={item.id}>
              <div>
                <strong>{item.title}</strong>
                <p>
                  {item.subject} · {money(item.amount)}
                  {item.hidden ? ' · hidden' : ''}
                  {item.payment_url ? '' : ' · no checkout link'}
                </p>
              </div>

              <div className="studio-row">
                <button type="button" className="outline" onClick={() => edit(item)}>
                  <Pencil size={16} /> Edit
                </button>
                <button type="button" className="outline" onClick={() => void remove(item)}>
                  <Trash2 size={16} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </section>
  )
}
