import { useEffect, useMemo, useState } from 'react'
import type { Direction } from '../../i18n/types'
import type { BrandMaterialSet } from '../utils/materials'
import { createSignTexture } from '../utils/signTexture'

interface BrandSignPlaqueProps {
  readonly materials: BrandMaterialSet
  readonly title: string
  readonly eyebrow?: string
  readonly direction: Direction
  readonly theme?: 'navy' | 'white' | 'mint'
  readonly position?: [number, number, number]
  readonly rotation?: [number, number, number]
  readonly width?: number
  readonly height?: number
}

export function BrandSignPlaque({
  materials,
  title,
  eyebrow,
  direction,
  theme = 'navy',
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  width = 3.2,
  height = 1.12,
}: BrandSignPlaqueProps) {
  const [fontVersion, setFontVersion] = useState(0)

  useEffect(() => {
    let active = true
    if (typeof document !== 'undefined' && document.fonts) {
      document.fonts.ready.then(() => {
        if (active) setFontVersion((v) => v + 1)
      })
    }
    return () => {
      active = false
    }
  }, [])

  const texture = useMemo(() => {
    // Depend on fontVersion so plaques redraw once Readex Pro is fully active.
    void fontVersion
    return createSignTexture({ title, eyebrow, direction, theme })
  }, [title, eyebrow, direction, theme, fontVersion])

  useEffect(() => {
    return () => {
      texture?.dispose()
    }
  }, [texture])

  return (
    <group position={position} rotation={rotation}>
      {/* Beveled backing housing */}
      <mesh material={materials.navyStructural} castShadow receiveShadow>
        <boxGeometry args={[width + 0.16, height + 0.16, 0.12]} />
      </mesh>
      {/* Crisp graphic face */}
      {texture && (
        <mesh position={[0, 0, 0.068]}>
          <planeGeometry args={[width, height]} />
          <meshStandardMaterial
            map={texture}
            roughness={0.55}
            metalness={0.05}
          />
        </mesh>
      )}
    </group>
  )
}
