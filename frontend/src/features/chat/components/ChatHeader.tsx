import { BotAvatar } from './BotAvatar'
import { BackIcon, MenuIcon } from './icons'
import { useNavigate } from 'react-router';

interface Props {
  title: string
  onMenu: () => void
}

export function ChatHeader({ title, onMenu }: Props) {
  const navigate = useNavigate();
  return (
    <header className="flex items-center gap-3 border-b border-white/5 px-4 py-3">
      <button type="button" aria-label="Open menu" onClick={onMenu} className="grid size-9 place-items-center rounded-lg text-slate-300 hover:bg-white/5 hover:text-white lg:hidden">
        <MenuIcon />
      </button>
      <BotAvatar size={36} />
      <div className="min-w-0 flex-1">
        <h1 className="truncate text-sm font-semibold text-white">{title}</h1>
        <p className="flex items-center gap-1.5 text-xs text-emerald-300">
          <span className="size-1.5 rounded-full bg-emerald-400" /> Online · Your travel assistant
        </p>
      </div>
      <a onClick={() => navigate('/')} className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-sm text-slate-300 hover:bg-white/5 hover:text-white">
        <BackIcon width={16} height={16} /> Home
      </a>
    </header>
  )
}
