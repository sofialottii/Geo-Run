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
  if (path.startsWith('/route/')) return <RouteDetailView routeId={decodeURIComponent(path.slice(7))} />
  if (path.startsWith('/run/')) return <ActiveRunView key={path} routeId={decodeURIComponent(path.slice(5))} />
  if (path.startsWith('/friend/')) return <FriendProfileView key={path} friendId={decodeURIComponent(path.slice(8))} />
  switch (path) {
    case '/runs': return <NewRunView />
    case '/friends': return <FriendsView />
    case '/summary': return <RunSummaryView />
    case '/profile': return <ProfileView />
    case '/settings': return <SettingsView />
    default: return <HomeView />
  }
}

export default function App() {
  const path = useHashRoute()

  return (
    <MobileShell showNav={MAIN_TABS.includes(path)} activePath={path}>
      {resolve(path)}
    </MobileShell>
  )
}
