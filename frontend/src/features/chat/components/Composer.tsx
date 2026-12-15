import { useState, type FormEvent, type KeyboardEvent } from 'react'
import { MicIcon, SendIcon } from './icons'

interface Props {
  disabled?: boolean
  onSend: (text: string) => void
}

export function Composer({ disabled, onSend }: Props) {
  const [value, setValue] = useState('')
  const canSend = value.trim().length > 0 && !disabled

  function submit(event?: FormEvent) {
    event?.preventDefault()
    if (!canSend) return
    onSend(value)
    setValue('')
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault()
      submit()
    }
  }

  return (
    <form onSubmit={submit} className="border-t border-white/5 bg-slate-950/70 px-4 pb-4 pt-3 backdrop-blur">
      <div className="mx-auto flex max-w-3xl items-end gap-2 rounded-2xl border border-white/10 bg-slate-900 p-2 focus-within:border-sky-300/60">
        <label htmlFor="chat-input" className="sr-only">Type your message</label>
        <textarea
          id="chat-input"
          rows={1}
          value={value}
          maxLength={2000}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Ask about destinations, flights, stays…"
          className="max-h-32 min-h-10 flex-1 resize-none bg-transparent px-2 py-2 text-[15px] text-white placeholder:text-slate-500 focus:outline-none"
        />
        <button type="button" aria-label="Voice input (coming soon)" disabled className="grid size-10 place-items-center rounded-xl text-slate-400 disabled:opacity-60">
          <MicIcon />
        </button>
        <button
          type="submit"
          aria-label="Send message"
          disabled={!canSend}
          className="grid size-10 place-items-center rounded-xl bg-sky-300 text-slate-950 transition-colors hover:bg-sky-200 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
        >
          <SendIcon />
        </button>
      </div>
      <p className="mx-auto mt-2 max-w-3xl text-center text-xs text-slate-500">
        TravelMate AI may make mistakes. Check prices and visa rules before booking.
      </p>
    </form>
  )
}
