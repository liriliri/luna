import types from 'licia/types'
import type Component from '../share/Component'

/**
 * Options of a binding.
 */
export interface IBindingOptions {
  /** Label displayed in the panel, defaults to the property name. */
  label?: string
  /** Min value of a number binding. */
  min?: number
  /** Max value of a number binding. */
  max?: number
  /** Step of a number binding. */
  step?: number
  /** Options of a select binding, a map of label to value or a list of values. */
  options?: types.PlainObj<string> | string[]
  /** Whether the color binding supports the alpha channel. */
  alpha?: boolean
}

/**
 * A binding between an object property and a control.
 */
export interface IBinding {
  /** The bound object. */
  readonly object: any
  /** The bound property name. */
  readonly property: string
  /** Label displayed in the panel. */
  readonly label: string
  /** The root element of the binding. */
  readonly container: HTMLElement
  /** Get the current value of the bound property. */
  getValue(): any
  /** Set the value of the bound property. */
  setValue(value: any): void
  /** Refresh the control from the bound property. */
  updateDisplay(): void
  /** Watch the bound object and refresh the control when it changes. */
  startListen(): IBinding
  /** Set an option of the binding, the control is updated accordingly. */
  setOption(name: string, value: any): void
  /** Get an option of the binding. */
  getOption(name: string): any
  /** Remove the binding. */
  destroy(): void
}

/**
 * Host of the bindings, implemented by the param panel and the folders.
 */
export interface IBindingHost {
  /** Emit an event. */
  emit(event: string, ...args: any[]): void
  /** Current theme name, light or dark. */
  getTheme(): string
  /** Register a binding which watches its object. */
  addListening(binding: IBinding): void
  /** Unregister a binding which watches its object. */
  removeListening(binding: IBinding): void
}

/**
 * A host of the bindings which is a component itself, the param panel
 * or a folder.
 */
export interface IBindingHostComponent extends IBindingHost {
  /** Register a sub component. */
  addSubComponent(component: Component): void
  /** Unregister a sub component. */
  removeSubComponent(component: Component): void
}

/**
 * A custom html block of the param panel.
 */
export interface IHtmlItem {
  /** The root element of the html block. */
  readonly container: HTMLElement
  /** Remove the html block. */
  destroy(): void
}

/**
 * A folder of the param panel.
 */
export interface IFolder {
  /** Title of the folder. */
  readonly title: string
  /** The root element of the folder. */
  readonly container: HTMLElement
  /** Add a control bound to an object property. */
  add(object: any, property: string, options?: IBindingOptions): IBinding
  /** Add a color control bound to an object property. */
  addColor(object: any, property: string, options?: IBindingOptions): IBinding
  /** Add a sub folder. */
  addFolder(title: string): IFolder
  /** Add a custom html block. */
  addHtml(html: string | HTMLElement): IHtmlItem
  /** Remove a control from the folder. */
  remove(binding: IBinding): void
  /** Expand the folder. */
  open(): void
  /** Collapse the folder. */
  close(): void
  /** Toggle the folder. */
  toggle(): void
  /** Whether the folder is expanded. */
  isOpen(): boolean
  /** Set an option of the folder. */
  setOption(name: string, value: any): void
  /** Get an option of the folder. */
  getOption(name: string): any
  /** Destroy the folder and all its controls. */
  destroy(): void
}
