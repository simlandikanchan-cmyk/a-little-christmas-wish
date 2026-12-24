import { useCallback, useEffect, useRef, useState } from 'react'
import { content } from '../data/content.js'

const melody = [
  [392, 900], [440, 450], [392, 450], [330, 1800],
  [392, 900], [440, 450], [392, 450], [330, 1800],
  [587, 1350], [587, 450], [494, 1800],
  [523, 1350], [523, 450], [392, 1800],
]

export function useMusicBox() {
  const [playing, setPlaying] = useState(false)
  const [error, setError] = useState('')
  const contextRef = useRef(null)
  const timersRef = useRef([])
  const oscillatorsRef = useRef(new Set())
  const playingRef = useRef(false)

  const stop = useCallback(() => {
    playingRef.current = false
    timersRef.current.forEach(window.clearTimeout)
    timersRef.current = []
    oscillatorsRef.current.forEach((oscillator) => {
      try {
        oscillator.stop()
      } catch (error) {
        if (error.name !== 'InvalidStateError') throw error
      }
    })
    oscillatorsRef.current.clear()
    setPlaying(false)
  }, [])

  const play = useCallback(async () => {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext
    if (!AudioContextClass) {
      throw new Error(content.ui.audioUnsupported)
    }

    const context = contextRef.current || new AudioContextClass()
    contextRef.current = context
    await context.resume()
    playingRef.current = true
    setPlaying(true)

    const schedule = (callback, delay) => {
      const timer = window.setTimeout(() => {
        const index = timersRef.current.indexOf(timer)
        if (index !== -1) timersRef.current.splice(index, 1)
        callback()
      }, delay)
      timersRef.current.push(timer)
    }

    const scheduleLoop = () => {
      if (!playingRef.current) return
      let offset = 0
      melody.forEach(([frequency, duration]) => {
        schedule(() => {
          if (!playingRef.current) return
          const oscillator = context.createOscillator()
          const gain = context.createGain()
          oscillator.type = 'sine'
          oscillator.frequency.value = frequency
          gain.gain.setValueAtTime(0.0001, context.currentTime)
          gain.gain.exponentialRampToValueAtTime(0.11, context.currentTime + 0.035)
          gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + duration / 1000)
          oscillator.connect(gain)
          gain.connect(context.destination)
          oscillator.start()
          oscillator.stop(context.currentTime + duration / 1000)
          oscillatorsRef.current.add(oscillator)
          oscillator.onended = () => oscillatorsRef.current.delete(oscillator)
        }, offset)
        offset += duration
      })
      schedule(scheduleLoop, offset)
    }
    scheduleLoop()
  }, [])

  const toggle = useCallback(async () => {
    if (playingRef.current) {
      stop()
      return
    }
    setError('')
    try {
      await play()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : content.ui.musicError)
      stop()
    }
  }, [play, stop])

  useEffect(() => {
    const stopWhenHidden = () => {
      if (document.hidden) stop()
    }
    document.addEventListener('visibilitychange', stopWhenHidden)
    return () => {
      document.removeEventListener('visibilitychange', stopWhenHidden)
      stop()
      if (contextRef.current && contextRef.current.state !== 'closed') {
        contextRef.current.close()
      }
    }
  }, [stop])

  return { playing, toggle, error }
}
