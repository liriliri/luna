import $ from 'licia/$'
import h from 'licia/h'
import Component from '../share/Component'
import {
  Binding,
  appendBinding,
  appendColorBinding,
  removeBinding,
} from './Binding'
import { appendHtml } from './Html'
import {
  IBinding,
  IBindingHost,
  IBindingHostComponent,
  IBindingOptions,
  IFolder,
  IHtmlItem,
} from './types'
import { collectBindings, getComponentTheme } from './util'

/**
 * A folder of the param panel, folders can be nested.
 */
export default class ParamFolder
  extends Component
  implements IBindingHost, IFolder
{
  private parent: IBindingHost
  private bindings: Binding[] = []
  private folders: ParamFolder[] = []
  private $body: $.$
  private $folder: $.$
  private $title: $.$
  private opened = true

  constructor(parent: IBindingHost, title: string) {
    super(h('div'), { compName: 'param-panel' }, { theme: parent.getTheme() })

    this.parent = parent

    this.setup(
      {
        defaults: {
          title,
        },
        option: {
          title: this.onTitleOption.bind(this),
        },
      },
      {}
    )

    this.$folder = $(this.container)
    // a folder is a part of the panel, it is not a panel root
    this.$folder.rmClass('luna-param-panel')
    this.$folder.addClass(this.c('folder'))

    const header = h('div', { class: this.c('folder-header') })
    const titleElement = h('div', { class: this.c('folder-title') })
    const body = h('div', { class: this.c('folder-body') })

    this.$title = $(titleElement)
    this.$body = $(body)

    header.appendChild(titleElement)
    this.container.appendChild(header)
    this.container.appendChild(body)

    $(header).on('click', () => this.toggle())

    this.onTitleOption(this.options.title)
  }
  get title() {
    return this.options.title
  }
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
  addFolder(title: string): IFolder {
    return appendFolder(this, this.folders, this.$body, title)
  }
  addHtml(html: string | HTMLElement): IHtmlItem {
    return appendHtml(this, this.$body, html)
  }
  remove(binding: IBinding) {
    removeBinding(this, this.bindings, binding)
  }
  getBindings(): Binding[] {
    return collectBindings(this.bindings, this.folders)
  }
  open() {
    this.opened = true
    this.$folder.rmClass(this.c('closed'))
  }
  close() {
    this.opened = false
    this.$folder.addClass(this.c('closed'))
  }
  toggle() {
    if (this.opened) {
      this.close()
    } else {
      this.open()
    }
  }
  isOpen() {
    return this.opened
  }
  destroy() {
    this.$folder.remove()

    super.destroy()
  }
  getTheme() {
    return getComponentTheme(this.container, this.c('theme-dark'))
  }
  addListening(binding: IBinding) {
    this.parent.addListening(binding)
  }
  removeListening(binding: IBinding) {
    this.parent.removeListening(binding)
  }
  emit(event: string, ...args: any[]): this {
    super.emit(event, ...args)

    if (event === 'change' || event === 'changeFinish') {
      this.parent.emit(event, ...args)
    }

    return this
  }
  private onTitleOption(title: string) {
    if (!this.$title) {
      return
    }

    this.$title.text(title || '')
  }
}

/**
 * Add a folder to a host, the folder is appended to the body of the host.
 */
export function appendFolder(
  host: IBindingHostComponent,
  folders: ParamFolder[],
  body: $.$,
  title: string
): ParamFolder {
  const folder = new ParamFolder(host, title)

  folders.push(folder)
  body.append(folder.container)
  host.addSubComponent(folder)

  return folder
}
