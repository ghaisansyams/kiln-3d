# Kiln

A potter's wheel in the browser. Drag the clay wall to pull it out or press it
in, sponge it smooth, fire the piece, glaze it — or wedge fresh clay and start
over.

```bash
npm install
npm run dev
```

## How the throwing works

The vessel is nothing but `Float32Array(48)` — radii sampled at 48 heights
(`src/lib/vessel.js`). Everything else derives from it: the lathe surface, the
wall thickness, the lip. Sculpting applies a gaussian brush to that array and
rebuilds the `LatheGeometry`.

The drag maps pointer → clay via **ray-to-axis distance**, not screen deltas:
`ray.distanceSqToSegment` against the wheel's axis gives both the height being
touched and the radius the finger is asking for, and the wall chases that
radius. That's why it feels like pulling a wall rather than nudging a slider —
where your pointer is, the clay goes.

The profile lives in a ref, not React state. It changes on every pointermove,
and a state update per event would re-render the tree at display rate for no
benefit — the geometry rebuild is imperative (`dispose()` + new lathe).

## The stage machine is a ceramic fact

`throwing → firing → fired` is one-way; only "New clay" goes back. Once fired,
the mesh ignores pointer events — bisque doesn't move. Glazes are
`meshPhysicalMaterial` parameter sets (clearcoat does the wet-gloss), and raw
clay deliberately has none of it.

During a drag the OrbitControls are disabled and the pointer is captured, or
every pull of the wall would also spin the camera.

## Sound

Synthesised in Web Audio, no samples: a filtered sawtooth hum that tracks wheel
speed, and a bandpass noise swell for the firing. The AudioContext resumes on
the first gesture, as browsers require.

## Stack

Vite, React 19, React Three Fiber, drei, Tailwind v4, zustand. Nothing fetched
at runtime — lighting is lightformers, geometry is maths, sound is synthesis.
