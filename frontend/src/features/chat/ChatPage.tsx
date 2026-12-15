import { useState } from 'react'
import { ChatHeader } from './components/ChatHeader'
import { Composer } from './components/Composer'
import { MessageList } from './components/MessageList'
import { Sidebar } from './components/Sidebar'
import { useChat } from './hooks/useChat'

export default function ChatPage() {
  const { conversations, active, activeId, setActiveId, isTyping, send, startNew } = useChat()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="relative flex h-dvh overflow-hidden bg-slate-950 text-slate-100">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(56,189,248,0.12),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(251,191,36,0.08),transparent_50%)]" />
      <Sidebar
        conversations={conversations}
        activeId={activeId}
        open={menuOpen}
        onSelect={setActiveId}
        onNew={startNew}
        onClose={() => setMenuOpen(false)}
      />
      <main className="relative flex min-w-0 flex-1 flex-col">
        <ChatHeader title={active.title} onMenu={() => setMenuOpen(true)} />
        <MessageList messages={active.messages} isTyping={isTyping} onPickSuggestion={send} />
        <Composer disabled={isTyping} onSend={send} />
      </main>
    </div>
  )
}
