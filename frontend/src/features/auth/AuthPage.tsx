import { useRef, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router';
import { validateForm, type AuthForm, type FieldErrors } from '../../auth'
import Input from '../../components/Input'
import { useUserStore } from '../../store/useUserStore'
import SignOut from './components/SignOut'
import GoogleOAuth from './components/GoogleOAuth'

const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
const emptyForm: AuthForm = { firstName: '', lastName: '', email: '', password: '' }

export default function AuthPage() {
  const user = useUserStore((state) => state.user)
  const checking = useUserStore((state) => state.checking)
  const busy = useUserStore((state) => state.busy)
  const error = useUserStore((state) => state.error)
  const authenticate = useUserStore((state) => state.authenticate)
  const checkSession = useUserStore((state) => state.checkSession)
  const setError = useUserStore((state) => state.setError)
  const clearError = useUserStore((state) => state.clearError)

  const [register, setRegister] = useState(true)
  const [form, setForm] = useState<AuthForm>(emptyForm)
  const [fields, setFields] = useState<FieldErrors>({})
  const formRef = useRef<HTMLFormElement>(null)

  const navigate = useNavigate()

  async function signIn(path: 'register' | 'login' | 'google', body: object) {
    setFields({})
    const failure = await authenticate(path, body)
    if (failure) setFields(failure)
    else setForm(emptyForm)
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const errors = validateForm(form, register)
    setFields(errors)
    clearError()
    if (Object.keys(errors).length) {
      const firstInvalid = Object.keys(errors)[0]
      formRef.current?.querySelector<HTMLInputElement>(`[name="${firstInvalid}"]`)?.focus()
      return
    }
    void signIn(register ? 'register' : 'login', {
      email: form.email.trim().toLowerCase(),
      password: form.password,
      ...(register ? { firstName: form.firstName.trim(), lastName: form.lastName.trim() } : {}),
    })
  }

  function field(name: keyof AuthForm, label: string, type = 'text', autoComplete: string = name) {
    return (
      <Input
        name={name}
        label={label}
        type={type}
        autoComplete={autoComplete}
        register={register}
        value={form[name]}
        error={fields[name]}
        onChange={(value) => {
          setForm((current) => ({ ...current, [name]: value }))
          setFields((current) => ({ ...current, [name]: undefined }))
        }}
      />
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
          <button type="button" onClick={() => void checkSession()} disabled={busy || checking} className="ml-2 underline disabled:opacity-50">
            Check session again
          </button>
        </div>
      )}
      {!checking && (user ? (
        <div className="mt-5">
          <p className="break-all text-slate-300">You are signed in as {user.email}.</p>
          <a onClick={() => navigate('/chat')} className="mt-3 inline-block text-sm font-medium text-sky-300 underline underline-offset-4">Open your chat</a>
          <div><SignOut /></div>
        </div>
      ) : (
        <>
          <p className="mt-2 text-sm text-slate-300">
            {register ? 'Start planning your next adventure.' : 'Sign in to your TravelMate AI account.'}
          </p>
          <div className="mt-6" inert={busy}>
            {googleClientId ? (
             <GoogleOAuth googleClientId={googleClientId} register={register} signIn={signIn} setError={setError} />
            ) : <p className="text-sm text-slate-400">Google sign-in is currently unavailable.</p>}
          </div>
          <div className="my-5 flex items-center gap-3 text-xs uppercase tracking-wide text-slate-400">
            <span className="h-px flex-1 bg-slate-700" />or use your email<span className="h-px flex-1 bg-slate-700" />
          </div>
          <form ref={formRef} onSubmit={submit} noValidate aria-busy={busy}>
            <fieldset disabled={busy} className="space-y-4 disabled:opacity-60">
              <legend className="sr-only">{register ? 'Registration details' : 'Login details'}</legend>
              {register && <div className="grid gap-4 sm:grid-cols-2">
                {field('firstName', 'First name', 'text', 'given-name')}
                {field('lastName', 'Last name', 'text', 'family-name')}
              </div>}
              {field('email', 'Email address', 'email', 'email')}
              {field('password', 'Password', 'password', register ? 'new-password' : 'current-password')}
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
              clearError()
            }} className="font-semibold text-sky-300 underline underline-offset-4 disabled:opacity-50">
              {register ? 'Sign in' : 'Create an account'}
            </button>
          </p>
        </>
      ))}
    </section>
  )
}
