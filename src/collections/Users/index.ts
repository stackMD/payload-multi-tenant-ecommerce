import type { CollectionConfig } from 'payload'

import { tenantsArrayField } from '@payloadcms/plugin-multi-tenant/fields'
import { isSuperAdmin } from '../Tenants/access/isSuperAdmin'
import { createAccess } from './access/create'
import { readAccess } from './access/read'
import { updateAndDeleteAccess } from './access/updateAndDelete'
import { externalUsersLogin } from './endpoints/externalUsersLogin'
import { ensureUniqueUsername } from './hooks/ensureUniqueUsername'
import { setCookieBasedOnDomain } from './hooks/setCookieBasedOnDomain'

const defaultTenantArrayField = tenantsArrayField({
  tenantsArrayFieldName: 'tenants',
  tenantsArrayTenantFieldName: 'tenant',
  tenantsCollectionSlug: 'tenants',
  arrayFieldAccess: {},
  tenantFieldAccess: {},
  rowFields: [
    {
      name: 'roles',
      type: 'select',
      label: {
        en: 'Roles',
        ar: 'الأدوار',
      },
      defaultValue: ['tenant-viewer'],
      hasMany: true,
      options: [
        { label: { en: 'Tenant Admin', ar: 'مدير المحل' }, value: 'tenant-admin' },
        { label: { en: 'Tenant Viewer', ar: 'مشاهد المحل' }, value: 'tenant-viewer' },
      ],
      required: true,
    },
  ],
})

const Users: CollectionConfig = {
  slug: 'users',
  labels: {
    singular: {
      en: 'User',
      ar: 'المستخدم',
    },
    plural: {
      en: 'Users',
      ar: 'المستخدمين',
    },
  },
  access: {
    create: createAccess,
    delete: updateAndDeleteAccess,
    read: readAccess,
    update: updateAndDeleteAccess,
  },
  admin: {
    useAsTitle: 'email',
  },
  versions: true,
  auth: true,
  endpoints: [externalUsersLogin],
  fields: [
    {
      admin: {
        position: 'sidebar',
      },
      name: 'roles',
      type: 'select',
      label: {
        en: 'Roles',
        ar: 'الأدوار',
      },
      defaultValue: ['user'],
      hasMany: true,
      options: [
        { label: { en: 'Super Admin', ar: 'مدير عام' }, value: 'super-admin' },
        { label: { en: 'User', ar: 'مستخدم' }, value: 'user' },
      ],
      access: {
        update: ({ req }) => {
          return isSuperAdmin(req.user)
        },
      },
    },
    {
      name: 'username',
      type: 'text',
      label: {
        en: 'Username',
        ar: 'اسم المستخدم',
      },
      hooks: {
        beforeValidate: [ensureUniqueUsername],
      },
      index: true,
    },
    {
      ...defaultTenantArrayField,
      admin: {
        ...(defaultTenantArrayField?.admin || {}),
        position: 'sidebar',
      },
    },
  ],
  // The following hook sets a cookie based on the domain a user logs in from.
  // It checks the domain and matches it to a tenant in the system, then sets
  // a 'payload-tenant' cookie for that tenant.

  hooks: {
    afterLogin: [setCookieBasedOnDomain],
  },
}

export default Users
