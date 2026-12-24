import { useEffect, useRef } from 'react'
import { useReducedMotion } from '../hooks/useReducedMotion.js'

export default function Snowfall() {
  const canvasRef = useRef(null)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    if (reducedMotion) return undefined
    const canvas = canvasRef.current
    const context = canvas.getContext('2d')
    let frame
    let width = 0
    let height = 0
    const flakes = []

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = width * ratio
      canvas.height = height * ratio
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      flakes.length = 0
      for (let index = 0; index < Math.min(42, Math.floor(width / 12)); index += 1) {
        flakes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          radius: 0.7 + Math.random() * 1.5,
          speed: 0.25 + Math.random() * 0.55,
          drift: (Math.random() - 0.5) * 0.28,
        })
      }
    }
    const draw = () => {
      context.clearRect(0, 0, width, height)
      context.fillStyle = 'rgba(255, 248, 230, 0.56)'
      flakes.forEach((flake) => {
        context.beginPath()
        context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2)
        context.fill()
        flake.y += flake.speed
        flake.x += flake.drift
        if (flake.y > height + 4) {
          flake.y = -4
          flake.x = Math.random() * width
        }
        if (flake.x < -4) flake.x = width + 4
        if (flake.x > width + 4) flake.x = -4
      })
      frame = window.requestAnimationFrame(draw)
    }
    resize()
    frame = window.requestAnimationFrame(draw)
    window.addEventListener('resize', resize)
    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
    }
  }, [reducedMotion])

  if (reducedMotion) return null
  return <canvas className="snowfall" ref={canvasRef} aria-hidden="true" />
}
