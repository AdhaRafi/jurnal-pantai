/**
 * Ambient procedural coastal wave soundscape using Web Audio API.
 * Starts automatically on load; if the browser suspends autoplay until a user
 * gesture, unlocks seamlessly on the first pointer/key interaction.
 */
class OceanAudioEngine {
  private ctx: AudioContext | null = null
  private masterGain: GainNode | null = null
  private lfoPrimary: OscillatorNode | null = null
  private lfoSecondary: OscillatorNode | null = null
  private started = false
  private removeUnlockListeners: (() => void) | null = null

  private setup() {
    if (this.ctx) return

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext
    const ctx = new AudioCtx()
    this.ctx = ctx

    // 4-second looping brown-ish surf noise buffer
    const sampleRate = ctx.sampleRate
    const length = sampleRate * 4
    const buffer = ctx.createBuffer(2, length, sampleRate)

    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch)
      let lastOut = 0
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1
        lastOut = (lastOut + 0.025 * white) / 1.025
        data[i] = lastOut * 2.8
      }
    }

    const noise = ctx.createBufferSource()
    noise.buffer = buffer
    noise.loop = true

    const surfFilter = ctx.createBiquadFilter()
    surfFilter.type = 'lowpass'
    surfFilter.frequency.value = 420
    surfFilter.Q.value = 0.65

    const waveGain = ctx.createGain()
    waveGain.gain.value = 0.24

    // Slow primary swell (~7.5s cycle) modulating volume and filter brightness
    const lfo1 = ctx.createOscillator()
    lfo1.type = 'sine'
    lfo1.frequency.value = 0.13

    const lfo1Amp = ctx.createGain()
    lfo1Amp.gain.value = 0.16
    lfo1.connect(lfo1Amp)
    lfo1Amp.connect(waveGain.gain)

    const lfo1FilterAmp = ctx.createGain()
    lfo1FilterAmp.gain.value = 260
    lfo1.connect(lfo1FilterAmp)
    lfo1FilterAmp.connect(surfFilter.frequency)

    // Secondary longer swell (~12.5s cycle) for organic irregularity
    const lfo2 = ctx.createOscillator()
    lfo2.type = 'sine'
    lfo2.frequency.value = 0.08

    const lfo2Amp = ctx.createGain()
    lfo2Amp.gain.value = 0.06
    lfo2.connect(lfo2Amp)
    lfo2Amp.connect(waveGain.gain)

    const masterGain = ctx.createGain()
    masterGain.gain.value = 0.0001
    this.masterGain = masterGain

    noise.connect(surfFilter)
    surfFilter.connect(waveGain)
    waveGain.connect(masterGain)
    masterGain.connect(ctx.destination)

    noise.start()
    lfo1.start()
    lfo2.start()

    this.lfoPrimary = lfo1
    this.lfoSecondary = lfo2
  }

  private fadeIn() {
    if (!this.ctx || !this.masterGain || this.started) return
    this.started = true
    const now = this.ctx.currentTime
    this.masterGain.gain.cancelScheduledValues(now)
    this.masterGain.gain.setValueAtTime(
      Math.max(this.masterGain.gain.value, 0.0001),
      now,
    )
    this.masterGain.gain.exponentialRampToValueAtTime(0.28, now + 1.2)
  }

  private clearUnlockListeners() {
    this.removeUnlockListeners?.()
    this.removeUnlockListeners = null
  }

  /** Attempt immediate ambient playback, falling back cleanly to first gesture unlock. */
  startAuto() {
    if (this.started) return

    const tryResume = async () => {
      try {
        this.setup()
        if (!this.ctx) return
        if (this.ctx.state === 'suspended') {
          await this.ctx.resume()
        }
        if (this.ctx.state === 'running') {
          this.fadeIn()
          this.clearUnlockListeners()
        }
      } catch {
        // Autoplay blocked until first user gesture
      }
    }

    void tryResume()

    if (!this.removeUnlockListeners) {
      const unlockEvents: (keyof WindowEventMap)[] = [
        'pointerdown',
        'click',
        'touchstart',
        'keydown',
      ]
      const onGesture = () => {
        void tryResume()
      }
      unlockEvents.forEach((evt) =>
        window.addEventListener(evt, onGesture, { passive: true }),
      )
      this.removeUnlockListeners = () => {
        unlockEvents.forEach((evt) =>
          window.removeEventListener(evt, onGesture),
        )
      }
    }
  }

  dispose() {
    this.clearUnlockListeners()
    this.lfoPrimary?.stop()
    this.lfoSecondary?.stop()
    if (this.ctx && this.ctx.state !== 'closed') {
      void this.ctx.close()
    }
    this.ctx = null
    this.masterGain = null
    this.started = false
  }
}

export const oceanAudio = new OceanAudioEngine()
