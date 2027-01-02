import { getGroundElevation } from '../collision'
import { useFrame } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import {
  AdditiveBlending,
  Color,
  DoubleSide,
  type Group,
  type Mesh,
  type MeshBasicMaterial,
} from 'three'
import { useExperienceStore } from '../../store/useExperienceStore'
import { BRAND_HEX, INTERACTIVE_ZONES, type InteractiveZoneDef } from '../constants'

const COLOR_ACTIVE = new Color(BRAND_HEX.lightGreen)
const COLOR_IDLE = new Color(BRAND_HEX.blue)

interface InteractiveBeaconsProps {
  readonly onSelectZone?: (zoneId: InteractiveZoneDef['id']) => void
}

export function InteractiveBeacons({ onSelectZone }: InteractiveBeaconsProps) {
  return (
    <group name="interactive-beacons">
      {INTERACTIVE_ZONES.map((zone, idx) => (
        <ZoneBeacon
          key={zone.id}
          zone={zone}
          index={idx}
          onSelectZone={onSelectZone}
        />
      ))}
    </group>
  )
}

interface ZoneBeaconProps {
  readonly zone: InteractiveZoneDef
  readonly index: number
  readonly onSelectZone?: (zoneId: InteractiveZoneDef['id']) => void
}

function ZoneBeacon({ zone, index, onSelectZone }: ZoneBeaconProps) {
  const outerRingRef = useRef<Mesh>(null)
  const pulseRingRef = useRef<Mesh>(null)
  const markersRef = useRef<Group>(null)
  const outerMatRef = useRef<MeshBasicMaterial>(null)
  const pulseMatRef = useRef<MeshBasicMaterial>(null)

  useEffect(() => {
    const outerMat = outerMatRef.current
    const pulseMat = pulseMatRef.current
    return () => {
      outerMat?.dispose()
      pulseMat?.dispose()
    }
  }, [])

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05)
    const t = state.clock.elapsedTime
    const activeId = useExperienceStore.getState().activeZoneId
    const isActive = activeId === zone.id

    // Expanding concentric radar pulse ring
    if (pulseRingRef.current && pulseMatRef.current) {
      const speed = isActive ? 1.35 : 0.55
      const phase = ((t * speed + index * 0.21) % 1 + 1) % 1
      const scale = 0.96 + phase * (isActive ? 0.32 : 0.22)
      pulseRingRef.current.scale.setScalar(scale)
      pulseMatRef.current.opacity = (1 - phase) * (isActive ? 0.85 : 0.36)
    }

    // Crisp outer ring color & intensity shift when targeted
    if (outerRingRef.current && outerMatRef.current) {
      outerMatRef.current.color.lerp(
        isActive ? COLOR_ACTIVE : COLOR_IDLE,
        Math.min(1, delta * 9),
      )
      outerMatRef.current.opacity +=
        ((isActive ? 0.92 : 0.45) - outerMatRef.current.opacity) *
        Math.min(1, delta * 8)
    }

    // Orbiting ground chevron ticks
    if (markersRef.current) {
      markersRef.current.rotation.y += delta * (isActive ? 0.9 : 0.28)
      const targetScale = isActive ? 1.35 : 1.0
      const blend = Math.min(1, delta * 8)
      for (const child of markersRef.current.children) {
        const nextScale = child.scale.x + (targetScale - child.scale.x) * blend
        child.scale.setScalar(nextScale)
      }
    }
  })

  const r = 0.7
  const [ax, , anchorZ] = zone.promptAnchor
  // The HQ anchor sits on the plinth steps, so draw its ring on flat ground in front of them
  const az = zone.id === 'hq' ? 7.3 : anchorZ
  const floorY = getGroundElevation(ax, az) + 0.04

  return (
    <group position={[ax, floorY, az]}>
      {/* Invisible tap/click disc for mobile & orbit-mode visitors */}
      {onSelectZone && (
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.04, 0]}
          onClick={(event) => {
            event.stopPropagation()
            onSelectZone(zone.id)
          }}
        >
          <circleGeometry args={[1.2, 32]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}

      {/* Static crisp ground ring */}
      <mesh ref={outerRingRef} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[r - 0.14, r, 48]} />
        <meshBasicMaterial
          ref={outerMatRef}
          color={BRAND_HEX.blue}
          transparent
          opacity={0.52}
          side={DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Expanding soft additive pulse ring */}
      <mesh
        ref={pulseRingRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.01, 0]}
      >
        <ringGeometry args={[r - 0.16, r + 0.04, 48]} />
        <meshBasicMaterial
          ref={pulseMatRef}
          color={BRAND_HEX.lightGreen}
          transparent
          opacity={0.35}
          side={DoubleSide}
          blending={AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* 4 subtle corner diamond ticks rotating around the zone ring */}
      <group ref={markersRef} position={[0, 0.06, 0]}>
        {[0, 1, 2, 3].map((corner) => {
          const angle = (corner * Math.PI) / 2
          return (
            <mesh
              key={corner}
              position={[Math.cos(angle) * (r + 0.22), 0, Math.sin(angle) * (r + 0.22)]}
              rotation={[0, -angle + Math.PI / 4, 0]}
            >
              <boxGeometry args={[0.16, 0.06, 0.16]} />
              <meshBasicMaterial color={BRAND_HEX.lightGreen} />
            </mesh>
          )
        })}
      </group>
    </group>
  )
}
