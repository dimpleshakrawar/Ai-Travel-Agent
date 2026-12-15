import { create } from 'zustand'
import { ApiError, logout, requestUser, type FieldErrors, type User } from '../auth'

type AuthPath = 'register' | 'login' | 'google'

interface UserState {
  user: User | null
  /** True while the initial /me session check is running. */
  checking: boolean
  /** True while a sign-in, registration or sign-out request is in flight. */
  busy: boolean
  error: string

  setUser: (user: User | null) => void
  updateUser: (changes: Partial<User>) => void
  clearUser: () => void
  setError: (message: string) => void
  clearError: () => void

  checkSession: (signal?: AbortSignal) => Promise<void>
  /** Resolves to `null` on success, otherwise the server's per-field errors (possibly empty). */
  authenticate: (path: AuthPath, body: object) => Promise<FieldErrors | null>
  signOut: () => Promise<void>
}

const message = (cause: unknown, fallback: string) => (cause instanceof Error ? cause.message : fallback)

export const useUserStore = create<UserState>()((set, get) => ({
  user: null,
  checking: true,
  busy: false,
  error: '',

  setUser: (user) => set({ user }),
  updateUser: (changes) => set((state) => (state.user ? { user: { ...state.user, ...changes } } : state)),
  clearUser: () => set({ user: null }),
  setError: (error) => set({ error }),
  clearError: () => set({ error: '' }),

  async checkSession(signal) {
    set({ checking: true, error: '' })
    try {
      set({ user: await requestUser('me', undefined, signal) })
    } catch (cause) {
      if (signal?.aborted) return
      if (cause instanceof ApiError && cause.status === 401) {
        set({ user: null })
      } else {
        set({ error: message(cause, 'Unable to check your session.') })
      }
    }
    if (!signal?.aborted) set({ checking: false })
  },

  async authenticate(path, body) {
    if (get().busy) return {}
    set({ busy: true, error: '' })
    try {
      set({ user: await requestUser(path, body) })
      return null
    } catch (cause) {
      set({ error: message(cause, 'Unable to sign in. Please try again.') })
      return cause instanceof ApiError ? cause.fields : {}
    } finally {
      set({ busy: false })
    }
  },

  async signOut() {
    if (get().busy) return
    set({ busy: true, error: '' })
    try {
      await logout()
      set({ user: null })
    } catch (cause) {
      set({ error: message(cause, 'Unable to sign out. Please try again.') })
    } finally {
      set({ busy: false })
    }
  },
}))
