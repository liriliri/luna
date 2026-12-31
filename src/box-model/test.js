import BoxModel from './index'
import test from '../share/test'

test('box-model', (container) => {
  const target = document.createElement('div')
  target.style.width = '200px'
  target.style.height = '150px'
  target.style.padding = '10px 20px 30px 40px'
  target.style.border = '25px solid transparent'
  target.style.margin = '40px 30px 20px 10px'
  document.body.appendChild(target)

  const options = { element: target }
  const boxModel = new BoxModel(container, options)

  const contentText = () =>
    container.querySelector('.luna-box-model-content').textContent

  it('renders the element given in options', () => {
    expect(container.querySelector('.luna-box-model-margin')).to.not.equal(null)
    expect(container.querySelector('.luna-box-model-border')).to.not.equal(null)
    expect(container.querySelector('.luna-box-model-padding')).to.not.equal(
      null
    )
    expect(contentText()).to.contain('200')
    expect(contentText()).to.contain('150')
  })

  it('keeps the user options untouched', () => {
    expect(Object.keys(options)).to.eql(['element'])
    expect(options.element).to.equal(target)
    expect(boxModel.getOption('element')).to.equal(target)
  })

  it('re-renders when the element option changes', () => {
    const other = document.createElement('div')
    other.style.width = '100px'
    other.style.height = '50px'
    document.body.appendChild(other)

    boxModel.setOption('element', other)
    expect(contentText()).to.contain('100')
    expect(contentText()).to.contain('50')
  })

  it('ignores an empty element option', () => {
    expect(() => boxModel.setOption('element', undefined)).to.not.throw()
  })

  it('applies the theme given in options', () => {
    const themed = new BoxModel(document.createElement('div'), {
      theme: 'dark',
    })
    expect(themed.$container.hasClass('luna-box-model-theme-dark')).to.be.true
    themed.destroy()
  })

  it('basic', function () {
    boxModel.setOption('element', document.body)
  })

  return boxModel
})
