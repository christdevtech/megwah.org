export interface ColorPreset {
  label: string
  value: string
  category: 'light' | 'dark' | 'accent'
}

export const MEGWAH_COLOR_PRESETS: ColorPreset[] = [
  { label: 'Pure White', value: '#ffffff', category: 'light' },
  { label: 'Warm Cream', value: '#f7f8f4', category: 'light' },
  { label: 'Soft Sage', value: '#eef2e7', category: 'light' },
  { label: 'Pale Leaf', value: '#e5eed9', category: 'light' },
  { label: 'Soft Slate', value: '#f1f5f9', category: 'light' },
  { label: 'Warm Sand', value: '#fef3c7', category: 'accent' },
  { label: 'Sky Mist', value: '#e0f2fe', category: 'accent' },
  { label: 'Forest Canopy', value: '#163804', category: 'dark' },
  { label: 'Deep Canopy', value: '#0d2101', category: 'dark' },
  { label: 'Rich Emerald', value: '#064e3b', category: 'dark' },
  { label: 'Slate Navy', value: '#0f172a', category: 'dark' },
  { label: 'Charcoal', value: '#18181b', category: 'dark' },
]

export function getColorPresetLabel(hex?: string | null): string {
  if (!hex) return 'Pure White'
  const normalized = hex.trim().toLowerCase()
  const match = MEGWAH_COLOR_PRESETS.find((p) => p.value.toLowerCase() === normalized)
  return match ? match.label : 'Custom Color'
}

/**
 * Determines whether a hex background color is dark (for automatic text/icon contrast).
 */
export function isDarkColor(hex?: string | null): boolean {
  if (!hex) return false
  const clean = hex.trim().replace(/^#/, '')
  if (!/^[0-9a-fA-F]{3}([0-9a-fA-F]{3})?$/.test(clean)) return false
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean
  const r = parseInt(full.slice(0, 2), 16)
  const g = parseInt(full.slice(2, 4), 16)
  const b = parseInt(full.slice(4, 6), 16)
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  return luminance < 0.45
}
