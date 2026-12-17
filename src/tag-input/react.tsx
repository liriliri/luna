import { CSSProperties, FC, useEffect, useRef } from 'react'
import TagInput, { IOptions } from './index'
import {
  useEvent,
  useNonInitialEffect,
  useOption,
  usePrevious,
} from '../share/hooks'

interface ITagInputProps extends IOptions {
  style?: CSSProperties
  className?: string
  onChange?: (value: string[]) => void
  onCreate?: (instance: TagInput) => void
}

const LunaTagInput: FC<ITagInputProps> = (props) => {
  const root = useRef<HTMLDivElement>(null)
  const instance = useRef<TagInput>()
  const prev = usePrevious(props)
  const {
    theme = 'light',
    value,
    placeholder = '',
    disabled = false,
    onChange,
  } = props
  useEffect(() => {
    const tags = new TagInput(root.current!, {
      theme,
      value,
      placeholder,
      disabled,
    })
    instance.current = tags
    props.onCreate?.(tags)
    return () => tags.destroy()
  }, [])
  useEvent(instance, 'change', prev?.onChange, onChange)
  useOption<TagInput, IOptions>(instance, 'theme', theme)
  useOption<TagInput, IOptions>(instance, 'placeholder', placeholder)
  useOption<TagInput, IOptions>(instance, 'disabled', disabled)
  useNonInitialEffect(() => {
    if (value) instance.current?.setValue(value)
  }, [value])
  return <div ref={root} className={props.className} style={props.style} />
}
export default LunaTagInput
