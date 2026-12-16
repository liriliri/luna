import VirtualList from './index'
import test from '../share/test'

test('virtual-list', (container) => {
  const virtualList = new VirtualList(container)

  it('basic', () => {
    virtualList.append(document.createElement('div'))
  })

  it('options', () => {
    expect(virtualList.getOption('autoScroll')).to.equal(false)

    const el = document.createElement('div')
    const list = new VirtualList(el, { autoScroll: true })
    expect(list.getOption('autoScroll')).to.equal(true)
    list.setOption('autoScroll', false)
    expect(list.getOption('autoScroll')).to.equal(false)
    list.destroy()
  })

  it('removes events on destroy', () => {
    const el = document.createElement('div')
    const list = new VirtualList(el)

    el.dispatchEvent(new Event('click'))
    expect(list.isAtBottom).to.equal(false)

    list.isAtBottom = true
    list.destroy()
    el.dispatchEvent(new Event('click'))
    expect(list.isAtBottom).to.equal(true)
  })

  it('clears timers on destroy', () => {
    const el = document.createElement('div')
    const list = new VirtualList(el)

    list.scrollTimer = setTimeout(() => {}, 1000)
    list.updateTimer = setTimeout(() => {}, 1000)
    list.destroy()

    expect(list.scrollTimer).to.equal(null)
    expect(list.updateTimer).to.equal(null)
  })

  return virtualList
})
