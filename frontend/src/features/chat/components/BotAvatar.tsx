interface Props {
  size?: number
  className?: string
}

/** Friendly robot mascot wearing a captain's cap, drawn in SVG. */
export function BotAvatar({ size = 40, className }: Props) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="TravelMate bot" className={className}>
      <defs>
        <linearGradient id="bot-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#cbd5e1" />
        </linearGradient>
      </defs>
      <path d="M22 12l-3-8M42 12l3-8" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" />
      <circle cx="19" cy="4" r="2.5" fill="#38bdf8" />
      <circle cx="45" cy="4" r="2.5" fill="#38bdf8" />
      <rect x="6" y="26" width="6" height="14" rx="3" fill="#38bdf8" />
      <rect x="52" y="26" width="6" height="14" rx="3" fill="#38bdf8" />
      <rect x="10" y="12" width="44" height="42" rx="16" fill="url(#bot-body)" />
      <rect x="15" y="22" width="34" height="22" rx="10" fill="#0f172a" />
      <circle cx="25" cy="33" r="4.5" fill="#22d3ee" />
      <circle cx="39" cy="33" r="4.5" fill="#22d3ee" />
      <circle cx="26.5" cy="31.5" r="1.3" fill="#ecfeff" />
      <circle cx="40.5" cy="31.5" r="1.3" fill="#ecfeff" />
      <path d="M28 40q4 3 8 0" stroke="#22d3ee" strokeWidth="1.6" strokeLinecap="round" fill="none" />
      <path d="M12 16q20-14 40 0l-3 4H15z" fill="#f59e0b" />
      <rect x="14" y="17" width="36" height="3" rx="1.5" fill="#b45309" />
    </svg>
  )
}
