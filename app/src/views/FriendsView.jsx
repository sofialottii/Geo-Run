import { useState } from 'react'
import { ChevronRight, Search, UserPlus } from 'lucide-react'
import ScreenHeader from '../components/ScreenHeader'
import { t } from '../i18n'
import { useAppStore } from '../store/useAppStore'

export default function FriendsView() {
  const [state, actions] = useAppStore()
  const [query, setQuery] = useState('')

  if (!state.profile) return (
    <div><ScreenHeader showLogo title={t('friends.header')} />
      <div className="space-y-4 p-5 text-center">
        <p>{t('flow.friends')}</p>
        <a className="btn btn-primary min-h-12" href="#/profile">{t('flow.setup')}</a>
      </div>
    </div>
  )

  const name = query.trim().replace(/\s+/g, ' ')
  const search = name.toLowerCase()
  const filtered = state.friends.filter(friend => friend.name.toLowerCase().includes(search))
  const canAdd = name.length > 0 && !filtered.some(friend => friend.name.toLowerCase() === search)

  function addFriend() {
    actions.addFriend(name)
    setQuery('')
  }

  return (
    <div>
      <ScreenHeader showLogo title={t('friends.header')} />

      <div className="space-y-4 px-5 pt-2">
        <label className="input input-bordered flex min-h-12 w-full items-center gap-2 rounded-2xl bg-base-100">
          <Search size={18} className="text-base-content/45" />
          <input
            type="search"
            className="min-w-0 grow text-base"
            aria-label={t('friends.search')}
            placeholder={t('friends.search')}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>

        {canAdd && (
          <button type="button" onClick={addFriend}
            className="btn btn-primary min-h-12 w-full rounded-full">
            <UserPlus size={18} className="shrink-0" />
            <span className="truncate">{t('friends.add', { name })}</span>
          </button>
        )}

        <p className="text-xs font-semibold text-base-content/55">
          {t('friends.count', { n: filtered.length })}
        </p>

        {!canAdd && filtered.length === 0 && (
          <p className="py-8 text-center text-sm text-base-content/55">{t('friends.empty')}</p>
        )}
        {filtered.length > 0 && (
          <ul className="space-y-2.5">
            {filtered.map((friend) => (
              <li key={friend.id}>
                <a
                  href={`#/friend/${friend.id}`}
                  className="flex items-center gap-3 rounded-3xl border border-base-300/70 bg-base-100 p-3.5 shadow-sm transition-transform duration-150 active:scale-[0.99]"
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-base-200 text-sm font-bold">
                    {friend.initials}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold">{friend.name}</p>
                    {friend.isNew && (
                      <p className="text-xs font-medium text-base-content/60">{t('friends.newActivity')}</p>
                    )}
                  </div>
                  <ChevronRight size={18} className="text-base-content/40" />
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
