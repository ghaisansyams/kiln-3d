import { GLAZES } from '../lib/config'
import { useStore } from '../store'

function Pill({ active, onClick, children, title, disabled }) {
  return (
    <button
      onClick={onClick}
      title={title}
      disabled={disabled}
      aria-pressed={active}
      className={`rounded-md border px-3 py-[7px] text-[11px] transition disabled:cursor-not-allowed disabled:opacity-35 ${
        active
          ? 'border-orange-300/60 bg-orange-300/15 text-orange-100'
          : 'border-white/10 text-white/50 hover:border-white/25 hover:text-white/85'
      }`}
    >
      {children}
    </button>
  )
}

export default function UI() {
  const { stage, glazeIndex, spinning, muted, setStage, setGlaze, toggleSpin, toggleMuted, reset } =
    useStore()

  const throwing = stage === 'throwing'
  const firing = stage === 'firing'
  const fired = stage === 'fired'

  return (
    <>
      <header className="pointer-events-none absolute left-0 top-0 p-6 sm:p-8">
        <h1 className="text-[13px] font-semibold uppercase tracking-[0.32em] text-orange-100/90">
          Kiln
        </h1>
        <p className="mt-2 max-w-[26ch] text-[13px] leading-relaxed text-white/45">
          A potter's wheel. Drag the clay wall to pull it out or press it in,
          then fire your piece and glaze it.
        </p>
      </header>

      <p className="pointer-events-none absolute left-6 top-40 max-w-[24ch] text-[11px] leading-relaxed text-white/28 sm:left-8">
        {throwing && 'Drag on the clay — toward the axis to press in, away to pull out.'}
        {firing && 'Firing… the kiln decides now.'}
        {fired && 'Bisque is set — the shape is permanent. Choose a glaze, or start fresh clay.'}
      </p>

      <div className="absolute bottom-5 left-1/2 flex w-[min(94vw,760px)] -translate-x-1/2 flex-wrap items-center justify-center gap-x-5 gap-y-3 rounded-2xl border border-white/10 bg-black/45 px-5 py-3.5 backdrop-blur-xl">
        {throwing && (
          <div className="flex items-center gap-1.5">
            <Pill onClick={() => window.dispatchEvent(new Event('kiln:sponge'))} title="Smooth the walls">
              Sponge
            </Pill>
            <Pill active={spinning} onClick={toggleSpin}>
              {spinning ? 'Wheel on' : 'Wheel off'}
            </Pill>
            <Pill
              onClick={() => setStage('firing')}
              title="Fire the piece — the shape becomes permanent"
            >
              Fire it 🔥
            </Pill>
          </div>
        )}

        {firing && <span className="text-[12px] text-orange-200/80">~1300°C…</span>}

        {fired && (
          <div className="flex items-center gap-1.5">
            <span className="mr-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/30">
              Glaze
            </span>
            {GLAZES.map((g, i) => (
              <button
                key={g.name}
                onClick={() => setGlaze(i)}
                title={g.blurb}
                aria-pressed={glazeIndex === i}
                className={`flex items-center gap-1.5 rounded-md border px-2.5 py-[7px] text-[11px] transition ${
                  glazeIndex === i
                    ? 'border-white/50 bg-white/10 text-white'
                    : 'border-white/10 text-white/50 hover:border-white/25 hover:text-white/85'
                }`}
              >
                <i
                  className="h-2.5 w-2.5 rounded-full border border-white/20"
                  style={{ background: g.color }}
                />
                {g.name}
              </button>
            ))}
          </div>
        )}

        <span className="h-5 w-px bg-white/10" />
        <div className="flex items-center gap-1.5">
          <Pill onClick={reset} disabled={firing} title="Wedge a fresh cylinder of clay">
            New clay
          </Pill>
          <Pill active={!muted} onClick={toggleMuted}>
            Sound
          </Pill>
        </div>
      </div>
    </>
  )
}
