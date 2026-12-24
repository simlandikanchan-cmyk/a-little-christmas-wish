import { content } from '../data/content.js'
import { useInView } from '../hooks/useInView.js'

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
      <div className="letter-paper">
        <div className="letter-paper__edge" aria-hidden="true" />
        <div className="letter-paper__crest" aria-hidden="true">
          <HollySprig className="letter-holly--flip" />
          <span className="letter-paper__crest-star">✦</span>
          <HollySprig />
        </div>
        <p className="eyebrow letter-paper__eyebrow">{content.ui.dateMarker}</p>
        <h2 id="letter-title">{content.letter[0]}</h2>
        <span className="letter-paper__sprig" aria-hidden="true">❧</span>
        <div className="letter-paper__divider" aria-hidden="true">
          <span />
          <i>✦</i>
          <span />
        </div>
        <div className="letter-copy">
          {content.letter.slice(1).map((paragraph, index) => (
            <p
              className={index === content.letter.length - 2 ? 'letter-copy__salutation' : ''}
              style={{ '--line': index }}
              key={paragraph}
            >
              {paragraph.split('\n').map((line, lineIndex) => (
                <span key={line}>{line}{lineIndex === 0 && paragraph.includes('\n') ? <br /> : null}</span>
              ))}
            </p>
          ))}
        </div>
        <HollySprig className="letter-holly--corner" />
        <span className="letter-paper__seal" aria-hidden="true">T</span>
      </div>
    </section>
  )
}
