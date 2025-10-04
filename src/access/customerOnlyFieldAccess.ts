import { isCustomer, isSuperAdminSafe, isUser } from '@/access/userHelpers'
import { getUserTenantIDs } from '@/utilities/getUserTenantIDs'
import type { FieldAccess } from 'payload'

export const customerOnlyFieldAccess: FieldAccess = ({ req }) => {
  if (!req.user) {
    return false
  }

  // Super admins can access customer fields for management purposes
  if (isUser(req.user) && isSuperAdminSafe(req.user)) {
    return true
  }

  // Tenant admins can access customer fields within their tenants
  if (isUser(req.user)) {
    const tenantIDs = getUserTenantIDs(req.user, 'tenant-admin')
    if (tenantIDs.length > 0) {
      return true
    }
  }

  // Customers can access their own customer fields
  if (isCustomer(req.user)) {
    return true
  }

  return false
}
