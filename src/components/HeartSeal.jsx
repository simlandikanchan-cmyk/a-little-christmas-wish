import { useId } from 'react'

export default function HeartSeal({ className = '' }) {
  const gradientId = `wax-${useId().replace(/:/g, '')}`

  return (
    <span className={`heart-seal ${className}`} aria-hidden="true">
      <svg viewBox="0 0 76 72">
        <defs>
          <radialGradient id={gradientId} cx="34%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#bd6b62" />
            <stop offset="55%" stopColor="#9c4249" />
            <stop offset="100%" stopColor="#6f2b34" />
          </radialGradient>
        </defs>
        <path
          className="heart-seal__wax"
          d="M38 67C35 64 7 47 5 28 3 14 13 4 25 4c6 0 11 3 13 8 2-5 7-8 13-8 12 0 22 10 20 24-2 19-30 36-33 39Z"
          fill={`url(#${gradientId})`}
        />
        <path
          className="heart-seal__ring"
          d="M38 59C35 56 12 41 11 27c-1-10 6-18 15-18 5 0 9 3 12 8 3-5 7-8 12-8 9 0 16 8 15 18-1 14-24 29-27 32Z"
        />
        <text className="heart-seal__initial" x="38" y="42" textAnchor="middle">T</text>
      </svg>
    </span>
  )
}
