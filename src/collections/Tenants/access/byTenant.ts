import { isUser } from '@/access/userHelpers'
import { getUserTenantIDs } from '@/utilities/getUserTenantIDs'
import type { Access } from 'payload'
import { isSuperAdmin } from './isSuperAdmin'

export const filterByTenantRead: Access = (args) => {
  // Allow public tenants to be read by anyone
  if (!args.req.user) {
    return {
      allowPublicRead: {
        equals: true,
      },
    }
  }

  return true
}

export const canMutateTenant: Access = ({ req }) => {
  if (!req.user) {
    return false
  }

  if (isUser(req.user) && isSuperAdmin(req.user)) {
    return true
  }

  // Only Users (not Customers) can have tenant-admin access
  if (isUser(req.user)) {
    const tenantIDs = getUserTenantIDs(req.user, 'tenant-admin')
    if (tenantIDs.length > 0) {
      return {
        id: {
          in: tenantIDs,
        },
      }
    }
  }

  return false
}
