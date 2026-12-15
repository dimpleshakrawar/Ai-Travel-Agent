import { BotAvatar } from './BotAvatar'

export function TypingIndicator() {
  return (
    <div className="flex items-end gap-2" role="status" aria-label="TravelMate is typing">
      <BotAvatar size={32} />
      <div className="flex gap-1 rounded-2xl rounded-bl-md border border-white/10 bg-slate-900/80 px-4 py-3">
        {[0, 150, 300].map((delay) => (
          <span
            key={delay}
            className="size-2 animate-bounce rounded-full bg-sky-300"
            style={{ animationDelay: `${delay}ms` }}
          />
        ))}
      </div>
    </div>
  )
}
