import { lazy, Suspense, useEffect, useState } from 'react'
import HomePage from './features/home/HomePage'
import { useUserStore } from './store/useUserStore'

const ChatPage = lazy(() => import('./features/chat/ChatPage'))

function useHashPath() {
  const [path, setPath] = useState(() => window.location.hash.slice(1) || '/')
  useEffect(() => {
    const onChange = () => setPath(window.location.hash.slice(1) || '/')
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return path
}

export default function App() {
  const path = useHashPath()
  const checkSession = useUserStore((state) => state.checkSession)

  useEffect(() => {
    const controller = new AbortController()
    void checkSession(controller.signal)
    return () => controller.abort()
  }, [checkSession])

  if (path.startsWith('/chat')) {
    return (
      <Suspense fallback={<div className="grid min-h-screen place-items-center bg-slate-950 text-slate-400">Loading chat…</div>}>
        <ChatPage />
      </Suspense>
    )
  }
  return <HomePage />
}
