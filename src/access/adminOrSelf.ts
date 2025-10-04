import { isSuperAdminSafe, isUser } from '@/access/userHelpers'
import { getUserTenantIDs } from '@/utilities/getUserTenantIDs'
import type { Access, AccessResult } from 'payload'

/**
 * The ID of the document matches that of the user or the user is an admin.
 *
 * Useful to allow users to manage their own account, but not others.
 */
export const adminOrSelf: Access = ({ req }) => {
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

  // For any authenticated user (User or Customer), allow access to their own record
  return {
    id: {
      equals: req.user.id,
    },
  }
}
