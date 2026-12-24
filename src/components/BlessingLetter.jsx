import { content } from '../data/content.js'
import { useInView } from '../hooks/useInView.js'
import HeartSeal from './HeartSeal.jsx'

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
          <span className="letter-paper__tag">for You <i>♥</i></span>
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
        <p className="letter-paper__signature" style={{ '--line': content.letter.length - 1 }}>
          {content.ui.letterSignature} <i>♥</i>
        </p>
        <HollySprig className="letter-holly--corner" />
        <HeartSeal className="letter-paper__seal" />
      </div>
    </section>
  )
}
