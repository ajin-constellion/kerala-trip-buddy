import { Link } from 'react-router-dom'

export function KeralaTripBuddyMark({ size = 34, className = '' }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <circle cx="20" cy="20" r="19" fill="var(--accent)" />
      <circle cx="20" cy="16.5" r="6.5" fill="#fdf7e4" />
      <path
        d="M6 25.5c3.2-3.4 6.4-3.4 9.6 0s6.4 3.4 9.6 0 5.2-2.8 8.8-0.4"
        stroke="#fdf7e4"
        strokeWidth="2.3"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M9 30c2.6-2.2 5.2-2.2 7.8 0s5.2 2.2 7.8 0 4.2-1.8 6.4-0.4"
        stroke="#fdf7e4"
        strokeOpacity="0.72"
        strokeWidth="1.8"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  )
}

export default function BrandLogo({ compact = false }) {
  return (
    <Link to="/" className="brand-logo" aria-label="Kerala Trip Buddy home" data-cursor="hover">
      <KeralaTripBuddyMark size={34} className="brand-logo__mark" />
      {!compact && <span className="brand-logo__word">KERALA TRIP BUDDY</span>}
    </Link>
  )
}
