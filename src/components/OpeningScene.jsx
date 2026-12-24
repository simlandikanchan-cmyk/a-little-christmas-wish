import { Component, lazy, Suspense, useCallback, useEffect, useState } from 'react'
import ChristmasTree from './ChristmasTree.jsx'
import { useReducedMotion } from '../hooks/useReducedMotion.js'
import { content } from '../data/content.js'

const Opening3D = lazy(() => import('./OpeningScene3D.jsx'))

function webglAvailable() {
  try {
    if (!window.WebGLRenderingContext) return false
    const canvas = document.createElement('canvas')
    return Boolean(window.WebGL2RenderingContext ? canvas.getContext('webgl2') : canvas.getContext('webgl'))
  } catch {
    return false
  }
}

class SceneErrorBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error) {
    this.props.onError?.(error)
  }

  render() {
    if (this.state.failed) return null
    return this.props.children
  }
}

function Opening3DLazy({ onReady, reducedMotion }) {
  const [failed, setFailed] = useState(false)

  if (failed) return null

  return (
    <SceneErrorBoundary onError={() => setFailed(true)}>
      <Suspense fallback={null}>
        <Opening3D onReady={onReady} reducedMotion={reducedMotion} />
      </Suspense>
    </SceneErrorBoundary>
  )
}

export default function OpeningScene({ onOpen }) {
  const reducedMotion = useReducedMotion()
  const [has3d, setHas3d] = useState(false)
  const [supported, setSupported] = useState(() => webglAvailable())

  useEffect(() => {
    if (!webglAvailable()) setSupported(false)
  }, [])

  const handleReady = useCallback(() => setHas3d(true), [])

  return (
    <main className={`opening${has3d ? ' opening--3d' : ''}`}>
      <div className="opening__fallback" aria-hidden="true">
        <div className="opening__stars">·　✳　·　✦　　·　✧</div>
        <span className="opening__ground" />
        <ChristmasTree className="opening__tree" />
      </div>
      {supported && <Opening3DLazy onReady={handleReady} reducedMotion={reducedMotion} />}
      <div className="opening__scrim" aria-hidden="true" />
      <div className="opening__hearts" aria-hidden="true">
        <span>♥</span><span>✦</span><span>♥</span><span>✦</span><span>♥</span>
      </div>
      <div className="opening__copy">
        <div className="opening__crest" aria-hidden="true">
          <span>❧</span>
          <i>♥</i>
          <span>❧</span>
        </div>
        <p className="eyebrow">{content.ui.openingKicker}</p>
        <h1>{content.heading}</h1>
        <p className="opening__subtitle">{content.subheading}</p>
        <button className="button button--gold" type="button" onClick={onOpen}>
          {content.button}
        </button>
        <p className="opening__aside">{content.ui.openingAside}</p>
      </div>
    </main>
  )
}
