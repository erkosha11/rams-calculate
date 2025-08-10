import React from 'react'
import cls from './UnderlinedNumberInput.module.scss'
import { formatNumberWithSpaces, parseNumberFromSpaces } from 'shared/utils'

type Props = {
  value: number | null | undefined
  onChange: (value: number | null) => void
  placeholder?: string
  underlineColor?: string
  textColor?: string
  className?: string
}

export const UnderlinedNumberInput: React.FC<Props> = ({
  value,
  onChange,
  placeholder = '0',
  underlineColor = '#fff',
  textColor = '#fff',
  className,
}) => {
  return (
    <input
      type='text'
      inputMode='numeric'
      className={`${cls.input} ${cls.textInput} ${className ?? ''}`}
      value={formatNumberWithSpaces(value)}
      onChange={(e) => onChange(parseNumberFromSpaces(e.target.value))}
      placeholder={placeholder}
      style={{
        color: textColor,
        borderBottomColor: underlineColor,
      }}
    />
  )
}
