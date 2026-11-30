/** Tiny WebAudio synth: a zone "blip" and an engine hum. Muted by default. */
class SoundEngine {
  private ctx: AudioContext | null = null
  private engineOsc: OscillatorNode | null = null
  private engineGain: GainNode | null = null
  private enabled = false

  private ensure() {
    if (this.ctx) return this.ctx
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!Ctx) return null
    this.ctx = new Ctx()
    const osc = this.ctx.createOscillator()
    const filter = this.ctx.createBiquadFilter()
    const gain = this.ctx.createGain()
    osc.type = 'sawtooth'
    osc.frequency.value = 50
    filter.type = 'lowpass'
    filter.frequency.value = 400
    gain.gain.value = 0
    osc.connect(filter).connect(gain).connect(this.ctx.destination)
    osc.start()
    this.engineOsc = osc
    this.engineGain = gain
    return this.ctx
  }

  setEnabled(on: boolean) {
    this.enabled = on
    if (on) {
      const ctx = this.ensure()
      void ctx?.resume()
    } else if (this.ctx && this.engineGain) {
      this.engineGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05)
    }
  }

  /** speed in world units/s */
  engine(speed: number) {
    if (!this.enabled || !this.ctx || !this.engineOsc || !this.engineGain) return
    const s = Math.min(Math.abs(speed) / 18, 1)
    const t = this.ctx.currentTime
    this.engineOsc.frequency.setTargetAtTime(45 + s * 90, t, 0.1)
    this.engineGain.gain.setTargetAtTime(0.025 + s * 0.035, t, 0.1)
  }

  blip(high = false) {
    if (!this.enabled) return
    const ctx = this.ensure()
    if (!ctx) return
    const t = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'square'
    osc.frequency.setValueAtTime(high ? 880 : 520, t)
    osc.frequency.exponentialRampToValueAtTime(high ? 1760 : 1040, t + 0.12)
    gain.gain.setValueAtTime(0.08, t)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.18)
    osc.connect(gain).connect(ctx.destination)
    osc.start(t)
    osc.stop(t + 0.2)
  }
}

export const sound = new SoundEngine()
