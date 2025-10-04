import { isSuperAdminSafe, isUser } from '@/access/userHelpers'
import { getUserTenantIDs } from '@/utilities/getUserTenantIDs'
import type { Access, AccessResult } from 'payload'

export const adminOrPublishedStatus: Access = ({ req }) => {
  // Check if user is a User type and is super admin
  if (req.user && isUser(req.user) && isSuperAdminSafe(req.user)) {
    return true
  }

  // Check if user is a User type and has tenant admin access
  if (req.user && isUser(req.user)) {
    const tenantIDs = getUserTenantIDs(req.user, 'tenant-admin')
    if (tenantIDs.length > 0) {
      return {
        tenant: {
          in: tenantIDs,
        },
      } as AccessResult
    }
  }

  // For everyone else (customers, non-admin users, or no user), only show published content
  return {
    _status: {
      equals: 'published',
    },
  }
}
