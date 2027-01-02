import { useEffect, useMemo } from 'react'
import { CanvasTexture, SRGBColorSpace } from 'three'
import type { Direction } from '../../i18n/types'
import { BRAND_HEX } from '../constants'
import type { BrandMaterialSet } from '../utils/materials'

interface StreetSignsProps {
  readonly materials: BrandMaterialSet
  readonly direction: Direction
}

type ArrowKind = 'right' | 'left' | 'up'

function createSignCanvasTexture(
  label: string,
  arrow: ArrowKind,
  direction: Direction,
): CanvasTexture {
  const width = 512
  const height = 128
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!

  // Navy background plate with crisp Light Green border
  ctx.fillStyle = BRAND_HEX.navy
  ctx.fillRect(0, 0, width, height)

  ctx.strokeStyle = BRAND_HEX.lightGreen
  ctx.lineWidth = 8
  ctx.strokeRect(4, 4, width - 8, height - 8)

  // Draw crisp geometric direction glyph
  const glyph = arrow === 'right' ? '→' : arrow === 'left' ? '←' : '↑'
  ctx.fillStyle = BRAND_HEX.lightGreen
  ctx.font = '700 54px "Readex Pro", Arial, sans-serif'
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'center'

  if (arrow === 'right') {
    ctx.fillText(glyph, width - 58, height / 2 + 2)
  } else {
    ctx.fillText(glyph, 58, height / 2 + 2)
  }

  // Draw crisp bilingual text (always properly oriented, never mirrored)
  ctx.fillStyle = BRAND_HEX.white
  ctx.font = '700 38px "Readex Pro", Arial, sans-serif'
  ctx.direction = direction
  ctx.textAlign = 'center'
  const textX = arrow === 'right' ? (width - 96) / 2 + 12 : (width + 96) / 2 - 12
  ctx.fillText(label, textX, height / 2 + 3)

  const tex = new CanvasTexture(canvas)
  tex.colorSpace = SRGBColorSpace
  tex.anisotropy = 8
  tex.needsUpdate = true
  return tex
}

interface SignBladeProps {
  readonly materials: BrandMaterialSet
  readonly label: string
  readonly arrow: ArrowKind
  readonly direction: Direction
  readonly y: number
  readonly offsetX?: number
}

function SignBlade({
  materials,
  label,
  arrow,
  direction,
  y,
  offsetX = 0,
}: SignBladeProps) {
  const frontTexture = useMemo(
    () => createSignCanvasTexture(label, arrow, direction),
    [label, arrow, direction],
  )

  // On the reverse (-Z) side, viewer looks from the opposite side so physical left/right flip
  // while the text remains correctly oriented and unmirrored.
  const backArrow: ArrowKind =
    arrow === 'right' ? 'left' : arrow === 'left' ? 'right' : 'up'

  const backTexture = useMemo(
    () => createSignCanvasTexture(label, backArrow, direction),
    [label, backArrow, direction],
  )

  useEffect(() => {
    return () => {
      frontTexture.dispose()
      backTexture.dispose()
    }
  }, [frontTexture, backTexture])

  const geo = materials.boxGeo
  const pointerX = arrow === 'right' ? 1.28 : arrow === 'left' ? -1.28 : 0

  return (
    <group position={[offsetX, y, 0]}>
      {/* Wooden/Navy voxel plank */}
      <mesh
        geometry={geo}
        material={materials.navyStructural}
        scale={[2.45, 0.56, 0.28]}
        castShadow
      />
      {/* Physical pointed arrow tip block on the side */}
      {(arrow === 'right' || arrow === 'left') && (
        <mesh
          geometry={geo}
          material={materials.lightGreenEmissive}
          position={[pointerX, 0, 0]}
          rotation={[0, 0, Math.PI / 4]}
          scale={[0.38, 0.38, 0.27]}
        />
      )}
      {arrow === 'up' && (
        <mesh
          geometry={geo}
          material={materials.lightGreenEmissive}
          position={[0, 0.36, 0]}
          rotation={[0, 0, Math.PI / 4]}
          scale={[0.26, 0.26, 0.27]}
        />
      )}
      {/* Front sign face (+Z, facing South) */}
      <mesh position={[0, 0, 0.142]}>
        <planeGeometry args={[2.36, 0.52]} />
        <meshBasicMaterial map={frontTexture} toneMapped={false} />
      </mesh>
      {/* Back sign face (-Z, facing North — unmirrored text & flipped arrow direction) */}
      <mesh position={[0, 0, -0.142]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[2.36, 0.52]} />
        <meshBasicMaterial map={backTexture} toneMapped={false} />
      </mesh>
    </group>
  )
}

/**
 * Physical Minecraft-inspired directional street signs placed at the two intersections:
 * - First intersection (South plaza, z = 14.5): Right → Our Clients, Up → Contact Us
 * - Second intersection (Central approach, z = 9.8): Left → Our Services, Up → Our Main Hub
 */
export function StreetSigns({ materials, direction }: StreetSignsProps) {
  const geo = materials.boxGeo
  const isAr = direction === 'rtl'

  const labels = {
    clients: isAr ? 'عملاؤنا' : 'Our Clients',
    contactUs: isAr ? 'اتصل بنا' : 'Contact Us',
    services: isAr ? 'خدماتنا' : 'Our Services',
    mainHub: isAr ? 'المركز الرئيسي' : 'Our Main Hub',
  }

  return (
    <group name="minecraft-street-signs">
      {/* === FIRST INTERSECTION (Right → Our Clients, Up → Contact Us) === */}
      <group position={[2.8, 0, 14.5]}>
        <mesh geometry={geo} material={materials.rockSlate} position={[0, 0.22, 0]} scale={[0.68, 0.44, 0.68]} castShadow receiveShadow />
        <mesh geometry={geo} material={materials.trunkBrown} position={[0, 1.75, 0]} scale={[0.22, 2.9, 0.22]} castShadow />
        <SignBlade
          materials={materials}
          label={labels.contactUs}
          arrow="up"
          direction={direction}
          y={2.75}
        />
        <SignBlade
          materials={materials}
          label={labels.clients}
          arrow="right"
          direction={direction}
          y={2.05}
          offsetX={0.35}
        />
      </group>

      {/* === SECOND INTERSECTION (Left → Our Services, Up → Our Main Hub) === */}
      <group position={[-2.8, 0, 9.8]}>
        <mesh geometry={geo} material={materials.rockSlate} position={[0, 0.22, 0]} scale={[0.68, 0.44, 0.68]} castShadow receiveShadow />
        <mesh geometry={geo} material={materials.trunkBrown} position={[0, 1.75, 0]} scale={[0.22, 2.9, 0.22]} castShadow />
        <SignBlade
          materials={materials}
          label={labels.mainHub}
          arrow="up"
          direction={direction}
          y={2.75}
        />
        <SignBlade
          materials={materials}
          label={labels.services}
          arrow="left"
          direction={direction}
          y={2.05}
          offsetX={-0.35}
        />
      </group>
    </group>
  )
}
