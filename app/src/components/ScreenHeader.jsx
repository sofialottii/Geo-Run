import { goBack } from '../router'
import { ChevronLeft, X } from 'lucide-react'
import { t } from '../i18n'
import logoMaskUrl from '../assets/georun-logo.png'

// Reusable top bar for main tabs (title + right action) and sub-screens (back/close + title + right action).
export default function ScreenHeader({ title, showLogo = false, backTo, onBack, closeIcon = false, right, floating = false }) {
  const Icon = closeIcon ? X : ChevronLeft
  const hasBack = backTo !== undefined || onBack

  const content = (
    <>
      {hasBack && (
        <button
          className="btn btn-ghost btn-square btn-sm min-h-11 min-w-11 rounded-xl"
          onClick={onBack ?? (() => goBack(backTo))}
          aria-label={t(closeIcon ? 'nav.close' : 'nav.back')}
        >
          <Icon size={22} />
        </button>
      )}
      <h1 className={`flex min-w-0 flex-1 items-center gap-2 font-extrabold tracking-tight ${floating ? 'text-base' : 'text-xl'}`}>
        {showLogo && <span
          aria-hidden="true"
          className="size-6 shrink-0 bg-current"
          style={{
            maskImage: `url("${logoMaskUrl}")`,
            WebkitMaskImage: `url("${logoMaskUrl}")`,
            maskSize: 'contain',
            WebkitMaskSize: 'contain',
            maskPosition: 'center',
            WebkitMaskPosition: 'center',
            maskRepeat: 'no-repeat',
            WebkitMaskRepeat: 'no-repeat',
          }}
        />}
        <span className="truncate">{title}</span>
      </h1>
      {right}
    </>
  )

  if (floating) {
    return (
      <header className="fixed inset-x-0 top-0 z-10 mx-auto max-w-[430px] p-4 pt-[max(1rem,env(safe-area-inset-top))]">
        <div className="flex items-center gap-2 rounded-3xl border border-base-300/60 bg-base-100/85 p-1.5 shadow-xl backdrop-blur-md">
          {content}
        </div>
      </header>
    )
  }

  return (
    <header className="sticky top-0 z-10 flex min-h-16 items-center gap-2 bg-base-200/90 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] backdrop-blur-sm">
      {content}
    </header>
  )
}
