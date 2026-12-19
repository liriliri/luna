import trim from 'licia/trim'
import clamp from 'licia/clamp'
import endWith from 'licia/endWith'
import has from 'licia/has'
import hex from 'licia/hex'
import hslToRgb from 'licia/hslToRgb'
import isNaN from 'licia/isNaN'
import rgbToHsl from 'licia/rgbToHsl'

/**
 * Format of the color value.
 *
 * * hex: #1a73e8
 * * rgba: rgba(26, 115, 232, 1)
 * * hsla: hsla(210, 77%, 51%, 1)
 */
export type ColorFormat =
  /** Hex color, e.g. #1a73e8. */
  | 'hex'
  /** Rgba color, e.g. rgba(26, 115, 232, 1). */
  | 'rgba'
  /** Hsla color, e.g. hsla(210, 77%, 51%, 1). */
  | 'hsla'

/**
 * A parsed color.
 *
 * Hue is in degrees, saturation and value are percentages, alpha is a
 * number between 0 and 1.
 */
export interface IColor {
  /** Hue in degrees. */
  h: number
  /** Saturation in percent. */
  s: number
  /** Value in percent. */
  v: number
  /** Alpha, a number between 0 and 1. */
  a: number
}

const NAMED_COLORS: Record<string, string> = {
  aliceblue: 'f0f8ff',
  antiquewhite: 'faebd7',
  aqua: '00ffff',
  aquamarine: '7fffd4',
  azure: 'f0ffff',
  beige: 'f5f5dc',
  bisque: 'ffe4c4',
  black: '000000',
  blanchedalmond: 'ffebcd',
  blue: '0000ff',
  blueviolet: '8a2be2',
  brown: 'a52a2a',
  burlywood: 'deb887',
  cadetblue: '5f9ea0',
  chartreuse: '7fff00',
  chocolate: 'd2691e',
  coral: 'ff7f50',
  cornflowerblue: '6495ed',
  cornsilk: 'fff8dc',
  crimson: 'dc143c',
  cyan: '00ffff',
  darkblue: '00008b',
  darkcyan: '008b8b',
  darkgoldenrod: 'b8860b',
  darkgray: 'a9a9a9',
  darkgreen: '006400',
  darkgrey: 'a9a9a9',
  darkkhaki: 'bdb76b',
  darkmagenta: '8b008b',
  darkolivegreen: '556b2f',
  darkorange: 'ff8c00',
  darkorchid: '9932cc',
  darkred: '8b0000',
  darksalmon: 'e9967a',
  darkseagreen: '8fbc8f',
  darkslateblue: '483d8b',
  darkslategray: '2f4f4f',
  darkslategrey: '2f4f4f',
  darkturquoise: '00ced1',
  darkviolet: '9400d3',
  deeppink: 'ff1493',
  deepskyblue: '00bfff',
  dimgray: '696969',
  dimgrey: '696969',
  dodgerblue: '1e90ff',
  firebrick: 'b22222',
  floralwhite: 'fffaf0',
  forestgreen: '228b22',
  fuchsia: 'ff00ff',
  gainsboro: 'dcdcdc',
  ghostwhite: 'f8f8ff',
  gold: 'ffd700',
  goldenrod: 'daa520',
  gray: '808080',
  green: '008000',
  greenyellow: 'adff2f',
  grey: '808080',
  honeydew: 'f0fff0',
  hotpink: 'ff69b4',
  indianred: 'cd5c5c',
  indigo: '4b0082',
  ivory: 'fffff0',
  khaki: 'f0e68c',
  lavender: 'e6e6fa',
  lavenderblush: 'fff0f5',
  lawngreen: '7cfc00',
  lemonchiffon: 'fffacd',
  lightblue: 'add8e6',
  lightcoral: 'f08080',
  lightcyan: 'e0ffff',
  lightgoldenrodyellow: 'fafad2',
  lightgray: 'd3d3d3',
  lightgreen: '90ee90',
  lightgrey: 'd3d3d3',
  lightpink: 'ffb6c1',
  lightsalmon: 'ffa07a',
  lightseagreen: '20b2aa',
  lightskyblue: '87cefa',
  lightslategray: '778899',
  lightslategrey: '778899',
  lightsteelblue: 'b0c4de',
  lightyellow: 'ffffe0',
  lime: '00ff00',
  limegreen: '32cd32',
  linen: 'faf0e6',
  magenta: 'ff00ff',
  maroon: '800000',
  mediumaquamarine: '66cdaa',
  mediumblue: '0000cd',
  mediumorchid: 'ba55d3',
  mediumpurple: '9370db',
  mediumseagreen: '3cb371',
  mediumslateblue: '7b68ee',
  mediumspringgreen: '00fa9a',
  mediumturquoise: '48d1cc',
  mediumvioletred: 'c71585',
  midnightblue: '191970',
  mintcream: 'f5fffa',
  mistyrose: 'ffe4e1',
  moccasin: 'ffe4b5',
  navajowhite: 'ffdead',
  navy: '000080',
  oldlace: 'fdf5e6',
  olive: '808000',
  olivedrab: '6b8e23',
  orange: 'ffa500',
  orangered: 'ff4500',
  orchid: 'da70d6',
  palegoldenrod: 'eee8aa',
  palegreen: '98fb98',
  paleturquoise: 'afeeee',
  palevioletred: 'db7093',
  papayawhip: 'ffefd5',
  peachpuff: 'ffdab9',
  peru: 'cd853f',
  pink: 'ffc0cb',
  plum: 'dda0dd',
  powderblue: 'b0e0e6',
  purple: '800080',
  rebeccapurple: '663399',
  red: 'ff0000',
  rosybrown: 'bc8f8f',
  royalblue: '4169e1',
  saddlebrown: '8b4513',
  salmon: 'fa8072',
  sandybrown: 'f4a460',
  seagreen: '2e8b57',
  seashell: 'fff5ee',
  sienna: 'a0522d',
  silver: 'c0c0c0',
  skyblue: '87ceeb',
  slateblue: '6a5acd',
  slategray: '708090',
  slategrey: '708090',
  snow: 'fffafa',
  springgreen: '00ff7f',
  steelblue: '4682b4',
  tan: 'd2b48c',
  teal: '008080',
  thistle: 'd8bfd8',
  tomato: 'ff6347',
  turquoise: '40e0d0',
  violet: 'ee82ee',
  wheat: 'f5deb3',
  white: 'ffffff',
  whitesmoke: 'f5f5f5',
  yellow: 'ffff00',
  yellowgreen: '9acd32',
}

const HEX_RE = /^#?([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/
const RGB_RE = /^rgba?\(([^)]*)\)$/
const HSL_RE = /^hsla?\(([^)]*)\)$/

/** Convert rgb to hsv, hue in degrees, saturation and value in percent. */
function rgbToHsv(r: number, g: number, b: number): [number, number, number] {
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const delta = max - min

  let h = 0
  if (delta !== 0) {
    if (max === r) {
      h = ((g - b) / delta) % 6
    } else if (max === g) {
      h = (b - r) / delta + 2
    } else {
      h = (r - g) / delta + 4
    }
    h *= 60
    if (h < 0) {
      h += 360
    }
  }

  const s = max === 0 ? 0 : (delta / max) * 100
  const v = (max / 255) * 100

  return [h, s, v]
}

/** Convert hsv to rgb, hue in degrees, saturation and value in percent. */
function hsvToRgb(h: number, s: number, v: number): [number, number, number] {
  const saturation = s / 100
  const value = v / 100

  const c = value * saturation
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1))
  const m = value - c

  const p = h / 60
  let rgb: number[]
  if (p < 1) {
    rgb = [c, x, 0]
  } else if (p < 2) {
    rgb = [x, c, 0]
  } else if (p < 3) {
    rgb = [0, c, x]
  } else if (p < 4) {
    rgb = [0, x, c]
  } else if (p < 5) {
    rgb = [x, 0, c]
  } else {
    rgb = [c, 0, x]
  }

  return [
    Math.round((rgb[0] + m) * 255),
    Math.round((rgb[1] + m) * 255),
    Math.round((rgb[2] + m) * 255),
  ]
}

function fromRgb(r: number, g: number, b: number, a: number): IColor {
  const [h, s, v] = rgbToHsv(r, g, b)

  return { h, s, v, a }
}

/** Convert a color to rgb. */
export function toRgb(color: IColor): [number, number, number] {
  return hsvToRgb(color.h, color.s, color.v)
}

/** Convert a color to hsl, hue in degrees, saturation and lightness in percent. */
export function toHsl(color: IColor): [number, number, number] {
  const [r, g, b] = toRgb(color)
  const [h, s, l] = rgbToHsl([r, g, b])

  return [h, s, l]
}

/** Format a color as a hex string, alpha is appended when it is not opaque. */
export function formatHex(color: IColor): string {
  const [r, g, b] = toRgb(color)
  const bytes = color.a < 1 ? [r, g, b, Math.round(color.a * 255)] : [r, g, b]

  return `#${hex.encode(bytes)}`
}

function formatAlpha(alpha: number): string {
  return `${Math.round(alpha * 100) / 100}`
}

/** Format a color in the given format. */
export function formatColor(color: IColor, format: ColorFormat): string {
  switch (format) {
    case 'rgba': {
      const [r, g, b] = toRgb(color)
      return `rgba(${r}, ${g}, ${b}, ${formatAlpha(color.a)})`
    }
    case 'hsla': {
      const [h, s, l] = toHsl(color)
      return `hsla(${h}, ${s}%, ${l}%, ${formatAlpha(color.a)})`
    }
    default:
      return formatHex(color)
  }
}

function parseHex(str: string): IColor | null {
  let r = 0
  let g = 0
  let b = 0
  let a = 1

  if (str.length === 3 || str.length === 4) {
    r = parseInt(str.charAt(0) + str.charAt(0), 16)
    g = parseInt(str.charAt(1) + str.charAt(1), 16)
    b = parseInt(str.charAt(2) + str.charAt(2), 16)
    if (str.length === 4) {
      a = parseInt(str.charAt(3) + str.charAt(3), 16) / 255
    }
  } else if (str.length === 6 || str.length === 8) {
    r = parseInt(str.slice(0, 2), 16)
    g = parseInt(str.slice(2, 4), 16)
    b = parseInt(str.slice(4, 6), 16)
    if (str.length === 8) {
      a = parseInt(str.slice(6, 8), 16) / 255
    }
  } else {
    return null
  }

  if (isNaN(r) || isNaN(g) || isNaN(b) || isNaN(a)) {
    return null
  }

  return fromRgb(r, g, b, a)
}

function parseNumber(str: string, scale: number): number | null {
  const num = parseFloat(str)
  if (isNaN(num)) {
    return null
  }

  return endWith(str, '%') ? (num / 100) * scale : num
}

function parseRgbChannel(str: string): number | null {
  const num = parseNumber(str, 255)

  return num === null ? null : clamp(Math.round(num), 0, 255)
}

function parseAlpha(str: string): number | null {
  const num = parseNumber(str, 1)

  return num === null ? null : clamp(num, 0, 1)
}

function splitValues(str: string): string[] {
  return str.split(/[\s,/]+/).filter((val) => val !== '')
}

function parseRgb(str: string): IColor | null {
  const values = splitValues(str)
  if (values.length < 3) {
    return null
  }

  const r = parseRgbChannel(values[0])
  const g = parseRgbChannel(values[1])
  const b = parseRgbChannel(values[2])
  if (r === null || g === null || b === null) {
    return null
  }

  const a = values.length > 3 ? parseAlpha(values[3]) : 1
  if (a === null) {
    return null
  }

  return fromRgb(r, g, b, a)
}

function parseHsl(str: string): IColor | null {
  const values = splitValues(str)
  if (values.length < 3) {
    return null
  }

  const h = parseFloat(values[0])
  const s = parseFloat(values[1])
  const l = parseFloat(values[2])
  if (isNaN(h) || isNaN(s) || isNaN(l)) {
    return null
  }

  const a = values.length > 3 ? parseAlpha(values[3]) : 1
  if (a === null) {
    return null
  }

  const hue = ((h % 360) + 360) % 360
  const [r, g, b] = hslToRgb([hue, clamp(s, 0, 100), clamp(l, 0, 100)])

  return fromRgb(r, g, b, a)
}

/**
 * Parse a color string, hex, rgb, rgba, hsl, hsla and css color names are
 * supported. Null is returned when the string is not a valid color.
 */
export function parseColor(colorStr: string): IColor | null {
  if (!colorStr || typeof colorStr !== 'string') {
    return null
  }

  const str = trim(colorStr).toLowerCase()
  if (!str) {
    return null
  }

  if (str === 'transparent') {
    return { h: 0, s: 0, v: 0, a: 0 }
  }

  if (has(NAMED_COLORS, str)) {
    return parseHex(NAMED_COLORS[str])
  }

  const hexMatch = str.match(HEX_RE)
  if (hexMatch) {
    return parseHex(hexMatch[1])
  }

  const rgbMatch = str.match(RGB_RE)
  if (rgbMatch) {
    return parseRgb(rgbMatch[1])
  }

  const hslMatch = str.match(HSL_RE)
  if (hslMatch) {
    return parseHsl(hslMatch[1])
  }

  return null
}
