import { useEffect, useState } from 'react'
import { supabase } from './supabase'

export type Product = {
  id: string
  kind: 'note' | 'course'
  degree: string
  subject: string
  title: string
  description: string | null
  amount: number // paise
  payment_url: string | null
  hidden: boolean
  created_at: string
}

export type Order = {
  id: string
  status: 'pending' | 'paid' | 'expired' | 'cancelled'
  amount: number
  created_at: string
  store_products: Pick<Product, 'title' | 'kind'> | null
}

/** Visible products. Fails soft (returns an error flag) so pages still render. */
export function useProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true

    async function load() {
      setLoading(true)
      setError(false)

      if (!supabase) {
        setError(true)
        setLoading(false)
        return
      }

      const { data, error } = await supabase
        .from('store_products')
        .select('*')
        .eq('hidden', false)
        .order('created_at', { ascending: false })

      if (!active) return

      if (error) {
        console.error('Could not load store products:', error)
        setError(true)
      } else {
        setProducts((data ?? []) as Product[])
      }

      setLoading(false)
    }

    void load()

    return () => {
      active = false
    }
  }, [attempt])

  return { products, loading, error, retry: () => setAttempt(n => n + 1) }
}
