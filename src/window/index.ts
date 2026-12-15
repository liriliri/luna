import Component, { IComponentOptions } from '../share/Component'
import h from 'licia/h'
import stripIndent from 'licia/stripIndent'
import $ from 'licia/$'
import isUrl from 'licia/isUrl'
import isStr from 'licia/isStr'
import uuid from 'licia/uuid'
import types from 'licia/types'
import each from 'licia/each'
import max from 'licia/max'
import isNum from 'licia/isNum'
import isEmpty from 'licia/isEmpty'
import pointerEvent from 'licia/pointerEvent'
import { eventClient, exportCjs } from '../share/util'

const $document = $(document as any)

/** IOptions */
export interface IOptions extends IComponentOptions {
  /** Width of the window. */
  width?: number
  /** Height of the window. */
  height?: number
  /** Offset to the left of the viewport. */
  x?: number
  /** Offset to the top of the viewport. */
  y?: number
  /** Title of the window. */
  title?: string
  /** Content to display, url is supported. */
  content?: string | HTMLElement
  /** Minimum width of the window. */
  minWidth?: number
  /** Minimum height of the window. */
  minHeight?: number
}

const MIN_WIDTH = 200
const MIN_HEIGHT = 150

let index = 0
const windows: types.PlainObj<Window> = {}

/**
 * HTML5 window manager.
 *
 * @example
 * const win = new LunaWindow({
 *   title: 'Window Title',
 *   x: 50,
 *   y: 50,
 *   width: 800,
 *   height: 600,
 *   content: 'This is the content.'
 * })
 * win.show()
 */
export default class Window extends Component<IOptions> {
  private $title: $.$
  private $body: $.$
  private $maximizeBtn: $.$
  private taskBarItem: Component
  private $resizer: $.$
  private startX = 0
  private startY = 0
  private id = uuid()
  private isFocus = false
  private isMaximized = false
  private action = ''
  constructor(options: IOptions) {
    super(h('div'), { compName: 'window' }, options)
    this.$container.addClass(this.c('hidden'))

    this.setup(
      {
        defaults: {
          width: 800,
          height: 600,
          x: 0,
          y: 0,
          title: '',
          content: '',
          minWidth: MIN_WIDTH,
          minHeight: MIN_HEIGHT,
        },
        events: {
          [`${pointerEvent('down')} ${this.c('.title-bar-right')}`]:
            this.onTitleBarRightDown,
          [`${pointerEvent('down')} ${this.c('.title-bar')}`]: this.onMoveStart,
          [`${pointerEvent('down')} ${this.c('.resizer')}`]: this.onResizeStart,
          [`click ${this.c('.icon-close')}`]: this.destroy,
          [`click ${this.c('.icon-minimize')}`]: this.onMinimize,
          [`click ${this.c('.icon-maximize')}`]: this.onMaximize,
          click: this.focus,
        },
      },
      { ...options, theme: this.options.theme }
    )

    this.options.minWidth = max(this.options.minWidth, MIN_WIDTH)
    this.options.minHeight = max(this.options.minHeight, MIN_HEIGHT)

    this.initTpl()

    this.$title = this.find('.title')
    this.$maximizeBtn = this.find('.icon-maximize')
    this.$body = this.find('.body')
    this.$resizer = this.find('.resizer')

    const $desktop = this.createDesktop()
    this.taskBarItem = this.createTaskBarItem($desktop)

    this.render()

    $desktop.append(this.container)

    this.bindEvent()

    windows[this.id] = this
  }
  focus = () => {
    const { c } = this

    if (this.isFocus) {
      return
    }

    this.isFocus = true
    this.$container.addClass(c('active')).css({ zIndex: index++ })
    this.taskBarItem.$container.addClass(c('active'))
    each(windows, (window, id) => {
      if (id !== this.id) {
        window.blur()
      }
    })
  }
  /** Show the window. */
  show = () => {
    this.$container.rmClass(this.c('hidden'))
    this.focus()
  }
  /** Minimize the window. */
  minimize = () => {
    this.$container.addClass(this.c('hidden'))
    this.blur()
  }
  /** Maximize the window. */
  maximize() {
    const { c } = this

    this.isMaximized = true
    this.$resizer.hide()
    this.$maximizeBtn.rmClass(c('icon-maximize'))
    this.$maximizeBtn.addClass(c('icon-maximized'))
    this.renderWindow()
  }
  /** Remove the window. */
  destroy = () => {
    this.taskBarItem.$container.remove()
    this.$container.remove()
    delete windows[this.id]
    super.destroy()
    if (isEmpty(windows)) {
      this.createDesktop().remove()
    }
  }
  private restore() {
    const { c } = this

    this.isMaximized = false
    this.$resizer.show()
    this.$maximizeBtn.rmClass(c('icon-maximized'))
    this.$maximizeBtn.addClass(c('icon-maximize'))
    this.renderWindow()
  }
  private blur() {
    const { c } = this
    this.isFocus = false
    this.$container.rmClass(c('active'))
    this.taskBarItem.$container.rmClass(c('active'))
  }
  private moveTo(x: number, y: number) {
    this.$container.css({
      left: x,
      top: y,
    })
  }
  private resizeTo(width: number | string, height: number | string) {
    const { minWidth, minHeight } = this.options
    if (isNum(width)) {
      width = max(width, minWidth)
    }
    if (isNum(height)) {
      height = max(height, minHeight)
    }

    this.$container.css({
      width,
      height,
    })
  }
  private onMoveStart = (e: any) => {
    this.focus()
    e = e.origEvent
    this.startX = eventClient('x', e)
    this.startY = eventClient('y', e)
    $document.on(pointerEvent('move'), this.onMove)
    $document.on(pointerEvent('up'), this.onMoveEnd)
  }
  private onMove = (e: any, updateOptions = false) => {
    const { options } = this
    e = e.origEvent
    const deltaX = eventClient('x', e) - this.startX
    const deltaY = eventClient('y', e) - this.startY
    const newX = options.x + deltaX
    const newY = max(options.y + deltaY, 0)
    if (this.isMaximized) {
      if (deltaX > 10 || deltaY > 10) {
        const { x, width } = this.options
        if (this.startX < x || this.startX > x + width) {
          this.options.x = this.startX - width / 2
        }
        this.options.y = 0
        this.restore()
      }
    } else if (updateOptions) {
      this.setOption({
        x: newX,
        y: newY,
      })
    } else {
      this.moveTo(newX, newY)
    }
  }
  private onMoveEnd = (e: any) => {
    this.onMove(e, true)
    $document.off(pointerEvent('move'), this.onMove)
    $document.off(pointerEvent('up'), this.onMoveEnd)
  }
  private onResizeStart = (e: any) => {
    e.stopPropagation()
    e.preventDefault()
    e = e.origEvent
    this.action = $(e.target).data('action') || ''
    if (!this.action) {
      return
    }
    const $desktop = this.createDesktop()
    $desktop.addClass(this.c(`cursor-${this.action}`))
    $desktop.addClass(this.c('resizing'))
    this.startX = eventClient('x', e)
    this.startY = eventClient('y', e)
    $document.on(pointerEvent('move'), this.onResizeMove)
    $document.on(pointerEvent('up'), this.onResizeEnd)
  }
  private onResizeMove = (e: any, updateOptions = false) => {
    e = e.origEvent
    const { action, options } = this
    const { x, y, width, height, minWidth, minHeight } = options

    const deltaX = eventClient('x', e) - this.startX
    const deltaY = eventClient('y', e) - this.startY

    let newX = x
    let newY = y
    let newWidth = width
    let newHeight = height

    function checkDirection(direction: string) {
      switch (direction) {
        case 'e':
          newWidth = max(newWidth + deltaX, minWidth)
          break
        case 's':
          newHeight = max(newHeight + deltaY, minHeight)
          break
        case 'w':
          if (width - deltaX < minWidth) {
            newX = x + width - minWidth
            newWidth = minWidth
          } else {
            newX += deltaX
            newWidth -= deltaX
          }
          break
        case 'n':
          if (y + deltaY < 0) {
            newHeight += y
            newY = 0
          } else if (height - deltaY < minHeight) {
            newY = y + height - minHeight
            newHeight = minHeight
          } else {
            newY += deltaY
            newHeight -= deltaY
          }
          break
      }
    }

    each(action, checkDirection)

    if (updateOptions) {
      this.setOption({
        x: newX,
        y: newY,
        width: newWidth,
        height: newHeight,
      })
    } else {
      this.moveTo(newX, newY)
      this.resizeTo(newWidth, newHeight)
    }
  }
  private onResizeEnd = (e: any) => {
    this.onResizeMove(e, true)
    const $desktop = this.createDesktop()
    $desktop.rmClass(this.c(`cursor-${this.action}`))
    $desktop.rmClass(this.c('resizing'))
    $document.off(pointerEvent('move'), this.onResizeMove)
    $document.off(pointerEvent('up'), this.onResizeEnd)
    this.action = ''
  }
  private onTitleBarRightDown = (e: any) => {
    e.stopPropagation()
    this.focus()
  }
  private onMinimize = (e: any) => {
    e.stopPropagation()
    this.minimize()
  }
  private onMaximize = () => {
    if (this.isMaximized) {
      this.restore()
    } else {
      this.maximize()
    }
  }
  private bindEvent() {
    this.on('changeOption', (name: string) => {
      switch (name) {
        case 'content':
          this.renderContent()
          break
        default:
          this.renderWindow()
          break
      }
    })

    // The task bar item is outside the window container.
    this.taskBarItem.listen('click', this.show)
  }
  private createDesktop() {
    const { c } = this

    const desktop = document.querySelector(c('.desktop'))
    if (desktop) {
      return $(desktop)
    }

    const el = h(c('.desktop'))
    const $desktop = $(el)
    $desktop.html(c('<div class="task-bar"></div>'))
    document.body.appendChild(el)
    return $desktop
  }
  private createTaskBarItem($desktop: $.$) {
    const { c } = this
    const $taskBar = $desktop.find(c('.task-bar'))

    // The task bar item is a sub component,
    // so it receives the theme of the window.
    const taskBarItem = new Component(h(c('.task-bar-item')), {
      compName: 'window-task-bar-item',
    })
    $taskBar.append(taskBarItem.container)
    this.addSubComponent(taskBarItem)

    return taskBarItem
  }
  private render() {
    this.renderWindow()
    this.renderContent()
  }
  private renderWindow() {
    const { options } = this

    this.$title.text(options.title)
    this.taskBarItem.$container.attr('title', options.title)

    if (this.isMaximized) {
      this.moveTo(0, 0)
      this.resizeTo('100%', '100%')
    } else {
      this.resizeTo(options.width, options.height)
      this.moveTo(options.x, options.y)
    }
  }
  private renderContent() {
    const { $body, options } = this
    let { content } = options

    if (isStr(content)) {
      if (isUrl(content)) {
        content = `<iframe src="${content}" frameborder="0"></iframe>`
      }
      $body.html(content)
    } else {
      $body.html('')
      $body.append(content)
    }
  }
  private initTpl() {
    this.setHtml(
      this.c(stripIndent`
      <div class="title-bar">
        <div class="title-bar-left">
          <div class="title"/>
        </div>
        <div class="title-bar-center"/>
        <div class="title-bar-right">
          <span class="icon icon-minimize"/>
          <span class="icon icon-maximize"/>
          <span class="icon icon-close"/>
        </div>
      </div>
      <div class="body"/>
      <div class="resizer">
        <span class="line line-e" data-action="e"/>
        <span class="line line-n" data-action="n"/>
        <span class="line line-w" data-action="w"/>
        <span class="line line-s" data-action="s"/>
        <span class="point point-ne" data-action="ne"/>
        <span class="point point-nw" data-action="nw"/>
        <span class="point point-sw" data-action="sw"/>
        <span class="point point-se" data-action="se"/>
      </div>`)
    )
  }
}

if (typeof module !== 'undefined') {
  exportCjs(module, Window)
}
