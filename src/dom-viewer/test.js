import DomViewer from './index'
import trigger from 'licia/trigger'
import keyCode from 'licia/keyCode'
import test from '../share/test'

test('dom-viewer', (container) => {
  const node = document.createElement('div')
  node.setAttribute('data-test', 'yes')
  node.innerHTML = '<div class="wrapper"><span class="text">hello</span></div>'
  document.body.appendChild(node)

  const section = document.createElement('section')
  document.body.appendChild(section)

  const domViewer = new DomViewer(container, {
    node,
    observe: false,
  })

  const $rootTag = () => $(container).children('li')
  const $children = () => $(container).children('ul')

  it('expand and collapse', function () {
    expect($rootTag().length).to.equal(1)
    expect($children().length).to.equal(1)
    expect($children().hasClass('luna-dom-viewer-hidden')).to.be.true

    domViewer.expand()
    expect(domViewer.isExpanded).to.be.true
    expect($children().hasClass('luna-dom-viewer-hidden')).to.be.false
    // child node and end tag of the root node
    expect($children().children('li').length).to.equal(2)

    domViewer.collapse()
    expect(domViewer.isExpanded).to.be.false
    expect($children().hasClass('luna-dom-viewer-hidden')).to.be.true
  })

  it('ignore option', function () {
    domViewer.expand()
    expect($children().children('li').length).to.equal(2)

    domViewer.setOption('ignore', (child) =>
      child.classList ? child.classList.contains('wrapper') : false
    )
    expect($children().children('li').length).to.equal(1)

    domViewer.setOption('ignore', () => false)
    expect($children().children('li').length).to.equal(2)
  })

  it('ignoreAttr option', function () {
    expect($rootTag().html()).to.contain('data-test')

    domViewer.setOption('ignoreAttr', (el, name) => name === 'data-test')
    expect($rootTag().html()).to.not.contain('data-test')

    domViewer.setOption('ignoreAttr', () => false)
    expect($rootTag().html()).to.contain('data-test')
  })

  it('lowerCaseTagName option', function () {
    const $tagName = () => $rootTag().find('.luna-dom-viewer-tag-name').eq(0)
    expect($tagName().text()).to.equal('div')

    domViewer.setOption('lowerCaseTagName', false)
    expect($tagName().text()).to.equal('DIV')

    domViewer.setOption('lowerCaseTagName', true)
    expect($tagName().text()).to.equal('div')
  })

  it('node option', function () {
    const $tagName = () => $rootTag().find('.luna-dom-viewer-tag-name').eq(0)

    domViewer.setOption('node', section)
    expect($tagName().text()).to.equal('section')
    expect($children().children('li').length).to.equal(0)

    domViewer.setOption('node', node)
    expect($tagName().text()).to.equal('div')
    expect($children().children('li').length).to.equal(0)
  })

  it('hotkey option', function () {
    domViewer.setOption('hotkey', false)
    trigger($rootTag().get(0), 'keydown', { keyCode: keyCode('right') })
    expect(domViewer.isExpanded).to.be.false

    domViewer.setOption('hotkey', true)
    trigger($rootTag().get(0), 'keydown', { keyCode: keyCode('right') })
    expect(domViewer.isExpanded).to.be.true
  })

  it('observe option', function (done) {
    domViewer.setOption('observe', true)
    const count = $children().children('li').length

    node.appendChild(document.createElement('em'))
    setTimeout(() => {
      expect($children().children('li').length).to.equal(count + 1)

      domViewer.setOption('observe', false)
      node.appendChild(document.createElement('i'))
      setTimeout(() => {
        expect($children().children('li').length).to.equal(count + 1)
        done()
      }, 50)
    }, 50)
  })

  return domViewer
})
