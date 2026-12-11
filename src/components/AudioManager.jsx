import { useEffect, useRef } from 'react'

const NOTES = [196, 247, 294, 392, 294, 247, 220, 262, 330, 392, 330, 262]

export default function AudioManager({ muted }) {
  const masterRef = useRef(null)
  const timerRef = useRef(null)
  const ctxRef = useRef(null)

  useEffect(() => {
    const stop = () => {
      if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null }
      if (ctxRef.current) {
        const ctx = ctxRef.current
        ctxRef.current = null
        masterRef.current = null
        ctx.close().catch(() => {})
      }
    }

    const playNote = (freq, time, dur, vol) => {
      const ctx = ctxRef.current
      const master = masterRef.current
      if (!ctx || !master) return
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, time)
      gain.gain.setValueAtTime(0.0001, time)
      gain.gain.exponentialRampToValueAtTime(vol, time + 0.05)
      gain.gain.exponentialRampToValueAtTime(0.0001, time + dur)
      osc.connect(gain).connect(master)
      osc.start(time)
      osc.stop(time + dur + 0.02)
    }

    const start = async () => {
      if (ctxRef.current || muted) return
      const Ctx = window.AudioContext || window.webkitAudioContext
      if (!Ctx) return
      const ctx = new Ctx()
      if (ctx.state === 'suspended') {
        try { await ctx.resume() } catch { /* autoplay blocked until gesture */ }
      }
      const master = ctx.createGain()
      master.gain.value = 0.16
      master.connect(ctx.destination)

      const pad = ctx.createOscillator()
      const padGain = ctx.createGain()
      const filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = 900
      pad.type = 'triangle'
      pad.frequency.value = 98
      padGain.gain.value = 0.03
      pad.connect(filter).connect(padGain).connect(master)
      pad.start()

      ctxRef.current = ctx
      masterRef.current = master
      let step = 0
      const tick = () => {
        if (!ctxRef.current) return
        const now = ctxRef.current.currentTime
        const n = NOTES[step % NOTES.length]
        playNote(n, now + 0.01, 0.55, 0.032)
        if (step % 4 === 0) playNote(n / 2, now + 0.01, 1.1, 0.018)
        step += 1
      }
      tick()
      timerRef.current = setInterval(tick, 520)
    }

    if (muted) { stop(); return }

    const onInteract = async () => {
      await start()
      if (ctxRef.current?.state === 'suspended') {
        try { await ctxRef.current.resume() } catch { /* ignore */ }
      }
      window.removeEventListener('pointerdown', onInteract)
      window.removeEventListener('keydown', onInteract)
    }
    window.addEventListener('pointerdown', onInteract)
    window.addEventListener('keydown', onInteract)
    return () => {
      window.removeEventListener('pointerdown', onInteract)
      window.removeEventListener('keydown', onInteract)
      stop()
    }
  }, [muted])

  return null
}
