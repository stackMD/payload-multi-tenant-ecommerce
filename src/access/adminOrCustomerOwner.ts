import { isCustomer, isSuperAdminSafe, isUser } from '@/access/userHelpers'
import { getUserTenantIDs } from '@/utilities/getUserTenantIDs'
import type { Access, AccessResult } from 'payload'

export const adminOrCustomerOwner: Access = ({ req }) => {
  if (!req.user) {
    return false
  }

  // Check if user is a User type and is super admin
  if (isUser(req.user) && isSuperAdminSafe(req.user)) {
    return true
  }

  // Check if user is a User type and has tenant admin access
  if (isUser(req.user)) {
    const tenantIDs = getUserTenantIDs(req.user, 'tenant-admin')
    if (tenantIDs.length > 0) {
      return {
        tenant: {
          in: tenantIDs,
        },
      } as AccessResult
    }
  }

  // Check if user is a Customer and allow access to their own records
  if (isCustomer(req.user)) {
    return {
      customer: {
        equals: req.user.id,
      },
    } as AccessResult
  }

  return false
}
