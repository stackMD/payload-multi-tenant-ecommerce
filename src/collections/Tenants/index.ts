import type { CollectionConfig } from 'payload'

import { isSuperAdminAccess } from './access/isSuperAdmin'
import { updateAndDeleteAccess } from './access/updateAndDelete'

export const Tenants: CollectionConfig = {
  slug: 'tenants',
  labels: {
    singular: {
      en: 'Tenant',
      ar: 'المحل',
    },
    plural: {
      en: 'Tenants',
      ar: 'المحلات',
    },
  },
  access: {
    create: isSuperAdminAccess,
    delete: updateAndDeleteAccess,
    read: ({ req }) => Boolean(req.user),
    update: updateAndDeleteAccess,
  },
  admin: {
    useAsTitle: 'name',
    group: "Tenants",
  },
  versions: true,
  fields: [
    {
      name: 'name',
      type: 'text',
      label: {
        en: 'Name',
        ar: 'الاسم',
      },
      required: true,
    },
    {
      name: 'domain',
      type: 'text',
      label: {
        en: 'Domain',
        ar: 'النطاق',
      },
      admin: {
        description: {
          en: 'Used for domain-based tenant handling',
          ar: 'يستخدم للتعامل مع المحلات بناءً على النطاق',
        },
      },
    },
    {
      name: 'slug',
      type: 'text',
      label: {
        en: 'Slug',
        ar: 'الرابط',
      },
      admin: {
        description: {
          en: 'Used for url paths, example: /tenant-slug/page-slug',
          ar: 'يستخدم لمسارات الرابط، مثال: /tenant-slug/page-slug',
        },
      },
      index: true,
    },
    // {
    //   name: 'allowPublicRead',
    //   type: 'checkbox',
    //   label: {
    //     en: 'Allow Public Read',
    //     ar: 'السماح بالقراءة العامة',
    //   },
    //   admin: {
    //     description: {
    //       en: 'If checked, logging in is not required to read. Useful for building public pages.',
    //       ar: 'إذا تم تحديده، لا يلزم تسجيل الدخول للقراءة. مفيد لبناء الصفحات العامة.',
    //     },
    //     position: 'sidebar',
    //   },
    //   defaultValue: false,
    //   index: true,
    // },
  ],
}
