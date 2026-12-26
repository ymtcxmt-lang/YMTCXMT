/* ============================================================
   Centralized Content & Product Data
   Edit SITE_CONFIG, PRODUCTS, and ARTICLES to customize easily.
   ============================================================ */

window.SITE_CONFIG = {
  brandName: 'YMT C XMT',
  brandSubtitle: 'Memory Technologies',
  copyright: '© 2026 YMT C XMT. All rights reserved.',
  pressEmail: 'press@example-memory.com',
  salesEmail: 'sales@example-memory.com'
};

window.PRODUCT_CATEGORIES = [
  { id: 'all', label: 'All Products' },
  { id: 'DDR5', label: 'DDR5 & Modules' },
  { id: 'LPDDR5X', label: 'LPDDR6 / LPDDR5X' },
  { id: 'DDR4', label: 'DDR4' },
  { id: 'LPDDR4', label: 'LPDDR4 / 4X' }
];

window.PRODUCTS = [
  {
    id: 'ddr5-die-24gb',
    name: 'DDR5 High-Density DRAM Die',
    code: 'CX-D5G5-24G',
    category: 'DDR5',
    categoryLabel: 'DDR5 & Modules',
    status: 'Mass Production',
    statusType: 'mp',
    image: 'assets/prod-ddr5.jpg',
    speed: '8000 Mbps',
    density: '16Gb / 24Gb',
    voltage: '1.1V (VDD)',
    package: '78-Ball / 96-Ball FBGA',
    tempRange: '0°C to 95°C',
    busWidth: 'x8 / x16',
    formFactors: ['UDIMM', 'SODIMM', 'RDIMM', 'CUDIMM'],
    summary: '5th-generation high-bandwidth DDR5 silicon engineered for AI servers, cloud clusters, and next-gen desktop platforms.',
    highlights: [
      'On-Die ECC (ODECC) and improved row-hammer mitigation for mission-critical uptime',
      'Dual independent 32-bit sub-channels maximize concurrent memory utilization',
      'Peak transfer rate up to 8000 Mbps with optimized thermal envelope',
      'Compatible with mainstream enterprise and client JEDEC DDR5 controllers'
    ],
    applications: ['AI & Cloud Servers', 'Workstations', 'Desktop PCs']
  },
  {
    id: 'ddr5-rdimm-server',
    name: 'DDR5 Enterprise RDIMM / MRDIMM',
    code: 'CX-RD5-64G',
    category: 'DDR5',
    categoryLabel: 'DDR5 & Modules',
    status: 'Mass Production',
    statusType: 'mp',
    image: 'assets/prod-ddr5.jpg',
    speed: '6400–8000 Mbps',
    density: '32GB / 64GB / 96GB',
    voltage: '1.1V / PMIC',
    package: '288-Pin RDIMM',
    tempRange: '0°C to 85°C',
    busWidth: '80-bit (ECC)',
    formFactors: ['RDIMM', 'MRDIMM'],
    summary: 'Registered server memory modules delivering high capacity per slot and integrated power management for hyperscale data centers.',
    highlights: [
      'Dedicated onboard PMIC for granular voltage regulation and power savings',
      'High-reliability PCB layout verified for 24/7 continuous rack workloads',
      'MRDIMM multiplexer architecture supports doubled host data bandwidth',
      'Comprehensive server vendor platform qualification support'
    ],
    applications: ['Hyperscale Data Center', 'Database Systems', 'Virtualization']
  },
  {
    id: 'ddr5-client-modules',
    name: 'DDR5 CUDIMM / CSODIMM Modules',
    code: 'CX-CU5-32G',
    category: 'DDR5',
    categoryLabel: 'DDR5 & Modules',
    status: 'Sampling',
    statusType: 'sample',
    image: 'assets/prod-ddr5.jpg',
    speed: '6400–7200 Mbps',
    density: '16GB / 32GB / 48GB',
    voltage: '1.1V',
    package: '288-Pin / 262-Pin',
    tempRange: '0°C to 85°C',
    busWidth: '64-bit Dual Ch.',
    formFactors: ['CUDIMM', 'CSODIMM', 'UDIMM', 'SODIMM'],
    summary: 'Clocked client DIMM modules integrating a Client Clock Driver (CKD) for rock-solid signal integrity at extreme frequencies.',
    highlights: [
      'Integrated CKD regenerates clock signal locally to eliminate trace jitter',
      'Designed for ultra-thin AI laptops, creator workstations, and mini-PCs',
      'Plug-and-play JEDEC timings with wide motherboard compatibility',
      'Low acoustic/thermal overhead inside compact chassis designs'
    ],
    applications: ['AI PCs', 'Creator Laptops', 'Compact Workstations']
  },
  {
    id: 'lpddr6-flagship',
    name: 'LPDDR6 Ultra-High-Speed Mobile',
    code: 'CX-LP6-16G',
    category: 'LPDDR5X',
    categoryLabel: 'LPDDR6 / LPDDR5X',
    status: 'Mass Production',
    statusType: 'mp',
    image: 'assets/prod-lpddr5x.jpg',
    speed: '12800 Mbps',
    density: '12GB / 16GB / 24GB',
    voltage: '1.05V / 0.5V',
    package: '315-Ball / PoP',
    tempRange: '-25°C to 85°C',
    busWidth: 'x24 Sub-Channel',
    formFactors: ['Package Chip', 'PoP'],
    summary: 'Next-generation low-power mobile DRAM delivering flagship bandwidth for on-device generative AI and foldable smartphones.',
    highlights: [
      'Up to 12800 Mbps peak data rate for real-time multimodal AI inference',
      'Dynamic Voltage & Frequency Scaling (DVFS) trims standby power consumption',
      'Ultra-thin multi-die stacking fits slim flagship and foldable form factors',
      'Enhanced link ECC protection for sustained high-frequency stability'
    ],
    applications: ['Flagship Smartphones', 'On-Device AI', 'Tablets']
  },
  {
    id: 'lpddr5x-portfolio',
    name: 'LPDDR5X High-Efficiency Memory',
    code: 'CX-LP5X-106',
    category: 'LPDDR5X',
    categoryLabel: 'LPDDR6 / LPDDR5X',
    status: 'Mass Production',
    statusType: 'mp',
    image: 'assets/prod-lpddr5x.jpg',
    speed: '8533–10667 Mbps',
    density: '8GB / 12GB / 16GB / 24GB',
    voltage: '1.05V / 0.5V',
    package: '315-Ball / 496-Ball FBGA',
    tempRange: '-25°C to 85°C',
    busWidth: 'x16 / x32 / x64',
    formFactors: ['Standalone Die', 'Package Chip', 'LPCAMM2'],
    summary: 'Versatile LPDDR5X lineup combining multi-gigabit speed with remarkably low active and idle power across mobile and PC devices.',
    highlights: [
      'Built on mature 5th-generation DRAM process for resilient high-volume supply',
      'Supports LPCAMM2 modular packaging for upgradeable ultrabooks',
      'Wide density portfolio covering flagship phones through edge AI boxes',
      'Rapid wake-from-sleep transitions preserve battery endurance'
    ],
    applications: ['Smartphones', 'Ultrabooks (LPCAMM2)', 'Edge AI Devices']
  },
  {
    id: 'ddr4-mainstream',
    name: 'DDR4 Mainstream DRAM & Modules',
    code: 'CX-D4-3200',
    category: 'DDR4',
    categoryLabel: 'DDR4',
    status: 'Mass Production',
    statusType: 'mp',
    image: 'assets/prod-ddr4.jpg',
    speed: '2666–3200 Mbps',
    density: '8Gb / 16Gb Die',
    voltage: '1.2V',
    package: '78-Ball / 96-Ball FBGA',
    tempRange: '0°C to 95°C',
    busWidth: 'x8 / x16',
    formFactors: ['UDIMM', 'SODIMM', 'RDIMM', 'Die'],
    summary: 'Industry-proven DDR4 silicon and modules supporting enterprise legacy systems, commercial desktops, and industrial computing.',
    highlights: [
      'Strict JEDEC compliance guarantees seamless drop-in system replacement',
      'Proven long-term availability tailored for enterprise and IPC lifecycles',
      'Low defect-rate screening backed by automated wafer-level burn-in',
      'Available in both commercial and extended temperature grades'
    ],
    applications: ['Commercial PCs', 'Enterprise Servers', 'Industrial Control']
  },
  {
    id: 'lpddr4x-mobile',
    name: 'LPDDR4 / LPDDR4X Low-Power',
    code: 'CX-LP4X-426',
    category: 'LPDDR4',
    categoryLabel: 'LPDDR4 / 4X',
    status: 'Mass Production',
    statusType: 'mp',
    image: 'assets/prod-ddr4.jpg',
    speed: '3733–4266 Mbps',
    density: '4GB / 6GB / 8GB / 12GB',
    voltage: '1.1V / 0.6V',
    package: '200-Ball / 366-Ball FBGA',
    tempRange: '-40°C to 85°C',
    busWidth: 'x32 / x64',
    formFactors: ['Package Chip', 'PoP', 'MCP'],
    summary: 'Cost-optimized, ultra-reliable mobile DRAM engineered for automotive infotainment, smart TVs, tablets, and IoT gateways.',
    highlights: [
      '0.6V low-voltage I/O cuts interface switching power up to 40%',
      'Wide thermal tolerance options suitable for automotive cabin systems',
      'Long-lifecycle supply commitment for embedded OEM product lines',
      'Compact 200-ball footprint minimizes PCB routing complexity'
    ],
    applications: ['Automotive IVI', 'Smart Consumer', 'IoT Gateways']
  },
  {
    id: 'lpddr5-lpcamm',
    name: 'LPCAMM2 Compact AI PC Module',
    code: 'CX-LC2-64G',
    category: 'LPDDR5X',
    categoryLabel: 'LPDDR6 / LPDDR5X',
    status: 'Sampling',
    statusType: 'sample',
    image: 'assets/prod-lpddr5x.jpg',
    speed: '7500–8533 Mbps',
    density: '16GB / 32GB / 64GB',
    voltage: '1.05V',
    package: 'LPCAMM2 Compression',
    tempRange: '0°C to 85°C',
    busWidth: '128-bit Dual Ch.',
    formFactors: ['LPCAMM2'],
    summary: 'Serviceable compression-mounted memory module bringing LPDDR5X power efficiency to upgradeable laptops and compact servers.',
    highlights: [
      '64% smaller board footprint than equivalent dual-channel SODIMM stacks',
      'Field-replaceable mounting extends device service life and repairability',
      'Delivers up to 8533 Mbps sustained throughput for local LLM inference',
      'Uniform thermal contact ideal for thin vapor-chamber cooling'
    ],
    applications: ['Thin & Light AI PCs', 'Edge Workstations', 'Micro Servers']
  }
];

window.NEWS_CATEGORIES = [
  { id: 'all', label: 'All Updates' },
  { id: 'Press Release', label: 'Press Releases' },
  { id: 'Product Milestone', label: 'Product Milestones' },
  { id: 'Events', label: 'Events & Exhibitions' },
  { id: 'Corporate', label: 'Corporate' }
];

window.ARTICLES = [
  {
    id: 'g5-platform-mass-production',
    title: '5th-Generation DRAM Technology Platform (G5) Enters High-Volume Mass Production',
    category: 'Press Release',
    date: '2026-09-20',
    dateDisplay: 'September 20, 2026',
    readTime: '4 min read',
    featured: true,
    image: 'assets/news-hero.jpg',
    excerpt: 'Officially unveiled at the World Manufacturing Convention, the G5 architecture elevates wafer bit-density, power efficiency, and global DRAM supply chain resilience across next-generation LPDDR5X and DDR5 lines.',
    content: [
      'Today we announced the full mass production of our 5th-generation DRAM technology platform (G5 Platform), marking a significant engineering milestone in high-density memory manufacturing and supply continuity.',
      'Engineered to satisfy surging global demand for cloud computing, mobile AI inference, and enterprise workloads, the G5 Platform delivers substantial improvements in cell density, parasitic capacitance control, and thermal efficiency compared with previous nodes.',
      'Key highlights of the G5 rollout include:',
      'Full qualification across both standalone high-speed dies and stacked multi-chip packages up to 24GB.',
      'Improved wafer throughput and defect density metrics driven by next-generation lithography and automated metrology.',
      'Broader product compatibility across server RDIMM, workstation CUDIMM, and flagship mobile LPDDR5X/LPDDR6 portfolios.',
      'With G5 production ramping smoothly across our fabrication lines, ecosystem partners and OEMs gain dependable, multi-year access to advanced memory bandwidth required for next-generation AI-ready hardware.'
    ]
  },
  {
    id: 'lpddr6-commercial-debut',
    title: 'Industry-First Commercial Mass Production of 12800 Mbps LPDDR6 Mobile Memory',
    category: 'Product Milestone',
    date: '2026-09-07',
    dateDisplay: 'September 7, 2026',
    readTime: '5 min read',
    featured: false,
    image: 'assets/prod-lpddr5x.jpg',
    excerpt: 'Delivering 12800 Mbps peak data rates in a compact 16GB package, LPDDR6 brings unprecedented bandwidth and lower active power to flagship smartphones and on-device AI platforms.',
    content: [
      'Our flagship LPDDR6 mobile memory portfolio has officially achieved commercial mass production and debuted in next-generation foldable and flagship smartphones.',
      'The 16GB packaged LPDDR6 chip reaches a maximum data transfer rate of 12800 Mbps, empowering mobile processors to run larger on-device language models, high-frame-rate computational photography, and seamless multitasking without thermal throttling.',
      'Through refined dynamic voltage scaling and sub-channel efficiency enhancements, LPDDR6 lowers power consumption per bit transferred—translating directly into longer real-world battery endurance for compact devices.'
    ]
  },
  {
    id: 'ddr5-portfolio-showcase',
    title: 'Expanded DDR5 & LPDDR5X Portfolio Debuts at International Semiconductor Showcase',
    category: 'Events',
    date: '2026-06-18',
    dateDisplay: 'June 18, 2026',
    readTime: '3 min read',
    featured: false,
    image: 'assets/prod-ddr5.jpg',
    excerpt: 'Live server and workstation demonstrations spotlighted 24Gb DDR5 dies reaching 8000 Mbps alongside modular CUDIMM, CSODIMM, and MRDIMM solutions.',
    content: [
      'At this year’s flagship semiconductor exhibition, engineering teams demonstrated end-to-end memory subsystems built around 24Gb high-density DDR5 dies running continuously at 8000 Mbps.',
      'Visitors explored hands-on hardware racks spanning enterprise RDIMM and MRDIMM server boards, clocked CUDIMM/CSODIMM client modules, and ultra-slim LPCAMM2 laptop reference designs.',
      'Joint platform briefings with motherboard, CPU, and cloud infrastructure partners emphasized rapid interoperability testing and simplified thermal design guidelines for 2026–2027 hardware refreshes.'
    ]
  },
  {
    id: 'lpddr5x-lpcamm2-ramp',
    title: 'LPDDR5X Standalone Dies, Packaged Chips & LPCAMM2 Modules Scale to 10667 Mbps',
    category: 'Product Milestone',
    date: '2026-04-28',
    dateDisplay: 'April 28, 2026',
    readTime: '4 min read',
    featured: false,
    image: 'assets/prod-lpddr5x.jpg',
    excerpt: 'A complete low-power memory ecosystem now supports both soldered mobile flagships and serviceable next-generation ultrabooks with unified speed grading up to 10667 Mbps.',
    content: [
      'Responding to strong customer demand across both mobile OEMs and commercial PC vendors, our LPDDR5X lineup has expanded across standalone dies, FBGA packages, and compression-mounted LPCAMM2 modules.',
      'LPCAMM2 combines the low power draw of mobile LPDDR5X with user-serviceable modularity—reducing motherboard footprint by over 60% compared to stacked dual-channel SODIMM layouts.',
      'Full engineering sample kits and reference layout schematics are now available through authorized technical support channels.'
    ]
  },
  {
    id: 'cleanroom-sustainability-report',
    title: 'Smart Fab Sustainability Milestone: Water Recycling & Clean Energy Expansion',
    category: 'Corporate',
    date: '2026-03-12',
    dateDisplay: 'March 12, 2026',
    readTime: '3 min read',
    featured: false,
    image: 'assets/news-hero.jpg',
    excerpt: 'Upgraded ultrapure water reclamation loops and rooftop solar installations achieved significant reductions in per-wafer resource intensity across manufacturing facilities.',
    content: [
      'Our latest annual sustainability progress update highlights measurable gains in energy efficiency, emissions abatement, and water conservation inside high-volume DRAM cleanrooms.',
      'By deploying closed-loop ultrapure water recovery and high-efficiency heat-exchange chillers, participating production lines achieved substantial reductions in municipal water withdrawal per processed wafer.',
      'Multi-year procurement agreements for renewable electricity continue to advance our long-term commitment to low-carbon semiconductor manufacturing.'
    ]
  },
  {
    id: 'industrial-ddr4-lpddr4x-commitment',
    title: 'Extended Lifecycle Commitment Announced for DDR4 & LPDDR4X Embedded Partners',
    category: 'Press Release',
    date: '2026-01-22',
    dateDisplay: 'January 22, 2026',
    readTime: '3 min read',
    featured: false,
    image: 'assets/prod-ddr4.jpg',
    excerpt: 'Dedicated production allocation ensures uninterrupted multi-year supply of mainstream DDR4 and automotive-grade LPDDR4X packages for industrial and consumer electronics OEMs.',
    content: [
      'While flagship cloud and smartphone lines transition rapidly toward DDR5 and LPDDR6, reliable long-term supply of DDR4 and LPDDR4X remains vital for automotive infotainment, industrial automation, and smart home hardware.',
      'We have reaffirmed multi-year lifecycle support covering 8Gb/16Gb DDR4 components and extended-temperature (-40°C to 85°C) LPDDR4X packages.',
      'Qualified OEM partners can lock in predictable delivery schedules and comprehensive failure-analysis support through dedicated account teams.'
    ]
  }
];
