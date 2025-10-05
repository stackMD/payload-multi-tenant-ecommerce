import type { File, Payload } from 'payload'

import type { Address, Transaction, VariantOption } from '@/payload-types'
import { contactFormData } from './contact-form'
import { contactPageData } from './contact-page'
import { homePageData } from './home'
import { imageHatData } from './image-hat'
import { imageHero1Data } from './image-hero-1'
import { imageTshirtBlackData } from './image-tshirt-black'
import { imageTshirtWhiteData } from './image-tshirt-white'
import { productHatData } from './product-hat'
import { productTshirtData, productTshirtVariant } from './product-tshirt'

const sizeVariantOptions = [
  { label: 'Small', value: 'small' },
  { label: 'Medium', value: 'medium' },
  { label: 'Large', value: 'large' },
  { label: 'X Large', value: 'xlarge' },
]

const colorVariantOptions = [
  { label: 'Charcoal', value: 'charcoal' },
  { label: 'Sand', value: 'sand' },
]

const baseAddressUSData: Transaction['billingAddress'] = {
  title: 'Ms.',
  firstName: 'Elena',
  lastName: 'Marquez',
  phone: '2135550199',
  company: 'Urban Threads',
  addressLine1: '742 Spring Street',
  addressLine2: 'Floor 5',
  city: 'Los Angeles',
  state: 'CA',
  postalCode: '90014',
  country: 'US',
}

const baseAddressCADData: Transaction['billingAddress'] = {
  title: 'Mr.',
  firstName: 'Kai',
  lastName: 'Lam',
  phone: '6475550102',
  addressLine1: '1188 Queen St W',
  city: 'Toronto',
  postalCode: 'M6J 1J5',
  country: 'CA',
}

type SeedSecondTenantArgs = {
  payload: Payload
  assets: {
    imageHat: File
    imageTshirtBlack: File
    imageTshirtWhite: File
    hero: File
  }
}

type MutableFile = File & { data: Buffer }

const cloneFile = (file: File, prefix: string): File => {
  const typedFile = file as MutableFile

  return {
    ...file,
    name: `${prefix}-${file.name}`,
    data: typedFile.data,
    size: typedFile.data.byteLength,
  }
}

type LexicalNode = {
  text?: string
  children?: LexicalNode[]
  [key: string]: unknown
}

type LexicalRoot = {
  root?: {
    children?: LexicalNode[]
  }
}

const setLexicalText = (node: LexicalNode | undefined, text: string): void => {
  if (node && typeof node === 'object') {
    node.text = text
  }
}

export const seedSecondTenant = async ({ payload, assets }: SeedSecondTenantArgs): Promise<void> => {
  payload.logger.info('— Seeding secondary tenant data...')

  const secondTenant = await payload.create({
    collection: 'tenants',
    data: {
      name: 'Urban Threads',
      slug: 'urban-threads',
      domain: 'urban.localhost:3000',
    },
  })

  const secondTenantAdmin = await payload.create({
    collection: 'users',
    data: {
      email: 'urban-admin@example.com',
      password: 'password',
      roles: ['user'],
      username: 'urban-admin',
      tenants: [
        {
          tenant: secondTenant.id,
          roles: ['tenant-admin'],
        },
      ],
    },
  })

  payload.logger.info(`— Created secondary tenant admin: ${secondTenantAdmin.email}`)

  const [
    customer,
    imageHat,
    imageTshirtBlack,
    imageTshirtWhite,
  imageHero,
  streetCategory,
    teesCategory,
    headwearCategory,
  ] = await Promise.all([
    payload.create({
      collection: 'customers',
      data: {
        name: 'Urban Customer',
        email: 'urban-customer@example.com',
        password: 'password',
        roles: ['customer'],
      },
    }),
    payload.create({
      collection: 'media',
      data: {
        ...imageHatData,
        alt: 'Charcoal snapback with Urban Threads emblem',
        tenant: secondTenant.id,
      },
      file: cloneFile(assets.imageHat, 'urban'),
    }),
    payload.create({
      collection: 'media',
      data: {
        ...imageTshirtBlackData,
        alt: 'Charcoal tee featuring the Urban Threads mark',
        tenant: secondTenant.id,
      },
      file: cloneFile(assets.imageTshirtBlack, 'urban'),
    }),
    payload.create({
      collection: 'media',
      data: {
        ...imageTshirtWhiteData,
        alt: 'Stone tee featuring the Urban Threads mark',
        tenant: secondTenant.id,
      },
      file: cloneFile(assets.imageTshirtWhite, 'urban'),
    }),
    payload.create({
      collection: 'media',
      data: {
        ...imageHero1Data,
        alt: 'Minimal shapes with neon accents for Urban Threads',
        tenant: secondTenant.id,
      },
      file: cloneFile(assets.hero, 'urban'),
    }),
    payload.create({
      collection: 'categories',
      data: {
        title: 'Street Essentials',
        slug: 'street-essentials',
        tenant: secondTenant.id,
      },
    }),
    payload.create({
      collection: 'categories',
      data: {
        title: 'Graphic Tees',
        slug: 'graphic-tees',
        tenant: secondTenant.id,
      },
    }),
    payload.create({
      collection: 'categories',
      data: {
        title: 'Headwear',
        slug: 'headwear',
        tenant: secondTenant.id,
      },
    }),
  ])

  payload.logger.info('— Seeding secondary tenant variant types and options...')

  const sizeVariantType = await payload.create({
    collection: 'variantTypes',
    data: {
      name: 'size',
      label: 'Size',
      tenant: secondTenant.id,
    },
  })

  const sizeVariantOptionsResults: VariantOption[] = []

  for (const option of sizeVariantOptions) {
    const result = await payload.create({
      collection: 'variantOptions',
      data: {
        ...option,
        variantType: sizeVariantType.id,
        tenant: secondTenant.id,
      },
    })
    sizeVariantOptionsResults.push(result)
  }

  const [small, medium, large, xlarge] = sizeVariantOptionsResults

  const colorVariantType = await payload.create({
    collection: 'variantTypes',
    data: {
      name: 'color',
      label: 'Color',
      tenant: secondTenant.id,
    },
  })

  const [charcoal, sand] = await Promise.all(
    colorVariantOptions.map((option) => {
      return payload.create({
        collection: 'variantOptions',
        data: {
          ...option,
          variantType: colorVariantType.id,
          tenant: secondTenant.id,
        },
      })
    }),
  )

  payload.logger.info('— Seeding secondary tenant products...')

  const baseHat = productHatData({
    galleryImage: imageHat,
    metaImage: imageHat,
    variantTypes: [colorVariantType],
      categories: [headwearCategory, streetCategory],
    relatedProducts: [],
  })

  const productHat = await payload.create({
    collection: 'products',
    depth: 0,
    data: {
      ...baseHat,
      title: 'Urban Snapback',
      slug: 'urban-snapback',
      priceInUSD: 2800,
      meta: {
        ...baseHat.meta,
        title: 'Urban Snapback | Urban Threads',
        description:
          'Finish your fit with the Urban Snapback — a structured cap with embroidered details and an adjustable snap for all-day comfort.',
      },
      tenant: secondTenant.id,
    },
  })

  const baseTshirt = productTshirtData({
    galleryImages: [
      { image: imageTshirtBlack, variantOption: charcoal },
      { image: imageTshirtWhite, variantOption: sand },
    ],
    metaImage: imageTshirtBlack,
    contentImage: imageHero,
    variantTypes: [colorVariantType, sizeVariantType],
      categories: [teesCategory, streetCategory],
    relatedProducts: [productHat],
  })

  const productTshirt = await payload.create({
    collection: 'products',
    depth: 0,
    data: {
      ...baseTshirt,
      title: 'Heritage Graphic Tee',
      slug: 'heritage-graphic-tee',
      priceInUSD: 5200,
      meta: {
        ...baseTshirt.meta,
        title: 'Heritage Graphic Tee | Urban Threads',
        description:
          'Soft-washed cotton, a relaxed drape, and a limited-run graphic inspired by downtown nights — the Heritage Tee is your everyday essential.',
      },
      tenant: secondTenant.id,
    },
  })

  const [
  smallHeritageVariant,
  mediumHeritageVariant,
  _largeHeritageVariant,
    xlargeHeritageVariant,
  ] = await Promise.all(
  [small, medium, large, xlarge].map((variantOption) =>
      payload.create({
        collection: 'variants',
        depth: 0,
        data: {
          ...productTshirtVariant({
            product: productTshirt,
            variantOptions: [variantOption, sand],
            priceInUSD: 5200,
          }),
          tenant: secondTenant.id,
        },
      }),
    ),
  )

  await Promise.all(
    [small, medium, large, xlarge].map((variantOption) =>
      payload.create({
        collection: 'variants',
        depth: 0,
        data: {
          ...productTshirtVariant({
            product: productTshirt,
            variantOptions: [variantOption, charcoal],
            priceInUSD: 5200,
            ...(variantOption.value === 'medium' ? { inventory: 0 } : {}),
          }),
          tenant: secondTenant.id,
        },
      }),
    ),
  )

  payload.logger.info('— Seeding secondary tenant contact form...')

  const secondTenantFormPayload = contactFormData()
  const confirmationRoot = secondTenantFormPayload.confirmationMessage as LexicalRoot | undefined
  const confirmationHeading = confirmationRoot?.root?.children?.[0]?.children?.[0]
  setLexicalText(confirmationHeading, 'Thanks for reaching out to Urban Threads.')
  if (Array.isArray(secondTenantFormPayload.emails)) {
    secondTenantFormPayload.emails = secondTenantFormPayload.emails.map((email) => ({
      ...email,
      subject: 'Urban Threads received your message.',
    }))
  }
  secondTenantFormPayload.title = 'Urban Support Form'
  secondTenantFormPayload.submitButtonLabel = 'Send Message'

  const contactForm = await payload.create({
    collection: 'forms',
    depth: 0,
    data: {
      ...secondTenantFormPayload,
      // tenant: secondTenant.id,
    },
  })

  payload.logger.info('— Seeding secondary tenant pages...')

  const homePagePayload = homePageData({
    contentImage: imageHero,
    metaImage: imageHat,
  })

  const hero = homePagePayload.hero as unknown as {
    richText?: LexicalRoot
    links?: Array<{
      link?: {
        label?: string
        [key: string]: unknown
      }
      [key: string]: unknown
    }>
  }
  const heroHeading = hero?.richText?.root?.children?.[0]?.children?.[0]
  setLexicalText(heroHeading, 'Urban Threads Collective')

  if (Array.isArray(hero?.links) && hero.links[0]?.link) {
    hero.links[0].link.label = 'Shop the drop'
  }
  if (Array.isArray(hero?.links) && hero.links[1]?.link) {
    hero.links[1].link.label = 'Contact support'
  }

  const layoutBlock = homePagePayload.layout?.[0] as unknown as {
    columns?: Array<{
      richText?: LexicalRoot
      [key: string]: unknown
    }>
  }
  const contentHeading = layoutBlock?.columns?.[0]?.richText?.root?.children?.[0]?.children?.[0]
  setLexicalText(contentHeading, 'Signature features')

  const contactPagePayload = contactPageData({
    contactForm,
  })
  contactPagePayload.title = 'Reach Urban Threads'
  const contactIntro = contactPagePayload.layout?.[0] as unknown as {
    introContent?: LexicalRoot
  }
  const introHeading = contactIntro?.introContent?.root?.children?.[0]?.children?.[0]
  setLexicalText(introHeading, 'Connect with our stylists:')

  await Promise.all([
    payload.create({
      collection: 'pages',
      depth: 0,
      data: {
        ...homePagePayload,
        tenant: secondTenant.id,
      },
    }),
    payload.create({
      collection: 'pages',
      depth: 0,
      data: {
        ...contactPagePayload,
        tenant: secondTenant.id,
      },
    }),
  ])

  payload.logger.info('— Seeding secondary tenant addresses...')

  await payload.create({
    collection: 'addresses',
    depth: 0,
    data: {
      customer: customer.id,
      ...(baseAddressUSData as Address),
    },
  })

  await payload.create({
    collection: 'addresses',
    depth: 0,
    data: {
      customer: customer.id,
      ...(baseAddressCADData as Address),
    },
  })

  payload.logger.info('— Seeding secondary tenant transactions...')

  const pendingTransaction = await payload.create({
    collection: 'transactions',
    data: {
      currency: 'USD',
      customer: customer.id,
      paymentMethod: 'stripe',
      stripe: {
        customerID: 'cus_urban_001',
        paymentIntentID: 'pi_urban_pending',
      },
      status: 'pending',
      billingAddress: baseAddressUSData,
    },
  })

  const succeededTransaction = await payload.create({
    collection: 'transactions',
    data: {
      currency: 'USD',
      customer: customer.id,
      paymentMethod: 'stripe',
      stripe: {
        customerID: 'cus_urban_001',
        paymentIntentID: 'pi_urban_success',
      },
      status: 'succeeded',
      billingAddress: baseAddressUSData,
    },
  })

  payload.logger.info('— Seeding secondary tenant carts...')

  await payload.create({
    collection: 'carts',
    data: {
      customer: customer.id,
      currency: 'USD',
      items: [
        {
          product: productTshirt.id,
          variant: mediumHeritageVariant.id,
          quantity: 1,
        },
      ],
    },
  })

  const oldTimestamp = new Date('2024-06-01T00:00:00Z').toISOString()

  await payload.create({
    collection: 'carts',
    data: {
      currency: 'USD',
      createdAt: oldTimestamp,
      items: [
        {
          product: productHat.id,
          quantity: 1,
        },
      ],
    },
  })

  await payload.create({
    collection: 'carts',
    data: {
      customer: customer.id,
      currency: 'USD',
      purchasedAt: new Date().toISOString(),
      subtotal: 10400,
      items: [
        {
          product: productTshirt.id,
          variant: smallHeritageVariant.id,
          quantity: 1,
        },
        {
          product: productTshirt.id,
          variant: mediumHeritageVariant.id,
          quantity: 1,
        },
      ],
    },
  })

  payload.logger.info('— Seeding secondary tenant orders...')

  await payload.create({
    collection: 'orders',
    data: {
      amount: 10400,
      currency: 'USD',
      customer: customer.id,
      shippingAddress: baseAddressUSData,
      // tenant: secondTenant.id,
      items: [
        {
          product: productTshirt.id,
          variant: smallHeritageVariant.id,
          quantity: 1,
        },
        {
          product: productHat.id,
          quantity: 1,
        },
      ],
      status: 'completed',
      transactions: [succeededTransaction.id],
    },
  })

  await payload.create({
    collection: 'orders',
    data: {
      amount: 10400,
      currency: 'USD',
      customer: customer.id,
      shippingAddress: baseAddressUSData,
      // tenant: secondTenant.id,
      items: [
        {
          product: productTshirt.id,
            variant: xlargeHeritageVariant.id,
          quantity: 1,
        },
        {
          product: productHat.id,
          quantity: 1,
        },
      ],
      status: 'processing',
      transactions: [pendingTransaction.id],
    },
  })

  payload.logger.info('— Secondary tenant seeded successfully!')
}
