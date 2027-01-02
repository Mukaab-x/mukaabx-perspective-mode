import { useTexture } from '@react-three/drei'
import { SRGBColorSpace } from 'three'
import type { BrandMaterialSet } from '../utils/materials'

interface BrandLogoPlaque3DProps {
  readonly materials: BrandMaterialSet
  readonly src: string
  readonly theme?: 'navy' | 'white' | 'dark' | 'orange'
  readonly position: readonly [number, number, number]
  readonly rotation?: readonly [number, number, number]
  readonly width?: number
  readonly height?: number
  /** The logo is the whole sign: no frame or margin around it. */
  readonly fill?: boolean
}

/**
 * Displays an official raster logo texture inside the 3D world
 * while preserving its exact original aspect ratio and colors.
 */
export function BrandLogoPlaque3D({
  materials,
  src,
  theme = 'navy',
  position,
  rotation = [0, 0, 0],
  width = 4.2,
  height = 1.65,
  fill = false,
}: BrandLogoPlaque3DProps) {
  const texture = useTexture(src, (tex) => {
    tex.colorSpace = SRGBColorSpace
    tex.anisotropy = 8
    tex.needsUpdate = true
  })

  const img = texture.image as { width?: number; height?: number } | undefined
  const naturalAspect =
    img && img.width && img.height && img.height > 0 ? img.width / img.height : 2.5

  const maxW = width - 0.62
  const maxH = height - 0.44
  let logoW = maxW
  let logoH = logoW / naturalAspect
  if (logoH > maxH) {
    logoH = maxH
    logoW = logoH * naturalAspect
  }

  // Largest size with the image's own proportions that fits in width x height
  const fillW = Math.min(width, height * naturalAspect)
  const fillH = fillW / naturalAspect

  const backingMaterial =
    theme === 'white'
      ? materials.whiteCeramic
      : theme === 'dark'
        ? materials.darkCharcoal
        : theme === 'orange'
          ? materials.qamrahOrangeDark
          : materials.navyStructural

  const trimMaterial =
    theme === 'dark' || theme === 'orange'
      ? materials.qamrahOrange
      : materials.lightGreenEmissive

  if (fill) {
    return (
      <group position={position} rotation={rotation}>
        <mesh material={theme === 'dark' ? materials.darkCharcoal : materials.whiteCeramic} castShadow>
          <boxGeometry args={[fillW, fillH, 0.14]} />
        </mesh>
        <mesh position={[0, 0, 0.08]}>
          <planeGeometry args={[fillW, fillH]} />
          <meshBasicMaterial map={texture} toneMapped={false} />
        </mesh>
      </group>
    )
  }

  return (
    <group position={position} rotation={rotation}>
      {/* Backing slab */}
      <mesh material={backingMaterial} castShadow>
        <boxGeometry args={[width, height, 0.14]} />
      </mesh>
      {/* Subtle brand top trim */}
      <mesh position={[0, height / 2 - 0.04, 0.02]} material={trimMaterial}>
        <boxGeometry args={[width - 0.08, 0.06, 0.14]} />
      </mesh>
      {/* Official Logo Plane */}
      <mesh position={[0, 0, 0.08]}>
        <planeGeometry args={[logoW, logoH]} />
        <meshBasicMaterial map={texture} transparent toneMapped={false} />
      </mesh>
    </group>
  )
}
