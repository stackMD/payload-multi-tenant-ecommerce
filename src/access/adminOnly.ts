import { isSuperAdminSafe, isUser } from '@/access/userHelpers'
import { getUserTenantIDs } from '@/utilities/getUserTenantIDs'
import type { Access } from 'payload'

export const adminOnly: Access = ({ req }) => {
  if (!req.user) {
    return false
  }

  // Check if user is a User type and is super admin
  if (isUser(req.user) && isSuperAdminSafe(req.user)) {
    return true
  }

  // Check if user is a User type and has tenant access
  if (isUser(req.user)) {
    const tenantIDs = getUserTenantIDs(req.user, 'tenant-admin')
    if (tenantIDs.length > 0) {
      return {
        tenant: {
          in: tenantIDs,
        },
      }
    }
  }

  return false
}
