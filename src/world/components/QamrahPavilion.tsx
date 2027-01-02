import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { Group } from 'three'
import type { Direction } from '../../i18n/types'
import { QAMRAH_BUILDING } from '../constants'
import type { BrandMaterialSet } from '../utils/materials'
import { BrandLogoPlaque3D } from './BrandLogoPlaque3D'
import { BrandSignPlaque } from './BrandSignPlaque'

interface QamrahPavilionProps {
  readonly materials: BrandMaterialSet
  readonly direction: Direction
}

/**
 * Orange-themed Minecraft-inspired parent-company pavilion for Qamrah Pioneer (قمرة الرائدة).
 * Visitors walk through the open double-door entrance into an airy orange atrium that houses
 * two separate glass-enclosed subsidiary rooms: Red Power (South) and Basma Tech (North).
 */
export function QamrahPavilion({ materials, direction }: QamrahPavilionProps) {
  const accentCubeRef = useRef<Group>(null)
  const geo = materials.boxGeo

  const q = QAMRAH_BUILDING
  const widthX = q.maxX - q.minX // 13.2
  const depthZ = q.maxZ - q.minZ // 22.0
  const centerX = (q.minX + q.maxX) / 2 // 21.2
  const centerZ = (q.minZ + q.maxZ) / 2 // 6.2
  const h = q.wallHeight // 6.2
  const t = q.wallThickness // 0.45

  const doorCenterZ = (q.doorMinZ + q.doorMaxZ) / 2 // 6.2
  const doorWidth = q.doorMaxZ - q.doorMinZ // 4.2
  const doorH = q.doorHeight // 3.8

  // West front wall segments flanking the open entrance
  const southSegLen = q.maxZ - q.doorMaxZ
  const southSegCenterZ = (q.doorMaxZ + q.maxZ) / 2
  const northSegLen = q.doorMinZ - q.minZ
  const northSegCenterZ = (q.minZ + q.doorMinZ) / 2

  useFrame((state) => {
    const time = state.clock.elapsedTime
    if (accentCubeRef.current) {
      accentCubeRef.current.rotation.y = time * 0.6
      accentCubeRef.current.position.y = h + 1.9 + Math.sin(time * 1.4) * 0.14
    }
  })

  const parentTitle = direction === 'rtl' ? 'قمرة الرائدة' : 'Qamrah Pioneer'
  const parentEyebrow = direction === 'rtl' ? 'الشركة الأم' : 'Parent Company'

  return (
    <group name="qamrah-parent-pavilion" position={[0, q.floorY, 0]}>
      {/* === 1. INTERIOR ATRIUM FLOOR & ORANGE ENTRANCE RUNNER === */}
      <mesh
        geometry={geo}
        material={materials.qamrahCream}
        position={[centerX, 0.01, centerZ]}
        scale={[widthX - 0.1, 0.04, depthZ - 0.1]}
        receiveShadow
      />
      {/* Bold orange welcome carpet leading from outside threshold straight into lobby */}
      <mesh
        geometry={geo}
        material={materials.qamrahOrange}
        position={[q.minX + 1.8, 0.032, doorCenterZ]}
        scale={[6.8, 0.025, 3.4]}
        receiveShadow
      />
      <mesh
        geometry={geo}
        material={materials.qamrahOrangeDark}
        position={[q.minX + 1.8, 0.038, doorCenterZ]}
        scale={[6.2, 0.02, 2.7]}
        receiveShadow
      />
      {/* Decorative orange accent border strips guiding eyes to both subsidiary rooms */}
      <mesh
        geometry={geo}
        material={materials.qamrahOrangeLight}
        position={[17.4, 0.036, 11.4]}
        scale={[0.35, 0.02, 4.6]}
      />
      <mesh
        geometry={geo}
        material={materials.qamrahOrangeLight}
        position={[17.4, 0.036, 1.0]}
        scale={[0.35, 0.02, 4.6]}
      />

      {/* === 2. WEST FRONT FACADE (WITH WIDE OPEN WALK-IN ENTRANCE) === */}
      {/* South front wall — lower orange masonry + upper window glazing + orange band */}
      <mesh
        geometry={geo}
        material={materials.qamrahOrange}
        position={[q.minX, 0.85, southSegCenterZ]}
        scale={[t, 1.7, southSegLen]}
        castShadow
        receiveShadow
      />
      <mesh
        geometry={geo}
        material={materials.qamrahGlass}
        position={[q.minX, 3.35, southSegCenterZ]}
        scale={[0.12, 3.3, southSegLen - 1.2]}
      />
      <mesh
        geometry={geo}
        material={materials.qamrahOrangeDark}
        position={[q.minX, h - 0.6, southSegCenterZ]}
        scale={[t + 0.08, 1.2, southSegLen]}
        castShadow
      />

      {/* North front wall — lower orange masonry + upper window glazing + orange band */}
      <mesh
        geometry={geo}
        material={materials.qamrahOrange}
        position={[q.minX, 0.85, northSegCenterZ]}
        scale={[t, 1.7, northSegLen]}
        castShadow
        receiveShadow
      />
      <mesh
        geometry={geo}
        material={materials.qamrahGlass}
        position={[q.minX, 3.35, northSegCenterZ]}
        scale={[0.12, 3.3, northSegLen - 1.2]}
      />
      <mesh
        geometry={geo}
        material={materials.qamrahOrangeDark}
        position={[q.minX, h - 0.6, northSegCenterZ]}
        scale={[t + 0.08, 1.2, northSegLen]}
        castShadow
      />

      {/* Solid corner pilasters on West facade */}
      <mesh
        geometry={geo}
        material={materials.qamrahOrangeDark}
        position={[q.minX, h / 2, q.minZ + 0.35]}
        scale={[0.9, h, 0.9]}
        castShadow
      />
      <mesh
        geometry={geo}
        material={materials.qamrahOrangeDark}
        position={[q.minX, h / 2, q.maxZ - 0.35]}
        scale={[0.9, h, 0.9]}
        castShadow
      />

      {/* Monumental Entrance Frame & Swung-Open Double Doors */}
      <mesh
        geometry={geo}
        material={materials.darkCharcoal}
        position={[q.minX - 0.08, doorH / 2, q.doorMinZ]}
        scale={[0.7, doorH, 0.38]}
        castShadow
      />
      <mesh
        geometry={geo}
        material={materials.darkCharcoal}
        position={[q.minX - 0.08, doorH / 2, q.doorMaxZ]}
        scale={[0.7, doorH, 0.38]}
        castShadow
      />
      {/* Transom header above open door */}
      <mesh
        geometry={geo}
        material={materials.qamrahOrangeDark}
        position={[q.minX - 0.08, (doorH + h) / 2, doorCenterZ]}
        scale={[0.75, h - doorH, doorWidth + 0.76]}
        castShadow
      />
      {/* Projecting orange entrance canopy */}
      <mesh
        geometry={geo}
        material={materials.qamrahOrange}
        position={[q.minX - 1.1, doorH + 0.28, doorCenterZ]}
        scale={[2.2, 0.36, doorWidth + 2.4]}
        castShadow
        receiveShadow
      />
      <mesh
        geometry={geo}
        material={materials.qamrahOrangeLight}
        position={[q.minX - 1.8, doorH + 0.08, doorCenterZ]}
        scale={[0.16, 0.08, doorWidth + 1.8]}
      />

      {/* Double glass doors swung wide open inside the doorway so player walks right in */}
      <group position={[q.minX + 0.16, 0, q.doorMinZ + 0.2]} rotation={[0, 1.25, 0]}>
        <mesh geometry={geo} material={materials.qamrahOrangeDark} position={[0, 1.85, 0.92]} scale={[0.12, 3.65, 1.84]} />
        <mesh geometry={geo} material={materials.qamrahGlass} position={[0, 1.85, 0.92]} scale={[0.16, 3.1, 1.4]} />
      </group>
      <group position={[q.minX + 0.16, 0, q.doorMaxZ - 0.2]} rotation={[0, -1.25, 0]}>
        <mesh geometry={geo} material={materials.qamrahOrangeDark} position={[0, 1.85, -0.92]} scale={[0.12, 3.65, 1.84]} />
        <mesh geometry={geo} material={materials.qamrahGlass} position={[0, 1.85, -0.92]} scale={[0.16, 3.1, 1.4]} />
      </group>

      {/* === 3. EAST, NORTH & SOUTH EXTERIOR WALLS === */}
      {/* East back wall */}
      <mesh
        geometry={geo}
        material={materials.qamrahOrange}
        position={[q.maxX, h / 2, centerZ]}
        scale={[t, h, depthZ]}
        castShadow
        receiveShadow
      />
      {/* South exterior wall with viewing window band */}
      <mesh
        geometry={geo}
        material={materials.qamrahOrange}
        position={[centerX, 0.85, q.maxZ]}
        scale={[widthX, 1.7, t]}
        castShadow
      />
      <mesh
        geometry={geo}
        material={materials.qamrahGlass}
        position={[centerX, 3.35, q.maxZ]}
        scale={[widthX - 1.8, 3.3, 0.12]}
      />
      <mesh
        geometry={geo}
        material={materials.qamrahOrangeDark}
        position={[centerX, h - 0.6, q.maxZ]}
        scale={[widthX + 0.12, 1.2, t + 0.08]}
        castShadow
      />
      {/* North exterior wall with viewing window band */}
      <mesh
        geometry={geo}
        material={materials.qamrahOrange}
        position={[centerX, 0.85, q.minZ]}
        scale={[widthX, 1.7, t]}
        castShadow
      />
      <mesh
        geometry={geo}
        material={materials.qamrahGlass}
        position={[centerX, 3.35, q.minZ]}
        scale={[widthX - 1.8, 3.3, 0.12]}
      />
      <mesh
        geometry={geo}
        material={materials.qamrahOrangeDark}
        position={[centerX, h - 0.6, q.minZ]}
        scale={[widthX + 0.12, 1.2, t + 0.08]}
        castShadow
      />

      {/* === 4. STEPPED VOXEL ORANGE ROOF WITH SKYLIGHT ATRIUM === */}
      {/* Outer perimeter overhang cornice */}
      <mesh
        geometry={geo}
        material={materials.qamrahOrangeDark}
        position={[centerX, h + 0.25, q.minZ]}
        scale={[widthX + 1.2, 0.5, 1.4]}
        castShadow
      />
      <mesh
        geometry={geo}
        material={materials.qamrahOrangeDark}
        position={[centerX, h + 0.25, q.maxZ]}
        scale={[widthX + 1.2, 0.5, 1.4]}
        castShadow
      />
      <mesh
        geometry={geo}
        material={materials.qamrahOrangeDark}
        position={[q.minX, h + 0.25, centerZ]}
        scale={[1.4, 0.5, depthZ + 1.2]}
        castShadow
      />
      <mesh
        geometry={geo}
        material={materials.qamrahOrangeDark}
        position={[q.maxX, h + 0.25, centerZ]}
        scale={[1.4, 0.5, depthZ + 1.2]}
        castShadow
      />
      {/* Central skylight roof bands allowing crisp daylight into the atrium */}
      <mesh
        geometry={geo}
        material={materials.qamrahOrange}
        position={[q.maxX - 3.6, h + 0.35, centerZ]}
        scale={[6.8, 0.38, depthZ - 1.2]}
        castShadow
      />
      <mesh
        geometry={geo}
        material={materials.qamrahGlass}
        position={[q.minX + 2.8, h + 0.32, centerZ]}
        scale={[5.2, 0.16, depthZ - 2.4]}
      />
      {/* Upper voxel parapet crown */}
      <mesh
        geometry={geo}
        material={materials.qamrahOrange}
        position={[q.minX - 0.15, h + 0.9, doorCenterZ]}
        scale={[0.8, 0.95, 8.8]}
        castShadow
      />

      {/* Subtle hovering Qamrah orange voxel cube emblem above main entrance */}
      <group ref={accentCubeRef} position={[q.minX - 0.15, h + 1.9, doorCenterZ]}>
        <mesh geometry={geo} material={materials.qamrahOrange} scale={[0.92, 0.92, 0.92]} castShadow />
        <mesh
          geometry={geo}
          material={materials.qamrahOrangeLight}
          scale={[0.54, 0.54, 0.54]}
          rotation={[Math.PI / 4, Math.PI / 4, 0]}
        />
      </group>

      {/* === 5. INTERIOR STRUCTURAL DIVIDER BETWEEN BASMA TECH & RED POWER === */}
      {/* Clear orange architectural column + dividing beam so the 2 rooms read as distinct */}
      <mesh
        geometry={geo}
        material={materials.qamrahOrange}
        position={[23.2, h / 2, 6.1]}
        scale={[8.2, h - 0.2, 0.42]}
        castShadow
      />
      <mesh
        geometry={geo}
        material={materials.qamrahOrangeLight}
        position={[19.1, h / 2, 6.1]}
        scale={[0.16, h - 0.2, 0.5]}
      />

      {/* === 6. OFFICIAL QAMRAH PIONEER LOGO & SIGNAGE === */}
      {/* Main front-facing Qamrah Pioneer Logo on clean solid white panel (full uncropped logo!) */}
      <BrandLogoPlaque3D
        fill
        materials={materials}
        src="/brand/logo-qamrah.png"
        theme="dark"
        position={[q.minX - 0.78, doorH + 1.92, doorCenterZ]}
        rotation={[0, -Math.PI / 2, 0]}
        width={6.6}
        height={3.25}
      />

      {/* Bilingual Parent Company plaque inside the lobby on the central divider */}
      <BrandSignPlaque
        materials={materials}
        eyebrow={parentEyebrow}
        title={parentTitle}
        direction={direction}
        theme="navy"
        position={[18.88, 3.65, 6.1]}
        rotation={[0, -Math.PI / 2, 0]}
        width={3.0}
        height={0.95}
      />
      <BrandLogoPlaque3D
        fill
        materials={materials}
        src="/brand/logo-qamrah.png"
        theme="dark"
        position={[18.88, 2.15, 6.1]}
        rotation={[0, -Math.PI / 2, 0]}
        width={3.4}
        height={1.65}
      />
    </group>
  )
}
