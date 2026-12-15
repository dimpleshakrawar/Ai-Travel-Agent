import { lazy, Suspense, useEffect, useRef, useState, type FormEvent } from 'react'
import { GoogleLogin, GoogleOAuthProvider } from '@react-oauth/google'
import { ApiError, logout, requestUser, validateForm, type AuthForm, type FieldErrors, type User } from './auth'

const ChatPage = lazy(() => import('./features/chat/ChatPage'))

const plannedFeatures = [
  { title: 'Travel assistant', description: 'Plan trips through a conversational interface.' },
  { title: 'Flights and hotels', description: 'Compare travel options in one place.' },
  { title: 'Itineraries and bookings', description: 'Review your trip and approve bookings before they are made.' },
]

const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
const emptyForm: AuthForm = { firstName: '', lastName: '', email: '', password: '' }

function Authentication() {
  const [user, setUser] = useState<User | null>(null)
  const [checking, setChecking] = useState(true)
  const [retry, setRetry] = useState(0)
  const [register, setRegister] = useState(true)
  const [form, setForm] = useState<AuthForm>(emptyForm)
  const [fields, setFields] = useState<FieldErrors>({})
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const submitting = useRef(false)
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    const controller = new AbortController()
    requestUser('me', undefined, controller.signal)
      .then(setUser)
      .catch((cause: unknown) => {
        if (controller.signal.aborted) return
        if (cause instanceof ApiError && cause.status === 401) {
          setUser(null)
        } else {
          setError(cause instanceof Error ? cause.message : 'Unable to check your session.')
        }
      })
      .finally(() => { if (!controller.signal.aborted) setChecking(false) })
    return () => controller.abort()
  }, [retry])

  async function authenticate(path: string, body: object) {
    if (submitting.current) return
    submitting.current = true
    setBusy(true)
    setError('')
    setFields({})
    try {
      setUser(await requestUser(path, body))
      setForm(emptyForm)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to sign in. Please try again.')
      if (cause instanceof ApiError) setFields(cause.fields)
    } finally {
      submitting.current = false
      setBusy(false)
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const errors = validateForm(form, register)
    setFields(errors)
    setError('')
    if (Object.keys(errors).length) {
      const firstInvalid = Object.keys(errors)[0]
      formRef.current?.querySelector<HTMLInputElement>(`[name="${firstInvalid}"]`)?.focus()
      return
    }
    void authenticate(register ? 'register' : 'login', {
      email: form.email.trim().toLowerCase(),
      password: form.password,
      ...(register ? { firstName: form.firstName.trim(), lastName: form.lastName.trim() } : {}),
    })
  }

  async function signOut() {
    setBusy(true)
    setError('')
    try {
      await logout()
      setUser(null)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to sign out. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  function input(name: keyof AuthForm, label: string, type = 'text', autoComplete: string = name) {
    return (
      <div>
        <label htmlFor={name} className="mb-2 block text-sm font-medium">{label}</label>
        <input
          id={name}
          name={name}
          type={type}
          autoComplete={autoComplete}
          value={form[name]}
          onChange={(event) => {
            setForm((current) => ({ ...current, [name]: event.target.value }))
            setFields((current) => ({ ...current, [name]: undefined }))
          }}
          required
          maxLength={name === 'email' ? 254 : name === 'password' ? 128 : 80}
          minLength={name === 'password' && register ? 12 : 1}
          aria-invalid={Boolean(fields[name])}
          aria-describedby={fields[name] ? `${name}-error` : name === 'password' && register ? 'password-hint' : undefined}
          className="w-full rounded-lg border border-slate-600 bg-slate-950 px-3 py-2.5 text-white outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-400/30 aria-invalid:border-red-400"
        />
        {fields[name] && <p id={`${name}-error`} className="mt-1 text-sm text-red-300">{fields[name]}</p>}
      </div>
    )
  }

  return (
    <section id="account" aria-labelledby="account-title" className="rounded-2xl border border-slate-700 bg-slate-900 p-6 sm:p-8">
      <h2 id="account-title" className="text-2xl font-semibold">
        {checking ? 'Checking your session...' : user ? `Welcome, ${user.firstName}` : register ? 'Create your account' : 'Welcome back'}
      </h2>
      {error && (
        <div role="alert" className="mt-4 rounded-lg border border-red-400/40 bg-red-950/30 p-3 text-sm text-red-200">
          {error}
          <button type="button" onClick={() => {
            setChecking(true)
            setError('')
            setRetry((current) => current + 1)
          }} disabled={busy || checking} className="ml-2 underline disabled:opacity-50">
            Check session again
          </button>
        </div>
      )}
      {!checking && (user ? (
        <div className="mt-5">
          <p className="break-all text-slate-300">You are signed in as {user.email}.</p>
          <p className="mt-3 text-sm text-slate-400">Your travel planning workspace is coming soon.</p>
          <button type="button" onClick={() => void signOut()} disabled={busy} className="mt-6 rounded-lg bg-sky-300 px-5 py-2.5 font-semibold text-slate-950 hover:bg-sky-200 disabled:opacity-50">
            {busy ? 'Signing out...' : 'Sign out'}
          </button>
        </div>
      ) : (
        <>
          <p className="mt-2 text-sm text-slate-300">
            {register ? 'Start planning your next adventure.' : 'Sign in to your TravelMate AI account.'}
          </p>
          <div className="mt-6" inert={busy}>
            {googleClientId ? (
              <GoogleOAuthProvider clientId={googleClientId} onScriptLoadError={() => setError('Google sign-in could not load. Use email and password or try again later.')}>
                <GoogleLogin
                  text={register ? 'signup_with' : 'signin_with'}
                  onSuccess={({ credential }) => {
                    if (!credential) {
                      setError('Google did not return a sign-in credential. Please try again.')
                      return
                    }
                    void authenticate('google', { credential })
                  }}
                  onError={() => setError('Google sign-in failed. Please try again or use email and password.')}
                />
              </GoogleOAuthProvider>
            ) : <p className="text-sm text-slate-400">Google sign-in is currently unavailable.</p>}
          </div>
          <div className="my-5 flex items-center gap-3 text-xs uppercase tracking-wide text-slate-400">
            <span className="h-px flex-1 bg-slate-700" />or use your email<span className="h-px flex-1 bg-slate-700" />
          </div>
          <form ref={formRef} onSubmit={submit} noValidate aria-busy={busy}>
            <fieldset disabled={busy} className="space-y-4 disabled:opacity-60">
              <legend className="sr-only">{register ? 'Registration details' : 'Login details'}</legend>
              {register && <div className="grid gap-4 sm:grid-cols-2">
                {input('firstName', 'First name', 'text', 'given-name')}
                {input('lastName', 'Last name', 'text', 'family-name')}
              </div>}
              {input('email', 'Email address', 'email', 'email')}
              {input('password', 'Password', 'password', register ? 'new-password' : 'current-password')}
              {register && <p id="password-hint" className="text-xs text-slate-400">Use 12-128 characters. Spaces and password managers are welcome.</p>}
              <button type="submit" className="w-full rounded-lg bg-sky-300 px-5 py-3 font-semibold text-slate-950 hover:bg-sky-200">
                {busy ? 'Please wait...' : register ? 'Create account' : 'Sign in'}
              </button>
            </fieldset>
          </form>
          <p className="mt-5 text-sm text-slate-300">
            {register ? 'Already have an account?' : 'New to TravelMate AI?'}{' '}
            <button type="button" disabled={busy} onClick={() => {
              setRegister(!register)
              setForm((current) => ({ ...current, password: '' }))
              setFields({})
              setError('')
            }} className="font-semibold text-sky-300 underline underline-offset-4 disabled:opacity-50">
              {register ? 'Sign in' : 'Create an account'}
            </button>
          </p>
        </>
      ))}
    </section>
  )
}

function Home() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <span className="text-xl font-bold tracking-tight">TravelMate AI</span>
        <a href="#/chat" className="rounded-lg border border-sky-300/40 px-4 py-2 text-sm font-medium text-sky-200 hover:bg-sky-300/10">
          Open chat preview
        </a>
      </header>
      <main className="mx-auto max-w-6xl px-6 pb-20 pt-10 sm:pt-16">
        <div className="grid items-start gap-12 lg:grid-cols-2">
        <div className="lg:pt-10">
        <p className="text-sm font-semibold uppercase tracking-widest text-sky-300">
          Your travel planning workspace
        </p>
        <h1 className="mt-4 max-w-3xl text-4xl font-bold tracking-tight sm:text-6xl">
          Plan your next trip with TravelMate AI
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-300">
          A foundation for an AI-powered travel assistant that brings your travel
          plans together.
        </p>
        </div>
        <Authentication />
        </div>
        <section className="mt-16" aria-labelledby="planned-features">
          <h2 id="planned-features" className="text-2xl font-semibold">Coming later</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {plannedFeatures.map((feature) => (
              <article key={feature.title} className="rounded-xl border border-slate-800 bg-slate-900 p-6">
                <h3 className="text-lg font-semibold">{feature.title}</h3>
                <p className="mt-3 leading-relaxed text-slate-300">{feature.description}</p>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}

function useHashPath() {
  const [path, setPath] = useState(() => window.location.hash.slice(1) || '/')
  useEffect(() => {
    const onChange = () => setPath(window.location.hash.slice(1) || '/')
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return path
}

function App() {
  const path = useHashPath()
  if (path.startsWith('/chat')) {
    return (
      <Suspense fallback={<div className="grid min-h-screen place-items-center bg-slate-950 text-slate-400">Loading chat…</div>}>
        <ChatPage />
      </Suspense>
    )
  }
  return <Home />
}

export default App
