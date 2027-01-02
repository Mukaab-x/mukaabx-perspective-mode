import { create } from 'zustand'
import type { InteractiveZoneId } from '../world/constants'

export type ControlScheme = 'fps' | 'touch'

interface ExperienceState {
  controlScheme: ControlScheme
  hasStarted: boolean
  isPointerLocked: boolean
  isSprinting: boolean
  activeZoneId: InteractiveZoneId | null
  openModalZoneId: InteractiveZoneId | null
  discoveredZones: InteractiveZoneId[]
  mouseSensitivity: number
  setControlScheme: (scheme: ControlScheme) => void
  markStarted: () => void
  setPointerLocked: (locked: boolean) => void
  setSprinting: (sprinting: boolean) => void
  setActiveZoneId: (zoneId: InteractiveZoneId | null) => void
  setMouseSensitivity: (sensitivity: number) => void
  openZoneModal: (zoneId: InteractiveZoneId) => void
  closeZoneModal: () => void
}

/**
 * Global state for the Mukaab X 3D Exploration World.
 * High-frequency movement/look/jump updates remain inside refs in useFrame.
 */
export const useExperienceStore = create<ExperienceState>((set) => ({
  controlScheme: 'fps',
  hasStarted: false,
  isPointerLocked: false,
  isSprinting: false,
  activeZoneId: null,
  openModalZoneId: null,
  discoveredZones: [],
  mouseSensitivity: 1.0,
  setControlScheme: (controlScheme) => set({ controlScheme }),
  markStarted: () => set({ hasStarted: true }),
  setPointerLocked: (isPointerLocked) =>
    set((state) => ({
      isPointerLocked,
      isSprinting: isPointerLocked ? state.isSprinting : false,
    })),
  setSprinting: (isSprinting) => set({ isSprinting }),
  setActiveZoneId: (activeZoneId) => set({ activeZoneId }),
  setMouseSensitivity: (mouseSensitivity) =>
    set({ mouseSensitivity: Math.max(0.3, Math.min(2.2, mouseSensitivity)) }),
  openZoneModal: (zoneId) =>
    set((state) => ({
      openModalZoneId: zoneId,
      isSprinting: false,
      discoveredZones: state.discoveredZones.includes(zoneId)
        ? state.discoveredZones
        : [...state.discoveredZones, zoneId],
    })),
  closeZoneModal: () => set({ openModalZoneId: null }),
}))
