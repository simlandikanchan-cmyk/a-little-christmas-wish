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
  const paragraphs = useMemo(() => content.note.map(splitGraphemes), [])
  const totalCharacters = paragraphs.reduce((total, paragraph) => total + paragraph.length, 0)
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
      }, 18)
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
  let activeParagraph = -1
  const visibleParagraphs = paragraphs.map((paragraph, index) => {
    const visible = paragraph.slice(0, remainingCharacters).join('')
    remainingCharacters = Math.max(0, remainingCharacters - paragraph.length)
    if (visible) activeParagraph = index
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
        {visibleParagraphs.map((paragraph, index) => paragraph && (
          <p
            className={
              index === 0
                ? 'personal-note__greeting'
                : index === content.note.length - 1
                  ? 'personal-note__promise'
                  : ''
            }
            key={content.note[index]}
          >
            {paragraph}
            {typedCharacters < totalCharacters && index === activeParagraph && <span className="typing-caret" />}
          </p>
        ))}
        <PressedSprig />
        <HeartSeal className="personal-note__seal" />
      </div>
      <div className="visually-hidden">
        {content.note.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      </div>
      <span className="personal-note__caption">{content.ui.notePostscript}</span>
    </section>
  )
}
