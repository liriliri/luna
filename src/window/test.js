import Window from './index'
import test from '../share/test'
import trigger from 'licia/trigger'

function drag(el, x, y) {
  trigger(el, 'pointerdown', { clientX: 100, clientY: 100 })
  trigger(document, 'pointermove', { clientX: x, clientY: y })
  trigger(document, 'pointerup', { clientX: x, clientY: y })
}

test('window', () => {
  const win = new Window({
    title: 'Window Title',
    x: 50,
    y: 50,
    width: 800,
    height: 600,
    content: 'This is the content.',
  })

  const $container = win.$container

  it('basic', function () {
    win.show()
    expect(win.$container.find('.luna-window-title').text()).to.equal(
      'Window Title'
    )
  })

  it('minimize', function () {
    // Blur the window.
    win.minimize()
    expect($container.hasClass('luna-window-active')).to.equal(false)

    // The container click handler focuses the window.
    trigger($container.find('.luna-window-title')[0], 'click')
    expect($container.hasClass('luna-window-active')).to.equal(true)

    trigger($container.find('.luna-window-icon-minimize')[0], 'click')
    expect($container.hasClass('luna-window-hidden')).to.equal(true)
    // The minimize button stops the propagation,
    // so the window is not focused.
    expect($container.hasClass('luna-window-active')).to.equal(false)

    win.show()
    expect($container.hasClass('luna-window-hidden')).to.equal(false)
  })

  it('drag is not triggered by the title bar buttons', function () {
    drag($container.find('.luna-window-icon-minimize')[0], 200, 100)

    expect(win.getOption('x')).to.equal(50)
  })

  it('move', function () {
    drag($container.find('.luna-window-title')[0], 200, 100)

    expect(win.getOption('x')).to.equal(150)
    expect($container[0].style.left).to.equal('150px')
  })

  it('resize', function () {
    drag($container.find('.luna-window-line-e')[0], 200, 100)

    expect(win.getOption('width')).to.equal(900)
    expect($container[0].style.width).to.equal('900px')
  })

  it('maximize', function () {
    trigger($container.find('.luna-window-icon-maximize')[0], 'click')
    expect($container.find('.luna-window-icon-maximized').length).to.equal(1)
  })

  it('theme', function () {
    const dark = new Window({ theme: 'dark' })
    dark.show()

    const $titleBar = dark.$container.find('.luna-window-title-bar')
    const $taskBarItem = dark.taskBarItem.$container

    // The title bar should be dark, otherwise the title is unreadable.
    expect(getComputedStyle($titleBar[0]).backgroundColor).to.equal(
      'rgba(255, 255, 255, 0.12)'
    )
    // The task bar item is a sub component to receive the theme.
    expect(
      $taskBarItem.hasClass('luna-window-task-bar-item-theme-dark')
    ).to.equal(true)

    dark.setOption('theme', 'light')
    expect(getComputedStyle($titleBar[0]).backgroundColor).to.equal(
      'rgba(0, 0, 0, 0.06)'
    )
    expect(
      $taskBarItem.hasClass('luna-window-task-bar-item-theme-light')
    ).to.equal(true)

    dark.destroy()

    // The default theme is kept when setup replaces the options.
    const defaultThemed = new Window({})
    expect(defaultThemed.getOption('theme')).to.equal('light')
    defaultThemed.destroy()
  })

  it('close', function () {
    trigger($container.find('.luna-window-icon-close')[0], 'click')
    expect(document.body.contains($container[0])).to.equal(false)
  })

  return win
})
