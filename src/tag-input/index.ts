import Component, { IComponentOptions } from '../share/Component'
import { exportCjs } from '../share/util'
import each from 'licia/each'
import h from 'licia/h'
import isEqual from 'licia/isEqual'

/** IOptions */
export interface IOptions extends IComponentOptions {
  /** Initial tags. A supplied input's comma-separated value is used by default. */
  value?: string[]
  /** Hint shown when there are no tags. */
  placeholder?: string
  /** Disable editing. */
  disabled?: boolean
}

const separator = /[,，\r\n]/

function normalize(tags: string[]) {
  const seen: Record<string, boolean> = Object.create(null)
  return tags
    .join(',')
    .split(separator)
    .map((tag) => tag.trim())
    .filter((tag) => {
      if (!tag || seen[tag]) return false
      seen[tag] = true
      return true
    })
}

/**
 * Enter tags with Enter or a comma. Paste comma-separated or multiline text
 * to add multiple tags. Backspace in an empty field removes the last tag.
 * Accepts a container or an attached text input. The original input stores
 * the comma-separated tags for form submission.
 *
 * @example
 * const tags = new LunaTagInput(container, { value: ['Luna', 'TypeScript'] })
 * tags.on('change', value => console.log(value))
 * tags.add('React')
 */
export default class TagInput extends Component<IOptions> {
  private input = document.createElement('input')
  private list = h('div')
  private source?: HTMLInputElement
  private hidden = false
  private disabled = false

  constructor(container: HTMLElement, options: IOptions = {}) {
    const source = container instanceof HTMLInputElement ? container : undefined
    const root = source ? h('div') : container
    super(root, { compName: 'tag-input' }, options)
    if (source) {
      this.source = source
      this.hidden = source.hidden
      this.disabled = source.disabled
      source.hidden = true
      source.parentNode?.insertBefore(root, source)
    }
    this.setup(
      {
        defaults: {
          value: source ? [source.value] : [],
          placeholder: source?.placeholder || '',
          disabled: this.disabled,
        },
        option: {
          value: this.updateValue,
          placeholder: this.updatePlaceholder,
          disabled: this.updateDisabled,
        },
        events: {
          click: this.focus,
          [`click ${this.c('.remove')}`]: this.onRemove,
          'keydown input': this.onKeyDown,
          'paste input': this.onPaste,
          'input input': this.onInput,
          'compositionend input': this.onInput,
        },
      },
      options
    )
    this.list.className = this.c('tags')
    this.input.className = this.c('input')
    root.appendChild(this.list)
    root.appendChild(this.input)
    this.updateDisabled(this.options.disabled)
    this.updateValue(this.options.value)
  }

  /** Return a copy of the tags. */
  getValue() {
    return this.options.value.slice()
  }
  /** Replace all tags. Empty and duplicate tags are ignored. */
  setValue(value: string[]) {
    this.setOption('value', value)
  }
  /** Add a tag. */
  add(tag: string) {
    this.setValue(this.options.value.concat(tag))
  }
  /** Remove a tag by its text. */
  remove(tag: string) {
    this.setValue(this.options.value.filter((item) => item !== tag))
  }
  /** Focus the text field. */
  focus = () => {
    this.input.focus()
  }
  destroy() {
    if (this.source) {
      this.source.hidden = this.hidden
      this.source.disabled = this.disabled
      this.container.remove()
    }
    super.destroy()
  }

  private updateValue = (value: string[], old?: string[]) => {
    this.options.value = normalize(value)
    if (isEqual(old, this.options.value)) return
    if (this.source) this.source.value = this.options.value.join(',')
    this.updatePlaceholder()
    this.render()
    if (old) this.emit('change', this.getValue())
  }
  private updatePlaceholder = () => {
    const { value, placeholder } = this.options
    this.input.placeholder = value.length ? '' : placeholder
    this.input.setAttribute(
      'aria-label',
      this.source?.getAttribute('aria-label') || placeholder || 'Tags'
    )
  }
  private updateDisabled = (disabled: boolean) => {
    this.input.disabled = disabled
    if (this.source) this.source.disabled = disabled
    each(this.list.querySelectorAll('button'), (button) => {
      button.disabled = disabled
    })
  }
  private render() {
    const { value, disabled } = this.options
    this.list.textContent = ''
    value.forEach((tag) => {
      const button = h(
        'button',
        {
          type: 'button',
          value: tag,
          class: this.c('remove'),
          'aria-label': 'Remove ' + tag,
        },
        h('span', { class: this.c('icon icon-close'), 'aria-hidden': 'true' })
      ) as HTMLButtonElement
      button.disabled = disabled
      this.list.appendChild(
        h('span', { class: this.c('tag') }, h('span', {}, tag), button)
      )
    })
  }
  private onRemove = ({ curTarget }: { curTarget: HTMLButtonElement }) => {
    if (!this.options.disabled) this.remove(curTarget.value)
  }
  private onKeyDown = ({ origEvent: e }: { origEvent: KeyboardEvent }) => {
    if (this.options.disabled || e.isComposing || e.keyCode === 229) return
    const { input } = this
    if (e.key === 'Enter' || separator.test(e.key)) {
      e.preventDefault()
      const tag = input.value
      input.value = ''
      this.add(tag)
    } else if (
      e.key === 'Backspace' &&
      !input.value &&
      this.options.value.length
    ) {
      e.preventDefault()
      this.setValue(this.options.value.slice(0, -1))
    }
  }
  private onInput = ({ origEvent: e }: { origEvent: InputEvent }) => {
    if (
      this.options.disabled ||
      e.isComposing ||
      !separator.test(this.input.value)
    )
      return
    const parts = this.input.value.split(separator)
    this.input.value = parts.pop()!
    this.setValue(this.options.value.concat(parts))
  }
  private onPaste = ({ origEvent: e }: { origEvent: ClipboardEvent }) => {
    const text = e.clipboardData?.getData('text/plain')
    if (this.options.disabled || !text || !separator.test(text)) return
    e.preventDefault()
    const { input } = this
    const tags =
      input.value.slice(0, input.selectionStart!) +
      text +
      input.value.slice(input.selectionEnd!)
    input.value = ''
    this.add(tags)
  }
}

if (typeof module !== 'undefined') {
  exportCjs(module, TagInput)
}
