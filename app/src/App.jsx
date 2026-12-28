import { useEffect } from 'react'
import { actions } from './store/useAppStore'
import PreferencesView from './views/PreferencesView'
import MobileShell from './components/MobileShell'
import { useHashRoute } from './router'
import HomeView from './views/HomeView'
import NewRunView from './views/NewRunView'
import RouteDetailView from './views/RouteDetailView'
import ActiveRunView from './views/ActiveRunView'
import RunSummaryView from './views/RunSummaryView'
import FriendsView from './views/FriendsView'
import FriendProfileView from './views/FriendProfileView'
import ProfileView from './views/ProfileView'
import SettingsView from './views/SettingsView'

const MAIN_TABS = ['/', '/runs', '/friends']

function resolve(path) {
  if (path.startsWith('/activity/')) return <RunSummaryView activityId={path.slice(10)} />
  if (path.startsWith('/today/')) return <RouteDetailView source="today" routeId={path.slice(7)} />
  if (path.startsWith('/generated/')) return <RouteDetailView source="generated" routeId={path.slice(11)} />
  if (path.startsWith('/route/')) return <RouteDetailView routeId={decodeURIComponent(path.slice(7))} />
  if (path.startsWith('/run/')) return <ActiveRunView key={path} routeId={decodeURIComponent(path.slice(5))} />
  if (path.startsWith('/friend/')) return <FriendProfileView key={path} friendId={decodeURIComponent(path.slice(8))} />
  switch (path) {
    case '/preferences/start': return <PreferencesView key="start" startAfterSave />
    case '/preferences': return <SettingsView dailyOpen />
    case '/activities': return <ProfileView historyOnly />
    case '/runs': return <NewRunView />
    case '/friends': return <FriendsView />
    case '/summary': return <RunSummaryView />
    case '/profile': return <ProfileView />
    case '/settings/preview':
    case '/settings': return <SettingsView />
    default: return <HomeView />
  }
}

export default function App() {
  const path = useHashRoute()
  useEffect(() => {
    let timer
    function refresh() {
      clearTimeout(timer)
      actions.refreshDay()
      const midnight = new Date()
      midnight.setHours(24, 0, 0, 0)
      timer = setTimeout(refresh, midnight.getTime() - Date.now())
    }
    refresh()
    document.addEventListener('visibilitychange', refresh)
    window.addEventListener('pageshow', refresh)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', refresh)
      window.removeEventListener('pageshow', refresh)
    }
  }, [])

  return (
    <MobileShell showNav={MAIN_TABS.includes(path)} activePath={path}>
      {resolve(path)}
    </MobileShell>
  )
}
