import type { AuthForm } from '../auth'

interface Props {
  name: keyof AuthForm
  label: string
  value: string
  onChange: (value: string) => void
  error?: string
  type?: string
  autoComplete?: string
  /** Registration enforces the 12 character minimum and shows the password hint. */
  register?: boolean
}

export default function Input({ name, label, value, onChange, error, type = 'text', autoComplete = name, register = false }: Props) {
  const isPassword = name === 'password'
  return (
    <div>
      <label htmlFor={name} className="mb-2 block text-sm font-medium">{label}</label>
      <input
        id={name}
        name={name}
        type={type}
        autoComplete={autoComplete}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required
        maxLength={name === 'email' ? 254 : isPassword ? 128 : 80}
        minLength={isPassword && register ? 12 : 1}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${name}-error` : isPassword && register ? 'password-hint' : undefined}
        className="w-full rounded-lg border border-slate-600 bg-slate-950 px-3 py-2.5 text-white outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-400/30 aria-invalid:border-red-400"
      />
      {error && <p id={`${name}-error`} className="mt-1 text-sm text-red-300">{error}</p>}
    </div>
  )
}
