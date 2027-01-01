import ParamPanel from 'luna-param-panel.js'
import story from '../share/story'
import readme from './README.md'
import LunaParamPanel, {
  LunaParamPanelCheckbox,
  LunaParamPanelColor,
  LunaParamPanelFolder,
  LunaParamPanelHtml,
  LunaParamPanelNumber,
  LunaParamPanelSelect,
  LunaParamPanelText,
} from './react'
import { optionsKnob, text } from '@storybook/addon-knobs'

const params = {
  speed: 50,
  opacity: 0.5,
  gravity: 9.8,
  visible: true,
  label: 'hello',
  mode: 'normal',
  color: '#1a73e8',
  reset: () => console.log('reset'),
}

function options() {
  return {
    title: text('Title', 'Params'),
  }
}

function mount() {
  return optionsKnob(
    'Mount',
    {
      Embedded: 'embedded',
      Global: 'global',
    },
    'embedded',
    {
      display: 'select',
    }
  )
}

function addControls(panel) {
  panel.add(params, 'speed', { min: 0, max: 100, step: 0.1 })
  panel.add(params, 'opacity', { min: 0, max: 1, step: 0.01 })
  panel.add(params, 'gravity')
  panel.add(params, 'visible')
  panel.add(params, 'label')
  panel.add(params, 'mode', {
    options: {
      Normal: 'normal',
      Fast: 'fast',
      Slow: 'slow',
    },
  })
  panel.addColor(params, 'color')
  panel.add(params, 'reset')
  panel.addHtml(
    '<div style="font-size:12px;opacity:0.7;">Custom HTML content</div>'
  )

  const folder = panel.addFolder('Advanced')
  folder.add(params, 'gravity', { min: 0, max: 20, step: 0.1 })
  folder.addFolder('More').add(params, 'speed')
}

const def = story(
  'param-panel',
  (container) => {
    const panel =
      mount() === 'global'
        ? new ParamPanel(options())
        : new ParamPanel(container, options())
    addControls(panel)
    panel.on('change', console.log)

    return panel
  },
  {
    readme,
    source: __STORY__,
    ReactComponent({ theme }) {
      return (
        <LunaParamPanel
          title={options().title}
          theme={theme}
          onChange={console.log}
        >
          <LunaParamPanelNumber
            object={params}
            property="speed"
            min={0}
            max={100}
            step={0.1}
          />
          <LunaParamPanelNumber
            object={params}
            property="opacity"
            min={0}
            max={1}
            step={0.01}
          />
          <LunaParamPanelNumber object={params} property="gravity" />
          <LunaParamPanelCheckbox object={params} property="visible" />
          <LunaParamPanelText object={params} property="label" />
          <LunaParamPanelSelect
            object={params}
            property="mode"
            options={{
              Normal: 'normal',
              Fast: 'fast',
              Slow: 'slow',
            }}
          />
          <LunaParamPanelColor object={params} property="color" />
          <LunaParamPanelHtml>
            <div style={{ fontSize: 12, opacity: 0.7 }}>
              Custom HTML content
            </div>
          </LunaParamPanelHtml>
          <LunaParamPanelFolder title="Advanced">
            <LunaParamPanelNumber
              object={params}
              property="gravity"
              min={0}
              max={20}
              step={0.1}
            />
            <LunaParamPanelFolder title="More">
              <LunaParamPanelNumber object={params} property="speed" />
            </LunaParamPanelFolder>
          </LunaParamPanelFolder>
        </LunaParamPanel>
      )
    },
  }
)

export default def

export const { paramPanel: html, react } = def
