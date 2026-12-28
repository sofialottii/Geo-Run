import { Award, Dice5, MoreVertical, UserMinus } from 'lucide-react'
import ScreenHeader from '../components/ScreenHeader'
import RouteCard from '../components/ui/RouteCard'
import { t } from '../i18n'
import { goBack } from '../router'
import { useAppStore } from '../store/useAppStore'

export default function FriendProfileView({ friendId }) {
  const [state, actions] = useAppStore()
  const friend = state.friends.find((f) => f.id === friendId)

  if (!friend) {
    return (
      <div>
        <ScreenHeader title={t('friends.header')} backTo="/friends" />
        <p className="p-8 text-center text-sm text-base-content/60">{t('friends.notFound')}</p>
      </div>
    )
  }

  const remove = () => {
    if (!window.confirm(t('friends.removeConfirm', { name: friend.name }))) return
    actions.removeFriend(friend.id)
    goBack('/friends')
  }

  return (
    <div className="pb-10">
      <ScreenHeader
        title={friend.name}
        backTo="/friends"
        right={
          <button className="btn btn-ghost btn-circle size-11" aria-label={friend.name}>
            <MoreVertical size={20} />
          </button>
        }
      />

      <div className="space-y-6 px-5 pt-4">
        <div className="flex flex-col items-center gap-2 text-center">
          <span className="grid size-20 place-items-center rounded-full bg-base-300 text-2xl font-extrabold">
            {friend.initials}
          </span>
          <h2 className="text-xl font-extrabold">{friend.name}</h2>
          {friend.demoPrivacy?.showBadges !== false && <span className="inline-flex items-center gap-1.5 rounded-full bg-base-100 px-3 py-1 text-xs font-semibold shadow-sm">
            <Award size={14} /> {t('friends.badgesVisible', { n: friend.badgeCount })}
          </span>}
        </div>

        <section className="space-y-2.5">
          <h3 className="text-base font-bold">{t('friends.shared')}</h3>
          {!friend.sharedActivities.length || friend.demoPrivacy ? (
            <button className="btn btn-block min-h-11 rounded-xl bg-base-200 text-sm text-base-content/75 shadow-none"
              onClick={() => actions.generateFriendActivities(friend.id)}>
              <Dice5 size={16} /> {t('friends.demoGenerate')}
            </button>
          ) : null}
          {friend.sharedActivities.length === 0 ? (
            <p className="py-4 text-center text-sm text-base-content/55">{t('friends.noShared')}</p>
          ) : (
            <ul className="space-y-2">
              {friend.sharedActivities.map((act) => (
                <li key={act.id}><RouteCard activity={act} friend={friend} /></li>
              ))}
            </ul>
          )}
        </section>

        <button className="btn btn-outline btn-error btn-block min-h-12 rounded-full" onClick={remove}>
          <UserMinus size={18} /> {t('friends.remove')}
        </button>
      </div>
    </div>
  )
}
