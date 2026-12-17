import 'luna-tag-input.css'
import TagInput from 'luna-tag-input.js'
import story from '../share/story'
import readme from './README.md'
import LunaTagInput from './react'
import { boolean, text } from '@storybook/addon-knobs'

function options() {
  return {
    value: ['Luna', 'TypeScript'],
    placeholder: text('Placeholder', 'Add a tag'),
    disabled: boolean('Disabled', false),
  }
}

const def = story(
  'tag-input',
  (container) => {
    const tags = new TagInput(container, options())
    tags.on('change', console.log)
    return tags
  },
  {
    readme,
    source: __STORY__,
    ReactComponent({ theme }) {
      return (
        <LunaTagInput {...options()} theme={theme} onChange={console.log} />
      )
    },
  }
)
export default def
export const { tagInput: html, react } = def
