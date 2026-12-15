import type { Conversation } from '../types'
import { BotAvatar } from './BotAvatar'
import { ChatIcon, CloseIcon, CompassIcon, PlusIcon } from './icons'

interface Props {
  conversations: Conversation[]
  activeId: string
  open: boolean
  onSelect: (id: string) => void
  onNew: () => void
  onClose: () => void
}

export function Sidebar({ conversations, activeId, open, onSelect, onNew, onClose }: Props) {
  return (
    <>
      <div
        aria-hidden
        onClick={onClose}
        className={`fixed inset-0 z-30 bg-slate-950/70 backdrop-blur-sm transition-opacity lg:hidden ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
      />
      <aside
        aria-label="Trip history"
        className={`fixed inset-y-0 left-0 z-40 flex w-80 max-w-[85vw] flex-col border-r border-white/5 bg-slate-950 transition-transform lg:static lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex items-center justify-between px-5 py-5">
          <div className="flex items-center gap-2">
            <CompassIcon className="text-amber-300" />
            <span className="text-lg font-bold tracking-tight text-white">TravelMate AI</span>
          </div>
          <button type="button" aria-label="Close menu" onClick={onClose} className="grid size-9 place-items-center rounded-lg text-slate-400 hover:text-white lg:hidden">
            <CloseIcon />
          </button>
        </div>

        <div className="px-4">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-sky-400 to-cyan-300 p-4 text-slate-950">
            <p className="text-lg font-bold">Explorer Plan</p>
            <p className="mt-1 max-w-[9rem] text-xs font-medium leading-snug">Unlock unlimited trip planning and live fares.</p>
            <button type="button" className="mt-3 rounded-lg bg-slate-950 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800">
              Upgrade now
            </button>
            <BotAvatar size={72} className="absolute -bottom-1 right-1" />
          </div>

          <button
            type="button"
            onClick={() => { onNew(); onClose() }}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-sky-300/40 py-2.5 text-sm font-medium text-sky-200 transition-colors hover:bg-sky-300/10"
          >
            <PlusIcon width={18} height={18} /> New trip
          </button>
        </div>

        <h2 className="mt-6 px-5 text-xs font-semibold uppercase tracking-widest text-slate-500">History</h2>
        <nav className="mt-2 flex-1 space-y-1 overflow-y-auto px-3 pb-4">
          {conversations.map((conversation) => {
            const active = conversation.id === activeId
            return (
              <button
                key={conversation.id}
                type="button"
                aria-current={active ? 'true' : undefined}
                onClick={() => { onSelect(conversation.id); onClose() }}
                className={`flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${active ? 'bg-white/10' : 'hover:bg-white/5'}`}
              >
                <ChatIcon width={18} height={18} className={`mt-0.5 shrink-0 ${active ? 'text-sky-300' : 'text-slate-500'}`} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="truncate text-sm font-medium text-slate-100">{conversation.title}</span>
                    <span className="shrink-0 text-[11px] text-slate-500">{conversation.updatedAt}</span>
                  </span>
                  <span className="block truncate text-xs text-slate-400">{conversation.preview}</span>
                </span>
              </button>
            )
          })}
        </nav>
      </aside>
    </>
  )
}
