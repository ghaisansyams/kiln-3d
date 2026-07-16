import { create } from 'zustand'

/**
 * UI state only. The profile itself lives in a mutable ref inside Wheel — it
 * changes on every drag event and rebuilding React state at that rate would
 * fight the geometry rebuild for the frame budget.
 */
export const useStore = create((set) => ({
  // 'throwing' → sculptable raw clay; 'firing' → animation lock; 'fired' → glazed
  stage: 'throwing',
  glazeIndex: 0,
  spinning: true,
  muted: false,
  resetToken: 0, // bumping it tells Wheel to pour fresh clay

  setStage: (stage) => set({ stage }),
  setGlaze: (glazeIndex) => set({ glazeIndex }),
  toggleSpin: () => set((s) => ({ spinning: !s.spinning })),
  toggleMuted: () => set((s) => ({ muted: !s.muted })),
  reset: () => set((s) => ({ stage: 'throwing', resetToken: s.resetToken + 1 })),
}))
