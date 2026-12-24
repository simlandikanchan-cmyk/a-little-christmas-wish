import { content } from '../data/content.js'
import HeartSeal from './HeartSeal.jsx'

export default function EnvelopeReveal({ onOpen, opening }) {
  return (
    <main className={`envelope-reveal${opening ? ' envelope-reveal--opening' : ''}`}>
      <div className="envelope-reveal__lights" aria-hidden="true" />
      <div className="envelope-reveal__frame" aria-hidden="true" />
      <div className="envelope-reveal__inner">
        <div className="envelope-reveal__crest" aria-hidden="true">
          <span>❧</span>
          <i>♥</i>
          <span>❧</span>
        </div>
        <p className="eyebrow envelope-reveal__kicker">{content.ui.letterKicker}</p>
        <p className="envelope-reveal__date">{content.ui.dateMarker}</p>
        <div className={`envelope${opening ? ' envelope--opening' : ''}`}>
          <span className="envelope__letter">
            <span className="envelope__letter-greeting">{content.letter[0]}</span>
          </span>
          <span className="envelope__body" />
          <span className="envelope__flap" />
          <span className="envelope__ribbon" aria-hidden="true" />
          <button
            className="envelope__seal"
            type="button"
            aria-label={content.ui.openEnvelope}
            onClick={onOpen}
            disabled={opening}
          >
            <HeartSeal />
          </button>
          <span className="envelope__tag" aria-hidden="true">for Tuli <i>♥</i></span>
        </div>
        <p className="envelope-reveal__prompt" aria-live="polite">
          {opening ? content.ui.envelope : content.ui.openEnvelope}
        </p>
      </div>
    </main>
  )
}
