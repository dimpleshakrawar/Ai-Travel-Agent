import { useState } from 'react'
import type { Message } from '../types'
import { BotAvatar } from './BotAvatar'
import { DestinationCard } from './DestinationCard'
import { ItineraryCard } from './ItineraryCard'
import { CopyIcon, ThumbDownIcon, ThumbUpIcon } from './icons'

type Rating = 'up' | 'down' | null

function AssistantActions({ text }: { text: string }) {
  const [rating, setRating] = useState<Rating>(null)
  const [copied, setCopied] = useState(false)

  const buttonClass = (active: boolean) =>
    `grid size-9 place-items-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-sky-300 ${
      active ? 'border-sky-300 bg-sky-300/15 text-sky-300' : 'border-white/10 bg-slate-900/80 text-slate-300 hover:text-white'
    }`

  return (
    <div className="mt-2 flex items-center gap-2">
      <button type="button" aria-label="Good response" aria-pressed={rating === 'up'} onClick={() => setRating(rating === 'up' ? null : 'up')} className={buttonClass(rating === 'up')}>
        <ThumbUpIcon width={16} height={16} />
      </button>
      <button type="button" aria-label="Bad response" aria-pressed={rating === 'down'} onClick={() => setRating(rating === 'down' ? null : 'down')} className={buttonClass(rating === 'down')}>
        <ThumbDownIcon width={16} height={16} />
      </button>
      <button
        type="button"
        aria-label="Copy response"
        onClick={() => {
          void navigator.clipboard?.writeText(text).then(() => {
            setCopied(true)
            window.setTimeout(() => setCopied(false), 1500)
          })
        }}
        className={`ml-auto ${buttonClass(copied)}`}
      >
        <CopyIcon width={16} height={16} />
      </button>
      <span role="status" className="sr-only">{copied ? 'Copied' : ''}</span>
    </div>
  )
}

export function MessageBubble({ message }: { message: Message }) {
  if (message.role === 'user') {
    return (
      <div className="flex flex-col items-end">
        <p className="max-w-[85%] rounded-2xl rounded-br-md bg-gradient-to-br from-sky-300 to-cyan-300 px-4 py-2.5 text-[15px] font-medium leading-relaxed text-slate-950 sm:max-w-[70%]">
          {message.text}
        </p>
        <time className="mt-1 text-xs text-slate-500">{message.time}</time>
      </div>
    )
  }

  const { attachment } = message
  return (
    <div className="flex items-start gap-2">
      <BotAvatar size={32} className="mt-1 shrink-0" />
      <div className="w-full max-w-[92%] sm:max-w-[78%]">
        <div className="space-y-3 rounded-2xl rounded-tl-md border border-white/10 bg-slate-900/80 p-3">
          {attachment?.kind === 'destination' && <DestinationCard data={attachment} />}
          {attachment?.kind === 'itinerary' && <ItineraryCard data={attachment} />}
          <p className="px-1 text-[15px] leading-relaxed text-slate-200">{message.text}</p>
        </div>
        <AssistantActions text={message.text} />
        <time className="mt-1 block text-xs text-slate-500">{message.time}</time>
      </div>
    </div>
  )
}
