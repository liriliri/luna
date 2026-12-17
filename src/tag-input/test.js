import trigger from 'licia/trigger'
import TagInput from './index'
import test from '../share/test'

test('tag-input', (container) => {
  const tags = new TagInput(container)
  const input = container.querySelector('input')
  it('normalizes values and emits only for changes', () => {
    const values = []
    const onChange = (value) => values.push(value)
    tags.on('change', onChange)
    tags.setValue([' A ', '', 'A'])
    tags.add('A')
    tags.off('change', onChange)
    expect(values).to.eql([['A']])
    values[0].push('B')
    expect(tags.getValue()).to.eql(['A'])
  })
  it('respects composition and keyboard editing', () => {
    tags.setValue([])
    input.value = '中文'
    trigger(input, 'keydown', { key: 'Enter', isComposing: true })
    expect(tags.getValue()).to.eql([])
    trigger(input, 'keydown', { key: 'Enter' })
    input.value = 'B'
    trigger(input, 'keydown', { key: '，' })
    expect(tags.getValue()).to.eql(['中文', 'B'])
    trigger(input, 'keydown', { key: 'Backspace' })
    container.querySelector('.luna-tag-input-icon-close').click()
    expect(tags.getValue()).to.eql([])
  })
  it('pastes multiple tags as plain text', () => {
    tags.setValue([])
    const clipboardData = new DataTransfer()
    clipboardData.setData('text/plain', 'one,two，one\n<b>')
    input.dispatchEvent(
      new ClipboardEvent('paste', { clipboardData, bubbles: true })
    )
    expect(tags.getValue()).to.eql(['one', 'two', '<b>'])
    expect(container.querySelector('b')).to.equal(null)
  })
  it('keeps the unfinished part of a text input', () => {
    tags.setValue([])
    input.value = 'one，two,three'
    input.dispatchEvent(new InputEvent('input', { bubbles: true }))
    expect(tags.getValue()).to.eql(['one', 'two'])
    expect(input.value).to.equal('three')
    input.value = ''
  })
  it('preserves order and reuses buttons when toggling disabled', () => {
    tags.setValue(['constructor', '__proto__', 'constructor'])
    expect(tags.getValue()).to.eql(['constructor', '__proto__'])
    const button = container.querySelector('button')
    tags.setOption('disabled', true)
    expect(button.disabled).to.equal(true)
    expect(container.querySelector('button')).to.equal(button)
    tags.setOption('disabled', false)
    button.click()
    expect(tags.getValue()).to.eql(['__proto__'])
  })
  it('updates options', () => {
    tags.setOption({ value: [], disabled: true, placeholder: 'Tags' })
    expect(input.placeholder).to.equal('Tags')
    expect(input.disabled).to.equal(true)
    tags.setOption('disabled', false)
  })
  it('syncs and restores an existing input', () => {
    const source = document.createElement('input')
    source.value = 'a,b'
    const wrapper = document.createElement('div')
    wrapper.appendChild(source)
    const instance = new TagInput(source)
    instance.add('c')
    expect(source.value).to.equal('a,b,c')
    instance.destroy()
    expect(source.hidden).to.equal(false)
    expect(wrapper.children.length).to.equal(1)
  })
  return tags
})
