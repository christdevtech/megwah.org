import type { TextField } from 'payload'
import deepMerge from '@/utilities/deepMerge'

interface ColorFieldOptions {
  name?: string
  label?: string
  defaultValue?: string
  required?: boolean
  overrides?: Partial<TextField>
}

export const colorField = ({
  name = 'backgroundColor',
  label = 'Background Color',
  defaultValue = '#ffffff',
  required = false,
  overrides = {},
}: ColorFieldOptions = {}): TextField => {
  const baseField: TextField = {
    name,
    type: 'text',
    label,
    defaultValue,
    required,
    admin: {
      components: {
        Field: '@/fields/color/ColorPickerField#ColorPickerField',
      },
    },
  }

  return deepMerge(baseField, overrides)
}
