export function timeLeft(expiresAt: string, now = Date.now()): string {
  const diffMs = new Date(expiresAt).getTime() - now
  if (diffMs <= 0) return 'Expired'

  const minutes = Math.round(diffMs / 60000)
  if (minutes < 60) return `${minutes} min left`

  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60
  if (hours < 24) {
    return remainingMinutes
      ? `${hours}h ${remainingMinutes}m left`
      : `${hours}h left`
  }

  const days = Math.floor(hours / 24)
  return `${days} day${days === 1 ? '' : 's'} left`
}

export function expiryTone(expiresAt: string, now = Date.now()): string {
  const hours = (new Date(expiresAt).getTime() - now) / 3600000
  if (hours <= 0) return 'bg-stone-200 text-stone-600'
  if (hours <= 2) return 'bg-red-100 text-red-800'
  if (hours <= 5) return 'bg-amber-100 text-amber-900'
  return 'bg-emerald-100 text-emerald-900'
}

export function relativeTime(iso: string): string {
  const minutes = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60000))
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  return `${Math.round(hours / 24)}d ago`
}

export function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

export function save<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage can be unavailable in private browsing; the app still works in memory.
  }
}
