import { useEffect } from 'react'
import Scene from './components/Scene'
import UI from './components/UI'
import { resumeAudio } from './lib/audio'

export default function App() {
  // Browsers hold the AudioContext suspended until a real gesture.
  useEffect(() => {
    const wake = () => resumeAudio()
    window.addEventListener('pointerdown', wake, { once: true })
    return () => window.removeEventListener('pointerdown', wake)
  }, [])

  return (
    <main className="relative h-dvh w-screen overflow-hidden bg-[#141210]">
      <Scene />
      <UI />
    </main>
  )
}
