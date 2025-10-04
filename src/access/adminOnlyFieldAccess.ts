import { isSuperAdminSafe, isUser } from '@/access/userHelpers'
import { getUserTenantIDs } from '@/utilities/getUserTenantIDs'
import type { FieldAccess } from 'payload'

export const adminOnlyFieldAccess: FieldAccess = ({ req }) => {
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
    return tenantIDs.length > 0
  }

  return false
}
