import { useCallback, useEffect, useRef, useState } from 'react'
import { content } from '../data/content.js'

const melody = [
  [392, 1100], [440, 550], [392, 550], [330, 2000],
  [392, 1100], [440, 550], [392, 550], [330, 2000],
  [587, 1500], [587, 550], [494, 2000],
  [523, 1500], [523, 550], [392, 2200],
]

function createChain(context) {
  const master = context.createGain()
  master.gain.value = 0.0001

  const lowpass = context.createBiquadFilter()
  lowpass.type = 'lowpass'
  lowpass.frequency.value = 1750
  lowpass.Q.value = 0.5

  const delay = context.createDelay(0.6)
  delay.delayTime.value = 0.32
  const feedback = context.createGain()
  feedback.gain.value = 0.22
  const wet = context.createGain()
  wet.gain.value = 0.22

  master.connect(lowpass)
  master.connect(delay)
  delay.connect(feedback)
  feedback.connect(delay)
  delay.connect(wet)
  wet.connect(lowpass)
  lowpass.connect(context.destination)

  return { master, delay, feedback, wet, lowpass }
}

export function useMusicBox() {
  const [playing, setPlaying] = useState(false)
  const [error, setError] = useState('')
  const contextRef = useRef(null)
  const chainRef = useRef(null)
  const padRef = useRef(null)
  const timersRef = useRef([])
  const oscillatorsRef = useRef(new Set())
  const playingRef = useRef(false)
  const userStoppedRef = useRef(false)
  const autoStartedRef = useRef(false)

  const stop = useCallback(() => {
    playingRef.current = false
    timersRef.current.forEach(window.clearTimeout)
    timersRef.current = []

    const context = contextRef.current
    const chain = chainRef.current
    const fade = context && chain ? 0.35 : 0
    if (context && chain) {
      const now = context.currentTime
      chain.master.gain.cancelScheduledValues(now)
      chain.master.gain.setValueAtTime(Math.max(chain.master.gain.value, 0.0001), now)
      chain.master.gain.exponentialRampToValueAtTime(0.0001, now + fade)
    }

    oscillatorsRef.current.forEach((oscillator) => {
      try {
        oscillator.stop(context ? context.currentTime + fade : 0)
      } catch (cause) {
        if (cause.name !== 'InvalidStateError') throw cause
      }
    })
    oscillatorsRef.current.clear()
    padRef.current = null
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

    if (!chainRef.current) chainRef.current = createChain(context)
    const chain = chainRef.current
    const now = context.currentTime
    chain.master.gain.cancelScheduledValues(now)
    chain.master.gain.setValueAtTime(Math.max(chain.master.gain.value, 0.0001), now)
    chain.master.gain.exponentialRampToValueAtTime(0.72, now + 0.8)

    if (!padRef.current) {
      const padGain = context.createGain()
      padGain.gain.value = 0.022
      padGain.connect(chain.master)
      const pad = [196, 293.66].map((frequency, index) => {
        const oscillator = context.createOscillator()
        oscillator.type = index === 0 ? 'sine' : 'triangle'
        oscillator.frequency.value = frequency
        oscillator.connect(padGain)
        oscillator.start()
        oscillatorsRef.current.add(oscillator)
        oscillator.onended = () => oscillatorsRef.current.delete(oscillator)
        return oscillator
      })
      padRef.current = { oscillators: pad, gain: padGain }
    }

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

    const playTone = (frequency, duration, peak) => {
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      oscillator.type = 'sine'
      oscillator.frequency.value = frequency
      const end = context.currentTime + duration / 1000 + 0.65
      gain.gain.setValueAtTime(0.0001, context.currentTime)
      gain.gain.exponentialRampToValueAtTime(peak, context.currentTime + 0.09)
      gain.gain.exponentialRampToValueAtTime(0.0001, end)
      oscillator.connect(gain)
      gain.connect(chain.master)
      oscillator.start()
      oscillator.stop(end)
      oscillatorsRef.current.add(oscillator)
      oscillator.onended = () => oscillatorsRef.current.delete(oscillator)
    }

    const scheduleLoop = () => {
      if (!playingRef.current) return
      let offset = 0
      melody.forEach(([frequency, duration], index) => {
        schedule(() => {
          if (!playingRef.current) return
          playTone(frequency, duration, 0.06)
          if (index % 2 === 0) playTone(frequency / 2, duration, 0.022)
        }, offset)
        offset += duration
      })
      schedule(scheduleLoop, offset)
    }
    scheduleLoop()
  }, [])

  const toggle = useCallback(async () => {
    if (playingRef.current) {
      userStoppedRef.current = true
      stop()
      return
    }
    userStoppedRef.current = false
    setError('')
    try {
      await play()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : content.ui.musicError)
      stop()
    }
  }, [play, stop])

  useEffect(() => {
    const attemptAutoStart = async (markAttempted) => {
      if (autoStartedRef.current || playingRef.current || userStoppedRef.current) return
      if (markAttempted) autoStartedRef.current = true
      try {
        await play()
        autoStartedRef.current = true
      } catch {
        // Autoplay is blocked until the visitor interacts; the first gesture will retry.
      }
    }

    attemptAutoStart(false)

    const onGesture = () => {
      attemptAutoStart(true)
      window.removeEventListener('pointerdown', onGesture)
      window.removeEventListener('keydown', onGesture)
    }
    window.addEventListener('pointerdown', onGesture, { passive: true })
    window.addEventListener('keydown', onGesture)

    const onVisibilityChange = () => {
      const context = contextRef.current
      if (!context) return
      if (document.hidden) {
        context.suspend()
      } else if (playingRef.current) {
        context.resume()
      }
    }
    document.addEventListener('visibilitychange', onVisibilityChange)

    return () => {
      window.removeEventListener('pointerdown', onGesture)
      window.removeEventListener('keydown', onGesture)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      stop()
      if (contextRef.current && contextRef.current.state !== 'closed') {
        contextRef.current.close()
      }
    }
  }, [play, stop])

  return { playing, toggle, error }
}
