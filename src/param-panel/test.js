import ParamPanel from './index'
import test from '../share/test'

function fire(el, type) {
  el.dispatchEvent(new Event(type, { bubbles: true }))
}

test('param-panel', (container) => {
  const params = {
    speed: 50,
    gravity: 9.8,
    visible: true,
    label: 'hello',
    mode: 'normal',
    color: '#1a73e8',
    resetCount: 0,
    reset() {
      params.resetCount++
    },
  }

  const panel = new ParamPanel(container, { title: 'Params' })
  const find = (name) => container.querySelector(`.luna-param-panel-${name}`)

  const speed = panel.add(params, 'speed', { min: 0, max: 100, step: 0.1 })
  panel.add(params, 'gravity')
  panel.add(params, 'visible')
  panel.add(params, 'label')
  panel.add(params, 'mode', {
    options: {
      Normal: 'normal',
      Fast: 'fast',
    },
  })
  panel.addColor(params, 'color')
  panel.add(params, 'reset')

  it('render title', function () {
    expect(find('title').textContent).to.equal('Params')
  })

  it('add number binding with slider', function () {
    const input = find('range-input')
    expect(input).to.not.equal(null)
    expect(input.value).to.equal('50')
    expect(find('value').textContent).to.equal('50.0')
  })

  it('change number binding', function () {
    const input = find('range-input')
    input.value = '80'
    fire(input, 'input')

    expect(params.speed).to.equal(80)
    expect(find('value').textContent).to.equal('80.0')
  })

  it('clamp number binding', function () {
    const input = find('range-input')
    input.value = '200'
    fire(input, 'input')

    expect(params.speed).to.equal(100)
  })

  it('add number binding without slider', function () {
    const input = find('number-input')
    expect(input).to.not.equal(null)

    input.value = '12.5'
    fire(input, 'input')

    expect(params.gravity).to.equal(12.5)
  })

  it('ignore empty number', function () {
    const input = find('number-input')
    input.value = ''
    fire(input, 'input')

    expect(params.gravity).to.equal(12.5)
  })

  it('toggle boolean binding', function () {
    const input = find('checkbox')
    expect(input.checked).to.equal(true)

    input.checked = false
    fire(input, 'change')

    expect(params.visible).to.equal(false)
  })

  it('change text binding', function () {
    const input = find('text-input')
    expect(input.value).to.equal('hello')

    input.value = 'world'
    fire(input, 'input')

    expect(params.label).to.equal('world')
  })

  it('change select binding', function () {
    const select = find('select-input')
    expect(select.value).to.equal('normal')

    select.value = 'fast'
    fire(select, 'change')

    expect(params.mode).to.equal('fast')
  })

  it('click function binding', function () {
    find('button').click()
    expect(params.resetCount).to.equal(1)
  })

  it('open color picker', function () {
    find('swatch').click()

    const popup = document.body.querySelector('.luna-param-panel-color-popup')
    expect(popup).to.not.equal(null)

    document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))
  })

  it('emit change event', function (done) {
    panel.once('change', (object, property, value) => {
      expect(object).to.equal(params)
      expect(property).to.equal('gravity')
      expect(value).to.equal(20)
      done()
    })

    const input = find('number-input')
    input.value = '20'
    fire(input, 'input')
  })

  it('add and remove folder', function () {
    const folder = panel.addFolder('Advanced')
    const binding = folder.add(params, 'speed')

    expect(find('folder')).to.not.equal(null)
    expect(folder.isOpen()).to.equal(true)

    folder.close()
    expect(folder.isOpen()).to.equal(false)

    folder.open()
    expect(folder.isOpen()).to.equal(true)

    folder.remove(binding)
  })

  it('add and remove custom html', function () {
    const htmlItem = panel.addHtml('<span class="custom-text">Hello</span>')
    expect(htmlItem.container.className).to.contain('luna-param-panel-html')
    expect(
      htmlItem.container.querySelector('.custom-text').textContent
    ).to.equal('Hello')

    const el = document.createElement('div')
    el.textContent = 'Element'
    const elItem = panel.addHtml(el)
    expect(el.parentElement).to.equal(elItem.container)

    const folder = panel.addFolder('Custom')
    const folderItem = folder.addHtml('<div>In folder</div>')
    expect(folder.container.contains(folderItem.container)).to.equal(true)

    panel.setOption('theme', 'dark')
    expect(htmlItem.container.className).to.contain(
      'luna-param-panel-theme-dark'
    )
    panel.setOption('theme', 'light')

    htmlItem.destroy()
    elItem.destroy()
    folderItem.destroy()
    expect(htmlItem.container.parentElement).to.equal(null)
    expect(elItem.container.parentElement).to.equal(null)
    expect(folderItem.container.parentElement).to.equal(null)
  })

  it('remove binding', function () {
    const extra = panel.add(params, 'extra')
    const count = container.querySelectorAll('.luna-param-panel-item').length

    panel.remove(extra)

    expect(
      container.querySelectorAll('.luna-param-panel-item').length
    ).to.equal(count - 1)
  })

  it('emit change event of folder', function (done) {
    const folder = panel.addFolder('Events')

    folder.once('change', (object, property, value) => {
      expect(object).to.equal(params)
      expect(property).to.equal('gravity')
      expect(value).to.equal(30)
      done()
    })

    const input = folder
      .add(params, 'gravity')
      .container.querySelector('.luna-param-panel-number-input')
    input.value = '30'
    fire(input, 'input')
  })

  it('listen to object change', function (done) {
    panel.startListen()

    params.speed = 30

    setTimeout(() => {
      expect(find('range-input').value).to.equal('30')
      panel.stopListen()
      done()
    }, 50)
  })

  it('set title', function () {
    panel.setOption('title', 'Options')
    expect(find('title').textContent).to.equal('Options')

    panel.setOption('title', '')
    expect(find('header').className).to.contain('hidden')
  })

  it('embed into a specified element', function () {
    const el = document.createElement('div')
    document.body.appendChild(el)

    const embedded = new ParamPanel(el, { title: 'Embedded' })

    expect(el.className).to.contain('luna-param-panel')
    expect(el.querySelector('.luna-param-panel-title').textContent).to.equal(
      'Embedded'
    )
    expect(document.body.querySelector('.luna-param-panel-global')).to.equal(
      null
    )

    embedded.destroy()

    // the element given by the user is kept in the page
    expect(el.parentElement).to.equal(document.body)
    document.body.removeChild(el)
  })

  it('watch the bindings of folders', function (done) {
    const folder = panel.addFolder('Watch')
    const binding = folder.add(params, 'gravity')

    panel.startListen()
    params.gravity = 12

    setTimeout(() => {
      const input = binding.container.querySelector(
        '.luna-param-panel-number-input'
      )
      expect(input.value).to.equal('12')
      panel.stopListen()
      done()
    }, 50)
  })

  it('propagate theme to sub components', function () {
    const folder = panel.addFolder('Theme')
    const binding = folder.add(params, 'speed')

    panel.setOption('theme', 'dark')

    expect(folder.container.className).to.contain('luna-param-panel-theme-dark')
    expect(binding.container.className).to.contain(
      'luna-param-panel-theme-dark'
    )

    panel.setOption('theme', 'light')
  })

  it('change options of binding', function () {
    const binding = panel.add(params, 'gravity', {
      label: 'Gravity',
      min: 0,
      max: 20,
      step: 0.1,
    })
    const row = binding.container

    expect(row.querySelector('.luna-param-panel-label').textContent).to.equal(
      'Gravity'
    )
    expect(row.querySelector('.luna-param-panel-range-input')).to.not.equal(
      null
    )

    binding.setOption('label', 'Fade')
    expect(row.querySelector('.luna-param-panel-label').textContent).to.equal(
      'Fade'
    )

    // the slider is replaced by a number input when the range is removed
    binding.setOption('max', undefined)
    expect(row.querySelector('.luna-param-panel-range-input')).to.equal(null)
    expect(row.querySelector('.luna-param-panel-number-input')).to.not.equal(
      null
    )
  })

  it('change options of select binding', function () {
    const binding = panel.add(params, 'mode', {
      options: { Normal: 'normal' },
    })
    const select = binding.container.querySelector(
      '.luna-param-panel-select-input'
    )

    expect(select.options.length).to.equal(1)

    binding.setOption('options', { Normal: 'normal', Fast: 'fast' })
    expect(select.options.length).to.equal(2)
  })

  it('change title of folder', function () {
    const folder = panel.addFolder('Advanced')
    const title = folder.container.querySelector(
      '.luna-param-panel-folder-title'
    )

    expect(title.textContent).to.equal('Advanced')

    folder.setOption('title', 'Extra')
    expect(title.textContent).to.equal('Extra')
  })

  it('never render into the page root', function () {
    const marker = document.createElement('span')
    document.body.appendChild(marker)

    const rootPanel = new ParamPanel(document.body, { title: 'Root' })

    // the page content is kept
    expect(marker.parentElement).to.equal(document.body)
    expect(rootPanel.container.parentElement).to.equal(document.body)
    expect(rootPanel.container.className).to.contain('luna-param-panel')

    rootPanel.destroy()

    expect(marker.parentElement).to.equal(document.body)
    document.body.removeChild(marker)
  })

  it('attach to document body', function () {
    const global = new ParamPanel({ title: 'Global' })
    const root = document.body.querySelector('.luna-param-panel-global')

    expect(root).to.not.equal(null)
    expect(root.parentElement).to.equal(document.body)
    expect(root.querySelector('.luna-param-panel-title').textContent).to.equal(
      'Global'
    )

    global.destroy()

    expect(document.body.querySelector('.luna-param-panel-global')).to.equal(
      null
    )
  })
})
