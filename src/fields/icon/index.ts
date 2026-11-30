import type { TextField } from 'payload'
import type { IconCategory, IconName } from '@/components/megwah/icons/registry'
import { getIconEntry } from '@/components/megwah/icons/registry'
import deepMerge from '@/utilities/deepMerge'

interface IconFieldOptions {
  name?: string
  label?: string
  defaultValue?: IconName
  required?: boolean
  defaultCategory?: IconCategory | 'all'
  overrides?: Partial<TextField>
}

export const iconField = ({
  name = 'icon',
  label = 'Icon',
  defaultValue = 'sprout',
  required = false,
  defaultCategory = 'all',
  overrides = {},
}: IconFieldOptions = {}): TextField => {
  const baseField: TextField = {
    name,
    type: 'text',
    label,
    defaultValue,
    required,
    validate: (value) => {
      if (!value) {
        return required ? 'Please select an icon.' : true
      }
      if (typeof value !== 'string' || !getIconEntry(value)) {
        return 'Please select a valid icon from the picker.'
      }
      return true
    },
    admin: {
      components: {
        Field: '@/fields/icon/IconPickerField#IconPickerField',
      },
      custom: {
        defaultCategory,
      },
    },
  }

  return deepMerge(baseField, overrides)
}

