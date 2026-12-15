import type { DestinationAttachment } from '../types'
import { CalendarIcon, PinIcon, PlaneIcon, WalletIcon } from './icons'
import { DestinationArt } from './DestinationArt'

export function DestinationCard({ data }: { data: DestinationAttachment }) {
  const facts = [
    { Icon: CalendarIcon, label: 'Best time', value: data.bestTime },
    { Icon: WalletIcon, label: 'Budget', value: data.budget },
    { Icon: PlaneIcon, label: 'Flight', value: data.flight },
  ]
  return (
    <article className="overflow-hidden rounded-2xl border border-white/10 bg-slate-900/80">
      <div className="relative">
        <DestinationArt variant={data.art} className="aspect-[4/3] w-full sm:aspect-[16/9]" />
        <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-slate-950/60 px-2.5 py-1 text-xs font-medium text-white backdrop-blur">
          <PinIcon width={14} height={14} />
          {data.region}
        </span>
      </div>
      <div className="space-y-3 p-4">
        <h3 className="text-lg font-semibold text-white">{data.name}</h3>
        <ul className="grid grid-cols-3 gap-2">
          {facts.map(({ Icon, label, value }) => (
            <li key={label} className="rounded-xl bg-white/5 p-2.5">
              <Icon width={16} height={16} className="text-sky-300" />
              <p className="mt-1.5 text-[11px] uppercase tracking-wide text-slate-400">{label}</p>
              <p className="text-sm font-medium text-slate-100">{value}</p>
            </li>
          ))}
        </ul>
        <ul className="flex flex-wrap gap-1.5">
          {data.tags.map((tag) => (
            <li key={tag} className="rounded-full border border-amber-300/30 bg-amber-300/10 px-2.5 py-0.5 text-xs text-amber-200">
              {tag}
            </li>
          ))}
        </ul>
      </div>
    </article>
  )
}
