import { useEffect, useRef } from 'react'

// Glassmorphism bottom sheet overlay for map previews and parameter controls.
export default function BottomSheet({ children, className = '', compact = false, onHeight }) {
  const sheet = useRef(null)
  useEffect(() => {
    if (!onHeight) return
    const observer = new ResizeObserver(() => onHeight(sheet.current.offsetHeight))
    observer.observe(sheet.current)
    return () => observer.disconnect()
  }, [onHeight])

  return (
    <div ref={sheet} className={`fixed inset-x-0 bottom-0 z-10 mx-auto max-w-[430px] p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] ${className}`}>
      <div className={`max-h-[70dvh] space-y-3 overflow-y-auto rounded-3xl border border-base-300/60 bg-base-100/90 p-4 shadow-xl backdrop-blur-md transition-all duration-300 motion-reduce:transition-none ${compact ? '[@media(max-height:680px)]:space-y-1 [@media(max-height:680px)]:py-2' : ''}`}>
        <div className="mx-auto h-1 w-10 rounded-full bg-base-300" aria-hidden="true" />
        {children}
      </div>
    </div>
  )
}
