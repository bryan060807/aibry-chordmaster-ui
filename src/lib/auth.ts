const LOCAL_DEVELOPMENT_API_URL = 'http://localhost:3002'
const DEFAULT_PUBLIC_API_URL = 'https://api-chordmaster.aibry.shop'
const LOCAL_API_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '[::1]'])

function normalizeApiBaseUrl(value: string | undefined) {
  return typeof value === 'string' ? value.trim().replace(/\/+$/, '') : ''
}

function isLocalApiTarget(value: string) {
  if (!value || value.startsWith('/')) {
    return false
  }

  try {
    return LOCAL_API_HOSTS.has(new URL(value).hostname.toLowerCase())
  } catch {
    return false
  }
}

function baseIncludesApiPrefix(value: string) {
  if (!value) {
    return false
  }

  if (value.startsWith('/')) {
    return value === '/api' || value.endsWith('/api')
  }

  try {
    return new URL(value).pathname.replace(/\/+$/, '') === '/api'
  } catch {
    return value.endsWith('/api')
  }
}

function joinApiPath(base: string, suffix: string) {
  const normalizedSuffix = suffix.startsWith('/') ? suffix : `/${suffix}`
  return `${base}${normalizedSuffix}`
}

function resolveChordmasterApiUrl() {
  const configuredApiUrl = normalizeApiBaseUrl(import.meta.env.VITE_CHORDMASTER_API_URL)

  if (import.meta.env.DEV) {
    return configuredApiUrl || LOCAL_DEVELOPMENT_API_URL
  }

  if (!configuredApiUrl) {
    console.warn(
      `[ChordMaster] VITE_CHORDMASTER_API_URL was not set for this production bundle. Defaulting browser API calls to ${DEFAULT_PUBLIC_API_URL}.`,
    )
    return DEFAULT_PUBLIC_API_URL
  }

  if (isLocalApiTarget(configuredApiUrl)) {
    console.warn(
      '[ChordMaster] This production bundle is using a localhost API target. That is only correct for same-host Windows testing.',
    )
  }

  return configuredApiUrl
}

export const chordmasterApiUrl = resolveChordmasterApiUrl()

export function apiUrl(routePath: string) {
  const normalizedRoutePath = routePath.replace(/^\/+/, '')
  const apiPrefix = baseIncludesApiPrefix(chordmasterApiUrl) ? '' : '/api'

  return joinApiPath(chordmasterApiUrl, `${apiPrefix}/${normalizedRoutePath}`)
}

export const healthApiUrl = apiUrl('health')
export const songsApiUrl = apiUrl('songs')

export async function fetchJson<T = unknown>(url: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers || undefined)
  if (init?.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  const response = await fetch(url, {
    ...init,
    headers,
  })

  if (!response.ok) {
    let message = `Request failed with ${response.status}`

    try {
      const payload = (await response.json()) as { error?: string }
      if (payload.error) {
        message = payload.error
      }
    } catch {
      // Fall back to the status-derived message.
    }

    throw new Error(message)
  }

  return (await response.json()) as T
}
