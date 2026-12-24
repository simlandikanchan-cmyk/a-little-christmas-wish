import { Component, lazy, Suspense, useState } from 'react'
import ChristmasTree from './ChristmasTree.jsx'
import { useReducedMotion } from '../hooks/useReducedMotion.js'
import { content } from '../data/content.js'

const Final3D = lazy(() => import('./FinalScene3D.jsx'))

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

export default function FinalScene() {
  const reducedMotion = useReducedMotion()
  const [supported] = useState(webglAvailable)
  const [failed, setFailed] = useState(false)
  const show3d = supported && !failed

  return (
    <footer className={`final-scene${show3d ? ' final-scene--3d' : ''}`}>
      {show3d && (
        <SceneErrorBoundary onError={() => setFailed(true)}>
          <Suspense fallback={null}>
            <Final3D reducedMotion={reducedMotion} />
          </Suspense>
        </SceneErrorBoundary>
      )}
      <div className="final-scene__scrim" aria-hidden="true" />
      <div className="final-scene__stitch" aria-hidden="true" />
      <div className="final-scene__content">
        <span className="final-scene__heart" aria-hidden="true">♥</span>
        <p className="eyebrow">{content.ui.closingKicker}</p>
        {!show3d && <ChristmasTree className="final-scene__tree" glowing />}
        <p className="final-scene__closing">{content.closing}</p>
        <span className="final-scene__rule" aria-hidden="true">♥</span>
        <p className="final-scene__signoff">{content.signoff}</p>
        <span className="final-scene__sparkle" aria-hidden="true">✦</span>
      </div>
    </footer>
  )
}
