import { isCustomer, isSuperAdminSafe, isUser } from '@/access/userHelpers'
import type { Access, AccessResult } from 'payload'

/**
 * Access control for customer-owned records (orders, carts, addresses).
 * - Super admins have full access
 * - Customers can only access their own records
 * - Tenant admins have no access
 */
export const adminOrCustomerOwner: Access = ({ req }) => {
  if (!req.user) {
    return false
  }

  // Check if user is a User type and is super admin - full access
  if (isUser(req.user) && isSuperAdminSafe(req.user)) {
    return true
  }

  // Check if user is a Customer and allow access to their own records only
  if (isCustomer(req.user)) {
    return {
      customer: {
        equals: req.user.id,
      },
    } as AccessResult
  }

  // For tenant admins and other users, no access to customer-owned records
  return false
}
