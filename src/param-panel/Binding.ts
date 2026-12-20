import $ from 'licia/$'
import h from 'licia/h'
import map from 'licia/map'
import remove from 'licia/remove'
import isNaN from 'licia/isNaN'
import isFn from 'licia/isFn'
import isNum from 'licia/isNum'
import isBool from 'licia/isBool'
import isUndef from 'licia/isUndef'
import isStr from 'licia/isStr'
import toNum from 'licia/toNum'
import toStr from 'licia/toStr'
import ColorPicker from 'luna-color-picker'
import Component from '../share/Component'
import {
  IBinding,
  IBindingHost,
  IBindingHostComponent,
  IBindingOptions,
} from './types'
import {
  clampValue,
  formatValue,
  getComponentTheme,
  hasRange,
  positionPopup,
  resolveStep,
  toColor,
  toOptionMap,
} from './util'

/**
 * Base class of all the bindings.
 */
export abstract class Binding extends Component implements IBinding {
  object: any
  property: string
  control: HTMLElement
  labelElement: HTMLElement
  protected host: IBindingHost
  protected $control: $.$

  constructor(
    host: IBindingHost,
    object: any,
    property: string,
    options: IBindingOptions = {}
  ) {
    super(h('div'), { compName: 'param-panel' }, { theme: host.getTheme() })

    this.host = host
    this.object = object
    this.property = property

    this.setup(
      {
        defaults: {
          label: property,
          alpha: false,
        },
        option: {
          label: this.onLabelOption.bind(this),
          min: this.onControlOption.bind(this),
          max: this.onControlOption.bind(this),
          step: this.onControlOption.bind(this),
          options: this.onControlOption.bind(this),
        },
      },
      options
    )

    // a binding is a row of the panel, it is not a panel root
    this.$container.rmClass('luna-param-panel')
    this.$container.addClass(this.c('item'))

    this.control = h('div', { class: this.c('control') })
    this.$control = $(this.control)
    this.labelElement = this.createLabel()

    this.container.appendChild(this.labelElement)
    this.container.appendChild(this.control)
  }
  get label() {
    return this.options.label
  }
  getValue() {
    return this.object[this.property]
  }
  setValue(value: any) {
    const oldValue = this.getValue()

    this.object[this.property] = value
    this.updateDisplay()

    if (oldValue !== value) {
      this.host.emit('change', this.object, this.property, value)
    }
  }
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  updateDisplay() {}
  startListen(): this {
    this.host.addListening(this)

    return this
  }
  destroy() {
    this.host.removeListening(this)
    this.$container.remove()

    super.destroy()
  }
  getTheme() {
    return getComponentTheme(this.container, this.c('theme-dark'))
  }
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  protected onControlOption() {}
  protected emitFinish() {
    this.host.emit('changeFinish', this.object, this.property, this.getValue())
  }
  protected createLabel() {
    const label = h('div', { class: this.c('label') })
    label.textContent = this.label

    return label
  }
  protected onLabelOption(label: string) {
    if (!this.labelElement) {
      return
    }

    this.labelElement.textContent = label
  }
}

/**
 * Binding of a string property.
 */
export class TextBinding extends Binding {
  private $input: $.$

  constructor(
    host: IBindingHost,
    object: any,
    property: string,
    options: IBindingOptions = {}
  ) {
    super(host, object, property, options)

    const input = h('input', {
      class: this.c('text-input'),
      type: 'text',
    }) as HTMLInputElement

    input.value = this.valueToStr()

    this.$input = $(input)
    this.$input.on('input', () => this.setValue(input.value))
    this.$input.on('change', () => this.emitFinish())

    this.control.appendChild(input)
  }
  updateDisplay() {
    if (document.activeElement !== this.$input.get(0)) {
      this.$input.val(this.valueToStr())
    }
  }
  private valueToStr() {
    const value = this.getValue()

    return isUndef(value) || value === null ? '' : toStr(value)
  }
}

/**
 * Binding of a number property, a slider is used when both the min value
 * and the max value are given.
 */
export class NumberBinding extends Binding {
  private slider = false
  private $input: $.$
  private $value: $.$ | null = null

  constructor(
    host: IBindingHost,
    object: any,
    property: string,
    options: IBindingOptions = {}
  ) {
    super(host, object, property, options)

    this.slider = hasRange(this.options.min, this.options.max)
    this.render()
    this.updateDisplay()
  }
  setValue(value: any) {
    if (value === '' || value === null || isUndef(value)) {
      return
    }

    const val = toNum(value)

    if (isNaN(val)) {
      return
    }

    const { min, max } = this.options

    super.setValue(clampValue(val, min, max))
  }
  updateDisplay() {
    const value = toNum(this.getValue())

    if (document.activeElement !== this.$input.get(0)) {
      this.$input.val(toStr(value))
    }
    if (this.$value) {
      this.$value.text(formatValue(value, this.options.step))
    }
  }
  protected onControlOption() {
    this.slider = hasRange(this.options.min, this.options.max)
    this.render()
    this.updateDisplay()
  }
  private render() {
    const { min, max, step } = this.options

    this.$control.html('')
    this.$value = null

    if (this.slider) {
      const input = h('input', {
        class: this.c('range-input'),
        type: 'range',
        min: toStr(min),
        max: toStr(max),
        step: toStr(resolveStep(step, min, max)),
      }) as HTMLInputElement

      const value = h('div', { class: this.c('value') })

      this.$value = $(value)
      this.control.appendChild(value)

      this.$input = $(input)
      this.$input.on('input', () => this.setValue(input.value))
      this.$input.on('change', () => this.emitFinish())

      this.control.appendChild(input)
    } else {
      const input = h('input', {
        class: this.c('number-input'),
        type: 'number',
      }) as HTMLInputElement

      if (!isUndef(min)) {
        input.min = toStr(min)
      }
      if (!isUndef(max)) {
        input.max = toStr(max)
      }
      if (!isUndef(step)) {
        input.step = toStr(step)
      }

      this.$input = $(input)
      this.$input.on('input', () => this.setValue(input.value))
      this.$input.on('change', () => this.emitFinish())

      this.control.appendChild(input)
    }
  }
}

/**
 * Binding of a boolean property.
 */
export class BooleanBinding extends Binding {
  private $input: $.$

  constructor(
    host: IBindingHost,
    object: any,
    property: string,
    options: IBindingOptions = {}
  ) {
    super(host, object, property, options)

    const input = h('input', {
      class: this.c('checkbox'),
      type: 'checkbox',
    }) as HTMLInputElement

    input.checked = !!this.getValue()

    this.$input = $(input)
    this.$input.on('change', () => {
      this.setValue(input.checked)
      this.emitFinish()
    })

    this.control.appendChild(input)
  }
  updateDisplay() {
    ;(this.$input.get(0) as HTMLInputElement).checked = !!this.getValue()
  }
}

/**
 * Binding of a property with a limited set of values.
 */
export class SelectBinding extends Binding {
  private $select: $.$

  constructor(
    host: IBindingHost,
    object: any,
    property: string,
    options: IBindingOptions = {}
  ) {
    super(host, object, property, options)

    const select = h('select', {
      class: this.c('select-input'),
    }) as HTMLSelectElement

    this.$select = $(select)
    this.$select.on('change', () => {
      this.setValue(select.value)
      this.emitFinish()
    })

    const wrapper = h('div', { class: this.c('select') })
    wrapper.appendChild(select)
    this.control.appendChild(wrapper)

    this.render()
    this.updateDisplay()
  }
  updateDisplay() {
    this.$select.val(toStr(this.getValue()))
  }
  protected onControlOption() {
    this.render()
    this.updateDisplay()
  }
  private render() {
    const select = this.$select.get(0) as HTMLSelectElement
    const optionMap = toOptionMap(this.options.options)

    this.$select.html('')

    map(optionMap, (val: string, label: string) => {
      const option = h('option', { value: val })
      option.textContent = label
      select.appendChild(option)
    })

    select.value = toStr(this.getValue())
  }
}

/**
 * Binding of a function property, rendered as a button.
 */
export class FunctionBinding extends Binding {
  private $button: $.$

  constructor(
    host: IBindingHost,
    object: any,
    property: string,
    options: IBindingOptions = {}
  ) {
    super(host, object, property, options)

    this.container.removeChild(this.labelElement)

    const button = h('button', {
      class: this.c('button'),
      type: 'button',
    })

    button.textContent = this.label

    this.$button = $(button)
    this.$button.on('click', () => {
      const fn = this.getValue()
      if (isFn(fn)) {
        fn.call(this.object)
      }
    })

    this.control.appendChild(button)
  }
  protected onLabelOption(label: string) {
    super.onLabelOption(label)

    if (this.$button) {
      this.$button.text(label)
    }
  }
}

/**
 * Binding of a color property, the color is a css color string.
 */
export class ColorBinding extends Binding {
  private $swatch: $.$
  private picker: ColorPicker | null = null
  private popup: HTMLElement | null = null
  private onDocMouseDown: ((e: MouseEvent) => void) | null = null
  private onDocKeyDown: ((e: KeyboardEvent) => void) | null = null
  private onReposition: (() => void) | null = null

  constructor(
    host: IBindingHost,
    object: any,
    property: string,
    options: IBindingOptions = {}
  ) {
    super(host, object, property, options)

    const swatch = h('div', { class: this.c('swatch') })

    this.$swatch = $(swatch)
    this.$swatch.on('click', () => this.togglePopup())

    this.control.appendChild(swatch)

    this.updateDisplay()
  }
  updateDisplay() {
    const value = this.getValue()

    if (isStr(value)) {
      this.$swatch.css('background-color', value)
    }
    if (this.picker) {
      const color = this.picker.getColor()
      if (color !== value) {
        this.picker.setColor(value)
      }
    }
  }
  destroy() {
    this.closePopup()
    super.destroy()
  }
  private togglePopup() {
    if (this.popup) {
      this.closePopup()
    } else {
      this.openPopup()
    }
  }
  private openPopup() {
    const wrapper = h('div', { class: this.c('color-popup') })

    wrapper.classList.add(this.c(`theme-${this.getTheme()}`))

    const pickerEl = h('div')
    wrapper.appendChild(pickerEl)
    document.body.appendChild(wrapper)

    const picker = new ColorPicker(pickerEl, {
      color: toColor(this.getValue()),
      format: 'hex',
      alpha: !!this.options.alpha,
      theme: this.getTheme(),
    })

    picker.on('change', (color: string) => {
      if (color !== this.getValue()) {
        this.setValue(color)
      }
    })

    this.picker = picker
    this.popup = wrapper

    this.positionPopup()

    this.onDocMouseDown = (e: MouseEvent) => {
      if (!wrapper.contains(e.target as Node)) {
        this.closePopup()
      }
    }
    this.onDocKeyDown = (e: KeyboardEvent) => {
      if (e.keyCode === 27) {
        this.closePopup()
      }
    }
    this.onReposition = () => this.positionPopup()

    document.addEventListener('mousedown', this.onDocMouseDown)
    document.addEventListener('keydown', this.onDocKeyDown)
    window.addEventListener('resize', this.onReposition)
    window.addEventListener('scroll', this.onReposition, true)
  }
  private closePopup() {
    if (this.onDocMouseDown) {
      document.removeEventListener('mousedown', this.onDocMouseDown)
      this.onDocMouseDown = null
    }
    if (this.onDocKeyDown) {
      document.removeEventListener('keydown', this.onDocKeyDown)
      this.onDocKeyDown = null
    }
    if (this.onReposition) {
      window.removeEventListener('resize', this.onReposition)
      window.removeEventListener('scroll', this.onReposition, true)
      this.onReposition = null
    }
    if (this.picker) {
      this.picker.destroy()
      this.picker = null
    }
    if (this.popup) {
      if (this.popup.parentNode) {
        this.popup.parentNode.removeChild(this.popup)
      }
      this.popup = null
    }

    this.emitFinish()
  }
  private positionPopup() {
    const popup = this.popup

    if (popup) {
      positionPopup(this.$swatch.get(0) as HTMLElement, popup)
    }
  }
}

/**
 * Create a binding for an object property, the controller type is inferred
 * from the current value of the property.
 */
export function createBinding(
  host: IBindingHost,
  object: any,
  property: string,
  options: IBindingOptions = {}
): Binding {
  const value = object[property]

  if (options.options) {
    return new SelectBinding(host, object, property, options)
  }
  if (isFn(value)) {
    return new FunctionBinding(host, object, property, options)
  }
  if (isBool(value)) {
    return new BooleanBinding(host, object, property, options)
  }
  if (isNum(value)) {
    return new NumberBinding(host, object, property, options)
  }

  return new TextBinding(host, object, property, options)
}

/**
 * Create a color binding for an object property.
 */
export function createColorBinding(
  host: IBindingHost,
  object: any,
  property: string,
  options: IBindingOptions = {}
): ColorBinding {
  return new ColorBinding(host, object, property, options)
}

/**
 * Add a binding to a host, the binding is appended to the body of the host.
 */
export function appendBinding(
  host: IBindingHostComponent,
  bindings: Binding[],
  body: $.$,
  object: any,
  property: string,
  options: IBindingOptions = {}
): Binding {
  return attachBinding(
    host,
    bindings,
    body,
    createBinding(host, object, property, options)
  )
}

/**
 * Add a color binding to a host, the binding is appended to the body
 * of the host.
 */
export function appendColorBinding(
  host: IBindingHostComponent,
  bindings: Binding[],
  body: $.$,
  object: any,
  property: string,
  options: IBindingOptions = {}
): Binding {
  return attachBinding(
    host,
    bindings,
    body,
    createColorBinding(host, object, property, options)
  )
}

/**
 * Remove a binding from a host.
 */
export function removeBinding(
  host: IBindingHostComponent,
  bindings: Binding[],
  binding: IBinding
) {
  remove(bindings, (b) => b === binding)
  host.removeSubComponent(binding as Binding)
  binding.destroy()
}

function attachBinding(
  host: IBindingHostComponent,
  bindings: Binding[],
  body: $.$,
  binding: Binding
): Binding {
  bindings.push(binding)
  body.append(binding.container)
  host.addSubComponent(binding)

  return binding
}
