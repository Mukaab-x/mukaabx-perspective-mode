import { CanvasTexture, LinearFilter, SRGBColorSpace } from 'three'
import type { Direction } from '../../i18n/types'
import { BRAND_HEX } from '../constants'

export interface SignTextureOptions {
  readonly title: string
  readonly eyebrow?: string
  readonly direction: Direction
  readonly theme: 'navy' | 'white' | 'mint'
  readonly width?: number
  readonly height?: number
}

/**
 * Generates crisp, BiDi-safe architectural sign textures using the browser's
 * native HarfBuzz/BiDi text shaper and Readex Pro font so Arabic ligatures
 * and RTL word ordering render flawlessly in WebGL.
 */
export function createSignTexture({
  title,
  eyebrow,
  direction,
  theme,
  width = 1024,
  height = 360,
}: SignTextureOptions): CanvasTexture | null {
  if (typeof document === 'undefined') return null
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  const palette =
    theme === 'navy'
      ? {
          bg: BRAND_HEX.navy,
          border: BRAND_HEX.blue,
          accent: BRAND_HEX.lightGreen,
          eyebrow: BRAND_HEX.mint,
          title: BRAND_HEX.white,
        }
      : theme === 'mint'
        ? {
            bg: BRAND_HEX.mint,
            border: BRAND_HEX.green,
            accent: BRAND_HEX.green,
            eyebrow: BRAND_HEX.green,
            title: BRAND_HEX.navy,
          }
        : {
            bg: BRAND_HEX.white,
            border: BRAND_HEX.blue,
            accent: BRAND_HEX.green,
            eyebrow: BRAND_HEX.green,
            title: BRAND_HEX.navy,
          }

  // Background fill
  ctx.fillStyle = palette.bg
  ctx.fillRect(0, 0, width, height)

  // Hairline architectural border
  ctx.strokeStyle = palette.border
  ctx.lineWidth = 6
  ctx.strokeRect(3, 3, width - 6, height - 6)

  // Crisp green accent bar aligned cleanly at bottom edge
  ctx.fillStyle = palette.accent
  ctx.fillRect(0, height - 14, width, 14)

  // Small geometric cube emblem on the logical start side
  const isRtl = direction === 'rtl'
  const emblemSize = 42
  const emblemX = isRtl ? width - 72 : 72
  const emblemY = height / 2 - 8
  ctx.save()
  ctx.translate(emblemX, emblemY)
  ctx.rotate(Math.PI / 4)
  ctx.fillStyle = palette.accent
  ctx.fillRect(-emblemSize / 2, -emblemSize / 2, emblemSize, emblemSize)
  ctx.fillStyle = palette.bg
  const inner = 20
  ctx.fillRect(-inner / 2, -inner / 2, inner, inner)
  ctx.restore()

  // Configure native browser BiDi direction on canvas context
  ctx.direction = direction
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  const textCenterX = width / 2

  if (eyebrow) {
    ctx.fillStyle = palette.eyebrow
    ctx.font = '500 34px "Readex Pro", system-ui, sans-serif'
    ctx.fillText(eyebrow, textCenterX, height * 0.34, width - 220)

    ctx.fillStyle = palette.title
    ctx.font = '700 58px "Readex Pro", system-ui, sans-serif'
    ctx.fillText(title, textCenterX, height * 0.62, width - 220)
  } else {
    ctx.fillStyle = palette.title
    ctx.font = '700 66px "Readex Pro", system-ui, sans-serif'
    ctx.fillText(title, textCenterX, height * 0.49, width - 220)
  }

  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.minFilter = LinearFilter
  texture.magFilter = LinearFilter
  texture.anisotropy = 4
  texture.needsUpdate = true
  return texture
}
