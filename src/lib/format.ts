const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })
const inrWhole = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

/** Formats an amount stored in paise as rupees (e.g. 49900 -> ₹499). */
export function money(paise: number) {
  return (paise % 100 ? inr : inrWhole).format(paise / 100)
}

/** True only for http(s) links, so stored values can never become javascript: URLs. */
export function isHttpUrl(value: string | null | undefined): value is string {
  if (!value) return false

  try {
    const { protocol } = new URL(value)
    return protocol === 'https:' || protocol === 'http:'
  } catch {
    return false
  }
}

export function youtubeThumbnail(url: string | null | undefined) {
  if (!isHttpUrl(url)) return null

  try {
    const parsed = new URL(url)
    let id: string | null = null

    if (parsed.hostname === 'youtu.be') {
      id = parsed.pathname.split('/').filter(Boolean)[0] || null
    } else if (
      ['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(parsed.hostname)
    ) {
      id =
        parsed.searchParams.get('v') ||
        parsed.pathname.match(/\/(?:shorts|embed|live)\/([^/?]+)/)?.[1] ||
        null
    }

    return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : null
  } catch {
    return null
  }
}
