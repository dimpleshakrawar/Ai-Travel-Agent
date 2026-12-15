import type { ArtVariant } from '../types'

interface Props {
  variant: ArtVariant
  className?: string
}

/** Lightweight SVG scenes used as mock destination photos. */
export function DestinationArt({ variant, className }: Props) {
  const id = `art-${variant}`
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label={`${variant} illustration`} className={className}>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          {variant === 'island' && (<><stop offset="0" stopColor="#38bdf8" /><stop offset="1" stopColor="#bae6fd" /></>)}
          {variant === 'mountain' && (<><stop offset="0" stopColor="#60a5fa" /><stop offset="1" stopColor="#e0f2fe" /></>)}
          {variant === 'city' && (<><stop offset="0" stopColor="#7c3aed" /><stop offset="0.55" stopColor="#fb7185" /><stop offset="1" stopColor="#fdba74" /></>)}
        </linearGradient>
        <linearGradient id={`${id}-water`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#22d3ee" />
          <stop offset="1" stopColor="#0369a1" />
        </linearGradient>
      </defs>
      <rect width="400" height="300" fill={`url(#${id}-sky)`} />

      {variant === 'island' && (
        <>
          <circle cx="320" cy="70" r="30" fill="#fef9c3" opacity="0.9" />
          <rect y="170" width="400" height="130" fill={`url(#${id}-water)`} />
          <path d="M0 200q50-12 100 0t100 0 100 0 100 0v100H0z" fill="#06b6d4" opacity="0.5" />
          <path d="M70 190q20-45 70-52t110 10q40 10 70 42z" fill="#f5e6c4" />
          <path d="M90 180q30-40 80-42t100 14q20 8 40 28z" fill="#4d7c0f" />
          <path d="M150 170l-4-60" stroke="#78350f" strokeWidth="5" strokeLinecap="round" />
          <path d="M146 110q-30-5-40 15M146 110q-5-28-30-30M146 110q25-22 48-8M146 110q28 4 36 24" stroke="#15803d" strokeWidth="7" strokeLinecap="round" fill="none" />
          <path d="M230 175l3-50" stroke="#78350f" strokeWidth="5" strokeLinecap="round" />
          <path d="M233 125q-26-2-34 14M233 125q-2-26-26-26M233 125q22-18 44-6M233 125q22 6 28 22" stroke="#16a34a" strokeWidth="7" strokeLinecap="round" fill="none" />
        </>
      )}

      {variant === 'mountain' && (
        <>
          <circle cx="90" cy="70" r="24" fill="#fff" opacity="0.8" />
          <path d="M0 220L110 70l60 80 50-60 180 130v80H0z" fill="#64748b" />
          <path d="M110 70l-28 38 16-8 12 12 14-14 12 10z" fill="#f8fafc" />
          <path d="M220 90l-28 36 14-6 14 12 12-10 14 10z" fill="#f8fafc" />
          <path d="M0 250q100-40 200-10t200-14v74H0z" fill="#22c55e" />
          <path d="M0 275q120-30 240-6t160-8v39H0z" fill="#15803d" />
          <rect x="250" y="230" width="22" height="16" fill="#fef3c7" />
          <path d="M246 230l15-14 15 14z" fill="#b45309" />
        </>
      )}

      {variant === 'city' && (
        <>
          <circle cx="200" cy="170" r="70" fill="#fde68a" opacity="0.85" />
          <path d="M0 230h400v70H0z" fill="#1e1b4b" />
          <path d="M60 230v-70h20v-14h-30l50-26 50 26h-30v14h20v70z" fill="#312e81" />
          <path d="M240 230v-60h14v-10h-24l40-22 40 22h-24v10h14v60z" fill="#312e81" />
          <path d="M150 230v-40h12v-8h-18l32-18 32 18h-18v8h12v40z" fill="#3730a3" />
          <g fill="#fbcfe8">
            <circle cx="40" cy="60" r="4" /><circle cx="120" cy="40" r="3" /><circle cx="330" cy="50" r="4" /><circle cx="370" cy="110" r="3" />
          </g>
          <path d="M0 262h400" stroke="#4338ca" strokeWidth="2" />
        </>
      )}
    </svg>
  )
}
