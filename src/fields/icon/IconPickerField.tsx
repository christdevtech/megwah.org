'use client'

import React, { useMemo, useState } from 'react'
import type { TextFieldClientComponent } from 'payload'
import { FieldDescription, FieldError, FieldLabel, useField } from '@payloadcms/ui'

import {
  getIconEntry,
  ICON_CATEGORY_LABELS,
  ICON_LIST,
  type IconCategory,
} from '@/components/megwah/icons/registry'
import './IconPickerField.scss'

export const IconPickerField: TextFieldClientComponent = ({ field, path }) => {
  const { value, setValue, showError, errorMessage } = useField<string>({ path })
  const customConfig = (field.admin?.custom || {}) as {
    defaultCategory?: IconCategory | 'all'
  }

  const [isOpen, setIsOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState<IconCategory | 'all'>(
    customConfig.defaultCategory || 'all',
  )

  const selectedEntry = getIconEntry(value)

  const filteredIcons = useMemo(() => {
    const q = search.trim().toLowerCase()
    return ICON_LIST.filter((item) => {
      const matchesCategory = activeCategory === 'all' || item.category === activeCategory
      if (!matchesCategory) return false
      if (!q) return true
      return (
        item.name.toLowerCase().includes(q) ||
        item.label.toLowerCase().includes(q) ||
        item.keywords.some((kw) => kw.toLowerCase().includes(q))
      )
    })
  }, [activeCategory, search])

  const readOnly = Boolean(field.admin?.readOnly)
  const SelectedComponent = selectedEntry?.Component

  return (
    <div className="megwah-icon-picker field-type text">
      <FieldLabel
        htmlFor={`field-${path}`}
        label={field.label}
        localized={field.localized}
        required={field.required}
      />

      <div className="megwah-icon-picker__trigger-row">
        <button
          id={`field-${path}`}
          type="button"
          disabled={readOnly}
          aria-expanded={isOpen}
          onClick={() => setIsOpen((prev) => !prev)}
          className="megwah-icon-picker__trigger"
        >
          <span className="megwah-icon-picker__preview">
            {SelectedComponent ? (
              <span className="megwah-icon-picker__preview-badge">
                <SelectedComponent size={17} aria-hidden />
              </span>
            ) : (
              <span className="megwah-icon-picker__preview-badge megwah-icon-picker__preview-badge--empty">
                ?
              </span>
            )}
            <span className="megwah-icon-picker__preview-text">
              <span className="megwah-icon-picker__preview-label">
                {selectedEntry ? selectedEntry.label : value || 'Select an icon...'}
              </span>
              {value && <span className="megwah-icon-picker__preview-key">{value}</span>}
            </span>
          </span>
          <span className="megwah-icon-picker__chevron">{isOpen ? '▲' : '▼'}</span>
        </button>

        {!field.required && !readOnly && value && (
          <button
            type="button"
            className="megwah-icon-picker__clear"
            onClick={() => setValue('')}
          >
            Clear
          </button>
        )}
      </div>

      {isOpen && !readOnly && (
        <div className="megwah-icon-picker__panel">
          <div className="megwah-icon-picker__controls">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search icons (e.g. tree, water, youth, facebook)..."
              className="megwah-icon-picker__search"
              autoFocus
            />
            <div className="megwah-icon-picker__tabs" role="tablist" aria-label="Icon categories">
              {(Object.keys(ICON_CATEGORY_LABELS) as Array<IconCategory | 'all'>).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={activeCategory === cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`megwah-icon-picker__tab ${
                    activeCategory === cat ? 'megwah-icon-picker__tab--active' : ''
                  }`}
                >
                  {ICON_CATEGORY_LABELS[cat]}
                </button>
              ))}
            </div>
          </div>

          {filteredIcons.length > 0 ? (
            <div className="megwah-icon-picker__grid" role="listbox" aria-label="Available icons">
              {filteredIcons.map((item) => {
                const IconComp = item.Component
                const isSelected = value === item.name
                return (
                  <button
                    key={item.name}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    title={`${item.label} (${item.name})`}
                    onClick={() => {
                      setValue(item.name)
                      setIsOpen(false)
                    }}
                    className={`megwah-icon-picker__item ${
                      isSelected ? 'megwah-icon-picker__item--selected' : ''
                    }`}
                  >
                    <span className="megwah-icon-picker__item-icon">
                      <IconComp size={20} aria-hidden />
                    </span>
                    <span className="megwah-icon-picker__item-label">{item.label}</span>
                  </button>
                )
              })}
            </div>
          ) : (
            <div className="megwah-icon-picker__empty">
              No icons match &ldquo;{search}&rdquo;.
            </div>
          )}
        </div>
      )}

      <FieldError message={errorMessage} showError={showError} />
      <FieldDescription description={field.admin?.description} path={path} />
    </div>
  )
}

