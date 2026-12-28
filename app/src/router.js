import { useSyncExternalStore } from 'react'
import { actions } from './store/useAppStore'

// Keep hash URLs for static hosting. Only follow history entries owned by GeoRun.
const pathFromUrl = () => window.location.hash.slice(1) || '/'
const listeners = new Set()
const positions = new Map()
const entry = (path, depth) => ({ path, depth, key: Math.random().toString(36).slice(2) })
const write = (page, replace) => {
  history[replace ? 'replaceState' : 'pushState']({ geoRun: page }, '', '#' + page.path)
}

function initialPage() {
  const path = pathFromUrl()
  const saved = history.state?.geoRun
  if (saved?.path === path) return saved
  const parents = path === '/settings/preview' ? ['/profile', '/settings']
    : path === '/settings' ? ['/profile']
    : path.startsWith('/friend/') ? ['/friends']
    : path === '/run/free' ? ['/runs'] : []
  const paths = path === '/' ? ['/'] : ['/', ...parents, path]
  let page
  paths.forEach((url, depth) => {
    page = entry(url, depth)
    write(page, depth === 0)
  })
  return page
}

let current = initialPage()
let requestExit
export function protectRun(callback) {
  requestExit = callback
  return () => { requestExit = undefined }
}

function show(page) {
  positions.set(current.key, document.querySelector('main')?.scrollTop ?? 0)
  current = page
  listeners.forEach((notify) => notify())
}

export const scrollPosition = () => positions.get(current.key) ?? 0
const subscribe = (notify) => {
  listeners.add(notify)
  return () => listeners.delete(notify)
}
export const useHashRoute = () => useSyncExternalStore(subscribe, () => current.path)

export function navigate(path, { replace = false } = {}) {
  if (path === current.path) return
  if (path === '/run/free') actions.startRun('free')
  const page = entry(path, current.depth + (replace ? 0 : 1))
  write(page, replace)
  show(page)
}

export function followLink(event) {
  if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  const link = event.target.closest('a[href^="#/"]')
  if (!link || link.target || link.hasAttribute('download')) return
  event.preventDefault()
  navigate(link.hash.slice(1))
}

export function goBack(fallbackPath = '/') {
  if (current.depth) history.back()
  else navigate(fallbackPath, { replace: true })
}

function onTraversal() {
  const path = pathFromUrl()
  let page = history.state?.geoRun
  if (page?.key === current.key && path === current.path) return
  // Back dismisses an open editor before leaving its preview.
  if (/^\/(route|generated)\//.test(current.path) && page?.depth < current.depth &&
      actions.cancelEdit(current.path.split('/')[2])) {
    write(current, false)
    return
  }
  // A run can only be resumed while its HUD is mounted. Leaving a
  // summary saves it, so neither screen is valid on a later traversal.
  if (page?.path === path && (path.startsWith('/run/') || path === '/summary')) {
    page = entry('/', page.depth)
    write(page, true)
  } else if (page?.path !== path) {
    page = entry(path, current.depth + 1)
    write(page, true)
  }
  if (current.path.startsWith('/run/') && requestExit) {
    // Keep the mounted HUD and its timers while the user decides.
    write(current, false)
    requestExit()
    return
  }
  if (current.path === '/summary') actions.saveLastRun()
  show(page)
}
window.addEventListener('popstate', onTraversal)
window.addEventListener('hashchange', onTraversal)
