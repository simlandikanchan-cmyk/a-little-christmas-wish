import { useState } from 'react'
import { content } from '../data/content.js'
import { useInView } from '../hooks/useInView.js'

function OrnamentArtwork({ index }) {
  if (index === 0) {
    return (
      <svg className="ornament__shape ornament__shape--peace" viewBox="0 0 100 112" aria-hidden="true">
        <path className="ornament__cap" d="M43 1h14v9H43z" />
        <path className="ornament__body" d="M50 10c20 0 34 15 34 37 0 25-15 49-34 53-19-4-34-28-34-53 0-22 14-37 34-37z" />
        <path className="ornament__shine" d="M26 43c2-11 8-18 16-21" />
        <path className="ornament__motif" d="M30 62c9-2 15-9 20-20 1 9 6 14 15 15-7 4-12 9-15 17-4-8-10-11-20-12zm20-20c3-8 8-12 15-13-3 6-3 11 0 15m-25 30c8 0 15 3 21 9m-21-9 8-5" />
        <circle className="ornament__motif-dot" cx="62" cy="34" r="1.7" />
      </svg>
    )
  }

  if (index === 1) {
    return (
      <svg className="ornament__shape ornament__shape--happiness" viewBox="0 0 100 112" aria-hidden="true">
        <path className="ornament__cap" d="M43 1h14v9H43z" />
        <path className="ornament__body" d="M43 10h14c0 13 29 29 29 55 0 21-16 35-36 35S14 86 14 65c0-26 29-42 29-55z" />
        <path className="ornament__shine" d="M29 58c4-12 10-20 18-27" />
        <path className="ornament__motif-fill" d="m51 37 2.5 6 6.5.5-5 4.1 1.7 6.2-5.7-3.4-5.7 3.4 1.7-6.2-5-4.1 6.5-.5zm-19 27 1.8 4.1 4.5.4-3.5 2.9 1.2 4.3-4-2.4-4 2.4 1.2-4.3-3.5-2.9 4.5-.4zm37 1 1.6 3.6 4 .4-3 2.6 1 3.9-3.6-2.1-3.6 2.1 1-3.9-3-2.6 4-.4z" />
      </svg>
    )
  }

  if (index === 2) {
    return (
      <svg className="ornament__shape ornament__shape--health" viewBox="0 0 100 112" aria-hidden="true">
        <path className="ornament__cap" d="M43 1h14v9H43z" />
        <path className="ornament__body" d="M50 10c20 0 34 15 34 37 0 25-15 49-34 53-19-4-34-28-34-53 0-22 14-37 34-37z" />
        <path className="ornament__shine" d="M26 43c2-11 8-18 16-21" />
        <path className="ornament__motif" d="M50 42c-5-11-15-6-10 2-10-1-10 10 1 10-6 8 3 14 9 5 6 9 15 3 9-5 11 0 11-11 1-10 5-8-5-13-10-2zm0 12c-4 0-6-3-6-6s2-6 6-6 6 3 6 6-2 6-6 6zm-17 28c7 2 12 7 17 13m0-13c-7 2-12 7-17 13" />
        <circle className="ornament__motif-dot" cx="50" cy="48" r="2.2" />
        <path className="ornament__ribbon" d="M33 81c5-3 11-3 17 0 6-3 12-3 17 0l-3 8H36z" />
      </svg>
    )
  }

  return (
    <svg className="ornament__shape ornament__shape--beginnings" viewBox="0 0 100 112" aria-hidden="true">
      <path className="ornament__cap" d="M43 1h14v9H43z" />
      <path className="ornament__body" d="M34 10h32c0 11 4 20 12 30 7 9 10 19 10 31 0 18-15 30-38 30S12 89 12 71c0-12 3-22 10-31 8-10 12-19 12-30z" />
      <path className="ornament__shine" d="M27 59c2-8 5-14 10-20" />
      <path className="ornament__motif-fill" d="m51 33 5 12 13 1-10 8 3 13-11-7-11 7 3-13-10-8 13-1zm16-9 2.2 5.2 5.8.4-4.5 3.7 1.5 5.7-5-3.1-5 3.1 1.5-5.7-4.5-3.7 5.8-.4z" />
      <path className="ornament__motif" d="M31 82c10 4 22 5 37 1" />
    </svg>
  )
}

function Ornament({ item, index, selected, onSelect }) {
  return (
    <button
      className={`ornament ornament--${item.color} ornament--item-${index + 1}${selected ? ' ornament--selected' : ''}`}
      style={{ '--i': index }}
      type="button"
      aria-pressed={selected}
      aria-controls="blessing-message"
      onClick={onSelect}
    >
      <span className="ornament__hang" aria-hidden="true">
        <span className="ornament__string" />
        <OrnamentArtwork index={index} />
      </span>
      <span className="ornament__label">{item.title}</span>
    </button>
  )
}

function Branch({ className = '' }) {
  return (
    <svg className={`ornament-branch-art ${className}`} viewBox="0 0 800 48" preserveAspectRatio="none" aria-hidden="true">
      <path d="M8 30c73-4 107-11 178-12 67-1 96 8 163 3 76-7 102-13 170-10 79 4 116 8 182 2 39-3 67-8 91-12" />
      <path d="m83 24-18-15 6 15-20-4m92-5-11-13 2 14m48-2 18-15-8 16 17-5m77 7 17-16-7 17 17-4m74-7 12-14-2 14 17-4m76 1 17-14-7 16 18-5m69 6 13-15-3 17 17-8m70 4 17-13-7 16 18-5" />
      <path d="m134 18-7 14m145-17 5 16m181-22-5 14m160-7-2 14m101-24-5 15" />
      <g className="ornament-branch-lights" fill="none" stroke="none">
        <circle cx="65" cy="25" r="2.5" /><circle cx="192" cy="18" r="2" />
        <circle cx="318" cy="25" r="2.5" /><circle cx="445" cy="17" r="2" />
        <circle cx="575" cy="21" r="2.5" /><circle cx="712" cy="20" r="2" />
      </g>
    </svg>
  )
}

export default function BlessingOrnaments() {
  const [selected, setSelected] = useState(null)
  const [sectionRef, inView] = useInView(0.12)
  const ornamentRows = [content.ornaments.slice(0, 2), content.ornaments.slice(2)]
  let index = 0

  return (
    <section
      ref={sectionRef}
      className={`ornaments-section${inView ? ' ornaments-section--visible' : ''}${selected !== null ? ' ornaments-section--picked' : ''}`}
      aria-labelledby="ornaments-title"
    >
      <div className="ornaments-intro">
        <div className="ornaments-crest" aria-hidden="true"><span>❧</span><i>♥</i><span>❧</span></div>
        <h2 id="ornaments-title">{content.ui.ornamentsHeading}</h2>
        <p>{content.ui.ornamentsPrompt}</p>
      </div>
      <div className="ornaments-layout">
        <Branch className="ornament-branch-art--desktop" />
        <span className="ornaments-heart-charm" aria-hidden="true">♥</span>
        {ornamentRows.map((row, rowIndex) => (
          <div className="ornament-row" key={rowIndex}>
            <Branch className="ornament-branch-art--mobile" />
            {row.map((item) => {
              const itemIndex = index++
              return (
                <Ornament
                  key={item.title}
                  item={item}
                  index={itemIndex}
                  selected={selected === itemIndex}
                  onSelect={() => setSelected(selected === itemIndex ? null : itemIndex)}
                />
              )
            })}
          </div>
        ))}
      </div>
      <div id="blessing-message" className="blessing-slot" aria-live="polite" aria-atomic="true">
        {selected !== null && (
          <div className="blessing-tag">
            <span className="blessing-tag__twine" aria-hidden="true" />
            <span className="blessing-tag__heart" aria-hidden="true">♥</span>
            <p key={selected}>
              <span>{content.ornaments[selected].title}</span>
              {content.ornaments[selected].message}
            </p>
          </div>
        )}
      </div>
    </section>
  )
}
