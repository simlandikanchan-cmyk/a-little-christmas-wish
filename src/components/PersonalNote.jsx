import { useEffect, useMemo, useRef, useState } from 'react'
import { content } from '../data/content.js'
import { useInView } from '../hooks/useInView.js'
import { useReducedMotion } from '../hooks/useReducedMotion.js'
import HeartSeal from './HeartSeal.jsx'

function splitGraphemes(text) {
  if (typeof Intl.Segmenter === 'function') {
    return Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text), (part) => part.segment)
  }
  return Array.from(text)
}

function PressedSprig() {
  return (
    <svg className="personal-note__keepsake" viewBox="0 0 90 64" aria-hidden="true">
      <path className="personal-note__sprig-stem" d="M8 56C28 48 48 34 76 14" />
      <path className="personal-note__sprig-leaf" d="M27 48C19 37 23 24 35 22 37 34 34 44 27 48Z" />
      <path className="personal-note__sprig-leaf" d="M45 37C44 23 53 14 65 16 61 28 54 35 45 37Z" />
      <path className="personal-note__sprig-leaf" d="M58 29C65 38 76 40 84 34 75 27 66 25 58 29Z" />
      <circle className="personal-note__sprig-berry" cx="38" cy="46" r="3" />
      <circle className="personal-note__sprig-berry" cx="46" cy="50" r="2.6" />
      <path className="personal-note__sprig-heart" d="M74 12c-2-4-8-3-8 2 0 4 8 9 8 9s8-5 8-9c0-5-6-6-8-2Z" />
    </svg>
  )
}

export default function PersonalNote() {
  const [sectionRef, inView] = useInView(0.12)
  const noteRef = useRef(null)
  const startedRef = useRef(false)
  const reducedMotion = useReducedMotion()

  const lines = useMemo(() => {
    const { kicker, greeting, paragraphs, signoff, closing, signature } = content.note
    return [
      { text: kicker, className: 'personal-note__kicker' },
      { text: greeting, className: 'personal-note__greeting' },
      ...paragraphs.map((entry) => ({
        text: typeof entry === 'string' ? entry : entry.text,
        className: typeof entry !== 'string' && entry.emphasis ? 'personal-note__emphasis' : 'personal-note__paragraph',
      })),
      { text: signoff, className: 'personal-note__promise' },
      { text: closing, className: 'personal-note__closing' },
      { text: signature, className: 'personal-note__signature' },
    ]
  }, [])

  const graphemes = useMemo(() => lines.map(({ text }) => splitGraphemes(text)), [lines])
  const totalCharacters = graphemes.reduce((total, line) => total + line.length, 0)
  const [typedCharacters, setTypedCharacters] = useState(reducedMotion ? totalCharacters : 0)

  useEffect(() => {
    if (reducedMotion) {
      startedRef.current = true
      setTypedCharacters(totalCharacters)
      return undefined
    }
    if (startedRef.current) return undefined

    let interval
    const startTyping = () => {
      if (startedRef.current) return
      startedRef.current = true
      let count = 0
      interval = window.setInterval(() => {
        count += 1
        setTypedCharacters(count)
        if (count >= totalCharacters) window.clearInterval(interval)
      }, 12)
    }

    if (typeof IntersectionObserver === 'undefined') {
      startTyping()
      return () => window.clearInterval(interval)
    }

    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        startTyping()
        observer.disconnect()
      }
    }, { threshold: 0.15 })
    if (noteRef.current) observer.observe(noteRef.current)

    return () => {
      observer.disconnect()
      window.clearInterval(interval)
    }
  }, [reducedMotion, totalCharacters])

  let remainingCharacters = typedCharacters
  let activeLine = -1
  const visibleLines = graphemes.map((line, index) => {
    const visible = line.slice(0, remainingCharacters).join('')
    remainingCharacters = Math.max(0, remainingCharacters - line.length)
    if (visible) activeLine = index
    return visible
  })

  return (
    <section
      ref={sectionRef}
      className={`personal-note${inView ? ' personal-note--visible' : ''}`}
      aria-label={content.ui.noteDescription}
    >
      <div ref={noteRef} className="personal-note__paper" aria-hidden="true">
        <span className="personal-note__tape" />
        <span className="personal-note__bow" />
        <span className="personal-note__heart-tag">♥</span>
        {visibleLines.map((text, index) => text && (
          <p
            className={lines[index].className}
            key={lines[index].text}
          >
            {text}
            {typedCharacters < totalCharacters && index === activeLine && <span className="typing-caret" />}
          </p>
        ))}
        <PressedSprig />
        <HeartSeal className="personal-note__seal" />
      </div>
      <div className="visually-hidden">
        {lines.map((line) => <p key={line.text}>{line.text}</p>)}
      </div>
      <span className="personal-note__caption">{content.ui.notePostscript}</span>
    </section>
  )
}
