import { suggestions } from '../data/mock'
import { BotAvatar } from './BotAvatar'

export function EmptyState({ onPick }: { onPick: (text: string) => void }) {
  return (
    <div className="mx-auto flex max-w-xl flex-1 flex-col items-center justify-center px-4 py-10 text-center">
      <BotAvatar size={96} />
      <h2 className="mt-5 text-2xl font-bold text-white sm:text-3xl">Where to next?</h2>
      <p className="mt-2 text-slate-400">
        Tell me what kind of trip you dream of and I'll find destinations, stays and a day-by-day plan.
      </p>
      <ul className="mt-6 flex flex-wrap justify-center gap-2">
        {suggestions.map((text) => (
          <li key={text}>
            <button
              type="button"
              onClick={() => onPick(text)}
              className="rounded-full border border-sky-300/30 bg-sky-300/10 px-4 py-2 text-sm text-sky-100 transition-colors hover:bg-sky-300/20 focus-visible:outline-2 focus-visible:outline-sky-300"
            >
              {text}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
