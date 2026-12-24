import { content } from '../data/content.js'
import { useInView } from '../hooks/useInView.js'

const LOVE_MOTES = [
  { x: 8, y: 14, kind: 'heart', size: 12, delay: 0 },
  { x: 19, y: 78, kind: 'star', size: 10, delay: 1.2 },
  { x: 27, y: 30, kind: 'star', size: 8, delay: 2.4 },
  { x: 36, y: 88, kind: 'heart', size: 10, delay: 0.7 },
  { x: 46, y: 12, kind: 'star', size: 12, delay: 1.8 },
  { x: 57, y: 70, kind: 'heart', size: 9, delay: 3.1 },
  { x: 66, y: 24, kind: 'heart', size: 11, delay: 0.4 },
  { x: 74, y: 82, kind: 'star', size: 9, delay: 2.1 },
  { x: 83, y: 18, kind: 'star', size: 11, delay: 1.5 },
  { x: 91, y: 56, kind: 'heart', size: 13, delay: 2.8 },
  { x: 12, y: 52, kind: 'star', size: 8, delay: 3.4 },
  { x: 94, y: 88, kind: 'star', size: 8, delay: 0.9 },
]

function HollySprig({ className = '' }) {
  return (
    <svg className={`letter-holly ${className}`} viewBox="0 0 120 60" aria-hidden="true">
      <path className="letter-holly__stem" d="M12 46C38 42 62 30 104 16" />
      <path className="letter-holly__leaf" d="M34 42C24 28 30 14 44 12 48 26 44 38 34 42Z" />
      <path className="letter-holly__leaf" d="M58 34C56 18 66 8 80 10 76 24 68 32 58 34Z" />
      <path className="letter-holly__leaf" d="M74 28C80 40 94 44 106 36 94 26 84 24 74 28Z" />
      <circle className="letter-holly__berry" cx="46" cy="39" r="4" />
      <circle className="letter-holly__berry" cx="55" cy="44" r="3.6" />
      <circle className="letter-holly__berry" cx="37" cy="48" r="3.4" />
    </svg>
  )
}

function HeartSeal() {
  return (
    <span className="letter-paper__seal" aria-hidden="true">
      <svg viewBox="0 0 76 72">
        <defs>
          <radialGradient id="letter-wax" cx="34%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#bd6b62" />
            <stop offset="55%" stopColor="#9c4249" />
            <stop offset="100%" stopColor="#6f2b34" />
          </radialGradient>
        </defs>
        <path
          className="letter-paper__wax"
          d="M38 67C35 64 7 47 5 28 3 14 13 4 25 4c6 0 11 3 13 8 2-5 7-8 13-8 12 0 22 10 20 24-2 19-30 36-33 39Z"
          fill="url(#letter-wax)"
        />
        <path
          className="letter-paper__wax-ring"
          d="M38 59C35 56 12 41 11 27c-1-10 6-18 15-18 5 0 9 3 12 8 3-5 7-8 12-8 9 0 16 8 15 18-1 14-24 29-27 32Z"
        />
        <text className="letter-paper__wax-initial" x="38" y="42" textAnchor="middle">T</text>
      </svg>
    </span>
  )
}

export default function BlessingLetter() {
  const [sectionRef, inView] = useInView(0.08)

  return (
    <section
      ref={sectionRef}
      className={`letter-section${inView ? ' letter-section--visible' : ''}`}
      aria-labelledby="letter-title"
    >
      <div className="letter-section__lights" aria-hidden="true">
        {LOVE_MOTES.map((mote) => (
          <span
            className={`letter-mote letter-mote--${mote.kind}`}
            style={{
              '--x': `${mote.x}%`,
              '--y': `${mote.y}%`,
              '--mote-size': `${mote.size}px`,
              '--mote-delay': `${mote.delay}s`,
            }}
            key={`${mote.x}-${mote.y}`}
          >
            {mote.kind === 'heart' ? '♥' : '✦'}
          </span>
        ))}
      </div>
      <div className="letter-paper">
        <div className="letter-paper__edge" aria-hidden="true" />
        <div className="letter-paper__folds" aria-hidden="true" />
        <div className="letter-paper__ribbon" aria-hidden="true">
          <span className="letter-paper__bow" />
          <span className="letter-paper__tag">for Tuli <i>♥</i></span>
        </div>
        <div className="letter-paper__crest" aria-hidden="true">
          <HollySprig className="letter-holly--flip" />
          <span className="letter-paper__crest-heart">♥</span>
          <HollySprig />
        </div>
        <p className="eyebrow letter-paper__eyebrow">{content.ui.dateMarker}</p>
        <h2 id="letter-title">{content.letter[0]}</h2>
        <span className="letter-paper__sprig" aria-hidden="true">❧</span>
        <div className="letter-paper__divider" aria-hidden="true">
          <span />
          <i>♥</i>
          <span />
        </div>
        <div className="letter-copy">
          {content.letter.slice(1).map((paragraph, index, list) => {
            const isFarewell = index === list.length - 1
            return (
              <p
                className={isFarewell ? 'letter-copy__farewell' : ''}
                style={{ '--line': index }}
                key={paragraph}
              >
                {paragraph.split('\n').map((line, lineIndex) => (
                  <span key={line}>{line}{lineIndex === 0 && paragraph.includes('\n') ? <br /> : null}</span>
                ))}
              </p>
            )
          })}
        </div>
        <HollySprig className="letter-holly--corner" />
        <HeartSeal />
      </div>
    </section>
  )
}
