// Synthesised studio sound: a low wheel hum while spinning, and a kiln whoosh
// for the firing. No samples, so nothing is fetched.

let ctx = null
let master = null
let hum = null
let humGain = null

function ensure() {
  if (ctx) return ctx
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) return null
  ctx = new AC()
  master = ctx.createGain()
  master.gain.value = 0.5
  master.connect(ctx.destination)
  return ctx
}

export function resumeAudio() {
  const c = ensure()
  if (c && c.state === 'suspended') c.resume()
}

/** Wheel hum tracks spin speed; call with 0 to fade it out. */
export function setWheelHum(speed) {
  const c = ensure()
  if (!c) return
  if (!hum) {
    hum = c.createOscillator()
    hum.type = 'sawtooth'
    const lp = c.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 130
    humGain = c.createGain()
    humGain.gain.value = 0
    hum.connect(lp).connect(humGain).connect(master)
    hum.start()
  }
  const t = c.currentTime
  hum.frequency.setTargetAtTime(38 + speed * 10, t, 0.1)
  humGain.gain.setTargetAtTime(speed > 0.01 ? 0.05 : 0, t, 0.18)
}

/** Kiln firing: a slow noise swell with a deep resonance, ~2.4s. */
export function playFiring() {
  const c = ensure()
  if (!c) return
  if (c.state === 'suspended') c.resume()
  const t = c.currentTime

  const len = Math.floor(c.sampleRate * 2.6)
  const buf = c.createBuffer(1, len, c.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1
  const src = c.createBufferSource()
  src.buffer = buf

  const bp = c.createBiquadFilter()
  bp.type = 'bandpass'
  bp.frequency.setValueAtTime(160, t)
  bp.frequency.exponentialRampToValueAtTime(700, t + 1.4)
  bp.frequency.exponentialRampToValueAtTime(220, t + 2.5)
  bp.Q.value = 0.8

  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(0.4, t + 0.9)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 2.55)

  src.connect(bp).connect(g).connect(master)
  src.start(t)
  src.stop(t + 2.6)
}
