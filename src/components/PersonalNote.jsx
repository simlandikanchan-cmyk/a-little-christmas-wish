import { useEffect, useMemo, useRef, useState } from 'react'
import { content } from '../data/content.js'
import { useReducedMotion } from '../hooks/useReducedMotion.js'

function splitGraphemes(text) {
  if (typeof Intl.Segmenter === 'function') {
    return Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text), (part) => part.segment)
  }
  return Array.from(text)
}

export default function PersonalNote() {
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
      }, 24)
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
    <section ref={noteRef} className="personal-note" aria-label={content.ui.noteDescription}>
      <div className="personal-note__paper" aria-hidden="true">
        <span className="personal-note__tape" />
        {visibleParagraphs.map((paragraph, index) => paragraph && (
          <p className={index === 0 ? 'personal-note__greeting' : ''} key={content.note[index]}>
            {paragraph}
            {typedCharacters < totalCharacters && index === activeParagraph && <span className="typing-caret" />}
          </p>
        ))}
        <span className="personal-note__flower">✳</span>
      </div>
      <div className="visually-hidden">
        {content.note.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      </div>
      <span className="personal-note__caption">{content.ui.notePostscript}</span>
    </section>
  )
}
