import { normalizePrivacy, sharedActivity } from '../utils/privacy'
import { useSyncExternalStore } from 'react'
import {
  BADGES, USER,
  DEFAULT_PREFS,
  DEFAULT_SETTINGS,
  SEED_EARNED_BADGES,
  SEED_FRIENDS,
  SEED_RUNS,
  SEED_SAVED_ROUTE_IDS,
} from '../data/mockData'
import { withDemoActivities } from '../utils/demoFriends'
import { t } from '../i18n'
import { recordActivity } from '../utils/activities'
import { dailyRouteId, generateRoute, getRoute, pickRoute } from '../utils/routes'

// Version 4 was the last demo-only format.
const STORAGE_KEY = 'georun:state'
const VERSION = 6

const initialTheme = () =>
  window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'georun-dark' : 'georun-light'

const createInitialState = (demo = false) => ({
  preferencesSet: demo,
  profile: demo ? USER : null, tracks: {},
  version: VERSION,
  theme: initialTheme(),
  routeDay: new Date().toDateString(),
  routeId: demo ? DEFAULT_PREFS.routeId : null,
  prefs: { distanceKm: 5, lighting: false, fountains: false, sidewalkOnly: false },
  routeDraft: null,
  savedRouteIds: demo ? [...SEED_SAVED_ROUTE_IDS] : [],
  currentRun: null, // { routeId } | { routeId: 'free' }
  lastRun: null,
  runs: demo ? [...SEED_RUNS] : [],
  friends: demo ? [...SEED_FRIENDS] : [],
  earnedBadges: demo ? [...SEED_EARNED_BADGES] : [],
  privacy: { ...DEFAULT_SETTINGS.privacy },
  notifications: { ...DEFAULT_SETTINGS.notifications },
})

function hydrate(data) {
  const tracks = { ...data.tracks }
  const normalize = run => recordActivity(run, tracks)
  return {
    ...data, tracks, version: VERSION,
    runs: data.runs.map(normalize),
    lastRun: data.lastRun && normalize(data.lastRun),
    friends: data.friends.map(friend => ({
      ...friend, sharedActivities: friend.sharedActivities.map(normalize),
    })),
  }
}

function validDraft(draft, tracks) {
  return draft && getRoute(draft.routeId, tracks) && Number.isFinite(draft.distanceKm) &&
    draft.distanceKm >= 2 && draft.distanceKm <= 10 && typeof draft.sidewalkOnly === 'boolean' &&
    [draft.lighting, draft.fountains].every((value) => ['neutral', 'more', 'less'].includes(value))
}

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if ([4, 5, VERSION].includes(saved?.version)) {
      const base = createInitialState(saved.version === 4)
      const data = {
        ...base,
        ...saved,
        preferencesSet: saved.preferencesSet ?? Boolean(saved.profile || base.profile),
        prefs: { ...base.prefs, ...saved.prefs },
        routeDraft: validDraft(saved.routeDraft, saved.tracks) ? {
          initialSidewalk: saved.prefs?.sidewalkOnly ?? false,
          source: saved.routeDraft.generated ? 'generated' : 'route',
          ...saved.routeDraft,
        } : null,
        version: VERSION,
        privacy: normalizePrivacy({ ...base.privacy, ...saved.privacy }),
        friends: (saved.friends ?? base.friends).map(friend => {
          if (!friend.demoPrivacy) return friend
          const demoPrivacy = normalizePrivacy(friend.demoPrivacy)
          const sharedActivities = friend.sharedActivities.map(run =>
            sharedActivity(run, demoPrivacy, t('friends.privateTitle'))).filter(Boolean)
          return { ...friend, demoPrivacy, sharedActivities }
        }),
        notifications: { ...base.notifications, ...saved.notifications },
      }
      return saved.version === 4 ? hydrate(data) : data
    }
  } catch {
    // Corrupted or blocked storage: fall back to a clean guest session.
  }
  return createInitialState()
}

let state = load()
document.documentElement.dataset.theme = state.theme

const listeners = new Set()

function setState(patch) {
  state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) }
  document.documentElement.dataset.theme = state.theme
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Private mode / quota: continue in memory.
  }
  listeners.forEach((fn) => fn())
}

const subscribe = (fn) => {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export const actions = {
  toggleTheme: () => setState((s) => ({ theme: s.theme === 'georun-dark' ? 'georun-light' : 'georun-dark' })),

  refreshDay() {
    const now = new Date()
    if (state.routeDay !== now.toDateString()) {
      setState({ routeId: dailyRouteId(state, now), routeDay: now.toDateString() })
    }
  },

  editRoute(route, source) {
    setState({ routeDraft: {
      routeId: route.id, source, initialSidewalk: state.prefs.sidewalkOnly,
      distanceKm: Math.min(10, Math.max(2, Math.round(route.distanceKm * 10) / 10)),
      lighting: 'neutral',
      fountains: 'neutral',
      sidewalkOnly: state.prefs.sidewalkOnly,
    } })
  },

  updateDraft: (patch) => setState({ routeDraft: { ...state.routeDraft, ...patch } }),

  cancelEdit(routeId) {
    if (!state.routeDraft || state.routeDraft.routeId !== routeId) return false
    setState({ routeDraft: null })
    return true
  },

  regenerateRoute() {
    const draft = state.routeDraft
    const result = pickRoute(getRoute(draft.routeId, state.tracks), draft)
    const { route } = result
    setState({
      routeDraft: null,
      ...(route.id.startsWith('variant-') && { tracks: { ...state.tracks, [route.id]: route } }),
      ...(draft.source === 'today' && state.profile && {
        routeId: route.id, routeDay: new Date().toDateString(),
      }),
    })
    return result
  },

  toggleSavedRoute: (id) =>
    setState((s) => ({
      savedRouteIds: s.savedRouteIds.includes(id)
        ? s.savedRouteIds.filter((x) => x !== id)
        : [...s.savedRouteIds, id],
    })),

  startRun: (routeId) => setState({ currentRun: { routeId }, lastRun: null }),

  abandonRun: () => setState({ currentRun: null }),

  finishRun(run) {
    const tracks = { ...state.tracks }
    const lastRun = recordActivity({ id: `run-${Date.now()}`, date: new Date().toISOString(), ...run }, tracks)
    setState({ currentRun: null, lastRun, tracks })
  },

  configure(prefs, name) {
    const profile = name ? { name, initials: name[0].toUpperCase() } : state.profile
    setState({ profile, prefs, preferencesSet: true, routeDay: new Date().toDateString(), routeId: profile ? generateRoute(prefs).id : null })
  },

  saveLastRun() {
    if (!state.lastRun) return
    const runs = [state.lastRun, ...state.runs]
    const unlocked = BADGES.filter((b) => !state.earnedBadges.includes(b.id) && b.earns(state.lastRun, runs)).map((b) => b.id)
    setState((s) => ({
      runs,
      lastRun: null,
      earnedBadges: unlocked.length ? [...s.earnedBadges, ...unlocked] : s.earnedBadges,
    }))
  },

  discardLastRun: () => setState({ lastRun: null }),

  addFriend(name) {
    const trimmed = name.trim()
    if (!trimmed) return
    const id = `f-${Date.now()}`
    const friend = { id, name: trimmed, initials: trimmed[0].toUpperCase(), badgeCount: 0, isNew: false, sharedActivities: [] }
    setState({ friends: [friend, ...state.friends] })
  },

  generateFriendActivities(id) {
    setState(({ friends }) => ({
      friends: friends.map(friend => friend.id === id
        ? withDemoActivities(friend, friends, t('friends.privateTitle')) : friend),
    }))
  },

  removeFriend: (id) => setState((s) => ({ friends: s.friends.filter((f) => f.id !== id) })),

  updatePrivacy: (patch) => setState((s) => ({ privacy: { ...s.privacy, ...patch } })),

  updateNotifications: (patch) => setState((s) => ({ notifications: { ...s.notifications, ...patch } })),

  resetDemoData: (demo) => setState(hydrate(createInitialState(demo))),
}

export function useAppStore() {
  const snapshot = useSyncExternalStore(subscribe, () => state)
  return [snapshot, actions]
}
