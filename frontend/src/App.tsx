import {useEffect } from 'react'
import { useUserStore } from './store/useUserStore'
import { AppRouter } from './routes'
import {
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';

export default function App() {
  const queryClient = new QueryClient();

  const checkSession = useUserStore((state) => state.checkSession)

  useEffect(() => {
    const controller = new AbortController()
    void checkSession(controller.signal)
    return () => controller.abort()
  }, [checkSession])

  return (
    <QueryClientProvider client={queryClient}>
      <AppRouter />
    </QueryClientProvider>
  )
}
