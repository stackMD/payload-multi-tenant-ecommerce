import { isSuperAdminSafe } from '@/access/userHelpers'
import { User } from '@/payload-types'
import type { Access } from 'payload'

export const isSuperAdminAccess: Access = ({ req }): boolean => {
  return isSuperAdminSafe(req.user)
}

export const isSuperAdmin = (user: User | null): boolean => {
  return Boolean(user?.roles?.includes('super-admin'))
}