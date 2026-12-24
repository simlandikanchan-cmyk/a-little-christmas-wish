import { useEffect, useRef, useState } from 'react'
import BlessingLetter from './components/BlessingLetter.jsx'
import BlessingOrnaments from './components/BlessingOrnaments.jsx'
import EnvelopeReveal from './components/EnvelopeReveal.jsx'
import FinalScene from './components/FinalScene.jsx'
import MusicToggle from './components/MusicToggle.jsx'
import OpeningScene from './components/OpeningScene.jsx'
import PersonalNote from './components/PersonalNote.jsx'
import Snowfall from './components/Snowfall.jsx'
import { useMusicBox } from './hooks/useMusicBox.js'
import { useReducedMotion } from './hooks/useReducedMotion.js'
import { content } from './data/content.js'

export default function App() {
  const [scene, setScene] = useState('opening')
  const [envelopeOpening, setEnvelopeOpening] = useState(false)
  const { playing, toggle, error } = useMusicBox()
  const reducedMotion = useReducedMotion()
  const sceneTimer = useRef(null)

  useEffect(() => () => window.clearTimeout(sceneTimer.current), [])

  const openCard = () => {
    window.clearTimeout(sceneTimer.current)
    setEnvelopeOpening(false)
    setScene('envelope')
  }

  const openEnvelope = () => {
    if (envelopeOpening) return
    setEnvelopeOpening(true)
    sceneTimer.current = window.setTimeout(() => setScene('letter'), reducedMotion ? 0 : 1150)
  }

  return (
    <div className={`site-shell ${scene === 'opening' ? 'site-shell--night' : ''}`}>
      <Snowfall />
      <MusicToggle playing={playing} onToggle={toggle} error={error} />
      {scene === 'opening' && <OpeningScene onOpen={openCard} />}
      {scene === 'envelope' && <EnvelopeReveal onOpen={openEnvelope} opening={envelopeOpening} />}
      {scene === 'letter' && (
        <main className="card-content">
          <BlessingLetter />
          <BlessingOrnaments />
          <PersonalNote />
          <FinalScene />
        </main>
      )}
    </div>
  )
}
