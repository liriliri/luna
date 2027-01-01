import $ from 'licia/$'
import h from 'licia/h'
import Component from '../share/Component'
import { IBindingHost, IBindingHostComponent, IHtmlItem } from './types'

/**
 * A custom html block of the param panel.
 */
export default class ParamHtml extends Component implements IHtmlItem {
  constructor(host: IBindingHost, html: string | HTMLElement) {
    super(h('div'), { compName: 'param-panel' }, { theme: host.getTheme() })

    // an html block is a part of the panel, it is not a panel root
    this.$container.rmClass('luna-param-panel')
    this.$container.addClass(this.c('html'))
    this.$container.append(html)
  }
  destroy() {
    this.$container.remove()

    super.destroy()
  }
}

/**
 * Add a custom html block to a host, it is appended to the body of the host.
 */
export function appendHtml(
  host: IBindingHostComponent,
  body: $.$,
  html: string | HTMLElement
): ParamHtml {
  const item = new ParamHtml(host, html)

  body.append(item.container)
  host.addSubComponent(item)

  return item
}
