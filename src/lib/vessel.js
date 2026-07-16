import * as THREE from 'three'

// A vessel is just radii sampled at N evenly spaced heights. Everything else —
// the lathe surface, the wall thickness, the lip — derives from this array.

export const SEGMENTS = 48 // profile samples, bottom → rim
export const HEIGHT = 3.0
export const WALL = 0.09
export const R_MIN = 0.16 // never thinner than this, or the wall self-intersects
export const R_MAX = 2.2

/** A pleasant starting vase: full belly, waisted neck, flared lip. */
export function defaultProfile() {
  const p = new Float32Array(SEGMENTS)
  for (let i = 0; i < SEGMENTS; i++) {
    const t = i / (SEGMENTS - 1)
    const belly = 1.05 * Math.exp(-((t - 0.32) ** 2) / 0.09)
    const neck = -0.38 * Math.exp(-((t - 0.78) ** 2) / 0.02)
    const lip = 0.22 * Math.exp(-((t - 1) ** 2) / 0.004)
    p[i] = 0.55 + belly + neck + lip
  }
  return p
}

/** A plain cylinder — the "fresh clay" you start from when you hit reset. */
export function cylinderProfile(r = 0.9) {
  return new Float32Array(SEGMENTS).fill(r)
}

/**
 * Push or pull the wall at height index `at`, with a gaussian falloff `sigma`
 * samples wide. `delta` is signed radius change. Mutates and returns `profile`.
 */
export function sculpt(profile, at, delta, sigma = 4.5) {
  for (let i = 0; i < SEGMENTS; i++) {
    const w = Math.exp(-((i - at) ** 2) / (2 * sigma * sigma))
    profile[i] = THREE.MathUtils.clamp(profile[i] + delta * w, R_MIN, R_MAX)
  }
  return profile
}

/** One pass of light smoothing — what a wet sponge does between pulls. */
export function smooth(profile, strength = 0.5) {
  const out = profile.slice()
  for (let i = 1; i < SEGMENTS - 1; i++) {
    const avg = (profile[i - 1] + profile[i + 1]) / 2
    out[i] = THREE.MathUtils.lerp(profile[i], avg, strength)
  }
  profile.set(out)
  return profile
}

/**
 * Lathe points for a thick-walled open vessel: up the outside, over the lip,
 * back down the inside, closed across the floor. Y runs 0 → HEIGHT.
 */
export function lathePoints(profile) {
  const pts = []
  const dy = HEIGHT / (SEGMENTS - 1)

  pts.push(new THREE.Vector2(0.0001, 0)) // floor centre, outer shell
  for (let i = 0; i < SEGMENTS; i++) pts.push(new THREE.Vector2(profile[i], i * dy))

  // Rounded lip: out → top → in.
  const rimR = profile[SEGMENTS - 1]
  pts.push(new THREE.Vector2(rimR - WALL / 2, HEIGHT + WALL * 0.55))

  // Inner wall, rim → floor. The floor sits one wall-thickness up.
  for (let i = SEGMENTS - 1; i >= 0; i--) {
    const y = Math.max(i * dy, WALL)
    pts.push(new THREE.Vector2(Math.max(profile[i] - WALL, R_MIN * 0.5), y))
  }
  pts.push(new THREE.Vector2(0.0001, WALL)) // inner floor centre

  return pts
}

export function vesselGeometry(profile, radialSegments = 96) {
  const geo = new THREE.LatheGeometry(lathePoints(profile), radialSegments)
  geo.computeVertexNormals()
  return geo
}

/** Pointer height (world y) → profile index. */
export function heightToIndex(y) {
  const t = THREE.MathUtils.clamp(y / HEIGHT, 0, 1)
  return t * (SEGMENTS - 1)
}
