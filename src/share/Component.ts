import LiciaComponent from 'licia/Component'
import { classPrefix, getPlatform } from './util'
import each from 'licia/each'
import extend from 'licia/extend'
import defaults from 'licia/defaults'
import remove from 'licia/remove'
import theme from 'licia/theme'
import startWith from 'licia/startWith'
import types from 'licia/types'

interface IOptions {
  compName: string
}

export interface IComponentOptions {
  theme?: string
}

export interface ISetupConfig {
  defaults?: any | (() => any)
  option?: types.PlainObj<(val: any, oldVal?: any) => void>
  events?: types.PlainObj<types.AnyFn>
}

export default class Component<
  Options extends IComponentOptions = any
> extends LiciaComponent {
  c: (name: string) => string
  private subComponents: Component[] = []
  private compName: string
  private theme = ''
  declare options: Required<Options>
  constructor(
    container: Element,
    { compName }: IOptions,
    { theme: t = 'light' }: IComponentOptions = {}
  ) {
    super(container)
    this.compName = compName
    this.c = classPrefix(compName)

    this.$container.addClass([
      `luna-${compName}`,
      this.c(`platform-${getPlatform()}`),
    ])

    this.on('changeOption', (name, val) => {
      if (name === 'theme' && val) {
        let t = val
        if (val === 'auto') {
          t = theme.get()
        }
        this.setTheme(t)
        each(this.subComponents, (component) =>
          component.setOption('theme', val)
        )
      }
    })

    theme.on('change', this.onThemeChange)

    this.setOption('theme', t)
  }
  /** Initialize options and bind events, theme is preserved. */
  setup(config: ISetupConfig = {}, options: Partial<Options> = {}) {
    super.setup(config, { theme: this.options.theme, ...options })
    return this
  }
  destroy() {
    this.destroySubComponents()
    const { $container } = this
    const classes = $container.attr('class')
    each(classes.split(/\s+/), (c) => {
      if (startWith(c, `luna-${this.compName}`)) {
        $container.rmClass(c)
      }
    })
    theme.off('change', this.onThemeChange)
    super.destroy()
  }
  addSubComponent(component: Component) {
    component.setOption('theme', this.options.theme)
    this.subComponents.push(component)
  }
  removeSubComponent(component: Component) {
    remove(this.subComponents, (com) => com === component)
  }
  destroySubComponents() {
    each(this.subComponents, (component) => component.destroy())
    this.subComponents = []
  }
  /** @deprecated Use setup instead. */
  protected initOptions(options: Options, defs: any = {}) {
    defaults(options, defs)
    extend(this.options, options)
  }
  find(selector: string) {
    return this.$container.find(this.c(selector))
  }
  private setTheme(theme: string) {
    const { c, $container } = this

    if (this.theme) {
      $container.rmClass(c(`theme-${this.theme}`))
    }

    $container.addClass(c(`theme-${theme}`))
    this.theme = theme
  }
  private onThemeChange = (t: string) => {
    if (this.options.theme === 'auto') {
      this.setTheme(t)
    }
  }
}
