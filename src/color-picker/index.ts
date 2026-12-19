import Component, { IComponentOptions } from '../share/Component'
import { eventClient, exportCjs } from '../share/util'
import $ from 'licia/$'
import clamp from 'licia/clamp'
import each from 'licia/each'
import h from 'licia/h'
import isNaN from 'licia/isNaN'
import ltrim from 'licia/ltrim'
import stripIndent from 'licia/stripIndent'
import pointerEvent from 'licia/pointerEvent'
import {
  ColorFormat,
  IColor,
  formatColor,
  formatHex,
  parseColor,
  toHsl,
  toRgb,
} from './util'

const $document = $(document as any)

const DEFAULT_COLOR = '#1a73e8'

interface IField {
  label: string
  value: string
}

/** IOptions */
export interface IOptions extends IComponentOptions {
  /** Initial color. */
  color?: string
  /**
   * Format of the color value fields, hex, rgba or hsla.
   */
  format?: 'hex' | 'rgba' | 'hsla'
  /** Whether to show the alpha slider and the alpha field. */
  alpha?: boolean
  /** Whether to disable the picker. */
  disabled?: boolean
}

/**
 * Color picker.
 *
 * @example
 * const colorPicker = new LunaColorPicker(container, { color: '#1a73e8' })
 * colorPicker.on('change', color => console.log(color))
 * colorPicker.setColor('rgba(0, 0, 0, 0.5)')
 */
export default class ColorPicker extends Component<IOptions> {
  private color: IColor = { h: 0, s: 0, v: 0, a: 1 }
  private $saturation: $.$
  private $saturationPointer: $.$
  private $previewColor: $.$
  private $hue: $.$
  private $huePointer: $.$
  private $alpha: $.$
  private $alphaGradient: $.$
  private $alphaPointer: $.$
  private $formatSelect: $.$
  private $inputs: $.$
  private inputs: HTMLInputElement[] = []
  private fields: IField[] = []
  private dragging = false

  constructor(container: HTMLElement, options: IOptions = {}) {
    super(container, { compName: 'color-picker' }, options)

    const downEvent = pointerEvent('down')

    this.setup(
      {
        defaults: {
          color: DEFAULT_COLOR,
          format: 'hex',
          alpha: true,
          disabled: false,
        },
        option: {
          color: this.onColorOption,
          format: this.onFieldsOption,
          alpha: this.onFieldsOption,
          disabled: this.onDisabledOption,
        },
        events: {
          [`change ${this.c('.format-select')}`]: this.onFormatChange,
          [`input ${this.c('.input')}`]: this.onFieldInput,
          [`keydown ${this.c('.saturation')}`]: this.onSaturationKeyDown,
          [`keydown ${this.c('.hue')}`]: this.onHueKeyDown,
          [`keydown ${this.c('.alpha')}`]: this.onAlphaKeyDown,
          [`${downEvent} ${this.c('.saturation')}`]: this.onSaturationDown,
          [`${downEvent} ${this.c('.hue')}`]: this.onHueDown,
          [`${downEvent} ${this.c('.alpha')}`]: this.onAlphaDown,
        },
      },
      options
    )

    this.initTpl()

    this.$saturation = this.find('.saturation')
    this.$saturationPointer = this.find('.saturation-pointer')
    this.$previewColor = this.find('.preview-color')
    this.$hue = this.find('.hue')
    this.$huePointer = this.find('.hue-pointer')
    this.$alpha = this.find('.alpha')
    this.$alphaGradient = this.find('.alpha-gradient')
    this.$alphaPointer = this.find('.alpha-pointer')
    this.$formatSelect = this.find('.format-select')
    this.$inputs = this.find('.inputs')

    const color = parseColor(this.options.color)
    this.color = color || parseColor(DEFAULT_COLOR)!
    this.options.color = this.getColor()

    this.renderFields()
    this.onDisabledOption(this.options.disabled)
    this.render()
  }
  /** Get the current color, formatted with the current format. */
  getColor() {
    return formatColor(this.color, this.options.format)
  }
  /** Set the current color, invalid colors are ignored. */
  setColor(color: string) {
    this.setOption('color', color)
  }
  /** Get the current format. */
  getFormat(): 'hex' | 'rgba' | 'hsla' {
    return this.options.format
  }
  /** Set the current format. */
  setFormat(format: 'hex' | 'rgba' | 'hsla') {
    this.setOption('format', format)
  }
  destroy() {
    this.unbindDrag()
    super.destroy()
  }

  private onColorOption = (val: string) => {
    const color = parseColor(val)
    if (!color) {
      this.options.color = this.getColor()
      return
    }
    this.updateColor(color)
  }
  private onFieldsOption = () => {
    this.renderFields()
    this.render()
  }
  private onDisabledOption = (disabled: boolean) => {
    if (disabled) {
      this.$container.addClass(this.c('disabled'))
    } else {
      this.$container.rmClass(this.c('disabled'))
    }
    each(this.inputs, (input) => {
      input.disabled = disabled
    })
    ;(this.$formatSelect.get(0) as HTMLSelectElement).disabled = disabled
  }
  private onFormatChange = ({ origEvent }: { origEvent: Event }) => {
    const format = (origEvent.target as HTMLSelectElement).value as ColorFormat
    this.setOption('format', format)
  }
  private onFieldInput = ({ origEvent }: { origEvent: Event }) => {
    const input = origEvent.target as HTMLInputElement
    if (this.inputs.indexOf(input) < 0) {
      return
    }
    this.applyFieldValue()
  }
  private applyFieldValue() {
    const { format } = this.options
    const values = this.inputs.map((input) => input.value.trim())
    const nums = values.map((val) => parseFloat(val))
    const alpha = nums.length > 3 ? nums[3] / 100 : 1

    let color: IColor | null = null
    if (format === 'hex') {
      color = parseColor('#' + ltrim(values[0], '#'))
    } else if (format === 'rgba') {
      const [r, g, b] = nums
      if (isNaN(r) || isNaN(g) || isNaN(b) || isNaN(alpha)) {
        return
      }
      color = parseColor(
        `rgba(${clamp(Math.round(r), 0, 255)}, ${clamp(
          Math.round(g),
          0,
          255
        )}, ${clamp(Math.round(b), 0, 255)}, ${clamp(alpha, 0, 1)})`
      )
    } else {
      const [hue, s, l] = nums
      if (isNaN(hue) || isNaN(s) || isNaN(l) || isNaN(alpha)) {
        return
      }
      color = parseColor(
        `hsla(${hue}, ${clamp(s, 0, 100)}%, ${clamp(l, 0, 100)}%, ${clamp(
          alpha,
          0,
          1
        )})`
      )
    }

    if (!color) {
      return
    }
    this.updateColor(color)
  }
  private updateColor(color: IColor) {
    if (!this.options.alpha) {
      color.a = 1
    }
    this.color = color
    const value = formatColor(color, this.options.format)
    this.options.color = value
    this.render()
    this.emit('change', value)
  }
  private onSaturationDown = (e: any) => {
    if (this.options.disabled) {
      return
    }
    this.dragTarget = 'saturation'
    this.onSaturationMove(e)
    this.bindDrag()
  }
  private onSaturationMove = (e: any) => {
    const evt = e.origEvent || e
    const rect = (
      this.$saturation.get(0) as HTMLElement
    ).getBoundingClientRect()
    const x = clamp((eventClient('x', evt) - rect.left) / rect.width, 0, 1)
    const y = clamp((eventClient('y', evt) - rect.top) / rect.height, 0, 1)

    this.updateColor({ ...this.color, s: x * 100, v: (1 - y) * 100 })
  }
  private onHueDown = (e: any) => {
    if (this.options.disabled) {
      return
    }
    this.dragTarget = 'hue'
    this.onHueMove(e)
    this.bindDrag()
  }
  private onHueMove = (e: any) => {
    const evt = e.origEvent || e
    const rect = (this.$hue.get(0) as HTMLElement).getBoundingClientRect()
    const x = clamp((eventClient('x', evt) - rect.left) / rect.width, 0, 1)

    this.updateColor({ ...this.color, h: x * 360 })
  }
  private onAlphaDown = (e: any) => {
    if (this.options.disabled) {
      return
    }
    this.dragTarget = 'alpha'
    this.onAlphaMove(e)
    this.bindDrag()
  }
  private onAlphaMove = (e: any) => {
    const evt = e.origEvent || e
    const rect = (this.$alpha.get(0) as HTMLElement).getBoundingClientRect()
    const x = clamp((eventClient('x', evt) - rect.left) / rect.width, 0, 1)

    this.updateColor({ ...this.color, a: x })
  }
  private bindDrag() {
    if (this.dragging) {
      return
    }
    this.dragging = true
    $document.on(pointerEvent('move'), this.onDocumentMove)
    $document.on(pointerEvent('up'), this.onDocumentUp)
  }
  private unbindDrag() {
    if (!this.dragging) {
      return
    }
    this.dragging = false
    $document.off(pointerEvent('move'), this.onDocumentMove)
    $document.off(pointerEvent('up'), this.onDocumentUp)
  }
  private onDocumentMove = (e: any) => {
    if (this.dragTarget === 'saturation') {
      this.onSaturationMove(e)
    } else if (this.dragTarget === 'hue') {
      this.onHueMove(e)
    } else if (this.dragTarget === 'alpha') {
      this.onAlphaMove(e)
    }
  }
  private onDocumentUp = () => {
    this.dragTarget = ''
    this.unbindDrag()
  }
  private dragTarget = ''
  private onSaturationKeyDown = ({
    origEvent,
  }: {
    origEvent: KeyboardEvent
  }) => {
    const { key } = origEvent
    let { s, v } = this.color
    switch (key) {
      case 'ArrowLeft':
        s -= 1
        break
      case 'ArrowRight':
        s += 1
        break
      case 'ArrowUp':
        v += 1
        break
      case 'ArrowDown':
        v -= 1
        break
      default:
        return
    }
    origEvent.preventDefault()
    this.updateColor({
      ...this.color,
      s: clamp(s, 0, 100),
      v: clamp(v, 0, 100),
    })
  }
  private onHueKeyDown = ({ origEvent }: { origEvent: KeyboardEvent }) => {
    const { key } = origEvent
    let { h } = this.color
    switch (key) {
      case 'ArrowLeft':
        h -= 1
        break
      case 'ArrowRight':
        h += 1
        break
      case 'ArrowUp':
        h += 1
        break
      case 'ArrowDown':
        h -= 1
        break
      default:
        return
    }
    origEvent.preventDefault()
    this.updateColor({ ...this.color, h: (h + 360) % 360 })
  }
  private onAlphaKeyDown = ({ origEvent }: { origEvent: KeyboardEvent }) => {
    const { key } = origEvent
    let { a } = this.color
    switch (key) {
      case 'ArrowLeft':
      case 'ArrowDown':
        a -= 0.01
        break
      case 'ArrowRight':
      case 'ArrowUp':
        a += 0.01
        break
      default:
        return
    }
    origEvent.preventDefault()
    this.updateColor({ ...this.color, a: clamp(a, 0, 1) })
  }
  private getFields(): IField[] {
    const { format, alpha } = this.options
    const color = this.color

    if (format === 'rgba') {
      const [r, g, b] = toRgb(color)
      const fields: IField[] = [
        { label: 'R', value: `${r}` },
        { label: 'G', value: `${g}` },
        { label: 'B', value: `${b}` },
      ]
      if (alpha) {
        fields.push({ label: 'A', value: `${Math.round(color.a * 100)}` })
      }
      return fields
    }

    if (format === 'hsla') {
      const [h, s, l] = toHsl(color)
      const fields: IField[] = [
        { label: 'H', value: `${h}` },
        { label: 'S', value: `${s}` },
        { label: 'L', value: `${l}` },
      ]
      if (alpha) {
        fields.push({ label: 'A', value: `${Math.round(color.a * 100)}` })
      }
      return fields
    }

    return [{ label: '', value: formatHex(color) }]
  }
  private renderFields() {
    const { disabled } = this.options
    const fields = (this.fields = this.getFields())

    this.$inputs.html('')
    this.inputs = []

    each(fields, (field) => {
      const input = h('input', {
        class: this.c('input'),
        type: 'text',
        spellcheck: 'false',
        autocomplete: 'off',
      }) as HTMLInputElement
      input.value = field.value
      input.disabled = disabled

      const fieldEl = h('div', { class: this.c('field') })
      if (field.label) {
        fieldEl.appendChild(h('span', { class: this.c('label') }, field.label))
      }
      fieldEl.appendChild(input)
      this.$inputs.append(fieldEl)

      this.inputs.push(input)
    })
  }
  private render() {
    const { h, s, v, a } = this.color
    const [r, g, b] = toRgb(this.color)
    const alpha = this.options.alpha ? a : 1

    this.$saturation.css('background-color', `hsl(${h}, 100%, 50%)`)
    this.$saturationPointer.css({
      left: `${s.toFixed(2)}%`,
      top: `${(100 - v).toFixed(2)}%`,
    })

    this.$previewColor.css(
      'background-color',
      `rgba(${r}, ${g}, ${b}, ${alpha})`
    )
    this.$huePointer.css('left', `${((h / 360) * 100).toFixed(2)}%`)
    this.$alphaPointer.css('left', `${(alpha * 100).toFixed(2)}%`)
    this.$alphaGradient.css(
      'background-image',
      `linear-gradient(to right, rgba(${r}, ${g}, ${b}, 0), rgba(${r}, ${g}, ${b}, 1))`
    )

    if (this.options.alpha) {
      this.$alpha.rmClass(this.c('hidden'))
    } else {
      this.$alpha.addClass(this.c('hidden'))
    }

    this.$formatSelect.val(this.options.format)

    each(this.inputs, (input, idx) => {
      const field = this.fields[idx]
      if (!field) {
        return
      }
      if (document.activeElement === input) {
        return
      }
      input.value = field.value
    })
  }
  private initTpl() {
    this.$container.html(
      this.c(stripIndent`
        <div class="saturation" tabindex="0">
          <div class="saturation-white"></div>
          <div class="saturation-black"></div>
          <div class="saturation-pointer"></div>
        </div>
        <div class="body">
          <div class="controls">
            <div class="preview">
              <div class="preview-color"></div>
            </div>
            <div class="sliders">
              <div class="hue" tabindex="0">
                <div class="hue-pointer"></div>
              </div>
              <div class="alpha" tabindex="0">
                <div class="alpha-gradient"></div>
                <div class="alpha-pointer"></div>
              </div>
            </div>
          </div>
          <div class="fields">
            <div class="inputs"></div>
            <div class="format">
              <select class="format-select">
                <option value="hex">HEX</option>
                <option value="rgba">RGBA</option>
                <option value="hsla">HSLA</option>
              </select>
            </div>
          </div>
        </div>
      `)
    )
  }
}

if (typeof module !== 'undefined') {
  exportCjs(module, ColorPicker)
}
