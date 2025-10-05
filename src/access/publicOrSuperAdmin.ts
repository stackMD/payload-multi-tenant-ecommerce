import { isSuperAdminSafe, isUser } from '@/access/userHelpers'
import type { Access } from 'payload'

/**
 * Access control that allows public access (no user) or super admins only.
 * Used for customer registration where we want to allow public sign-up
 * but prevent tenant admins from creating customer accounts.
 */
export const publicOrSuperAdmin: Access = ({ req }) => {
  // Allow public access (no user logged in)
  if (!req.user) {
    return true
  }

  // Allow super admins
  if (isUser(req.user) && isSuperAdminSafe(req.user)) {
    return true
  }

  // Block tenant admins and other authenticated users from creating customers
  return false
}
