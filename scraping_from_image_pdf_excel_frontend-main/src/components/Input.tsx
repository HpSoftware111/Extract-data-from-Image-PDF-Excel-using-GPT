import React, { forwardRef } from 'react';

type Props = {
  name?: string;
  value: string;
  placeholder?: string;
  classes?: string;
  onChange?: (value: string, field?: string) => void;
}

const Input = forwardRef<HTMLInputElement, Props>((props, ref) => {
  const {
    name = '',
    value,
    placeholder = '',
    classes = '',
    onChange,
  } = props;

  return (
    <input
      ref={ref}
      name={name}
      value={value}
      placeholder={placeholder}
      className={`outline-none text-lg leading-[28.8px] !z-[1] ${classes}`}
      onChange={e => onChange && onChange(e.target.value, name)}
    />
  )
})

export default Input;