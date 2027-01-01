import $ from 'licia/$'
import each from 'licia/each'
import raf from 'licia/raf'
import remove from 'licia/remove'
import stripIndent from 'licia/stripIndent'
import Component, { IComponentOptions } from '../share/Component'
import { exportCjs } from '../share/util'
import {
  Binding,
  appendBinding,
  appendColorBinding,
  removeBinding,
} from './Binding'
import ParamFolder, { appendFolder } from './Folder'
import { appendHtml } from './Html'
import {
  IBinding,
  IBindingHost,
  IBindingOptions,
  IFolder,
  IHtmlItem,
} from './types'
import { collectBindings, getComponentTheme } from './util'

export {
  IBinding,
  IBindingHost,
  IBindingOptions,
  IFolder,
  IHtmlItem,
} from './types'

/** IOptions */
export interface IOptions extends IComponentOptions {
  /** Title of the panel. */
  title?: string
}

interface IMount {
  root: HTMLElement
  options: IOptions
  owned: boolean
  floating: boolean
}

/**
 * Parameter panel for tweaking object properties at runtime.
 *
 * The panel is either embedded into a specified element, or floats over
 * the page, attached to document.body.
 *
 * @example
 * // embed into a specified element
 * const panel = new LunaParamPanel(container, { title: 'Params' })
 * panel.add(params, 'speed', { min: 0, max: 100, step: 0.1 })
 *
 * // or float over the page, attached to document.body
 * const globalPanel = new LunaParamPanel({ title: 'Params' })
 * globalPanel.add(params, 'speed', { min: 0, max: 100, step: 0.1 })
 */
export default class ParamPanel
  extends Component<IOptions>
  implements IBindingHost
{
  private bindings: Binding[]
  private folders: ParamFolder[]
  private listeningBindings: IBinding[]
  private rafId: number | null
  private $body: $.$
  private $title: $.$ | null
  private owned: boolean

  constructor(container: HTMLElement, options?: IOptions)
  constructor(options?: IOptions)
  constructor(container?: HTMLElement | IOptions, options: IOptions = {}) {
    const mount = resolveMount(container, options)

    super(mount.root, { compName: 'param-panel' }, mount.options)

    this.bindings = []
    this.folders = []
    this.listeningBindings = []
    this.rafId = null
    this.owned = mount.owned

    this.setup(
      {
        defaults: {
          title: '',
        },
        option: {
          title: (title: string) => this.onTitleOption(title),
        },
        events: {},
      },
      mount.options
    )

    this.initTpl()

    this.$body = this.find('.body')
    this.$title = this.find('.title')

    if (mount.floating) {
      this.$container.addClass(this.c('global'))
    }

    this.onTitleOption(this.options.title)
  }
  /**
   * Add a control bound to an object property, the control type is inferred
   * from the value of the property.
   */
  add(object: any, property: string, options: IBindingOptions = {}): IBinding {
    return appendBinding(
      this,
      this.bindings,
      this.$body,
      object,
      property,
      options
    )
  }
  /** Add a color control bound to an object property. */
  addColor(
    object: any,
    property: string,
    options: IBindingOptions = {}
  ): IBinding {
    return appendColorBinding(
      this,
      this.bindings,
      this.$body,
      object,
      property,
      options
    )
  }
  /** Add a folder, folders can be nested. */
  addFolder(title: string): IFolder {
    return appendFolder(this, this.folders, this.$body, title)
  }
  /** Add a custom html block. */
  addHtml(html: string | HTMLElement): IHtmlItem {
    return appendHtml(this, this.$body, html)
  }
  /** Remove a control from the panel. */
  remove(binding: IBinding) {
    removeBinding(this, this.bindings, binding)
  }
  /**
   * Watch all the bound objects and refresh the controls when the properties
   * are changed by other code.
   */
  startListen() {
    each(collectBindings(this.bindings, this.folders), (binding) =>
      this.addListening(binding)
    )
  }
  /** Stop watching the bound objects. */
  stopListen() {
    each(this.listeningBindings.slice(), (binding) =>
      this.removeListening(binding)
    )
  }
  getTheme() {
    return getComponentTheme(this.container, this.c('theme-dark'))
  }
  addListening(binding: IBinding) {
    if (this.listeningBindings.indexOf(binding) < 0) {
      this.listeningBindings.push(binding)
    }
    this.startLoop()
  }
  removeListening(binding: IBinding) {
    remove(this.listeningBindings, (b) => b === binding)
    if (!this.listeningBindings.length) {
      this.stopLoop()
    }
  }
  destroy() {
    this.stopLoop()
    this.listeningBindings = []

    super.destroy()

    if (this.owned) {
      const parent = this.container.parentElement
      if (parent) {
        parent.removeChild(this.container)
      }
    }
  }
  private onTitleOption(title: string) {
    if (!this.$title) {
      return
    }

    this.$title.text(title || '')

    const header = this.find('.header')
    if (title) {
      header.rmClass(this.c('hidden'))
    } else {
      header.addClass(this.c('hidden'))
    }
  }
  private initTpl() {
    this.$container.html(
      this.c(stripIndent`
        <div class="header">
          <div class="title"></div>
        </div>
        <div class="body"></div>
      `)
    )
  }
  private startLoop() {
    if (this.rafId !== null) {
      return
    }

    const tick = () => {
      this.rafId = raf(tick)
      each(this.listeningBindings, (binding) => binding.updateDisplay())
    }

    this.rafId = raf(tick)
  }
  private stopLoop() {
    if (this.rafId !== null) {
      raf.cancel(this.rafId)
      this.rafId = null
    }
  }
}

function resolveMount(
  container?: HTMLElement | IOptions,
  options: IOptions = {}
): IMount {
  if (isElement(container)) {
    if (container === document.body || container === document.documentElement) {
      // never render into the page root, mount a child element instead
      const root = document.createElement('div')
      container.appendChild(root)

      return { root, options, owned: true, floating: false }
    }

    return { root: container, options, owned: false, floating: false }
  }

  const root = document.createElement('div')
  document.body.appendChild(root)

  return {
    root,
    options: { ...(container as IOptions), ...options },
    owned: true,
    floating: true,
  }
}

function isElement(value: any): value is HTMLElement {
  return !!value && typeof value === 'object' && value.nodeType === 1
}

if (typeof module !== 'undefined') {
  exportCjs(module, ParamPanel)
}
