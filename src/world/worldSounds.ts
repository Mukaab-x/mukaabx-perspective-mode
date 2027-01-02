// Soft, understated interface sounds, synthesized in the browser.
let ctx: AudioContext | null = null

function note(freq: number, to: number, delay: number, length: number, volume: number) {
  ctx ??= new AudioContext()
  void ctx.resume()
  const start = ctx.currentTime + delay
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = 'sine'
  osc.frequency.setValueAtTime(freq, start)
  osc.frequency.exponentialRampToValueAtTime(to, start + length)
  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.015)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length)
  osc.connect(gain).connect(ctx.destination)
  osc.start(start)
  osc.stop(start + length)
}

export const worldSounds = {
  /** A quiet, low lift. */
  jump() {
    note(180, 300, 0, 0.14, 0.07)
  },
  /** A clear, short click in a range laptop speakers reproduce well. */
  interact() {
    note(900, 620, 0, 0.13, 0.3)
    note(1800, 1240, 0, 0.06, 0.08)
  },
}
