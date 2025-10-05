import { CollectionOverride } from '@payloadcms/plugin-ecommerce/types'

export const productVariants: CollectionOverride = ({ defaultCollection }) => ({
  ...defaultCollection,
  fields: [
    ...(defaultCollection.fields ?? []),

    // Display name (read-only, auto-generated)
    {
      name: 'displayName',
      type: 'text',
      label: { en: 'Display Name', ar: 'اسم العرض' },
      admin: {
        readOnly: true,
        description: 'Auto-generated from product name + variant options',
      },
    },

    // Variant SKU
    {
      name: 'variantSku',
      type: 'text',
      required: true,
      unique: true,
      label: { en: 'Variant SKU', ar: 'رمز النوع (SKU)' },
      admin: {
        description:
          'Unique SKU for this specific variant, if not provided, will be auto-generated from product SKU + options',
        placeholder: 'e.g., TSHIRT-RED-L, PHONE-256GB-BLACK',
      },
    },

    // Cost price (internal)
    {
      name: 'costPrice',
      type: 'number',
      min: 0,
      label: { en: 'Cost Price', ar: 'سعر الشراء' },
      admin: {
        step: 0.01,
        description: 'Variant-specific cost price (overrides product base cost price)',
      },
    },

    // In stock boolean
    {
      name: 'inStock',
      type: 'checkbox',
      defaultValue: true,
      label: { en: 'In Stock', ar: 'متوفر' },
    },

    // Stock level
    {
      name: 'stock',
      type: 'number',
      defaultValue: 0,
      min: 0,
      label: { en: 'Stock', ar: 'المخزون' },
      admin: {
        step: 1,
        description: 'Current stock level for this variant (defaults to 0)',
      },
    },

    // Variant-specific image
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      label: { en: 'Variant Image', ar: 'صورة النوع' },
      admin: {
        description: 'Variant-specific image (optional)',
      },
    },
  ],
})