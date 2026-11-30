import React from 'react'
import { getIconEntry, type IconName } from './registry'

export interface MegwahIconProps {
  name?: string | null
  fallback?: IconName
  className?: string
  size?: number | string
  'aria-hidden'?: boolean
}

export const MegwahIcon: React.FC<MegwahIconProps> = ({
  name,
  fallback = 'sprout',
  className,
  size,
  'aria-hidden': ariaHidden = true,
}) => {
  const entry = getIconEntry(name) ?? getIconEntry(fallback)
  if (!entry) return null

  const IconComponent = entry.Component
  return <IconComponent className={className} size={size} aria-hidden={ariaHidden} />
}

