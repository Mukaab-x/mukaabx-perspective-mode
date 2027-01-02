import { worldSounds } from '../worldSounds'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { Euler, PerspectiveCamera, Vector3 } from 'three'
import { useExperienceStore } from '../../store/useExperienceStore'
import { getGroundElevation, resolvePlayerCollisions } from '../collision'
import {
  FIRST_PERSON_CONFIG,
  INTERACTIVE_ZONES,
  type InteractiveZoneId,
} from '../constants'

export interface TouchInputState {
  moveX: number
  moveY: number
  lookDeltaX: number
  lookDeltaY: number
  jumpRequested: boolean
}

interface FirstPersonControllerProps {
  readonly onInteract: (zoneId: InteractiveZoneId) => void
  readonly requestLockSignal: number
  readonly isModalOpen: boolean
  readonly hasStarted: boolean
  readonly controlScheme: 'fps' | 'touch'
  readonly touchInputRef: React.RefObject<TouchInputState>
}

const KEY_CODES = {
  forward: new Set(['KeyW', 'ArrowUp']),
  backward: new Set(['KeyS', 'ArrowDown']),
  left: new Set(['KeyA']),
  right: new Set(['KeyD']),
  turnLeft: new Set(['KeyQ', 'ArrowLeft']),
  turnRight: new Set(['KeyR', 'ArrowRight']),
  jump: new Set(['Space']),
  sprint: new Set(['ShiftLeft', 'ShiftRight']),
}

const KEYBOARD_TURN_SPEED = 1.9 // rad/s — smooth turning for laptop touchpad users

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function FirstPersonController({
  onInteract,
  requestLockSignal,
  isModalOpen,
  hasStarted,
  controlScheme,
  touchInputRef,
}: FirstPersonControllerProps) {
  const gl = useThree((s) => s.gl)

  const setPointerLocked = useExperienceStore((s) => s.setPointerLocked)
  const setSprinting = useExperienceStore((s) => s.setSprinting)
  const setActiveZoneId = useExperienceStore((s) => s.setActiveZoneId)

  // All high-frequency movement state stays in refs (zero React re-renders per frame).
  const yawRef = useRef<number>(FIRST_PERSON_CONFIG.initialYaw)
  const pitchRef = useRef<number>(FIRST_PERSON_CONFIG.initialPitch)
  const eulerRef = useRef(new Euler(0, 0, 0, 'YXZ'))
  const forwardVecRef = useRef(new Vector3())
  const rightVecRef = useRef(new Vector3())
  const wishDirRef = useRef(new Vector3())
  const lookDirRef = useRef(new Vector3())
  const velocityRef = useRef({ x: 0, z: 0 })
  const positionRef = useRef({
    x: FIRST_PERSON_CONFIG.spawn[0],
    y: FIRST_PERSON_CONFIG.spawn[1],
    z: FIRST_PERSON_CONFIG.spawn[2],
  })
  const bobPhaseRef = useRef(0)
  const bobAmpRef = useRef(0)
  const verticalVelocityRef = useRef(0)
  const isGroundedRef = useRef(true)
  const lockedRef = useRef(false)
  const lockAcquiredAtRef = useRef(0)
  const pendingMouseDeltaRef = useRef({ x: 0, y: 0 })
  const sprintingRef = useRef(false)
  const focusedZoneRef = useRef<InteractiveZoneId | null>(null)
  const keysRef = useRef(new Set<string>())
  const initializedRef = useRef(false)
  const modalOpenRef = useRef(isModalOpen)
  const hasStartedRef = useRef(hasStarted)
  const controlSchemeRef = useRef(controlScheme)
  const mouseSensitivity = useExperienceStore((s) => s.mouseSensitivity)
  const mouseSensitivityRef = useRef(mouseSensitivity)
  const onInteractRef = useRef(onInteract)

  useEffect(() => {
    mouseSensitivityRef.current = mouseSensitivity
  }, [mouseSensitivity])

  useEffect(() => {
    if (isModalOpen) {
      pendingMouseDeltaRef.current.x = 0
      pendingMouseDeltaRef.current.y = 0
    }
  }, [isModalOpen])

  useEffect(() => {
    hasStartedRef.current = hasStarted
  }, [hasStarted])

  useEffect(() => {
    controlSchemeRef.current = controlScheme
  }, [controlScheme])

  useEffect(() => {
    modalOpenRef.current = isModalOpen
    if (isModalOpen) {
      keysRef.current.clear()
      sprintingRef.current = false
      setSprinting(false)
    }
  }, [isModalOpen, setSprinting])

  useEffect(() => {
    onInteractRef.current = onInteract
  }, [onInteract])

  // Trigger Pointer Lock when the user clicks the HUD "Enter / Play" button
  useEffect(() => {
    if (requestLockSignal === 0) return
    const dom = gl.domElement
    if (!dom.requestPointerLock) return
    try {
      const maybePromise = dom.requestPointerLock() as unknown as Promise<void> | undefined
      if (maybePromise && typeof maybePromise.catch === 'function') {
        maybePromise.catch(() => {
          // Browser may briefly reject rapid re-lock immediately after Esc.
        })
      }
    } catch {
      // Ignore safely.
    }
  }, [requestLockSignal, gl])

  // Pointer Lock, mouse look, and keyboard listeners
  useEffect(() => {
    const dom = gl.domElement

    const handleCanvasClick = () => {
      if (controlSchemeRef.current !== 'fps') return
      if (!hasStartedRef.current || modalOpenRef.current) return
      if (document.pointerLockElement === dom) return
      if (!dom.requestPointerLock) return
      try {
        const maybePromise = dom.requestPointerLock() as unknown as Promise<void> | undefined
        if (maybePromise && typeof maybePromise.catch === 'function') {
          maybePromise.catch(() => {
            // Silently ignore cooldown rejections.
          })
        }
      } catch {
        // Ignore safely.
      }
    }

    const handleLockChange = () => {
      const locked = document.pointerLockElement === dom
      lockedRef.current = locked
      pendingMouseDeltaRef.current.x = 0
      pendingMouseDeltaRef.current.y = 0
      if (locked) {
        lockAcquiredAtRef.current = performance.now()
      }
      setPointerLocked(locked)
      if (!locked) {
        keysRef.current.clear()
        sprintingRef.current = false
      }
    }

    const handleLockError = () => {
      lockedRef.current = false
      pendingMouseDeltaRef.current.x = 0
      pendingMouseDeltaRef.current.y = 0
      setPointerLocked(false)
    }

    const handleMouseMove = (event: MouseEvent) => {
      if (!lockedRef.current || modalOpenRef.current) return
      if (document.pointerLockElement !== dom) return
      // Discard browser cursor-warp spike right after acquiring Pointer Lock.
      if (performance.now() - lockAcquiredAtRef.current < 45) return
      const rawX = event.movementX
      const rawY = event.movementY
      if (!Number.isFinite(rawX) || !Number.isFinite(rawY)) return
      // Clamp per-event outlier spikes without altering normal mouse responsiveness.
      const maxStep = 120
      pendingMouseDeltaRef.current.x += Math.max(-maxStep, Math.min(maxStep, rawX))
      pendingMouseDeltaRef.current.y += Math.max(-maxStep, Math.min(maxStep, rawY))
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (modalOpenRef.current) return
      const target = event.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return
      }

      if (event.code === 'KeyE' && !event.repeat && lockedRef.current) {
        if (focusedZoneRef.current) {
          event.preventDefault()
          onInteractRef.current(focusedZoneRef.current)
        }
        return
      }

      if (
        KEY_CODES.forward.has(event.code) ||
        KEY_CODES.backward.has(event.code) ||
        KEY_CODES.left.has(event.code) ||
        KEY_CODES.right.has(event.code) ||
        KEY_CODES.turnLeft.has(event.code) ||
        KEY_CODES.turnRight.has(event.code) ||
        KEY_CODES.jump.has(event.code)
      ) {
        if (lockedRef.current) event.preventDefault()
      }

      keysRef.current.add(event.code)
    }

    const handleKeyUp = (event: KeyboardEvent) => {
      keysRef.current.delete(event.code)
    }

    const handleWindowBlur = () => {
      keysRef.current.clear()
      sprintingRef.current = false
      setSprinting(false)
    }

    dom.addEventListener('click', handleCanvasClick)
    document.addEventListener('pointerlockchange', handleLockChange)
    document.addEventListener('pointerlockerror', handleLockError)
    document.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    window.addEventListener('blur', handleWindowBlur)

    return () => {
      dom.removeEventListener('click', handleCanvasClick)
      document.removeEventListener('pointerlockchange', handleLockChange)
      document.removeEventListener('pointerlockerror', handleLockError)
      document.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
      window.removeEventListener('blur', handleWindowBlur)
      setActiveZoneId(null)
    }
  }, [gl, setPointerLocked, setSprinting, setActiveZoneId])

  useFrame((state, rawDelta) => {
    const camera = state.camera
    const dt = Math.min(rawDelta, 0.05)

    // One-time spawn placement
    if (!initializedRef.current) {
      initializedRef.current = true
      const spawnPos = FIRST_PERSON_CONFIG.spawn
      const startY = getGroundElevation(spawnPos[0], spawnPos[2])
      positionRef.current.x = spawnPos[0]
      positionRef.current.y = startY
      positionRef.current.z = spawnPos[2]
      yawRef.current = FIRST_PERSON_CONFIG.initialYaw
      pitchRef.current = FIRST_PERSON_CONFIG.initialPitch
      velocityRef.current.x = 0
      velocityRef.current.z = 0
      verticalVelocityRef.current = 0
      isGroundedRef.current = true
      if (camera instanceof PerspectiveCamera) {
        camera.fov = FIRST_PERSON_CONFIG.baseFov
        camera.updateProjectionMatrix()
      }
    }

    // Read movement, jump, and look input (FPS Pointer Lock or Touch)
    const keys = keysRef.current
    let inputForward = 0
    let inputRight = 0
    let inputTurn = 0
    let wantsSprint = false
    let wantsJump = false

    const isTouch = controlSchemeRef.current === 'touch'

    if (isTouch && hasStartedRef.current && !modalOpenRef.current) {
      const touch = touchInputRef.current
      if (touch) {
        inputRight = touch.moveX
        inputForward = touch.moveY
        if (touch.lookDeltaX !== 0 || touch.lookDeltaY !== 0) {
          const touchSens = 0.0045
          yawRef.current -= touch.lookDeltaX * touchSens
          pitchRef.current -= touch.lookDeltaY * touchSens
          const limit = Math.PI * 0.44
          pitchRef.current = Math.max(-limit, Math.min(limit, pitchRef.current))
          touch.lookDeltaX = 0
          touch.lookDeltaY = 0
        }
        if (touch.jumpRequested) {
          wantsJump = true
          touch.jumpRequested = false
        }
      }
    } else if (lockedRef.current && !modalOpenRef.current) {
      for (const k of KEY_CODES.forward) if (keys.has(k)) inputForward = 1
      for (const k of KEY_CODES.backward) if (keys.has(k)) inputForward -= 1
      for (const k of KEY_CODES.right) if (keys.has(k)) inputRight = 1
      for (const k of KEY_CODES.left) if (keys.has(k)) inputRight -= 1
      for (const k of KEY_CODES.turnLeft) if (keys.has(k)) inputTurn += 1
      for (const k of KEY_CODES.turnRight) if (keys.has(k)) inputTurn -= 1
      for (const k of KEY_CODES.sprint) if (keys.has(k)) wantsSprint = true
      for (const k of KEY_CODES.jump) if (keys.has(k)) wantsJump = true
    }

    if (inputTurn !== 0) {
      yawRef.current += inputTurn * KEYBOARD_TURN_SPEED * dt
    }

    // Apply accumulated Pointer Lock mouse delta once per frame (frame-rate independent).
    if (
      lockedRef.current &&
      !modalOpenRef.current &&
      (pendingMouseDeltaRef.current.x !== 0 || pendingMouseDeltaRef.current.y !== 0)
    ) {
      const effectiveSens =
        FIRST_PERSON_CONFIG.mouseSensitivity * mouseSensitivityRef.current
      yawRef.current -= pendingMouseDeltaRef.current.x * effectiveSens
      pitchRef.current -= pendingMouseDeltaRef.current.y * effectiveSens
      const limit = Math.PI * 0.44
      pitchRef.current = Math.max(-limit, Math.min(limit, pitchRef.current))
      pendingMouseDeltaRef.current.x = 0
      pendingMouseDeltaRef.current.y = 0
    }

    // Apply orientation (after keyboard & mouse yaw update for zero-lag response)
    eulerRef.current.set(pitchRef.current, yawRef.current, 0, 'YXZ')
    camera.quaternion.setFromEuler(eulerRef.current)

    // Horizontal camera-basis movement vectors
    const sinY = Math.sin(yawRef.current)
    const cosY = Math.cos(yawRef.current)
    forwardVecRef.current.set(-sinY, 0, -cosY)
    rightVecRef.current.set(cosY, 0, -sinY)

    wishDirRef.current
      .set(0, 0, 0)
      .addScaledVector(forwardVecRef.current, inputForward)
      .addScaledVector(rightVecRef.current, inputRight)

    const hasInput = wishDirRef.current.lengthSq() > 0.0001
    if (hasInput) wishDirRef.current.normalize()

    const isSprintingNow = lockedRef.current && hasInput && wantsSprint
    if (isSprintingNow !== sprintingRef.current) {
      sprintingRef.current = isSprintingNow
      setSprinting(isSprintingNow)
    }

    const targetSpeed = isSprintingNow
      ? FIRST_PERSON_CONFIG.sprintSpeed
      : FIRST_PERSON_CONFIG.walkSpeed

    const targetVx = hasInput ? wishDirRef.current.x * targetSpeed : 0
    const targetVz = hasInput ? wishDirRef.current.z * targetSpeed : 0

    const blend =
      1 -
      Math.exp(
        -(hasInput ? FIRST_PERSON_CONFIG.accel : FIRST_PERSON_CONFIG.decel) * dt,
      )
    velocityRef.current.x += (targetVx - velocityRef.current.x) * blend
    velocityRef.current.z += (targetVz - velocityRef.current.z) * blend

    // Step and resolve lightweight AABB collisions with smooth wall sliding
    const nextX = positionRef.current.x + velocityRef.current.x * dt
    const nextZ = positionRef.current.z + velocityRef.current.z * dt
    const resolved = resolvePlayerCollisions(nextX, nextZ)
    positionRef.current.x = resolved.x
    positionRef.current.z = resolved.z

    // Smoothly follow terraced ground & sloped ramp elevation + Jump physics
    const targetGroundY = getGroundElevation(
      positionRef.current.x,
      positionRef.current.z,
    )
    if (wantsJump && isGroundedRef.current) {
      verticalVelocityRef.current = FIRST_PERSON_CONFIG.jumpVelocity
      isGroundedRef.current = false
      worldSounds.jump()
    }

    if (!isGroundedRef.current) {
      verticalVelocityRef.current -= FIRST_PERSON_CONFIG.gravity * dt
      positionRef.current.y += verticalVelocityRef.current * dt
      if (positionRef.current.y <= targetGroundY) {
        positionRef.current.y = targetGroundY
        verticalVelocityRef.current = 0
        isGroundedRef.current = true
      }
    } else {
      positionRef.current.y +=
        (targetGroundY - positionRef.current.y) *
        (1 - Math.exp(-FIRST_PERSON_CONFIG.groundLerpSpeed * dt))
    }

    // Subtle gamer-style walking head-bob (only when grounded, respects prefers-reduced-motion)
    const speedMag = Math.hypot(velocityRef.current.x, velocityRef.current.z)
    const allowBob =
      !prefersReducedMotion() && isGroundedRef.current && speedMag > 0.35
    const targetBobAmp = allowBob
      ? isSprintingNow
        ? FIRST_PERSON_CONFIG.bobAmpSprint
        : FIRST_PERSON_CONFIG.bobAmpWalk
      : 0
    bobAmpRef.current += (targetBobAmp - bobAmpRef.current) * Math.min(1, dt * 10)
    if (allowBob) {
      bobPhaseRef.current +=
        dt *
        (isSprintingNow
          ? FIRST_PERSON_CONFIG.bobFreqSprint
          : FIRST_PERSON_CONFIG.bobFreqWalk)
    }
    const bobOffsetY = Math.sin(bobPhaseRef.current) * bobAmpRef.current

    camera.position.set(
      positionRef.current.x,
      positionRef.current.y + FIRST_PERSON_CONFIG.eyeHeight + bobOffsetY,
      positionRef.current.z,
    )

    // Subtle sprint FOV boost
    if (camera instanceof PerspectiveCamera) {
      const targetFov = isSprintingNow
        ? FIRST_PERSON_CONFIG.sprintFov
        : FIRST_PERSON_CONFIG.baseFov
      if (Math.abs(camera.fov - targetFov) > 0.02) {
        camera.fov +=
          (targetFov - camera.fov) *
          (1 - Math.exp(-FIRST_PERSON_CONFIG.fovLerpSpeed * dt))
        camera.updateProjectionMatrix()
      }
    }

    // Dual-detection interactive zone targeting (with hysteresis to stop prompt flicker)
    lookDirRef.current.set(0, 0, -1).applyQuaternion(camera.quaternion)
    let bestZone: InteractiveZoneId | null = null
    let bestScore = -Infinity

    for (let i = 0; i < INTERACTIVE_ZONES.length; i++) {
      const zone = INTERACTIVE_ZONES[i]
      const ax = zone.promptAnchor[0] - positionRef.current.x
      const az = zone.promptAnchor[2] - positionRef.current.z
      const anchorDist = Math.hypot(ax, az)

      const cx = zone.center[0] - positionRef.current.x
      const cz = zone.center[2] - positionRef.current.z
      const centerDist = Math.hypot(cx, cz)

      const dist = Math.min(anchorDist, centerDist)

      const maxDist =
        focusedZoneRef.current === zone.id
          ? zone.interactDistance + 0.65
          : zone.interactDistance
      if (dist > maxDist) continue

      let dot = 1
      if (centerDist > 0.25) {
        const inv = 1 / centerDist
        dot = cx * inv * lookDirRef.current.x + cz * inv * lookDirRef.current.z
      }

      // Allow interacting if standing on/near the beacon OR looking toward the enclosure
      const insideRing = anchorDist <= zone.ringRadius + 1.15
      if (!insideRing && dot < 0.32) continue

      const score = dot * 1.4 - dist * 0.14 + (insideRing ? 0.85 : 0)
      if (score > bestScore) {
        bestScore = score
        bestZone = zone.id
      }
    }

    if (bestZone !== focusedZoneRef.current) {
      focusedZoneRef.current = bestZone
      setActiveZoneId(bestZone)
    }
  })

  return null
}
