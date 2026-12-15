import { useEffect, useRef } from 'react'
import type { Message } from '../types'
import { EmptyState } from './EmptyState'
import { MessageBubble } from './MessageBubble'
import { TypingIndicator } from './TypingIndicator'

interface Props {
  messages: Message[]
  isTyping: boolean
  onPickSuggestion: (text: string) => void
}

export function MessageList({ messages, isTyping, onPickSuggestion }: Props) {
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages.length, isTyping])

  if (messages.length === 0 && !isTyping) {
    return <div className="flex flex-1 overflow-y-auto"><EmptyState onPick={onPickSuggestion} /></div>
  }

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="mx-auto max-w-3xl space-y-6 px-4 py-6" role="log" aria-live="polite" aria-label="Conversation">
        <p className="text-center text-xs uppercase tracking-widest text-slate-500">Today</p>
        {messages.map((message) => <MessageBubble key={message.id} message={message} />)}
        {isTyping && <TypingIndicator />}
        <div ref={endRef} />
      </div>
    </div>
  )
}
