import { useRef, useState } from 'react'
import type { SiteCopy } from '../i18n/types'
import type { InteractiveZoneId } from '../world/constants'
import type { TouchInputState } from '../world/components/FirstPersonController'

interface TouchControlsProps {
  readonly copy: SiteCopy
  readonly touchInputRef: React.RefObject<TouchInputState>
  readonly activeZoneId: InteractiveZoneId | null
  readonly onInteract: (zoneId: InteractiveZoneId) => void
}

const JOYSTICK_RADIUS = 42

export function TouchControls({
  copy,
  touchInputRef,
  activeZoneId,
  onInteract,
}: TouchControlsProps) {
  const [knob, setKnob] = useState({ x: 0, y: 0 })
  const movePointerId = useRef<number | null>(null)
  const moveOrigin = useRef({ x: 0, y: 0 })

  const lookPointerId = useRef<number | null>(null)
  const lookLast = useRef({ x: 0, y: 0 })

  const handleMoveDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (movePointerId.current !== null) return
    movePointerId.current = event.pointerId
    event.currentTarget.setPointerCapture(event.pointerId)
    const rect = event.currentTarget.getBoundingClientRect()
    moveOrigin.current = {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    }
    updateJoystick(event.clientX, event.clientY)
  }

  const updateJoystick = (clientX: number, clientY: number) => {
    const dx = clientX - moveOrigin.current.x
    const dy = clientY - moveOrigin.current.y
    const dist = Math.hypot(dx, dy)
    const clamped = Math.min(dist, JOYSTICK_RADIUS)
    const scale = dist > 0.001 ? clamped / dist : 0
    const nx = dx * scale
    const ny = dy * scale
    setKnob({ x: nx, y: ny })

    if (touchInputRef.current) {
      touchInputRef.current.moveX = nx / JOYSTICK_RADIUS
      touchInputRef.current.moveY = -ny / JOYSTICK_RADIUS
    }
  }

  const handleMoveMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerId !== movePointerId.current) return
    updateJoystick(event.clientX, event.clientY)
  }

  const handleMoveUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerId !== movePointerId.current) return
    movePointerId.current = null
    setKnob({ x: 0, y: 0 })
    if (touchInputRef.current) {
      touchInputRef.current.moveX = 0
      touchInputRef.current.moveY = 0
    }
  }

  const handleLookDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (lookPointerId.current !== null) return
    lookPointerId.current = event.pointerId
    event.currentTarget.setPointerCapture(event.pointerId)
    lookLast.current = { x: event.clientX, y: event.clientY }
  }

  const handleLookMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerId !== lookPointerId.current) return
    const dx = event.clientX - lookLast.current.x
    const dy = event.clientY - lookLast.current.y
    lookLast.current = { x: event.clientX, y: event.clientY }
    if (touchInputRef.current) {
      touchInputRef.current.lookDeltaX += dx
      touchInputRef.current.lookDeltaY += dy
    }
  }

  const handleLookUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerId !== lookPointerId.current) return
    lookPointerId.current = null
  }

  return (
    <div className="touch-controls-layer" dir="ltr">
      {/* Right-half invisible touch-look surface */}
      <div
        className="touch-look-pad"
        onPointerDown={handleLookDown}
        onPointerMove={handleLookMove}
        onPointerUp={handleLookUp}
        onPointerCancel={handleLookUp}
        aria-hidden="true"
      />

      {/* Left-side virtual movement joystick */}
      <div
        className="touch-joystick"
        onPointerDown={handleMoveDown}
        onPointerMove={handleMoveMove}
        onPointerUp={handleMoveUp}
        onPointerCancel={handleMoveUp}
        role="group"
        aria-label={copy.controlsMove}
      >
        <div
          className="touch-joystick-knob"
          style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
        />
      </div>

      {/* Right-side action buttons: Jump + Explore */}
      <div className="touch-actions">
        {activeZoneId && (
          <button
            type="button"
            className="touch-action-btn touch-action-btn--interact"
            onClick={() => onInteract(activeZoneId)}
          >
            {copy.touchInteractLabel}
          </button>
        )}
        <button
          type="button"
          className="touch-action-btn"
          onClick={() => {
            if (touchInputRef.current) {
              touchInputRef.current.jumpRequested = true
            }
          }}
        >
          {copy.touchJumpLabel}
        </button>
      </div>
    </div>
  )
}
