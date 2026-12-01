'use client'

import React from 'react'
import type { TextFieldClientComponent } from 'payload'
import { FieldDescription, FieldError, FieldLabel, useField } from '@payloadcms/ui'

import {
  getColorPresetLabel,
  isDarkColor,
  MEGWAH_COLOR_PRESETS,
} from './presets'
import './ColorPickerField.scss'

export const ColorPickerField: TextFieldClientComponent = ({ field, path }) => {
  const { value, setValue, showError, errorMessage } = useField<string>({ path })
  const currentColor = value || '#ffffff'
  const readOnly = Boolean(field.admin?.readOnly)
  const labelName = getColorPresetLabel(currentColor)

  return (
    <div className="megwah-color-picker field-type text">
      <FieldLabel
        htmlFor={`field-${path}`}
        label={field.label}
        localized={field.localized}
        required={field.required}
      />

      <div className="megwah-color-picker__header-bar">
        <div className="megwah-color-picker__selected-info">
          <span
            className="megwah-color-picker__preview-swatch"
            style={{ backgroundColor: currentColor }}
            aria-hidden
          />
          <span className="megwah-color-picker__selected-name">{labelName}</span>
        </div>

        {!readOnly && (
          <div className="megwah-color-picker__actions">
            <label className="megwah-color-picker__wheel-label">
              <span className="megwah-color-picker__wheel-dot" aria-hidden />
              <span>Custom Color Wheel</span>
              <input
                id={`field-${path}`}
                type="color"
                value={/^#[0-9a-fA-F]{6}$/.test(currentColor) ? currentColor : '#ffffff'}
                onChange={(e) => setValue(e.target.value)}
                className="megwah-color-picker__wheel-input"
                aria-label="Pick custom color from color wheel"
              />
            </label>

            {currentColor.toLowerCase() !== '#ffffff' && (
              <button
                type="button"
                onClick={() => setValue('#ffffff')}
                className="megwah-color-picker__reset-btn"
              >
                Reset to White
              </button>
            )}
          </div>
        )}
      </div>

      <div className="megwah-color-picker__grid" role="radiogroup" aria-label="Color presets">
        {MEGWAH_COLOR_PRESETS.map((preset) => {
          const isSelected = currentColor.toLowerCase() === preset.value.toLowerCase()
          const dark = isDarkColor(preset.value)
          return (
            <button
              key={preset.value}
              type="button"
              role="radio"
              disabled={readOnly}
              aria-checked={isSelected}
              onClick={() => setValue(preset.value)}
              className={`megwah-color-picker__swatch-btn ${
                isSelected ? 'megwah-color-picker__swatch-btn--active' : ''
              }`}
            >
              <span
                className="megwah-color-picker__swatch-circle"
                style={{
                  backgroundColor: preset.value,
                  color: dark ? '#ffffff' : '#163804',
                }}
              >
                {isSelected ? '✓' : ''}
              </span>
              <span className="megwah-color-picker__swatch-label">{preset.label}</span>
            </button>
          )
        })}
      </div>

      <FieldError message={errorMessage} showError={showError} />
      <FieldDescription description={field.admin?.description} path={path} />
    </div>
  )
}
