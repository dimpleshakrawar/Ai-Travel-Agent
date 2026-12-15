import type { SVGProps } from 'react'

const base: SVGProps<SVGSVGElement> = {
  width: 20,
  height: 20,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
}

type IconProps = SVGProps<SVGSVGElement>

export const MenuIcon = (p: IconProps) => <svg {...base} {...p}><path d="M4 7h16M4 12h16M4 17h16" /></svg>
export const CloseIcon = (p: IconProps) => <svg {...base} {...p}><path d="M6 6l12 12M18 6L6 18" /></svg>
export const PlusIcon = (p: IconProps) => <svg {...base} {...p}><path d="M12 5v14M5 12h14" /></svg>
export const SendIcon = (p: IconProps) => <svg {...base} {...p}><path d="M5 12l14-7-5 14-2-6-7-1z" /></svg>
export const MicIcon = (p: IconProps) => <svg {...base} {...p}><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0014 0M12 18v3" /></svg>
export const ChatIcon = (p: IconProps) => <svg {...base} {...p}><path d="M5 5h14a2 2 0 012 2v8a2 2 0 01-2 2h-7l-5 4v-4H5a2 2 0 01-2-2V7a2 2 0 012-2z" /></svg>
export const CompassIcon = (p: IconProps) => <svg {...base} {...p}><circle cx="12" cy="12" r="9" /><path d="M15.5 8.5l-2 5-5 2 2-5 5-2z" /></svg>
export const ThumbUpIcon = (p: IconProps) => <svg {...base} {...p}><path d="M7 11v9H4v-9h3zM7 11l4-7c1.5 0 2.5 1 2 3l-.5 3H19a2 2 0 012 2.3l-1 6A2 2 0 0118 20H7" /></svg>
export const ThumbDownIcon = (p: IconProps) => <svg {...base} {...p}><path d="M17 13V4h3v9h-3zM17 13l-4 7c-1.5 0-2.5-1-2-3l.5-3H5a2 2 0 01-2-2.3l1-6A2 2 0 016 4h11" /></svg>
export const CopyIcon = (p: IconProps) => <svg {...base} {...p}><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V6a2 2 0 012-2h9" /></svg>
export const CalendarIcon = (p: IconProps) => <svg {...base} {...p}><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M8 3v4M16 3v4" /></svg>
export const WalletIcon = (p: IconProps) => <svg {...base} {...p}><path d="M4 7h15a1 1 0 011 1v11H5a1 1 0 01-1-1V7zM4 7l12-3v3" /><circle cx="16" cy="13.5" r="1" /></svg>
export const PlaneIcon = (p: IconProps) => <svg {...base} {...p}><path d="M3 13l18-8-6 15-3-6-9-1z" /></svg>
export const PinIcon = (p: IconProps) => <svg {...base} {...p}><path d="M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11z" /><circle cx="12" cy="10" r="2.5" /></svg>
export const BackIcon = (p: IconProps) => <svg {...base} {...p}><path d="M15 5l-7 7 7 7" /></svg>
