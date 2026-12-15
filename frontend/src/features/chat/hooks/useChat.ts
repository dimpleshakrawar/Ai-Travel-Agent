import { useCallback, useEffect, useRef, useState } from 'react'
import { assistantReplies, conversations as seed, itineraryReply } from '../data/mock'
import type { Conversation, Message } from '../types'

const REPLY_DELAY_MS = 1400

const clock = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })

let nextId = 0
const uid = () => `m${Date.now()}-${nextId++}`

function pickReply(text: string, count: number) {
  if (/itinerar|plan|days?\b/i.test(text)) return itineraryReply
  return assistantReplies[count % assistantReplies.length]
}

/** Local-only chat state. Replace the timer in `send` with an API call once the backend exists. */
export function useChat() {
  const [conversations, setConversations] = useState<Conversation[]>(seed)
  const [activeId, setActiveId] = useState<string>(seed[0].id)
  const [typingIn, setTypingIn] = useState<string | null>(null)
  const timers = useRef(new Set<number>())

  useEffect(() => {
    const pending = timers.current
    return () => pending.forEach(window.clearTimeout)
  }, [])

  const active = conversations.find((c) => c.id === activeId) ?? conversations[0]

  const append = useCallback((id: string, message: Message) => {
    setConversations((list) =>
      list.map((c) =>
        c.id === id
          ? { ...c, messages: [...c.messages, message], preview: message.text, updatedAt: 'Today' }
          : c,
      ),
    )
  }, [])

  const send = useCallback((raw: string) => {
    const text = raw.trim()
    if (!text || typingIn) return
    const id = activeId
    const count = active.messages.length
    append(id, { id: uid(), role: 'user', text, time: clock() })
    setTypingIn(id)
    const timer = window.setTimeout(() => {
      timers.current.delete(timer)
      append(id, { id: uid(), role: 'assistant', time: clock(), ...pickReply(text, count) })
      setTypingIn(null)
    }, REPLY_DELAY_MS)
    timers.current.add(timer)
  }, [active.messages.length, activeId, append, typingIn])

  const startNew = useCallback(() => {
    const id = uid()
    setConversations((list) => [
      { id, title: 'New trip', preview: 'Start planning…', updatedAt: 'Today', messages: [] },
      ...list,
    ])
    setActiveId(id)
  }, [])

  return {
    conversations,
    active,
    activeId,
    setActiveId,
    isTyping: typingIn === activeId,
    send,
    startNew,
  }
}
