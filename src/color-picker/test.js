import ColorPicker from './index'
import test from '../share/test'
import each from 'licia/each'

function pointer(el, type, x, y) {
  el.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      clientX: x,
      clientY: y,
    })
  )
}

test('color-picker', (container) => {
  const colorPicker = new ColorPicker(container, {
    color: '#ff0000',
  })
  const find = (name) => container.querySelector(`.luna-color-picker-${name}`)
  const pick = (name, ratioX, ratioY) => {
    const el = find(name)
    const rect = el.getBoundingClientRect()
    const x = rect.left + rect.width * ratioX
    const y = rect.top + rect.height * ratioY

    pointer(el, 'pointerdown', x, y)
    pointer(document, 'pointerup', x, y)
  }

  it('initial color', function () {
    expect(colorPicker.getColor()).to.equal('#ff0000')
  })

  it('set color', function () {
    colorPicker.setColor('rgba(0, 0, 0, 0.5)')
    expect(colorPicker.getColor()).to.equal('#00000080')
  })

  it('color format', function () {
    each(
      [
        ['rgba', 'rgba(0, 0, 0, 0.5)'],
        ['hsla', 'hsla(0, 0%, 0%, 0.5)'],
        ['hex', '#00000080'],
      ],
      ([format, expected]) => {
        colorPicker.setFormat(format)
        expect(colorPicker.getColor()).to.equal(expected)
      }
    )
  })

  it('ignore invalid color', function () {
    colorPicker.setColor('invalid')
    expect(colorPicker.getColor()).to.equal('#00000080')
    expect(colorPicker.getOption('color')).to.equal('#00000080')
  })

  it('change event', function (done) {
    colorPicker.once('change', (color) => {
      expect(color).to.equal('#0000ff')
      done()
    })
    colorPicker.setColor('#0000ff')
  })

  it('pick saturation', function () {
    colorPicker.setColor('#ff0000')
    pick('saturation', 0, 0)
    expect(colorPicker.getColor()).to.equal('#ffffff')
  })

  it('pick hue', function () {
    colorPicker.setColor('#ff0000')
    pick('hue', 0.5, 0)
    expect(colorPicker.getColor()).to.equal('#00ffff')
  })

  it('pick alpha', function () {
    colorPicker.setColor('#ff0000')
    pick('alpha', 0.5, 0)
    expect(colorPicker.getColor()).to.equal('#ff000080')
  })

  it('change format', function () {
    const select = find('format-select')
    select.value = 'rgba'
    select.dispatchEvent(new Event('change', { bubbles: true }))
    expect(colorPicker.getFormat()).to.equal('rgba')
  })

  it('edit value', function () {
    colorPicker.setFormat('hex')
    const input = find('input')
    input.value = '#00ff00'
    input.dispatchEvent(new Event('input', { bubbles: true }))
    expect(colorPicker.getColor()).to.equal('#00ff00')
  })

  it('toggle alpha', function () {
    colorPicker.setOption('alpha', false)
    expect(find('alpha').className).to.contain('hidden')

    colorPicker.setOption('alpha', true)
    expect(find('alpha').className).to.not.contain('hidden')
  })

  it('disable picker', function () {
    colorPicker.setOption('disabled', true)
    expect(container.className).to.contain('luna-color-picker-disabled')

    colorPicker.setOption('disabled', false)
    expect(container.className).to.not.contain('luna-color-picker-disabled')
  })
})
