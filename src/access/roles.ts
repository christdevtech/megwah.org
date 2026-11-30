import type { Access } from 'payload'
import type { User } from '@/payload-types'

export const adminOnly: Access = ({ req: { user } }) => {
  const typedUser = user as User | null
  return Boolean(typedUser?.roles?.includes('admin'))
}

export const adminOrEditor: Access = ({ req: { user } }) => {
  const typedUser = user as User | null
  return Boolean(typedUser?.roles?.some((role) => ['admin', 'editor'].includes(role)))
}
