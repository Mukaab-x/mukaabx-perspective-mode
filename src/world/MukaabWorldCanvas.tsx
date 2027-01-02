import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Canvas } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import { ACESFilmicToneMapping } from 'three'
import type { Direction, SiteCopy } from '../i18n/types'
import type { ControlScheme } from '../store/useExperienceStore'
import { CentralHQ } from './components/CentralHQ'
import { CourtyardGround } from './components/CourtyardGround'
import { CourtyardLandscaping } from './components/CourtyardLandscaping'
import { CourtyardLighting } from './components/CourtyardLighting'
import {
  FirstPersonController,
  type TouchInputState,
} from './components/FirstPersonController'
import { InteractiveBeacons } from './components/InteractiveBeacons'
import { ProjectLandmarks } from './components/ProjectLandmarks'
import { ServicesPavilions } from './components/ServicesPavilions'
import { StreetSigns } from './components/StreetSigns'
import { FIRST_PERSON_CONFIG, type InteractiveZoneId } from './constants'
import { createBrandMaterials } from './utils/materials'

interface MukaabWorldCanvasProps {
  readonly copy: SiteCopy
  readonly direction: Direction
  readonly controlScheme: ControlScheme
  readonly hasStarted: boolean
  readonly isModalOpen: boolean
  readonly requestLockSignal: number
  readonly touchInputRef: React.RefObject<TouchInputState>
  readonly onInteract: (zoneId: InteractiveZoneId) => void
  readonly onContextLost: () => void
}

function MukaabScene({
  copy,
  direction,
  controlScheme,
  onInteract,
}: Pick<MukaabWorldCanvasProps, 'copy' | 'direction' | 'controlScheme' | 'onInteract'>) {
  const materials = useMemo(() => createBrandMaterials(), [])

  useEffect(() => {
    return () => {
      materials.dispose()
    }
  }, [materials])

  return (
    <>
      <CourtyardLighting />
      <CourtyardGround materials={materials} />
      <CentralHQ
        materials={materials}
        eyebrow={copy.hqPlaqueEyebrow}
        title={copy.hqPlaqueTitle}
        direction={direction}
      />
      <ServicesPavilions
        materials={materials}
        labels={copy.services}
        direction={direction}
      />
      <StreetSigns materials={materials} direction={direction} />
      <ProjectLandmarks
        materials={materials}
        labels={copy.projects}
        direction={direction}
      />
      <CourtyardLandscaping
        materials={materials}
        direction={direction}
        arrivalEyebrow={copy.arrivalEyebrow}
        arrivalTitle={copy.arrivalTitle}
        northEyebrow={copy.northEyebrow}
        northTitle={copy.northTitle}
      />
      <InteractiveBeacons
        onSelectZone={controlScheme === 'touch' ? onInteract : undefined}
      />
    </>
  )
}

/** The world is static: build the shadow map while it loads, then stop redrawing it. */
function ShadowThrottle() {
  const frame = useRef(0)
  useFrame(({ gl }) => {
    gl.shadowMap.autoUpdate = false
    const n = frame.current++
    if (n < 600 && n % 30 === 0) gl.shadowMap.needsUpdate = true
  })
  return null
}

export default function MukaabWorldCanvas({
  copy,
  direction,
  controlScheme,
  hasStarted,
  isModalOpen,
  requestLockSignal,
  touchInputRef,
  onInteract,
  onContextLost,
}: MukaabWorldCanvasProps) {

  const cameraConfig = {
    position: [
      FIRST_PERSON_CONFIG.spawn[0],
      FIRST_PERSON_CONFIG.spawn[1] + FIRST_PERSON_CONFIG.eyeHeight,
      FIRST_PERSON_CONFIG.spawn[2],
    ] as [number, number, number],
    fov: FIRST_PERSON_CONFIG.baseFov,
    near: 0.2,
    far: 180,
  }

  return (
    <Canvas
      className="world-canvas"
      shadows="percentage"
      dpr={controlScheme === 'touch' ? [1, 1.5] : [1, 1.75]}
      frameloop={isModalOpen ? 'demand' : 'always'}
      camera={cameraConfig}
      gl={{
        antialias: true,
        powerPreference: 'high-performance',
        toneMapping: ACESFilmicToneMapping,
        toneMappingExposure: 1.02,
      }}
      onCreated={({ gl }) => {
        const canvas = gl.domElement
        const handleLost = (event: Event) => {
          event.preventDefault()
          onContextLost()
        }
        canvas.addEventListener('webglcontextlost', handleLost, { once: true })
      }}
    >
      <ShadowThrottle />

      <MukaabScene
        copy={copy}
        direction={direction}
        controlScheme={controlScheme}
        onInteract={onInteract}
      />

      <FirstPersonController
        onInteract={onInteract}
        requestLockSignal={requestLockSignal}
        isModalOpen={isModalOpen}
        hasStarted={hasStarted}
        controlScheme={controlScheme}
        touchInputRef={touchInputRef}
      />
    </Canvas>
  )
}
