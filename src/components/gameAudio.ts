// Original synthesized audio (Web Audio): no third-party recordings.
let ctx: AudioContext | null = null
let master: GainNode | null = null
let timer = 0
let step = 0
let lastJump = 0
// D hijaz scale phrase
const TUNE = [294, 311, 370, 392, 440, 392, 370, 311, 294, 370, 440, 466, 440, 392, 370, 311]

function tone(freq: number, at: number, len: number, vol: number, type: OscillatorType, to = freq) {
  if (!ctx || !master) return
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, at)
  o.frequency.exponentialRampToValueAtTime(to, at + len)
  g.gain.setValueAtTime(vol, at)
  g.gain.exponentialRampToValueAtTime(0.001, at + len)
  o.connect(g).connect(master)
  o.start(at)
  o.stop(at + len)
}

export const gameAudio = {
  /** Call from a user gesture (autoplay rules). */
  unlock(muted: boolean) {
    if (!ctx) {
      ctx = new AudioContext()
      master = ctx.createGain()
      master.connect(ctx.destination)
    }
    master!.gain.value = muted ? 0 : 1
    void ctx.resume()
  },
  mute(muted: boolean) {
    if (master) master.gain.value = muted ? 0 : 1
  },
  jump() {
    if (!ctx || ctx.currentTime - lastJump < 0.12) return
    lastJump = ctx.currentTime
    tone(330, lastJump, 0.11, 0.12, 'square', 620)
  },
  startMusic() {
    window.clearInterval(timer)
    timer = window.setInterval(() => {
      if (!ctx || document.hidden) return
      const t = ctx.currentTime
      tone(TUNE[step % TUNE.length], t, 0.2, 0.045, 'triangle')
      if (step % 2 === 0) tone(step % 8 === 0 ? 147 : 110, t, 0.14, 0.09, 'sine', 60)
      step++
    }, 230)
  },
  stopMusic() {
    window.clearInterval(timer)
  },
  victory() {
    if (!ctx) return
    const t = ctx.currentTime
    ;[294, 370, 440, 587].forEach((f, i) => tone(f, t + i * 0.13, i === 3 ? 0.7 : 0.16, 0.15, 'square'))
  },
  close() {
    window.clearInterval(timer)
    void ctx?.close()
    ctx = null
    master = null
  },
}
