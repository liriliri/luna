import { CSSProperties, FC, useEffect, useRef } from 'react'
import ColorPicker, { IOptions } from './index'
import {
  useEvent,
  useNonInitialEffect,
  useOption,
  usePrevious,
} from '../share/hooks'

interface IColorPickerProps extends IOptions {
  style?: CSSProperties
  className?: string
  onChange?: (color: string) => void
  onCreate?: (instance: ColorPicker) => void
}

const LunaColorPicker: FC<IColorPickerProps> = (props) => {
  const root = useRef<HTMLDivElement>(null)
  const instance = useRef<ColorPicker>()
  const prev = usePrevious(props)
  const {
    theme = 'light',
    color = '#1a73e8',
    format = 'hex',
    alpha = true,
    disabled = false,
    onChange,
  } = props

  useEffect(() => {
    const colorPicker = new ColorPicker(root.current!, {
      theme,
      color,
      format,
      alpha,
      disabled,
    })
    instance.current = colorPicker
    props.onCreate?.(colorPicker)
    return () => colorPicker.destroy()
  }, [])

  useEvent(instance, 'change', prev?.onChange, onChange)
  useOption<ColorPicker, IOptions>(instance, 'theme', theme)
  useOption<ColorPicker, IOptions>(instance, 'format', format)
  useOption<ColorPicker, IOptions>(instance, 'alpha', alpha)
  useOption<ColorPicker, IOptions>(instance, 'disabled', disabled)
  useNonInitialEffect(() => {
    if (color) instance.current?.setColor(color)
  }, [color])

  return <div ref={root} className={props.className} style={props.style} />
}
export default LunaColorPicker
