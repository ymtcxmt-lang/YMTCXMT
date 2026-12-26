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
  category: 'Press Release' | 'Product Milestone' | 'Events' | 'Corporate';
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

export const INITIAL_ARTICLES: NewsArticle[] = [
  {
    slug: 'g5-platform-mass-production',
    title: '5th-Generation DRAM Technology Platform (G5) Enters High-Volume Mass Production',
    category: 'Press Release',
    date: '2026-09-20',
    dateDisplay: 'September 20, 2026',
    readTime: '4 min read',
    featured: true,
    image: '/assets/news-hero.jpg',
    excerpt:
      'Officially unveiled at the World Manufacturing Convention, the G5 architecture elevates wafer bit-density, power efficiency, and global DRAM supply chain resilience across next-generation LPDDR5X and DDR5 lines.',
    content: [
      'Today we announced the full mass production of our 5th-generation DRAM technology platform (G5 Platform), marking a significant engineering milestone in high-density memory manufacturing and supply continuity.',
      'Engineered to satisfy surging global demand for cloud computing, mobile AI inference, and enterprise workloads, the G5 Platform delivers substantial improvements in cell density, parasitic capacitance control, and thermal efficiency compared with previous nodes.',
      'Key highlights of the G5 rollout include full qualification across both standalone high-speed dies and stacked multi-chip packages up to 24GB.',
      'Improved wafer throughput and defect density metrics driven by next-generation lithography and automated metrology.',
      'Broader product compatibility across server RDIMM, workstation CUDIMM, and flagship mobile LPDDR5X/LPDDR6 portfolios.',
      'With G5 production ramping smoothly across fabrication lines, ecosystem partners and OEMs gain dependable, multi-year access to advanced memory bandwidth required for next-generation AI-ready hardware.',
    ],
  },
  {
    slug: 'lpddr6-commercial-debut',
    title: 'Industry-First Commercial Mass Production of 12800 Mbps LPDDR6 Mobile Memory',
    category: 'Product Milestone',
    date: '2026-09-07',
    dateDisplay: 'September 7, 2026',
    readTime: '5 min read',
    featured: false,
    image: '/assets/prod-lpddr5x.jpg',
    excerpt:
      'Delivering 12800 Mbps peak data rates in a compact 16GB package, LPDDR6 brings unprecedented bandwidth and lower active power to flagship smartphones and on-device AI platforms.',
    content: [
      'Our flagship LPDDR6 mobile memory portfolio has officially achieved commercial mass production and debuted in next-generation foldable and flagship smartphones.',
      'The 16GB packaged LPDDR6 chip reaches a maximum data transfer rate of 12800 Mbps, empowering mobile processors to run larger on-device language models, high-frame-rate computational photography, and seamless multitasking without thermal throttling.',
      'Through refined dynamic voltage scaling and sub-channel efficiency enhancements, LPDDR6 lowers power consumption per bit transferred—translating directly into longer real-world battery endurance for compact devices.',
    ],
  },
  {
    slug: 'ddr5-portfolio-showcase',
    title: 'Expanded DDR5 & LPDDR5X Portfolio Debuts at International Semiconductor Showcase',
    category: 'Events',
    date: '2026-06-18',
    dateDisplay: 'June 18, 2026',
    readTime: '3 min read',
    featured: false,
    image: '/assets/prod-ddr5.jpg',
    excerpt:
      'Live server and workstation demonstrations spotlighted 24Gb DDR5 dies reaching 8000 Mbps alongside modular CUDIMM, CSODIMM, and MRDIMM solutions.',
    content: [
      'At this year’s flagship semiconductor exhibition, engineering teams demonstrated end-to-end memory subsystems built around 24Gb high-density DDR5 dies running continuously at 8000 Mbps.',
      'Visitors explored hands-on hardware racks spanning enterprise RDIMM and MRDIMM server boards, clocked CUDIMM/CSODIMM client modules, and ultra-slim LPCAMM2 laptop reference designs.',
      'Joint platform briefings with motherboard, CPU, and cloud infrastructure partners emphasized rapid interoperability testing and simplified thermal design guidelines for 2026–2027 hardware refreshes.',
    ],
  },
  {
    slug: 'lpddr5x-lpcamm2-ramp',
    title: 'LPDDR5X Standalone Dies, Packaged Chips & LPCAMM2 Modules Scale to 10667 Mbps',
    category: 'Product Milestone',
    date: '2026-04-28',
    dateDisplay: 'April 28, 2026',
    readTime: '4 min read',
    featured: false,
    image: '/assets/prod-lpddr5x.jpg',
    excerpt:
      'A complete low-power memory ecosystem now supports both soldered mobile flagships and serviceable next-generation ultrabooks with unified speed grading up to 10667 Mbps.',
    content: [
      'Responding to strong customer demand across both mobile OEMs and commercial PC vendors, our LPDDR5X lineup has expanded across standalone dies, FBGA packages, and compression-mounted LPCAMM2 modules.',
      'LPCAMM2 combines the low power draw of mobile LPDDR5X with user-serviceable modularity—reducing motherboard footprint by over 60% compared to stacked dual-channel SODIMM layouts.',
      'Full engineering sample kits and reference layout schematics are now available through authorized technical support channels.',
    ],
  },
  {
    slug: 'cleanroom-sustainability-report',
    title: 'Smart Fab Sustainability Milestone: Water Recycling & Clean Energy Expansion',
    category: 'Corporate',
    date: '2026-03-12',
    dateDisplay: 'March 12, 2026',
    readTime: '3 min read',
    featured: false,
    image: '/assets/news-hero.jpg',
    excerpt:
      'Upgraded ultrapure water reclamation loops and rooftop solar installations achieved significant reductions in per-wafer resource intensity across manufacturing facilities.',
    content: [
      'Our latest annual sustainability progress update highlights measurable gains in energy efficiency, emissions abatement, and water conservation inside high-volume DRAM cleanrooms.',
      'By deploying closed-loop ultrapure water recovery and high-efficiency heat-exchange chillers, participating production lines achieved substantial reductions in municipal water withdrawal per processed wafer.',
      'Multi-year procurement agreements for renewable electricity continue to advance our long-term commitment to low-carbon semiconductor manufacturing.',
    ],
  },
  {
    slug: 'industrial-ddr4-lpddr4x-commitment',
    title: 'Extended Lifecycle Commitment Announced for DDR4 & LPDDR4X Embedded Partners',
    category: 'Press Release',
    date: '2026-01-22',
    dateDisplay: 'January 22, 2026',
    readTime: '3 min read',
    featured: false,
    image: '/assets/prod-ddr4.jpg',
    excerpt:
      'Dedicated production allocation ensures uninterrupted multi-year supply of mainstream DDR4 and automotive-grade LPDDR4X packages for industrial and consumer electronics OEMs.',
    content: [
      'While flagship cloud and smartphone lines transition rapidly toward DDR5 and LPDDR6, reliable long-term supply of DDR4 and LPDDR4X remains vital for automotive infotainment, industrial automation, and smart home hardware.',
      'We have reaffirmed multi-year lifecycle support covering 8Gb/16Gb DDR4 components and extended-temperature (-40°C to 85°C) LPDDR4X packages.',
      'Qualified OEM partners can lock in predictable delivery schedules and comprehensive failure-analysis support through dedicated account teams.',
    ],
  },
];

