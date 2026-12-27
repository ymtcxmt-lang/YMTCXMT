export interface ServiceItem {
  slug: string;
  title: string;
  category: string;
  summary: string;
  description: string[];
  deliverables: string[];
  tokenNote: string;
  image: string;
}

export interface TokenPack {
  id: string;
  name: string;
  tokens: number;
  priceUsd: string;
  priceInr: string;
  note: string;
}

export interface NewsArticle {
  slug: string;
  title: string;
  category: string;
  tags?: string[];
  date: string;
  dateDisplay: string;
  readTime: string;
  featured: boolean;
  image: string;
  excerpt: string;
  content: string[];
}

/* Editable placeholders — admin will manage live records in Phase 5 via Supabase */
export const PLACEHOLDER_TOKEN_PACKS: TokenPack[] = [
  {
    id: 'starter-10',
    name: 'Starter Pack',
    tokens: 10,
    priceUsd: '$1',
    priceInr: '[INR_PRICE]',
    note: 'Pay-per-solution starter credit (editable by admin).',
  },
  {
    id: 'standard-100',
    name: 'Standard Pack',
    tokens: 100,
    priceUsd: '$10',
    priceInr: '[INR_PRICE]',
    note: 'Flexible balance for multiple online resolutions (editable by admin).',
  },
];

export const PLACEHOLDER_SERVICES: ServiceItem[] = [
  {
    slug: 'remote-diagnostics-troubleshooting',
    title: 'Remote Diagnostics & Troubleshooting',
    category: 'System & Software',
    summary:
      'Step-by-step online diagnosis for boot failures, storage errors, memory instability, and driver conflicts.',
    description: [
      'Submit your device symptoms and optional screenshots or logs. Our team reviews every request first to check whether the issue can be resolved online or requires physical hardware repair.',
      'If it is a physical hardware fault, we share a nearby repair center recommendation with zero shares charged. For software/configuration problems, you receive a clear share quote before any credit is held.',
    ],
    deliverables: [
      'Initial triage to separate hardware vs. software root causes',
      'Clear share quote before work begins',
      'Guided online resolution with private message thread',
      'Full share refund if the issue turns out to be physical hardware',
    ],
    tokenNote: 'Quoted per request by admin (starting packs: $1 = 10 shares)',
    image: '/assets/cpu-blue.jpg',
  },
  {
    slug: 'storage-nvme-health-review',
    title: 'NVMe SSD & Storage Health Advisory',
    category: 'Storage Solutions',
    summary:
      'Online evaluation for NVMe detection issues, SMART health indicators, partitioning, and performance drops.',
    description: [
      'Modern NVMe SSDs depend on healthy controller firmware, PCIe lane negotiation, and proper OS alignment. Share your drive symptoms and diagnostic exports for remote review.',
      'When physical controller or NAND failure is suspected, you will be referred to an authorized or local repair center with no share deduction.',
    ],
    deliverables: [
      'PCIe/NVMe configuration and bottleneck assessment',
      'SMART status review and backup guidance',
      'OS formatting, alignment, or firmware update checklist',
    ],
    tokenNote: 'Quoted per request by admin (starting packs: $1 = 10 shares)',
    image: '/assets/nvme-cyan.jpg',
  },
  {
    slug: 'memory-stability-consultation',
    title: 'DRAM / LPDDR & Memory Consultation',
    category: 'Memory & Architecture',
    summary:
      'Technical guidance on RAM compatibility, crashes, blue screens, dual-channel configuration, and module upgrades.',
    description: [
      'Whether diagnosing instability after an upgrade or evaluating DRAM specifications (LPDDR5, LPDDR6, DDR4/DDR5), get focused online engineering assistance.',
      'Requests are reviewed individually and quoted transparently in whole shares prior to work.',
    ],
    deliverables: [
      'Compatibility check for module type, speed, and capacity',
      'Stability troubleshooting for BSOD / memory-test failures',
      'Clear upgrade or repair recommendation',
    ],
    tokenNote: 'Quoted per request by admin (starting packs: $1 = 10 shares)',
    image: '/assets/ram-sodimm.jpg',
  },
  {
    slug: 'gpu-compute-display-support',
    title: 'GPU Driver, Rendering & Thermal Guidance',
    category: 'Graphics & AI',
    summary:
      'Online troubleshooting for GPU crashes, driver conflicts, high temperatures, and workstation/AI configuration.',
    description: [
      'Resolve display artifacts caused by driver corruption, compute stack misconfigurations, or fan/power curve issues with direct online support.',
      'If physical GPU die, VRAM, or PCB damage is detected, we guide you to a repair center at zero share cost.',
    ],
    deliverables: [
      'Clean driver and CUDA/compute environment review',
      'Thermal throttling and power profile tuning guidance',
      'Hardware fault screening before spending shares',
    ],
    tokenNote: 'Quoted per request by admin (starting packs: $1 = 10 shares)',
    image: '/assets/gpu-die.jpg',
  },
];

export const NEWS_CATEGORIES = [
  'All Updates',
  'Press Release',
  'Product Milestone',
  'Events',
  'Corporate',
] as const;

export const INITIAL_ARTICLES: NewsArticle[] = [];

