import each from 'licia/each'
import clamp from 'licia/clamp'
import isArr from 'licia/isArr'
import isStr from 'licia/isStr'
import isUndef from 'licia/isUndef'
import map from 'licia/map'
import toStr from 'licia/toStr'
import types from 'licia/types'
import type { Binding } from './Binding'

/**
 * Collect the bindings of a host and of all its nested folders.
 */
export function collectBindings(
  bindings: Binding[],
  folders: { getBindings(): Binding[] }[]
): Binding[] {
  const result = bindings.slice()

  each(folders, (folder) => {
    result.push(...folder.getBindings())
  })

  return result
}

/** Format a number with the decimals of the step. */
export function formatValue(value: number, step?: number): string {
  if (isUndef(step)) {
    return toStr(value)
  }

  const str = toStr(step)
  const index = str.indexOf('.')
  const decimals = index < 0 ? 0 : str.length - index - 1

  return value.toFixed(decimals)
}

/** Clamp a value into the range of the min value and the max value. */
export function clampValue(value: number, min?: number, max?: number): number {
  return clamp(
    value,
    isUndef(min) ? -Infinity : min,
    isUndef(max) ? Infinity : max
  )
}

/** Whether a number binding is rendered as a slider. */
export function hasRange(min?: number, max?: number): boolean {
  return !isUndef(min) && !isUndef(max)
}

/** The step of a number binding, it is derived from the range by default. */
export function resolveStep(step?: number, min?: number, max?: number): number {
  return step || (max! - min!) / 100
}

/** Convert the options of a select binding to a map of label to value. */
export function toOptionMap(
  options?: types.PlainObj<string> | string[]
): types.PlainObj<string> {
  const optionMap: types.PlainObj<string> = {}

  if (!options) {
    return optionMap
  }

  if (isArr(options)) {
    map(options as string[], (val: string) => {
      optionMap[val] = val
    })
  } else {
    map(options as types.PlainObj<string>, (val: string, label: string) => {
      optionMap[label] = val
    })
  }

  return optionMap
}

/** The color of a color binding, black is used when the value is invalid. */
export function toColor(value: any): string {
  return isStr(value) ? value : '#000000'
}

/** Place the color popup below the swatch, it never leaves the viewport. */
export function positionPopup(swatch: HTMLElement, popup: HTMLElement) {
  const rect = swatch.getBoundingClientRect()
  const popupRect = popup.getBoundingClientRect()
  const viewLeft = 8
  const viewRight = window.innerWidth - 8

  let left = rect.left
  if (left + popupRect.width > viewRight) {
    left = viewRight - popupRect.width
  }
  if (left < viewLeft) {
    left = viewLeft
  }

  popup.style.left = `${left}px`
  popup.style.top = `${rect.bottom + 4}px`
}

/** The theme of a component element, light or dark. */
export function getComponentTheme(
  container: HTMLElement,
  darkClass: string
): 'light' | 'dark' {
  return container.classList.contains(darkClass) ? 'dark' : 'light'
}
