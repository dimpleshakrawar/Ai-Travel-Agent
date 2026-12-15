import { useUserStore } from '../../../store/useUserStore'

export default function SignOut() {
  const busy = useUserStore((state) => state.busy)
  const signOut = useUserStore((state) => state.signOut)

  return (
    <button
      type="button"
      onClick={() => void signOut()}
      disabled={busy}
      className="mt-6 rounded-lg bg-sky-300 px-5 py-2.5 font-semibold text-slate-950 hover:bg-sky-200 disabled:opacity-50"
    >
      {busy ? 'Signing out...' : 'Sign out'}
    </button>
  )
}
