import { isSuperAdminSafe, isUser } from '@/access/userHelpers'
import type { Access } from 'payload'

/**
 * Access control that only allows super admins.
 * Used for collections that are shared across tenants (customers, orders, carts, addresses)
 * and should not be accessible to tenant admins.
 */
export const superAdminOnly: Access = ({ req }) => {
  if (!req.user) {
    return false
  }

  // Only super admins have access
  if (isUser(req.user) && isSuperAdminSafe(req.user)) {
    return true
  }

  return false
}
