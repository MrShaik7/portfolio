import { useMemo } from 'react'
import * as THREE from 'three'

interface LabelOptions {
  width?: number
  height?: number
  bg?: string
  fg?: string
  font?: string
  lines?: string[]
  border?: string
}

/**
 * Draws text to a canvas and returns it as a texture. Keeps the scene
 * fully self-contained (no font files fetched for 3D text).
 */
export function makeLabelTexture({
  width = 512,
  height = 128,
  bg = '#fffaf0',
  fg = '#2b2540',
  font = '600 44px Inter, system-ui, sans-serif',
  lines = [],
  border,
}: LabelOptions): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, width, height)
  if (border) {
    ctx.strokeStyle = border
    ctx.lineWidth = 12
    ctx.strokeRect(6, 6, width - 12, height - 12)
  }
  ctx.fillStyle = fg
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const lineH = height / (lines.length + 1)
  lines.forEach((line, i) => {
    ctx.font = i === 0 ? font : font.replace(/\d+px/, (m) => `${Math.round(parseInt(m) * 0.62)}px`)
    ctx.fillText(line, width / 2, lineH * (i + 1), width - 32)
  })
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

export function useLabelTexture(opts: LabelOptions) {
  const key = JSON.stringify(opts)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => makeLabelTexture(opts), [key])
}
