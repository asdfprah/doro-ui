export interface Oklch {
  l: number
  c: number
  h: number
  alpha: number
}

export type LinearRgb = [number, number, number]

/**
 * Parses a hexadecimal CSS color (`#rgb`, `#rgba`, `#rrggbb` or `#rrggbbaa`).
 * @param {string} hex Color with its leading `#`.
 * @returns {Oklch} Color in OKLCH.
 * @throws {Error} When the notation is invalid.
 */
export function hexToOklch(hex: string): Oklch {
  const digits = hex.slice(1)
  if (!/^([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(digits)) {
    throw new Error(`Invalid hex color "${hex}"`)
  }
  const full = digits.length <= 4 ? [...digits].map((digit) => digit + digit).join('') : digits
  const channels = [0, 2, 4, 6].map(
    (index) => Number.parseInt(full.slice(index, index + 2) || 'ff', 16) / 255,
  )
  const [r = 0, g = 0, b = 0, alpha = 1] = channels
  return { ...linearRgbToOklch([srgbToLinear(r), srgbToLinear(g), srgbToLinear(b)]), alpha }
}

/**
 * Converts linear sRGB to OKLCH.
 * @param {LinearRgb} rgb Linear red, green and blue between 0 and 1.
 * @returns {Oklch} Opaque color in OKLCH, with hue in degrees.
 */
export function linearRgbToOklch([r, g, b]: LinearRgb): Oklch {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const lightness = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const bAxis = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  const chroma = Math.hypot(a, bAxis)
  const hue = chroma < 1e-7 ? 0 : ((Math.atan2(bAxis, a) * 180) / Math.PI + 360) % 360
  return { l: lightness, c: chroma, h: hue, alpha: 1 }
}

/**
 * Converts OKLCH to linear sRGB, clipping colors outside the sRGB gamut.
 * @param {Oklch} color Color in OKLCH.
 * @returns {LinearRgb} Linear red, green and blue between 0 and 1.
 */
export function oklchToLinearRgb(color: Oklch): LinearRgb {
  const hue = (color.h * Math.PI) / 180
  const a = color.c * Math.cos(hue)
  const b = color.c * Math.sin(hue)
  const l = (color.l + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (color.l - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (color.l - 0.0894841775 * a - 1.291485548 * b) ** 3
  const rgb = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ]
  return rgb.map((channel) => Math.min(1, Math.max(0, channel))) as LinearRgb
}

/**
 * Computes the WCAG relative luminance of a color.
 * @param {Oklch} color Color in OKLCH.
 * @returns {number} Relative luminance between 0 and 1.
 */
export function relativeLuminance(color: Oklch): number {
  const [r, g, b] = oklchToLinearRgb(color)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/**
 * Computes the WCAG contrast ratio between two colors.
 * @param {Oklch} first One color.
 * @param {Oklch} second The other color.
 * @returns {number} Contrast ratio between 1 and 21.
 */
export function contrastRatio(first: Oklch, second: Oklch): number {
  const [lighter = 0, darker = 0] = [relativeLuminance(first), relativeLuminance(second)].sort(
    (x, y) => y - x,
  )
  return (lighter + 0.05) / (darker + 0.05)
}

/**
 * Measures how different two colors look, as the euclidean distance in OKLab.
 * @param {Oklch} first One color.
 * @param {Oklch} second The other color.
 * @returns {number} Distance; below 0.02 is hard to notice.
 */
export function deltaE(first: Oklch, second: Oklch): number {
  const [l1, a1, b1] = toOklab(first)
  const [l2, a2, b2] = toOklab(second)
  return Math.hypot(l1 - l2, a1 - a2, b1 - b2)
}

/**
 * Converts OKLCH to OKLab coordinates.
 * @param {Oklch} color Color in OKLCH.
 * @returns {[number, number, number]} Lightness, a and b axes.
 */
function toOklab(color: Oklch): [number, number, number] {
  const hue = (color.h * Math.PI) / 180
  return [color.l, color.c * Math.cos(hue), color.c * Math.sin(hue)]
}

/**
 * Converts a gamma-encoded sRGB channel to linear light.
 * @param {number} channel Channel between 0 and 1.
 * @returns {number} Linear channel between 0 and 1.
 */
function srgbToLinear(channel: number): number {
  return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
}
