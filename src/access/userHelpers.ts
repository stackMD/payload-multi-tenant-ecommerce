import { Customer, User } from '@/payload-types'

/**
 * Type guard to check if a user is actually a User (not a Customer)
 */
export const isUser = (user: User | Customer | null): user is User => {
  if (!user) return false
  return 'collection' in user ? user.collection === 'users' : true
}

/**
 * Type guard to check if a user is actually a Customer (not a User)
 */
export const isCustomer = (user: User | Customer | null): user is Customer => {
  if (!user) return false
  return 'collection' in user ? user.collection === 'customers' : false
}

/**
 * Safely check if a user (User or Customer) is a super admin
 * Only Users can be super admins, customers will always return false
 */
export const isSuperAdminSafe = (user: User | Customer | null): boolean => {
  if (!isUser(user)) return false
  return Boolean(user.roles?.includes('super-admin'))
}

/**
 * Safely get user roles, handling both User and Customer types
 */
export const getUserRoles = (user: User | Customer | null): string[] => {
  if (!user) return []
  if (isUser(user)) {
    return user.roles || []
  }
  if (isCustomer(user)) {
    return user.roles || []
  }
  return []
}

/**
 * Check if user has any of the specified roles
 */
export const userHasRole = (user: User | Customer | null, roles: string[]): boolean => {
  const userRoles = getUserRoles(user)
  return roles.some(role => userRoles.includes(role))
}