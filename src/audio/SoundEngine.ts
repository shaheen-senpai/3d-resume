// Self-contained Web Audio sound engine: a slow cobalt-cold ambient drone
// plus a few UI cues. No external audio files — everything is synthesized,
// so nothing can 404 and the whole thing is a few KB. Muted by default.

type Cue = 'hover' | 'select' | 'reveal'

export class SoundEngine {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private started = false
  private targetVolume = 0.5
  enabled = false

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      this.ctx = new Ctor()
      this.master = this.ctx.createGain()
      this.master.gain.value = 0
      this.master.connect(this.ctx.destination)
    }
    return this.ctx
  }

  /** Build the ambient bed once; it idles silently until enabled. */
  private startDrone(): void {
    if (this.started || !this.ctx || !this.master) return
    this.started = true
    const ctx = this.ctx

    const bus = ctx.createGain()
    bus.gain.value = 0.5

    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 520
    filter.Q.value = 0.7

    // two detuned saw-ish oscillators a fifth apart — cold, spacious
    const freqs = [55, 82.4, 110]
    const detunes = [-6, 5, -3]
    freqs.forEach((f, i) => {
      const osc = ctx.createOscillator()
      osc.type = i === 2 ? 'sine' : 'sawtooth'
      osc.frequency.value = f
      osc.detune.value = detunes[i]
      const g = ctx.createGain()
      g.gain.value = i === 2 ? 0.16 : 0.09
      osc.connect(g).connect(filter)
      osc.start()
    })

    // slow filter LFO for movement
    const lfo = ctx.createOscillator()
    lfo.frequency.value = 0.05
    const lfoGain = ctx.createGain()
    lfoGain.gain.value = 180
    lfo.connect(lfoGain).connect(filter.frequency)
    lfo.start()

    filter.connect(bus).connect(this.master)
  }

  async enable(): Promise<void> {
    const ctx = this.ensureContext()
    if (ctx.state === 'suspended') await ctx.resume()
    this.startDrone()
    this.enabled = true
    if (this.master) {
      const now = ctx.currentTime
      this.master.gain.cancelScheduledValues(now)
      this.master.gain.setValueAtTime(this.master.gain.value, now)
      this.master.gain.linearRampToValueAtTime(this.targetVolume, now + 1.4)
    }
  }

  disable(): void {
    this.enabled = false
    if (this.ctx && this.master) {
      const now = this.ctx.currentTime
      this.master.gain.cancelScheduledValues(now)
      this.master.gain.setValueAtTime(this.master.gain.value, now)
      this.master.gain.linearRampToValueAtTime(0, now + 0.5)
    }
  }

  /** Short UI cue. Silent when disabled. */
  play(cue: Cue): void {
    if (!this.enabled || !this.ctx || !this.master) return
    const ctx = this.ctx
    const now = ctx.currentTime

    const map: Record<Cue, { freq: number; type: OscillatorType; dur: number; vol: number }> = {
      hover: { freq: 1320, type: 'sine', dur: 0.07, vol: 0.05 },
      select: { freq: 660, type: 'triangle', dur: 0.16, vol: 0.12 },
      reveal: { freq: 220, type: 'sine', dur: 0.5, vol: 0.07 },
    }
    const c = map[cue]

    const osc = ctx.createOscillator()
    osc.type = c.type
    osc.frequency.setValueAtTime(c.freq, now)
    if (cue === 'select') osc.frequency.exponentialRampToValueAtTime(c.freq * 1.5, now + c.dur)
    if (cue === 'reveal') osc.frequency.exponentialRampToValueAtTime(c.freq * 2, now + c.dur)

    const g = ctx.createGain()
    g.gain.setValueAtTime(0, now)
    g.gain.linearRampToValueAtTime(c.vol, now + 0.008)
    g.gain.exponentialRampToValueAtTime(0.0001, now + c.dur)

    osc.connect(g).connect(this.master)
    osc.start(now)
    osc.stop(now + c.dur + 0.02)
  }
}
