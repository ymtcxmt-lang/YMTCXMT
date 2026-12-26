export const SITE = {
  name: process.env.NEXT_PUBLIC_SITE_NAME || 'YMT C XMT',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'https://example.com',
  supportEmail: '[SUPPORT_EMAIL]',
  pressEmail: '[PRESS_EMAIL]',
  phone: '[PHONE_NUMBER]',
  address: '[BUSINESS_ADDRESS]',
  copyright: `© ${new Date().getFullYear()} YMT C XMT. All rights reserved.`,
} as const;

export const PRODUCT_TABS = [
  { id: 'lpddr6', label: 'LPDDR6 Overview' },
  { id: 'lpddr5', label: 'LPDDR5 Overview' },
  { id: 'nvme', label: 'NVMe SSD Overview' },
  { id: 'dram', label: 'RAM / DRAM Overview' },
  { id: 'cpu', label: 'CPU Overview' },
  { id: 'gpu', label: 'GPU Overview' },
] as const;

export type ProductTabId = (typeof PRODUCT_TABS)[number]['id'];

