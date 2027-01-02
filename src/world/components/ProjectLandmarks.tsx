import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import {
  CanvasTexture,
  LinearFilter,
  RepeatWrapping,
  SRGBColorSpace,
  type Group,
  type Mesh,
} from 'three'
import type { Direction, ProjectLabel } from '../../i18n/types'
import { ENCLOSURE_PLACEMENTS, type ProjectId } from '../constants'
import type { BrandMaterialSet } from '../utils/materials'
import { BrandLogoPlaque3D } from './BrandLogoPlaque3D'
import { QamrahPavilion } from './QamrahPavilion'
import { GlassEnclosure, VoxelWorker, VoxelWorkstation } from './VoxelProps'

interface ProjectLandmarksProps {
  readonly materials: BrandMaterialSet
  readonly labels: Record<ProjectId, ProjectLabel>
  readonly direction: Direction
}

export function ProjectLandmarks({
  materials,
  labels,
  direction,
}: ProjectLandmarksProps) {
  return (
    <group name="projects-glass-enclosures">
      {/* Orange Parent-Company Building housing Red Power & Basma Tech as 2 separate rooms */}
      <QamrahPavilion materials={materials} direction={direction} />

      <RedPowerEnclosure
        materials={materials}
        label={labels.redPower}
        direction={direction}
      />
      <BasmaTechEnclosure
        materials={materials}
        label={labels.basmaTech}
        direction={direction}
      />
      {/* Separate Project Enclosure OUTSIDE Qamrah */}
      <TechDevCenterEnclosure
        materials={materials}
        label={labels.techDevCenter}
        direction={direction}
      />
      {/* Dedicated Success Partners Exhibition Glass Box (Clients Area) */}
      <SuccessPartnersEnclosure
        materials={materials}
        label={labels.successPartners}
        direction={direction}
      />
    </group>
  )
}

interface ProjectEnclosureProps {
  readonly materials: BrandMaterialSet
  readonly label: ProjectLabel
  readonly direction: Direction
}

/**
 * A. RED POWER — AUTOMOTIVE WORKSHOP:
 * Glass-enclosed industrial workshop featuring:
 *   1. Recognizable voxel Red Dodge Challenger on the service bay (left/front).
 *   2. Mechanics inspecting & servicing the vehicle + tool workbenches & lift posts.
 *   3. SEPARATE industrial metalworking & foundry area (right/back) with
 *      safety barriers, furnace, glowing molten metal crucible, and workers.
 */
function RedPowerEnclosure({
  materials,
  label,
  direction,
}: ProjectEnclosureProps) {
  const moltenRef = useRef<Mesh>(null)
  const liftArmRef = useRef<Group>(null)
  const geo = materials.boxGeo

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (moltenRef.current) {
      moltenRef.current.position.y = 0.72 + Math.sin(t * 2.6) * 0.03
    }
    if (liftArmRef.current) {
      liftArmRef.current.rotation.z = Math.sin(t * 0.9) * 0.05
    }
  })

  return (
    <GlassEnclosure
      placement={ENCLOSURE_PLACEMENTS.redPower}
      materials={materials}
      eyebrow={label.eyebrow}
      title={label.title}
      direction={direction}
      theme="navy"
      floorMaterial={materials.workshopFloor}
    >
      {/* Official Red Power Garage Logo mounted facing Qamrah's interior lobby (solid white backing) */}
      <BrandLogoPlaque3D
        fill
        materials={materials}
        src="/brand/logo-redpower.png"
        theme="dark"
        position={[-4.22, 3.55, 0]}
        rotation={[0, -Math.PI / 2, 0]}
        width={4.6}
        height={1.45}
      />
      <group scale={[0.78, 0.92, 0.92]}>
      {/* === 1. VEHICLE SERVICE BAY (Front/South Zone: z = +1.4) === */}
      {/* Yellow safety bay border markings */}
      <mesh geometry={geo} material={materials.safetyYellow} position={[-0.6, 0.01, 2.8]} scale={[5.6, 0.02, 0.14]} />
      <mesh geometry={geo} material={materials.safetyYellow} position={[-0.6, 0.01, -0.3]} scale={[5.6, 0.02, 0.14]} />

      {/* Twin hydraulic garage lift posts */}
      <mesh geometry={geo} material={materials.blueFacade} position={[-0.6, 1.45, 0.1]} scale={[0.26, 2.9, 0.26]} castShadow />
      <mesh geometry={geo} material={materials.blueFacade} position={[-0.6, 1.45, 2.4]} scale={[0.26, 2.9, 0.26]} castShadow />
      <mesh geometry={geo} material={materials.steelGray} position={[-0.6, 2.85, 1.25]} scale={[0.22, 0.18, 2.5]} />

      {/* === RECOGNIZABLE VOXEL RED DODGE CHALLENGER === */}
      <group name="voxel-red-dodge-challenger" position={[-0.6, 0.22, 1.25]} rotation={[0, Math.PI, 0]}>
        {/* Lower dark splitter / chassis */}
        <mesh geometry={geo} material={materials.darkCharcoal} position={[0, 0.18, 0]} scale={[4.35, 0.22, 1.92]} castShadow />
        {/* Main muscular Red body */}
        <mesh geometry={geo} material={materials.challengerRed} position={[0, 0.48, 0]} scale={[4.25, 0.46, 1.88]} castShadow />
        {/* Signature wide Challenger hood bulge + dual intake scoop */}
        <mesh geometry={geo} material={materials.challengerRed} position={[-1.25, 0.74, 0]} scale={[1.55, 0.12, 1.72]} castShadow />
        <mesh geometry={geo} material={materials.darkCharcoal} position={[-1.15, 0.82, 0]} scale={[0.55, 0.1, 0.56]} />
        {/* Fastback cabin & tinted glass */}
        <mesh geometry={geo} material={materials.darkCharcoal} position={[0.35, 0.94, 0]} scale={[1.85, 0.44, 1.56]} castShadow />
        <mesh geometry={geo} material={materials.challengerRed} position={[0.38, 1.18, 0]} scale={[1.45, 0.08, 1.52]} />
        {/* Front black grille + quad round-style voxel headlights */}
        <mesh geometry={geo} material={materials.darkCharcoal} position={[-2.14, 0.46, 0]} scale={[0.08, 0.3, 1.72]} />
        <mesh geometry={geo} material={materials.whiteEmissive} position={[-2.18, 0.48, -0.64]} scale={[0.04, 0.14, 0.16]} />
        <mesh geometry={geo} material={materials.whiteEmissive} position={[-2.18, 0.48, -0.44]} scale={[0.04, 0.14, 0.14]} />
        <mesh geometry={geo} material={materials.whiteEmissive} position={[-2.18, 0.48, 0.44]} scale={[0.04, 0.14, 0.14]} />
        <mesh geometry={geo} material={materials.whiteEmissive} position={[-2.18, 0.48, 0.64]} scale={[0.04, 0.14, 0.16]} />
        {/* Rear black decklid spoiler + full-width red taillight bar */}
        <mesh geometry={geo} material={materials.darkCharcoal} position={[1.95, 0.82, 0]} scale={[0.28, 0.14, 1.82]} />
        <mesh geometry={geo} material={materials.challengerRed} position={[2.14, 0.52, 0]} scale={[0.05, 0.16, 1.66]} />
        {/* 4 Muscle wheels with steel rims */}
        {[
          [-1.32, 0.04, 0.96],
          [1.32, 0.04, 0.96],
          [-1.32, 0.04, -0.96],
          [1.32, 0.04, -0.96],
        ].map(([wx, wy, wz], idx) => (
          <group key={idx} position={[wx, wy, wz]}>
            <mesh geometry={geo} material={materials.darkCharcoal} scale={[0.66, 0.66, 0.28]} castShadow />
            <mesh geometry={geo} material={materials.steelGray} scale={[0.36, 0.36, 0.31]} />
          </group>
        ))}
      </group>

      {/* Mechanics inspecting & servicing the Challenger */}
      <VoxelWorker
        materials={materials}
        position={[1.95, 0, 1.35]}
        rotationY={-Math.PI / 2}
        shirtMaterial={materials.blueFacade}
        animate="work"
        phase={0.3}
      />
      <VoxelWorker
        materials={materials}
        position={[-2.2, 0, 2.5]}
        rotationY={0.45}
        shirtMaterial={materials.navyStructural}
        skinMaterial={materials.skinToneB}
        animate="work"
        phase={1.4}
      />

      {/* Tool Workbench & Diagnostic Terminal */}
      <mesh geometry={geo} material={materials.steelGray} position={[-3.8, 0.52, 1.9]} scale={[1.1, 1.04, 2.4]} castShadow />
      <mesh geometry={geo} material={materials.challengerRed} position={[-3.7, 0.55, 1.1]} scale={[0.92, 0.92, 0.85]} />
      <mesh geometry={geo} material={materials.darkCharcoal} position={[-3.8, 1.3, 2.5]} scale={[0.12, 0.5, 0.72]} />
      <mesh geometry={geo} material={materials.screenGlow} position={[-3.72, 1.3, 2.5]} scale={[0.04, 0.4, 0.62]} />

      {/* === 2. SEPARATE INDUSTRIAL METALWORKING & FOUNDRY ZONE (Back/North Zone: z = -2.2) === */}
      {/* Safety barrier partition separating foundry from the car bay */}
      <mesh geometry={geo} material={materials.safetyYellow} position={[0.2, 0.45, -0.55]} scale={[7.2, 0.14, 0.14]} />
      <mesh geometry={geo} material={materials.darkCharcoal} position={[-3.2, 0.45, -0.55]} scale={[0.16, 0.9, 0.16]} />
      <mesh geometry={geo} material={materials.darkCharcoal} position={[0.2, 0.45, -0.55]} scale={[0.16, 0.9, 0.16]} />
      <mesh geometry={geo} material={materials.darkCharcoal} position={[3.6, 0.45, -0.55]} scale={[0.16, 0.9, 0.16]} />

      {/* Industrial Brick/Steel Smelting Furnace */}
      <group position={[2.7, 0, -2.5]}>
        <mesh geometry={geo} material={materials.darkCharcoal} position={[0, 1.15, 0]} scale={[2.2, 2.3, 1.9]} castShadow />
        {/* Chimney Stack */}
        <mesh geometry={geo} material={materials.steelGray} position={[0, 2.9, -0.25]} scale={[0.95, 1.4, 0.95]} castShadow />
        {/* Glowing Molten Chamber Opening */}
        <mesh geometry={geo} material={materials.moltenGlow} position={[-0.4, 0.85, 0.96]} scale={[1.0, 0.85, 0.08]} />
      </group>

      {/* Crucible Vat with Controlled Glowing Molten Metal */}
      <group position={[0.4, 0, -2.3]}>
        <mesh geometry={geo} material={materials.steelGray} position={[0, 0.42, 0]} scale={[1.35, 0.84, 1.35]} castShadow />
        <mesh ref={moltenRef} geometry={geo} material={materials.moltenGlow} position={[0, 0.72, 0]} scale={[1.02, 0.28, 1.02]} />
        <group ref={liftArmRef} position={[0, 2.0, 0]}>
          <mesh geometry={geo} material={materials.darkCharcoal} scale={[0.18, 1.5, 0.18]} />
          <mesh geometry={geo} material={materials.safetyYellow} position={[0, -0.7, 0]} scale={[0.48, 0.16, 0.48]} />
        </group>
      </group>

      {/* Anvil / Metalworking Bench */}
      <mesh geometry={geo} material={materials.steelGray} position={[-1.8, 0.46, -2.3]} scale={[1.2, 0.92, 0.85]} castShadow />
      <mesh geometry={geo} material={materials.moltenGlow} position={[-1.8, 0.96, -2.3]} scale={[0.45, 0.1, 0.25]} />

      {/* Foundry Workers Operating Metalwork */}
      <VoxelWorker
        materials={materials}
        position={[1.45, 0, -1.7]}
        rotationY={-2.3}
        shirtMaterial={materials.darkCharcoal}
        skinMaterial={materials.skinToneB}
        animate="work"
        phase={0.8}
      />
      <VoxelWorker
        materials={materials}
        position={[-1.8, 0, -1.35]}
        rotationY={Math.PI}
        shirtMaterial={materials.steelGray}
        animate="work"
        phase={2.0}
      />
      </group>
    </GlassEnclosure>
  )
}

/**
 * B. BASMA TECH — REMOTE WORK & MANAGEMENT:
 * Modern office with people negotiating around a meeting table,
 * manager & HR team board, and distributed remote workstations.
 */
function BasmaTechEnclosure({
  materials,
  label,
  direction,
}: ProjectEnclosureProps) {
  const geo = materials.boxGeo
  return (
    <GlassEnclosure
      placement={ENCLOSURE_PLACEMENTS.basmaTech}
      materials={materials}
      eyebrow={label.eyebrow}
      title={label.title}
      direction={direction}
      theme="mint"
      floorMaterial={materials.whiteCeramic}
    >
      {/* Official Basma Tech Logo mounted facing Qamrah's interior lobby */}
      <BrandLogoPlaque3D
        materials={materials}
        src="/brand/logo-basmatech.png"
        theme="white"
        position={[-4.22, 3.35, 0]}
        rotation={[0, -Math.PI / 2, 0]}
        width={1.9}
        height={1.75}
      />
      {/* Central Meeting & Negotiation Table */}
      <mesh geometry={geo} material={materials.woodWarm} position={[-0.6, 0.76, 0.2]} scale={[3.0, 0.1, 1.6]} castShadow />
      <mesh geometry={geo} material={materials.navyStructural} position={[-1.8, 0.38, -0.4]} scale={[0.12, 0.76, 0.12]} />
      <mesh geometry={geo} material={materials.navyStructural} position={[0.6, 0.38, -0.4]} scale={[0.12, 0.76, 0.12]} />
      <mesh geometry={geo} material={materials.navyStructural} position={[-1.8, 0.38, 0.8]} scale={[0.12, 0.76, 0.12]} />
      <mesh geometry={geo} material={materials.navyStructural} position={[0.6, 0.38, 0.8]} scale={[0.12, 0.76, 0.12]} />

      {/* Laptops & Documents on Meeting Table */}
      <mesh geometry={geo} material={materials.darkCharcoal} position={[-1.3, 0.85, 0.15]} scale={[0.45, 0.04, 0.35]} />
      <mesh geometry={geo} material={materials.screenGlow} position={[-1.48, 1.0, 0.15]} rotation={[0, 0, -0.25]} scale={[0.04, 0.3, 0.34]} />
      <mesh geometry={geo} material={materials.paperWhite} position={[-0.2, 0.82, 0.25]} scale={[0.5, 0.03, 0.4]} />

      {/* Negotiating / Collaborating Team Members (Employee, Manager, HR) */}
      <VoxelWorker
        materials={materials}
        position={[-1.2, 0, -1.05]}
        rotationY={0.2}
        shirtMaterial={materials.navyStructural}
        animate="talk"
        phase={0.1}
      />
      <VoxelWorker
        materials={materials}
        position={[0.15, 0, -1.05]}
        rotationY={-0.3}
        shirtMaterial={materials.greenAccent}
        skinMaterial={materials.skinToneB}
        animate="talk"
        phase={1.3}
      />
      <VoxelWorker
        materials={materials}
        position={[-0.5, 0, 1.45]}
        rotationY={Math.PI}
        shirtMaterial={materials.blueFacade}
        animate="talk"
        phase={2.2}
      />

      {/* Distributed Team Remote-Sync Wall Screen */}
      <mesh geometry={geo} material={materials.navyMatte} position={[3.4, 2.25, 0]} scale={[0.16, 2.2, 4.6]} />
      <mesh geometry={geo} material={materials.fogStone} position={[3.28, 2.25, 0]} scale={[0.04, 1.85, 4.2]} />
      {/* 3 Remote Location Nodes connected on screen */}
      <mesh geometry={geo} material={materials.greenAccent} position={[3.24, 2.45, -1.25]} scale={[0.04, 0.52, 0.72]} />
      <mesh geometry={geo} material={materials.lightGreenEmissive} position={[3.24, 2.45, 0]} scale={[0.04, 0.12, 2.2]} />
      <mesh geometry={geo} material={materials.navyStructural} position={[3.24, 2.45, 0]} scale={[0.05, 0.56, 0.78]} />
      <mesh geometry={geo} material={materials.blueFacade} position={[3.24, 2.45, 1.25]} scale={[0.04, 0.52, 0.72]} />

      {/* Remote Workstation Desk */}
      <VoxelWorkstation materials={materials} position={[2.0, 0, -2.1]} rotationY={0} />
      <VoxelWorker
        materials={materials}
        seated
        position={[2.0, 0, -1.54]}
        rotationY={Math.PI}
        shirtMaterial={materials.whiteCeramic}
        animate="type"
        phase={0.9}
      />
    </GlassEnclosure>
  )
}

/**
 * G. MULTAQA TECHNOLOGY & DEVELOPMENT CENTER:
 * Service delivery counter (beneficiary side) connected to
 * internal operations workstations (team side).
 */
function TechDevCenterEnclosure({
  materials,
  label,
  direction,
}: ProjectEnclosureProps) {
  const geo = materials.boxGeo
  return (
    <GlassEnclosure
      placement={ENCLOSURE_PLACEMENTS.techDevCenter}
      materials={materials}
      eyebrow={label.eyebrow}
      title={label.title}
      direction={direction}
      theme="mint"
      floorMaterial={materials.mintDeck}
    >
      {/* Official Multaqa Technology & Development Center Logo facing the courtyard */}
      <BrandLogoPlaque3D
        materials={materials}
        src="/brand/logo-multaqa.png"
        theme="white"
        position={[-5.02, 3.7, 0]}
        rotation={[0, -Math.PI / 2, 0]}
        width={3.1}
        height={1.85}
      />
      {/* Service Delivery Counter dividing beneficiary & operations zones */}
      <mesh geometry={geo} material={materials.navyStructural} position={[-0.3, 0.52, 0]} scale={[0.75, 1.04, 4.6]} castShadow />
      <mesh geometry={geo} material={materials.whiteCeramic} position={[-0.3, 1.08, 0]} scale={[0.92, 0.1, 4.8]} />
      <mesh geometry={geo} material={materials.lightGreenStrip} position={[-0.72, 0.85, 0]} scale={[0.04, 0.1, 4.4]} />

      {/* Beneficiary interacting at the service desk */}
      <VoxelWorker
        materials={materials}
        position={[-1.9, 0, -0.5]}
        rotationY={Math.PI / 2}
        shirtMaterial={materials.blueFacade}
        skinMaterial={materials.skinToneB}
        animate="talk"
        phase={0.4}
      />
      {/* Service desk representative */}
      <VoxelWorker
        materials={materials}
        position={[0.65, 0, -0.5]}
        rotationY={-Math.PI / 2}
        shirtMaterial={materials.greenAccent}
        animate="talk"
        phase={1.5}
      />

      {/* Internal Operations Workstations behind the counter */}
      <VoxelWorkstation materials={materials} position={[2.2, 0, 1.4]} rotationY={-Math.PI / 2} />
      <VoxelWorker
        materials={materials}
        seated
        position={[1.64, 0, 1.4]}
        rotationY={Math.PI / 2}
        shirtMaterial={materials.navyStructural}
        animate="type"
        phase={0.8}
      />

      {/* Status & Request Tracking Wall Display */}
      <mesh geometry={geo} material={materials.navyMatte} position={[3.6, 2.2, -0.8]} scale={[0.16, 2.0, 3.6]} />
      <mesh geometry={geo} material={materials.whiteCeramic} position={[3.48, 2.2, -0.8]} scale={[0.04, 1.65, 3.2]} />
      <mesh geometry={geo} material={materials.lightGreenEmissive} position={[3.44, 2.55, -0.8]} scale={[0.04, 0.28, 2.4]} />
      <mesh geometry={geo} material={materials.blueFacade} position={[3.44, 2.05, -0.8]} scale={[0.04, 0.28, 2.4]} />
    </GlassEnclosure>
  )
}

/**
 * Creates a seamless vertically tileable CanvasTexture containing 3 vertical
 * columns of varied geometric placeholder logo marks (no invented real client names).
 */
function createScrollingLogosColumnTexture(seedOffset: number): CanvasTexture {
  const width = 256
  const height = 1024
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!

  ctx.fillStyle = '#0D121B'
  ctx.fillRect(0, 0, width, height)

  const accents = ['#22AA55', '#1F4E8C', '#E77924', '#FFFFFF', '#0E7635']
  const tileCount = 5
  const tileH = height / tileCount

  for (let i = 0; i < tileCount; i++) {
    const cy = i * tileH + tileH / 2
    const cx = width / 2
    const color = accents[(i + seedOffset) % accents.length]

    // Subtle dark card slot
    ctx.fillStyle = '#161D2B'
    ctx.fillRect(22, i * tileH + 18, width - 44, tileH - 36)
    ctx.strokeStyle = 'rgba(255,255,255,0.12)'
    ctx.lineWidth = 2
    ctx.strokeRect(22, i * tileH + 18, width - 44, tileH - 36)

    const shape = (i + seedOffset) % 4
    ctx.fillStyle = color
    ctx.strokeStyle = color
    ctx.lineWidth = 8

    if (shape === 0) {
      // Geometric hexagon mark
      ctx.beginPath()
      for (let s = 0; s < 6; s++) {
        const a = (Math.PI / 3) * s - Math.PI / 6
        const x = cx - 44 + Math.cos(a) * 28
        const y = cy + Math.sin(a) * 28
        if (s === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.closePath()
      ctx.stroke()
    } else if (shape === 1) {
      // Stacked bars emblem
      ctx.fillRect(cx - 72, cy - 22, 48, 12)
      ctx.fillRect(cx - 72, cy - 4, 34, 12)
      ctx.fillRect(cx - 72, cy + 14, 54, 12)
    } else if (shape === 2) {
      // Concentric ring mark
      ctx.beginPath()
      ctx.arc(cx - 44, cy, 24, 0, Math.PI * 2)
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(cx - 44, cy, 9, 0, Math.PI * 2)
      ctx.fill()
    } else {
      // Diamond cube mark
      ctx.beginPath()
      ctx.moveTo(cx - 44, cy - 26)
      ctx.lineTo(cx - 18, cy)
      ctx.lineTo(cx - 44, cy + 26)
      ctx.lineTo(cx - 70, cy)
      ctx.closePath()
      ctx.fill()
    }

    // Minimal abstract placeholder wordmark bars (no invented brand names)
    ctx.fillStyle = 'rgba(255,255,255,0.82)'
    ctx.fillRect(cx + 2, cy - 12, 86, 11)
    ctx.fillStyle = 'rgba(255,255,255,0.38)'
    ctx.fillRect(cx + 2, cy + 8, 56, 8)
  }

  const tex = new CanvasTexture(canvas)
  tex.colorSpace = SRGBColorSpace
  tex.wrapS = RepeatWrapping
  tex.wrapT = RepeatWrapping
  tex.repeat.set(1, 1)
  tex.minFilter = LinearFilter
  tex.magFilter = LinearFilter
  tex.needsUpdate = true
  return tex
}

/**
 * Seated voxel person for the corporate lounge couch.
 */
function SeatedVoxelPerson({
  materials,
  position,
  rotationY,
  shirtMaterial,
  skinMaterial,
}: {
  readonly materials: BrandMaterialSet
  readonly position: readonly [number, number, number]
  readonly rotationY: number
  readonly shirtMaterial: BrandMaterialSet['navyStructural']
  readonly skinMaterial?: BrandMaterialSet['skinToneA']
}) {
  const geo = materials.boxGeo
  const skin = skinMaterial ?? materials.skinToneA
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Seated legs bent forward */}
      <mesh geometry={geo} material={materials.darkCharcoal} position={[-0.14, 0.42, 0.24]} scale={[0.19, 0.2, 0.56]} castShadow />
      <mesh geometry={geo} material={materials.darkCharcoal} position={[0.14, 0.42, 0.24]} scale={[0.19, 0.2, 0.56]} castShadow />
      {/* Lower shins resting on floor */}
      <mesh geometry={geo} material={materials.darkCharcoal} position={[-0.14, 0.2, 0.44]} scale={[0.18, 0.4, 0.18]} />
      <mesh geometry={geo} material={materials.darkCharcoal} position={[0.14, 0.2, 0.44]} scale={[0.18, 0.4, 0.18]} />
      {/* Torso */}
      <mesh geometry={geo} material={shirtMaterial} position={[0, 0.86, 0]} scale={[0.48, 0.66, 0.28]} castShadow />
      {/* Relaxed arms resting forward */}
      <mesh geometry={geo} material={shirtMaterial} position={[-0.31, 0.82, 0.12]} rotation={[-0.45, 0, 0]} scale={[0.16, 0.48, 0.16]} />
      <mesh geometry={geo} material={shirtMaterial} position={[0.31, 0.82, 0.12]} rotation={[-0.45, 0, 0]} scale={[0.16, 0.48, 0.16]} />
      {/* Head */}
      <mesh geometry={geo} material={skin} position={[0, 1.42, 0.02]} scale={[0.42, 0.42, 0.42]} castShadow />
      {/* Hair cap */}
      <mesh geometry={geo} material={materials.darkCharcoal} position={[0, 1.62, 0.01]} scale={[0.45, 0.12, 0.45]} />
    </group>
  )
}

/**
 * SUCCESS PARTNERS (شركاء النجاح) — PREMIUM CORPORATE LOUNGE INTERIOR:
 * Keeps existing glass enclosure, exterior, and location unchanged.
 * Inside: two seated voxel people conversing on a sleek couch in front of a large
 * black display screen featuring 3 vertical columns of smoothly scrolling placeholder logos.
 */
function SuccessPartnersEnclosure({
  materials,
  label,
  direction,
}: ProjectEnclosureProps) {
  const geo = materials.boxGeo

  const colTextures = useMemo(
    () => [
      createScrollingLogosColumnTexture(0),
      createScrollingLogosColumnTexture(2),
      createScrollingLogosColumnTexture(4),
    ],
    [],
  )

  useEffect(() => {
    return () => {
      colTextures.forEach((t) => t.dispose())
    }
  }, [colTextures])

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05)
    // Continuous smooth downward scrolling across 3 vertical columns (slightly varied speeds)
    colTextures[0].offset.y = (colTextures[0].offset.y + dt * 0.085) % 1
    colTextures[1].offset.y = (colTextures[1].offset.y + dt * 0.068) % 1
    colTextures[2].offset.y = (colTextures[2].offset.y + dt * 0.095) % 1
  })

  return (
    <GlassEnclosure
      placement={ENCLOSURE_PLACEMENTS.successPartners}
      materials={materials}
      eyebrow={label.eyebrow}
      title={label.title}
      direction={direction}
      theme="navy"
      floorMaterial={materials.fogStone}
    >
      {/* Large matte black display wall behind the lounge couch */}
      <mesh
        geometry={geo}
        material={materials.darkCharcoal}
        position={[2.95, 2.15, 0]}
        scale={[0.24, 3.65, 5.5]}
        castShadow
      />
      {/* Thin dark screen bezel */}
      <mesh position={[2.8, 2.15, 0]}>
        <boxGeometry args={[0.04, 3.3, 5.18]} />
        <meshBasicMaterial color="#0A0E15" />
      </mesh>

      {/* 3 Vertical Columns of Smoothly Scrolling Placeholder Logos */}
      <mesh position={[2.76, 2.15, -1.62]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[1.48, 3.16]} />
        <meshBasicMaterial map={colTextures[0]} toneMapped={false} />
      </mesh>
      <mesh position={[2.76, 2.15, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[1.48, 3.16]} />
        <meshBasicMaterial map={colTextures[1]} toneMapped={false} />
      </mesh>
      <mesh position={[2.76, 2.15, 1.62]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[1.48, 3.16]} />
        <meshBasicMaterial map={colTextures[2]} toneMapped={false} />
      </mesh>

      {/* Subtle lounge rug under the couch */}
      <mesh
        geometry={geo}
        material={materials.navyMatte}
        position={[-0.2, 0.02, 0]}
        scale={[3.2, 0.04, 4.4]}
        receiveShadow
      />

      {/* Sleek Corporate Lounge Couch facing East (toward the screen) */}
      <group name="lounge-couch" position={[-1.4, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        {/* Seat base */}
        <mesh geometry={geo} material={materials.navyStructural} position={[0, 0.28, 0]} scale={[3.0, 0.36, 1.0]} castShadow />
        {/* Seat cushions */}
        <mesh geometry={geo} material={materials.blueFacade} position={[-0.68, 0.48, 0.04]} scale={[1.28, 0.14, 0.9]} />
        <mesh geometry={geo} material={materials.blueFacade} position={[0.68, 0.48, 0.04]} scale={[1.28, 0.14, 0.9]} />
        {/* Backrest */}
        <mesh geometry={geo} material={materials.navyStructural} position={[0, 0.78, -0.4]} scale={[3.0, 0.72, 0.24]} castShadow />
        {/* Left & Right armrests */}
        <mesh geometry={geo} material={materials.navyStructural} position={[-1.48, 0.56, 0]} scale={[0.26, 0.54, 1.02]} castShadow />
        <mesh geometry={geo} material={materials.navyStructural} position={[1.48, 0.56, 0]} scale={[0.26, 0.54, 1.02]} castShadow />
      </group>

      {/* Two Voxel People sitting naturally together on the couch, angled toward each other */}
      <SeatedVoxelPerson
        materials={materials}
        position={[-1.5, 0.08, -0.68]}
        rotationY={Math.PI / 2 + 0.25}
        shirtMaterial={materials.greenAccent}
        skinMaterial={materials.skinToneA}
      />
      <SeatedVoxelPerson
        materials={materials}
        position={[-1.5, 0.08, 0.68]}
        rotationY={Math.PI / 2 - 0.25}
        shirtMaterial={materials.whiteCeramic}
        skinMaterial={materials.skinToneB}
      />

      {/* Low sleek coffee table in front of couch */}
      <mesh geometry={geo} material={materials.darkCharcoal} position={[0.6, 0.28, 0]} scale={[0.85, 0.08, 1.8]} castShadow />
      <mesh geometry={geo} material={materials.steelGray} position={[0.6, 0.14, -0.7]} scale={[0.08, 0.28, 0.08]} />
      <mesh geometry={geo} material={materials.steelGray} position={[0.6, 0.14, 0.7]} scale={[0.08, 0.28, 0.08]} />
    </GlassEnclosure>
  )
}
