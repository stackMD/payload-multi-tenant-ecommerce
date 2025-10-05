import { isSuperAdminSafe, isUser } from '@/access/userHelpers'
import type { Access } from 'payload'

/**
 * The ID of the document matches that of the user or the user is a super admin.
 *
 * Useful to allow users to manage their own account, but not others.
 * Only super admins get elevated access - tenant admins are treated like regular users.
 */
export const adminOrSelf: Access = ({ req }) => {
  if (!req.user) {
    return false
  }

  // Only super admins get elevated access
  if (isUser(req.user) && isSuperAdminSafe(req.user)) {
    return true
  }

  // For any authenticated user (User or Customer), allow access to their own record only
  return {
    id: {
      equals: req.user.id,
    },
  }
}
