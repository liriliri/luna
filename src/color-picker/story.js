import 'luna-color-picker.css'
import ColorPicker from 'luna-color-picker.js'
import story from '../share/story'
import readme from './README.md'
import LunaColorPicker from './react'
import { boolean, select, text } from '@storybook/addon-knobs'

function options() {
  return {
    color: text('Color', '#1a73e8'),
    format: select(
      'Format',
      {
        HEX: 'hex',
        RGBA: 'rgba',
        HSLA: 'hsla',
      },
      'hex'
    ),
    alpha: boolean('Alpha', true),
    disabled: boolean('Disabled', false),
  }
}

const def = story(
  'color-picker',
  (container) => {
    const colorPicker = new ColorPicker(container, options())
    colorPicker.on('change', console.log)

    return colorPicker
  },
  {
    readme,
    source: __STORY__,
    ReactComponent({ theme }) {
      return (
        <LunaColorPicker {...options()} theme={theme} onChange={console.log} />
      )
    },
  }
)

export default def

export const { colorPicker: html, react } = def
