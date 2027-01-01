import {
  FC,
  PropsWithChildren,
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import className from 'licia/className'
import isNaN from 'licia/isNaN'
import isUndef from 'licia/isUndef'
import map from 'licia/map'
import toNum from 'licia/toNum'
import toStr from 'licia/toStr'
import types from 'licia/types'
import ColorPicker from 'luna-color-picker'
import { classPrefix } from '../share/util'
import { Component } from '../share/react'
import { useForceUpdate } from '../share/hooks'
import {
  clampValue,
  formatValue,
  hasRange,
  positionPopup,
  resolveStep,
  toColor,
  toOptionMap,
} from './util'

const c = classPrefix('param-panel')

interface IParamPanelContext {
  onChange?: (property: string, value: any, oldValue: any) => void
  theme?: string
  watch?: boolean
}

const PanelContext = createContext<IParamPanelContext>({})

interface IParamPanelProps {
  className?: string
  theme?: string
  title?: string
  /** Whether the panel floats over the page. */
  global?: boolean
  /**
   * Whether the bound objects are watched, the controls are refreshed when
   * the bound properties are changed by other code.
   */
  watch?: boolean
  /** Called when a bound control is changed. */
  onChange?: (property: string, value: any, oldValue: any) => void
}

/**
 * Parameter panel, the controls are passed as children.
 *
 * @example
 * <LunaParamPanel title="Params">
 *   <LunaParamPanelNumber object={params} property="speed" min={0} max={100} />
 *   <LunaParamPanelCheckbox object={params} property="visible" />
 * </LunaParamPanel>
 */
const LunaParamPanel: FC<PropsWithChildren<IParamPanelProps>> = (props) => {
  const { title, theme, global, watch, onChange } = props
  const context = useMemo(
    () => ({ onChange, theme, watch }),
    [onChange, theme, watch]
  )

  return (
    <PanelContext.Provider value={context}>
      <Component
        compName="param-panel"
        theme={theme}
        className={
          global ? className(c('global'), props.className) : props.className
        }
      >
        {title ? (
          <div className={c('header')}>
            <div className={c('title')}>{title}</div>
          </div>
        ) : null}
        <div className={c('body')}>{props.children}</div>
      </Component>
    </PanelContext.Provider>
  )
}

interface IControlProps {
  /** Label displayed in the panel, defaults to the property name. */
  label?: string
  /** The bound object, the control reads and writes object[property]. */
  object?: any
  property?: string
  /** The value of the control, used when the control is not bound. */
  value?: any
  onChange?: (value: any, oldValue: any) => void
}

interface IParamPanelItemProps {
  label?: string
}

const LunaParamPanelItem: FC<PropsWithChildren<IParamPanelItemProps>> = (
  props
) => (
  <div className={c('item')}>
    <div className={c('label')}>{props.label}</div>
    <div className={c('control')}>{props.children}</div>
  </div>
)

interface IParamPanelFolderProps {
  /** Title of the folder. */
  title: string
  /** Whether the folder is expanded by default. */
  defaultOpen?: boolean
}

/**
 * A folder of the param panel, folders can be nested.
 */
export const LunaParamPanelFolder: FC<
  PropsWithChildren<IParamPanelFolderProps>
> = (props) => {
  const [open, setOpen] = useState(props.defaultOpen !== false)

  return (
    <div className={className(c('folder'), { [c('closed')]: !open })}>
      <div className={c('folder-header')} onClick={() => setOpen(!open)}>
        <div className={c('folder-title')}>{props.title}</div>
      </div>
      <div className={c('folder-body')}>{props.children}</div>
    </div>
  )
}

interface IParamPanelNumberProps extends IControlProps {
  /** Min value of the number binding. */
  min?: number
  /** Max value of the number binding, a slider is used when both the min
   * value and the max value are given. */
  max?: number
  /** Step of the number binding. */
  step?: number
}

/**
 * A number control, a slider is used when both the min value and the max
 * value are given.
 */
export const LunaParamPanelNumber: FC<IParamPanelNumberProps> = (props) => {
  const { min, max, step } = props
  const [value, setValue] = useControlValue(props)
  const slider = hasRange(min, max)
  const num = toNum(value)

  const control = slider ? (
    <>
      <div className={c('value')}>{formatValue(num, step)}</div>
      <input
        className={c('range-input')}
        type="range"
        min={min}
        max={max}
        step={resolveStep(step, min, max)}
        value={isNaN(num) ? min || 0 : num}
        onChange={(e) => setValue(clampValue(toNum(e.target.value), min, max))}
      />
    </>
  ) : (
    <input
      className={c('number-input')}
      type="number"
      value={isNaN(num) ? '' : num}
      min={min}
      max={max}
      step={step}
      onChange={(e) => {
        const val = e.target.value
        if (val === '' || isNaN(toNum(val))) {
          return
        }
        setValue(clampValue(toNum(val), min, max))
      }}
    />
  )

  return (
    <LunaParamPanelItem label={getLabel(props)}>{control}</LunaParamPanelItem>
  )
}

/**
 * A text control.
 */
export const LunaParamPanelText: FC<IControlProps> = (props) => {
  const [value, setValue] = useControlValue(props)

  return (
    <LunaParamPanelItem label={getLabel(props)}>
      <input
        className={c('text-input')}
        type="text"
        value={isUndef(value) ? '' : toStr(value)}
        onChange={(e) => setValue(e.target.value)}
      />
    </LunaParamPanelItem>
  )
}

/**
 * A checkbox control.
 */
export const LunaParamPanelCheckbox: FC<IControlProps> = (props) => {
  const [value, setValue] = useControlValue(props)

  return (
    <LunaParamPanelItem label={getLabel(props)}>
      <input
        className={c('checkbox')}
        type="checkbox"
        checked={!!value}
        onChange={(e) => setValue(e.target.checked)}
      />
    </LunaParamPanelItem>
  )
}

interface IParamPanelSelectProps extends IControlProps {
  /** Options of the select, a map of label to value or a list of values. */
  options: types.PlainObj<string> | string[]
}

/**
 * A select control.
 */
export const LunaParamPanelSelect: FC<IParamPanelSelectProps> = (props) => {
  const [value, setValue] = useControlValue(props)
  const optionMap = toOptionMap(props.options)

  return (
    <LunaParamPanelItem label={getLabel(props)}>
      <div className={c('select')}>
        <select
          className={c('select-input')}
          value={toStr(value)}
          onChange={(e) => setValue(e.target.value)}
        >
          {map(optionMap, (val: string, label: string) => (
            <option key={label} value={val}>
              {label}
            </option>
          ))}
        </select>
      </div>
    </LunaParamPanelItem>
  )
}

interface IParamPanelButtonProps {
  /** Text of the button. */
  label: string
  /** Called when the button is clicked. */
  onClick: () => void
}

/**
 * A button control.
 */
export const LunaParamPanelButton: FC<IParamPanelButtonProps> = (props) => (
  <div className={c('item')}>
    <div className={c('control')}>
      <button className={c('button')} type="button" onClick={props.onClick}>
        {props.label}
      </button>
    </div>
  </div>
)

/**
 * A color control, the color is a css color string.
 */
export const LunaParamPanelColor: FC<IControlProps> = (props) => {
  const [value, setValue] = useControlValue(props)
  const [open, setOpen] = useState(false)
  const swatchRef = useRef<HTMLDivElement>(null)
  const pickerRef = useRef<HTMLDivElement>(null)
  const popupRef = useRef<HTMLDivElement>(null)
  const setValueRef = useRef(setValue)
  const { theme } = useContext(PanelContext)

  setValueRef.current = setValue

  useEffect(() => {
    if (!open) {
      return
    }

    const picker = new ColorPicker(pickerRef.current!, {
      color: toColor(value),
      format: 'hex',
      theme: theme || 'light',
    })
    picker.on('change', (color: string) => setValueRef.current(color))

    const position = () => {
      const popup = popupRef.current
      const swatch = swatchRef.current
      if (!popup || !swatch) {
        return
      }

      positionPopup(swatch, popup)
    }

    position()

    const onDocMouseDown = (e: MouseEvent) => {
      if (!popupRef.current?.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    const onDocKeyDown = (e: KeyboardEvent) => {
      if (e.keyCode === 27) {
        setOpen(false)
      }
    }

    document.addEventListener('mousedown', onDocMouseDown)
    document.addEventListener('keydown', onDocKeyDown)
    window.addEventListener('resize', position)
    window.addEventListener('scroll', position, true)

    return () => {
      picker.destroy()
      document.removeEventListener('mousedown', onDocMouseDown)
      document.removeEventListener('keydown', onDocKeyDown)
      window.removeEventListener('resize', position)
      window.removeEventListener('scroll', position, true)
    }
  }, [open])

  return (
    <LunaParamPanelItem label={getLabel(props)}>
      <div
        className={c('swatch')}
        ref={swatchRef}
        style={{ backgroundColor: isUndef(value) ? '' : toStr(value) }}
        onClick={() => setOpen(!open)}
      />
      {open ? (
        <div
          className={className(
            c('color-popup'),
            c(`theme-${theme || 'light'}`)
          )}
          ref={popupRef}
        >
          <div ref={pickerRef} />
        </div>
      ) : null}
    </LunaParamPanelItem>
  )
}

/**
 * A custom html block of the param panel.
 */
export const LunaParamPanelHtml: FC<PropsWithChildren<unknown>> = (props) => (
  <div className={c('html')}>{props.children}</div>
)

function useControlValue(props: IControlProps): [any, (value: any) => void] {
  const { object, property, value, onChange } = props
  const bound = !isUndef(object) && !isUndef(property)
  const forceUpdate = useForceUpdate()
  const valueRef = useRef<any>()
  const { onChange: contextOnChange, watch } = useContext(PanelContext)

  useEffect(() => {
    if (!bound || !watch) {
      return
    }

    let rafId = 0
    valueRef.current = object[property]

    const tick = () => {
      const val = object[property]
      if (val !== valueRef.current) {
        valueRef.current = val
        forceUpdate()
      }
      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)

    return () => cancelAnimationFrame(rafId)
  }, [bound, watch, object, property])

  const currentValue = bound ? object[property] : value

  const setValue = (newValue: any) => {
    const oldValue = bound ? object[property] : currentValue

    if (bound) {
      object[property] = newValue
      valueRef.current = newValue
      forceUpdate()
    }
    if (oldValue === newValue) {
      return
    }

    onChange && onChange(newValue, oldValue)
    if (bound) {
      contextOnChange && contextOnChange(property!, newValue, oldValue)
    }
  }

  return [currentValue, setValue]
}

function getLabel(props: IControlProps) {
  return isUndef(props.label) ? props.property : props.label
}

export default LunaParamPanel
