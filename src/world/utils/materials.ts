import {
  BoxGeometry,
  CanvasTexture,
  Color,
  LinearFilter,
  LinearMipmapLinearFilter,
  MeshStandardMaterial,
  RepeatWrapping,
  type Texture,
} from 'three'
import { BRAND_HEX } from '../constants'

export interface BrandMaterialSet {
  readonly boxGeo: BoxGeometry

  // Official Mukaab X brand materials
  readonly navyMatte: MeshStandardMaterial
  readonly navyStructural: MeshStandardMaterial
  readonly blueFacade: MeshStandardMaterial
  readonly blueGlass: MeshStandardMaterial
  readonly glassEnclosure: MeshStandardMaterial
  readonly whiteCeramic: MeshStandardMaterial
  readonly fogStone: MeshStandardMaterial
  readonly mintDeck: MeshStandardMaterial
  readonly greenAccent: MeshStandardMaterial
  readonly lightGreenEmissive: MeshStandardMaterial
  readonly lightGreenStrip: MeshStandardMaterial
  readonly foliageDark: MeshStandardMaterial
  readonly foliageLight: MeshStandardMaterial
  readonly whiteEmissive: MeshStandardMaterial

  // Realistic natural & industrial diorama materials
  readonly challengerRed: MeshStandardMaterial
  readonly darkCharcoal: MeshStandardMaterial
  readonly steelGray: MeshStandardMaterial
  readonly workshopFloor: MeshStandardMaterial
  readonly moltenGlow: MeshStandardMaterial
  readonly safetyYellow: MeshStandardMaterial
  readonly woodWarm: MeshStandardMaterial
  readonly trunkBrown: MeshStandardMaterial
  readonly rockSlate: MeshStandardMaterial
  readonly skinToneA: MeshStandardMaterial
  readonly skinToneB: MeshStandardMaterial
  readonly screenGlow: MeshStandardMaterial
  readonly paperWhite: MeshStandardMaterial
  readonly qamrahOrange: MeshStandardMaterial
  readonly qamrahOrangeDark: MeshStandardMaterial
  readonly qamrahOrangeLight: MeshStandardMaterial
  readonly qamrahCream: MeshStandardMaterial
  readonly qamrahGlass: MeshStandardMaterial
  readonly dispose: () => void
}

function createSmoothArchitecturalTexture(
  baseLevel: number,
  variance: number,
  repeatX: number,
  repeatY: number,
): CanvasTexture | null {
  if (typeof document === 'undefined') return null
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  ctx.fillStyle = `rgb(${baseLevel},${baseLevel},${baseLevel})`
  ctx.fillRect(0, 0, size, size)

  let seed = 1337
  const rand = () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }

  for (let i = 0; i < 360; i++) {
    const x = rand() * size
    const y = rand() * size
    const radius = 14 + rand() * 40
    const shade = Math.max(
      0,
      Math.min(255, Math.round(baseLevel + (rand() - 0.5) * variance)),
    )
    const grad = ctx.createRadialGradient(x, y, 0, x, y, radius)
    grad.addColorStop(0, `rgba(${shade},${shade},${shade},0.16)`)
    grad.addColorStop(1, `rgba(${shade},${shade},${shade},0)`)
    ctx.fillStyle = grad
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2)
  }

  const texture = new CanvasTexture(canvas)
  texture.wrapS = RepeatWrapping
  texture.wrapT = RepeatWrapping
  texture.repeat.set(repeatX, repeatY)
  texture.minFilter = LinearMipmapLinearFilter
  texture.magFilter = LinearFilter
  texture.anisotropy = 4
  texture.needsUpdate = true
  return texture
}

export function createBrandMaterials(): BrandMaterialSet {
  const boxGeo = new BoxGeometry(1, 1, 1)
  const textures: Texture[] = []
  const stoneRough = createSmoothArchitecturalTexture(196, 36, 6, 6)
  const ceramicRough = createSmoothArchitecturalTexture(152, 26, 3, 3)
  if (stoneRough) textures.push(stoneRough)
  if (ceramicRough) textures.push(ceramicRough)

  const navyMatte = new MeshStandardMaterial({
    color: new Color(BRAND_HEX.navy),
    roughness: 0.72,
    metalness: 0.14,
    roughnessMap: stoneRough ?? undefined,
  })

  const navyStructural = new MeshStandardMaterial({
    color: new Color(BRAND_HEX.navy),
    roughness: 0.48,
    metalness: 0.32,
  })

  const blueFacade = new MeshStandardMaterial({
    color: new Color(BRAND_HEX.blue),
    roughness: 0.42,
    metalness: 0.24,
    roughnessMap: ceramicRough ?? undefined,
  })

  const blueGlass = new MeshStandardMaterial({
    color: new Color(BRAND_HEX.blue),
    roughness: 0.14,
    metalness: 0.2,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  })

  // Crystal-clear architectural enclosure glass (no heavy multi-pass transmission cost)
  const glassEnclosure = new MeshStandardMaterial({
    color: new Color(BRAND_HEX.fog),
    roughness: 0.08,
    metalness: 0.25,
    transparent: true,
    opacity: 0.18,
    depthWrite: false,
  })

  const whiteCeramic = new MeshStandardMaterial({
    color: new Color(BRAND_HEX.white),
    roughness: 0.5,
    metalness: 0.04,
    roughnessMap: ceramicRough ?? undefined,
  })

  const fogStone = new MeshStandardMaterial({
    color: new Color(BRAND_HEX.fog),
    roughness: 0.76,
    metalness: 0.04,
    roughnessMap: stoneRough ?? undefined,
  })

  const mintDeck = new MeshStandardMaterial({
    color: new Color(BRAND_HEX.mint),
    roughness: 0.64,
    metalness: 0.05,
    roughnessMap: ceramicRough ?? undefined,
  })

  const greenAccent = new MeshStandardMaterial({
    color: new Color(BRAND_HEX.green),
    roughness: 0.42,
    metalness: 0.18,
  })

  const lightGreenEmissive = new MeshStandardMaterial({
    color: new Color(BRAND_HEX.lightGreen),
    emissive: new Color(BRAND_HEX.lightGreen),
    emissiveIntensity: 0.85,
    roughness: 0.25,
    metalness: 0.1,
  })

  const lightGreenStrip = new MeshStandardMaterial({
    color: new Color(BRAND_HEX.lightGreen),
    emissive: new Color(BRAND_HEX.green),
    emissiveIntensity: 0.65,
    roughness: 0.3,
    metalness: 0.12,
  })

  const foliageDark = new MeshStandardMaterial({
    color: new Color(BRAND_HEX.green),
    roughness: 0.8,
    metalness: 0.02,
  })

  const foliageLight = new MeshStandardMaterial({
    color: new Color(BRAND_HEX.lightGreen),
    roughness: 0.75,
    metalness: 0.02,
  })

  const whiteEmissive = new MeshStandardMaterial({
    color: new Color(BRAND_HEX.white),
    emissive: new Color(BRAND_HEX.fog),
    emissiveIntensity: 0.45,
    roughness: 0.3,
    metalness: 0.05,
  })

  // === Realistic & Industrial Diorama Materials ===
  const challengerRed = new MeshStandardMaterial({
    color: new Color('#C91E28'),
    roughness: 0.28,
    metalness: 0.42,
  })

  const darkCharcoal = new MeshStandardMaterial({
    color: new Color('#1D222B'),
    roughness: 0.75,
    metalness: 0.15,
  })

  const steelGray = new MeshStandardMaterial({
    color: new Color('#6E7B8B'),
    roughness: 0.42,
    metalness: 0.55,
  })

  const workshopFloor = new MeshStandardMaterial({
    color: new Color('#38414E'),
    roughness: 0.85,
    metalness: 0.08,
  })

  const moltenGlow = new MeshStandardMaterial({
    color: new Color('#FF6B1A'),
    emissive: new Color('#FF5500'),
    emissiveIntensity: 1.5,
    roughness: 0.3,
    metalness: 0.1,
  })

  const safetyYellow = new MeshStandardMaterial({
    color: new Color('#E5A91A'),
    roughness: 0.48,
    metalness: 0.12,
  })

  const woodWarm = new MeshStandardMaterial({
    color: new Color('#A67851'),
    roughness: 0.78,
    metalness: 0.02,
  })

  const trunkBrown = new MeshStandardMaterial({
    color: new Color('#6B4C35'),
    roughness: 0.88,
    metalness: 0.02,
  })

  const rockSlate = new MeshStandardMaterial({
    color: new Color('#6A7A8C'),
    roughness: 0.86,
    metalness: 0.05,
  })

  const skinToneA = new MeshStandardMaterial({
    color: new Color('#D9A47E'),
    roughness: 0.72,
    metalness: 0.02,
  })

  const skinToneB = new MeshStandardMaterial({
    color: new Color('#B9815C'),
    roughness: 0.72,
    metalness: 0.02,
  })

  const screenGlow = new MeshStandardMaterial({
    color: new Color('#38BDF8'),
    emissive: new Color('#1F4E8C'),
    emissiveIntensity: 0.9,
    roughness: 0.25,
    metalness: 0.1,
  })

  const paperWhite = new MeshStandardMaterial({
    color: new Color('#F7F9FC'),
    roughness: 0.85,
    metalness: 0.0,
  })

  // Qamrah Pioneer parent-company palette (exact #E77924 sampled from official logo)
  const qamrahOrange = new MeshStandardMaterial({
    color: new Color('#E77924'),
    roughness: 0.52,
    metalness: 0.08,
  })

  const qamrahOrangeDark = new MeshStandardMaterial({
    color: new Color('#B85610'),
    roughness: 0.58,
    metalness: 0.12,
  })

  const qamrahOrangeLight = new MeshStandardMaterial({
    color: new Color('#F6A864'),
    emissive: new Color('#E77924'),
    emissiveIntensity: 0.28,
    roughness: 0.4,
    metalness: 0.05,
  })

  const qamrahCream = new MeshStandardMaterial({
    color: new Color('#FFF7F0'),
    roughness: 0.66,
    metalness: 0.02,
  })

  const qamrahGlass = new MeshStandardMaterial({
    color: new Color('#FBE1C8'),
    transparent: true,
    opacity: 0.22,
    roughness: 0.12,
    metalness: 0.2,
    depthWrite: false,
  })

  const allMaterials = [
    navyMatte,
    navyStructural,
    blueFacade,
    blueGlass,
    glassEnclosure,
    whiteCeramic,
    fogStone,
    mintDeck,
    greenAccent,
    lightGreenEmissive,
    lightGreenStrip,
    foliageDark,
    foliageLight,
    whiteEmissive,
    challengerRed,
    darkCharcoal,
    steelGray,
    workshopFloor,
    moltenGlow,
    safetyYellow,
    woodWarm,
    trunkBrown,
    rockSlate,
    skinToneA,
    skinToneB,
    screenGlow,
    paperWhite,
    qamrahOrange,
    qamrahOrangeDark,
    qamrahOrangeLight,
    qamrahCream,
    qamrahGlass,
  ]

  return {
    boxGeo,
    navyMatte,
    navyStructural,
    blueFacade,
    blueGlass,
    glassEnclosure,
    whiteCeramic,
    fogStone,
    mintDeck,
    greenAccent,
    lightGreenEmissive,
    lightGreenStrip,
    foliageDark,
    foliageLight,
    whiteEmissive,
    challengerRed,
    darkCharcoal,
    steelGray,
    workshopFloor,
    moltenGlow,
    safetyYellow,
    woodWarm,
    trunkBrown,
    rockSlate,
    skinToneA,
    skinToneB,
    screenGlow,
    paperWhite,
    qamrahOrange,
    qamrahOrangeDark,
    qamrahOrangeLight,
    qamrahCream,
    qamrahGlass,
    dispose: () => {
      boxGeo.dispose()
      allMaterials.forEach((m) => m.dispose())
      textures.forEach((t) => t.dispose())
    },
  }
}
