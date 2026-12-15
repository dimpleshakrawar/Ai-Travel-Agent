import type { ItineraryAttachment } from '../types'

export function ItineraryCard({ data }: { data: ItineraryAttachment }) {
  return (
    <article className="rounded-2xl border border-white/10 bg-slate-900/80 p-4">
      <h3 className="text-lg font-semibold text-white">{data.title}</h3>
      <ol className="mt-3 space-y-4 border-l border-dashed border-sky-300/40 pl-5">
        {data.days.map((day) => (
          <li key={day.day} className="relative">
            <span className="absolute -left-[33px] top-0 grid size-6 place-items-center rounded-full bg-sky-300 text-xs font-bold text-slate-950">
              {day.day}
            </span>
            <p className="font-medium text-slate-100">{day.title}</p>
            <ul className="mt-1 space-y-0.5 text-sm text-slate-300">
              {day.items.map((item) => (
                <li key={item} className="flex gap-2">
                  <span aria-hidden className="mt-2 size-1 shrink-0 rounded-full bg-amber-300" />
                  {item}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </article>
  )
}
