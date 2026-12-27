'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { PLACEHOLDER_SERVICES } from '@/lib/content';
import { PRODUCT_TABS, type ProductTabId } from '@/lib/site';

export function ProductsHome() {
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState<ProductTabId>('lpddr6');

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam && PRODUCT_TABS.some((t) => t.id === tabParam)) {
      setActiveTab(tabParam as ProductTabId);
    }
  }, [searchParams]);

  return (
    <main className="flex-1 bg-white">
      {/* Hero Banner (Exact Preserved Banner) */}
      <section className="cxmt-hero" aria-label="Products Hero">
        <img
          src="/assets/hero-ssd.jpg"
          alt="NVMe M.2 and SATA SSD storage modules"
          className="cxmt-hero-img"
          fetchPriority="high"
          decoding="async"
        />
        <div className="cxmt-hero-overlay" aria-hidden="true" />

        <div className="site-container cxmt-hero-inner">
          <div className="max-w-2xl">
            <h1 className="m-0 mb-3 text-[clamp(26px,4vw,46px)] leading-[1.12] font-extrabold tracking-tight text-white drop-shadow-sm">
              Online Tech Support for Your PC, Storage and Memory
            </h1>
            <p className="m-0 mb-5 max-w-xl text-[clamp(14px,1.4vw,17px)] leading-relaxed text-slate-100/95">
              Explore memory, storage, and processor guides — or chat online with our team when you need hands-on troubleshooting.
            </p>
            <div className="mb-5 flex flex-wrap items-center gap-3">
              <Link href="/dashboard/requests" className="btn btn-primary">
                Get Help
                <ArrowRight size={16} />
              </Link>
              <a href="#home-services" className="btn btn-ghost-light">
                View Services
              </a>
            </div>
          </div>

          <nav className="cxmt-breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span className="cxmt-breadcrumb-sep" aria-hidden="true">›</span>
            <span className="cxmt-breadcrumb-current">Products</span>
          </nav>
        </div>
      </section>

      {/* Sub-Navigation Tab Strip (One tab per topic) */}
      <div className="cxmt-subnav" role="tablist" aria-label="Product topics">
        <div className="site-container cxmt-subnav-inner">
          {PRODUCT_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`cxmt-subtab ${activeTab === tab.id ? 'active' : ''}`}
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Exact Preserved Topic Panels (LPDDR6, LPDDR5, NVMe SSD, RAM/DRAM, CPU, GPU) */}
      {/* Topic Panel: LPDDR6 (Overview + Working Principle + Manufacturing Process) */}
    <div id="topic-lpddr6" className={activeTab === 'lpddr6' ? 'block' : 'hidden'} role="tabpanel" data-topic-panel="lpddr6">
      {/* LPDDR6 Overview Section */}
      <section id="lpddr6-overview" className="lpddr-overview">
      <div className="site-container">
        <div className="overview-grid">
          <div>
            <div className="overview-badge">JEDEC JESD209-6 Standard</div>
            <h2 className="overview-title">LPDDR6 Low Power Memory Architecture</h2>
            <p className="overview-lead">
              LPDDR6 (Low Power Double Data Rate 6) is manufactured on advanced 10nm-class DRAM nodes (such as 1c and 1δ) using Extreme Ultraviolet (EUV) lithography, and it operates on a dual sub-channel, 24-bit architecture designed to maximize AI data throughput while minimizing power draw.
            </p>
            <div className="overview-metrics">
              <div className="overview-metric">
                <div className="overview-metric-val">10.7 – 14.4 Gbps</div>
                <div className="overview-metric-lbl">Transfer Speed per Pin</div>
              </div>
              <div className="overview-metric">
                <div className="overview-metric-val">24-bit Dual</div>
                <div className="overview-metric-lbl">2 × 12-bit Sub-Channels</div>
              </div>
              <div className="overview-metric">
                <div className="overview-metric-val">10nm-class EUV</div>
                <div className="overview-metric-lbl">1c &amp; 1δ Process Nodes (13.5 nm)</div>
              </div>
              <div className="overview-metric">
                <div className="overview-metric-val">BL24 / 4–64 Gb</div>
                <div className="overview-metric-lbl">Burst Length &amp; Die Density</div>
              </div>
            </div>
          </div>

          <div className="media-frame">
            <img src="/assets/lpddr6-chip.jpg" alt="LPDDR6 Memory chips package and ball grid array" loading="eager" decoding="async" />
            <div className="media-caption">
              <span>LPDDR6 Memory Chips</span>
              <span className="mono-tag">Dual Sub-Channel · 24-bit</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    {/* 1. Working Principle of LPDDR6 */}
    <section id="working-principle" className="section section-surface">
      <div className="site-container">
        <div className="section-head" style={{ marginBottom: "12px" }}>
          <div>
            <div className="section-kicker">Architecture &amp; Operation</div>
            <h2 className="section-title">1. Working Principle of LPDDR6</h2>
            <p className="section-desc" style={{ maxWidth: "860px" }}>
              Like all Dynamic Random-Access Memory (DRAM), LPDDR6 stores each bit of data as an electrical charge in a microscopic 1T1C (1-Transistor, 1-Capacitor) memory cell. However, the JEDEC JESD209-6 standard overhauls how data is accessed, transferred, and protected to achieve speeds of 10.7 to 14.4 Gbps per pin:
            </p>
          </div>
        </div>

        <div className="principle-grid">
          <article className="principle-card">
            <div className="principle-head">
              <span className="principle-num">01</span>
              <h3 className="principle-title">Dual Sub-Channel Architecture</h3>
            </div>
            <p className="principle-text">
              Instead of a single 16-bit channel (used in LPDDR5/5X), an LPDDR6 die splits its interface into two independent 12-bit sub-channels (forming a 24-bit total channel width). Each sub-channel has its own 4 Command/Address (CA) signals, allowing two separate memory requests to run in parallel with lower latency.
            </p>
          </article>

          <article className="principle-card">
            <div className="principle-head">
              <span className="principle-num">02</span>
              <h3 className="principle-title">BL24 &amp; Flexible Access Granularity</h3>
            </div>
            <p className="principle-text">
              LPDDR6 increases the minimum Burst Length to 24 (BL24). A single sub-channel transfers 32 bytes per transaction, or the memory controller can aggregate both sub-channels for 64-byte accesses. Extra bits inside the burst packet carry metadata (like data masking and link protection) directly in-band, eliminating dedicated metadata pins.
            </p>
          </article>

          <article className="principle-card">
            <div className="principle-head">
              <span className="principle-num">03</span>
              <h3 className="principle-title">Even-Cycle Command Clocking</h3>
            </div>
            <p className="principle-text">
              Commands are only accepted on even clock cycles using an alternating clock scheme, which cuts command/address I/O switching power.
            </p>
          </article>

          <article className="principle-card">
            <div className="principle-head">
              <span className="principle-num">04</span>
              <h3 className="principle-title">Dual-Rail Core Power &amp; DVFS</h3>
            </div>
            <p className="principle-text">
              LPDDR6 splits its core power supply into two domains (VDD2C and VDD2D) and operates at lower voltages. Using Dynamic Voltage and Frequency Scaling (DVFS) and Dynamic Efficiency Mode (DEM), the chip scales voltage up or down (±25 mV) based on workload and completely gates (shuts off) one sub-channel during idle or light tasks.
            </p>
          </article>

          <article className="principle-card principle-card-wide">
            <div className="principle-head">
              <span className="principle-num">05</span>
              <h3 className="principle-title">Built-In Reliability (RAS)</h3>
            </div>
            <p className="principle-text">
              To handle high-density scaling and continuous AI workloads, LPDDR6 integrates server-grade reliability features:
            </p>
            <div className="ras-grid">
              <div className="ras-item">
                <strong>On-Die ECC &amp; Scrubbing</strong>
                <p>Automatically detects and corrects single-bit cell errors and flags multi-bit errors.</p>
              </div>
              <div className="ras-item">
                <strong>Per-Row Activation Counting (PRAC)</strong>
                <p>Hardware counters track how often specific memory rows are accessed to prevent "Row Hammer" data corruption.</p>
              </div>
              <div className="ras-item">
                <strong>Dual-Bank Refresh</strong>
                <p>Allows the host controller to selectively refresh two specific banks at a time rather than stalling the chip with rigid round-robin refreshes.</p>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>

    {/* 2. LPDDR6 Chip Manufacturing Process Steps */}
    <section id="manufacturing-process" className="section">
      <div className="site-container">
        <div className="section-head" style={{ marginBottom: "12px" }}>
          <div>
            <div className="section-kicker">Fabrication Flow</div>
            <h2 className="section-title">2. LPDDR6 Chip Manufacturing Process Steps</h2>
            <p className="section-desc" style={{ maxWidth: "860px" }}>
              Producing LPDDR6 chips requires ultra-dense 10nm-class nodes (such as SK hynix's 1c process) and follows a multi-stage Front-End-of-Line (FEOL), Back-End-of-Line (BEOL), and packaging flow:
            </p>
          </div>
        </div>

        <div className="phase-grid">
          {/* Phase 1 */}
          <article className="phase-card">
            <div className="phase-header">
              <span className="phase-tag">PHASE 1</span>
              <h3 className="phase-title">Wafer Preparation &amp; Isolation</h3>
            </div>
            <ol className="phase-steps">
              <li className="phase-step">
                <span className="step-badge">1</span>
                <div className="step-body">
                  <strong>Ingot Growth &amp; Slicing</strong>
                  <p>Electronic-grade silicon (99.9999999% pure) is melted and grown into a single-crystal ingot using the Czochralski method, then sliced into 300 mm wafers and polished to atomic flatness via Chemical Mechanical Planarization (CMP).</p>
                </div>
              </li>
              <li className="phase-step">
                <span className="step-badge">2</span>
                <div className="step-body">
                  <strong>Shallow Trench Isolation (STI)</strong>
                  <p>Trenches are etched into the silicon wafer and filled with insulating oxide to electrically isolate neighboring memory cells from leaking charge into one another.</p>
                </div>
              </li>
            </ol>
          </article>

          {/* Phase 2 */}
          <article className="phase-card">
            <div className="phase-header">
              <span className="phase-tag">PHASE 2</span>
              <h3 className="phase-title">Transistor &amp; Wordline Formation (FEOL)</h3>
            </div>
            <ol className="phase-steps">
              <li className="phase-step">
                <span className="step-badge">3</span>
                <div className="step-body">
                  <strong>Buried Wordline (bWL) Fabrication</strong>
                  <p>Rather than sitting on top of the silicon, wordlines (control gates) are etched into the silicon substrate and filled with metal (such as tungsten or titanium nitride). Burying the wordline reduces parasitic capacitance and frees up surface space for tighter cell pitches.</p>
                </div>
              </li>
              <li className="phase-step">
                <span className="step-badge">4</span>
                <div className="step-body">
                  <strong>EUV Lithography &amp; Doping</strong>
                  <p>Critical layers (such as bitlines and storage node contacts) are patterned using 13.5 nm Extreme Ultraviolet (EUV) lithography for single-patterning precision. Ion implantation dopes the silicon regions to form the access transistors.</p>
                </div>
              </li>
              <li className="phase-step">
                <span className="step-badge">5</span>
                <div className="step-body">
                  <strong>Peripheral CMOS &amp; HKMG</strong>
                  <p>Logic circuits around the memory array (sense amplifiers, ECC engines, and I/O drivers) are built using High-K Metal Gate (HKMG) transistors to achieve 10.7–14.4 Gbps switching speeds without excessive leakage current.</p>
                </div>
              </li>
            </ol>
          </article>

          {/* Phase 3 */}
          <article className="phase-card">
            <div className="phase-header">
              <span className="phase-tag">PHASE 3</span>
              <h3 className="phase-title">High-Aspect-Ratio Capacitor Construction</h3>
            </div>
            <ol className="phase-steps">
              <li className="phase-step">
                <span className="step-badge">6</span>
                <div className="step-body">
                  <strong>Bitline &amp; Storage Node Contact</strong>
                  <p>Conductive bitlines are routed to read/write data, and vertical contacts are etched to link each transistor to its upcoming storage capacitor.</p>
                </div>
              </li>
              <li className="phase-step">
                <span className="step-badge">7</span>
                <div className="step-body">
                  <strong>Capacitor Mold &amp; Etch</strong>
                  <p>A thick sacrificial mold layer is deposited, and deep, narrow cylindrical holes with extreme height-to-width ratios (High-Aspect-Ratio / HAR capacitors) are etched down to the storage contacts.</p>
                </div>
              </li>
              <li className="phase-step">
                <span className="step-badge">8</span>
                <div className="step-body">
                  <strong>Dielectric &amp; Plate Deposition</strong>
                  <p>The mold is stripped, and ultra-thin high-k dielectric films and metal electrodes are deposited inside and around the pillars using Atomic Layer Deposition (ALD) to maximize charge storage capacity in a microscopic footprint.</p>
                </div>
              </li>
            </ol>
          </article>

          {/* Phase 4 */}
          <article className="phase-card">
            <div className="phase-header">
              <span className="phase-tag">PHASE 4</span>
              <h3 className="phase-title">Metallization (BEOL), Testing &amp; Packaging</h3>
            </div>
            <ol className="phase-steps">
              <li className="phase-step">
                <span className="step-badge">9</span>
                <div className="step-body">
                  <strong>Copper Interconnects (BEOL)</strong>
                  <p>Multiple layers of copper wiring and insulating dielectrics are deposited and planarized to route power rails (VDD2C/VDD2D), clocks, and the 24-bit sub-channel buses across the die.</p>
                </div>
              </li>
              <li className="phase-step">
                <span className="step-badge">10</span>
                <div className="step-body">
                  <strong>Wafer Probe &amp; Dicing</strong>
                  <p>Automated probe stations test every die for electrical faults and map defective rows/columns for laser/electrical fuse repair before a diamond saw or laser dices the wafer into individual chips.</p>
                </div>
              </li>
              <li className="phase-step">
                <span className="step-badge">11</span>
                <div className="step-body">
                  <strong>Die Stacking &amp; Packaging</strong>
                  <p>Individual LPDDR6 dies (ranging from 4 Gb to 64 Gb per die) are thinned, stacked, connected via wire bonding or Through-Silicon Vias (TSVs), and encapsulated into Package-on-Package (PoP) units (for direct mounting atop mobile SoCs) or modular packages like CAMM2 / SOCAMM2 for laptops and data centers.</p>
                </div>
              </li>
            </ol>
          </article>
        </div>
      </div>
    </section>
    </div>
    {/* End Topic Panel: LPDDR6 */}

    {/* Topic Panel: LPDDR5 (Overview + Manufacturing Process + Working Principle) */}
    <div id="topic-lpddr5" className={activeTab === 'lpddr5' ? 'block' : 'hidden'} role="tabpanel" data-topic-panel="lpddr5">
      {/* LPDDR5 Overview Section */}
      <section id="lpddr5-overview" className="lpddr-overview">
        <div className="site-container">
          <div className="overview-grid">
            <div>
              <div className="overview-badge">10nm-Class Mobile DRAM</div>
              <h2 className="overview-title">LPDDR5 Low-Power Memory Architecture</h2>
              <p className="overview-lead">
                LPDDR5 (Low-Power Double Data Rate 5) is a high-speed, power-efficient mobile DRAM manufactured on 10nm-class semiconductor process nodes that stores data using microscopic 1-transistor, 1-capacitor (1T1C) memory cells.
              </p>
              <div className="overview-metrics">
                <div className="overview-metric">
                  <div className="overview-metric-val">Up to 6,400 Mbps</div>
                  <div className="overview-metric-lbl">High-Speed Data Rate</div>
                </div>
                <div className="overview-metric">
                  <div className="overview-metric-val">16 Banks / 4 Groups</div>
                  <div className="overview-metric-lbl">Interleaved Architecture</div>
                </div>
                <div className="overview-metric">
                  <div className="overview-metric-val">CK · WCK · RDQS</div>
                  <div className="overview-metric-lbl">Multi-Clocking Domains</div>
                </div>
                <div className="overview-metric">
                  <div className="overview-metric-val">0.3V – 0.5V I/O</div>
                  <div className="overview-metric-lbl">DVFS Ultra-Low Power</div>
                </div>
              </div>
            </div>

            <div className="media-frame">
              <img src="/assets/lpddr5-chip.jpg" alt="LPDDR5 Memory chips package and ball grid array" loading="lazy" decoding="async" />
              <div className="media-caption">
                <span>LPDDR5 Memory Chips</span>
                <span className="mono-tag">10nm-class · Mobile DRAM</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Part 1: LPDDR5 Chip Manufacturing Process Steps */}
      <section id="lpddr5-manufacturing" className="section section-surface">
        <div className="site-container">
          <div className="section-head" style={{ marginBottom: "12px" }}>
            <div>
              <div className="section-kicker">Fabrication Flow</div>
              <h2 className="section-title">Part 1: LPDDR5 Chip Manufacturing Process Steps</h2>
              <p className="section-desc" style={{ maxWidth: "860px" }}>
                Manufacturing an LPDDR5 chip combines standard semiconductor fabrication with specialized DRAM techniques to build billions of microscopic capacitors and ultra-fast peripheral circuits:
              </p>
            </div>
          </div>

          <div className="stage-stack">
            <article className="phase-card stage-card-wide">
              <div className="phase-header">
                <span className="phase-tag">STEP 1</span>
                <h3 className="phase-title">Silicon Ingot &amp; Wafer Preparation</h3>
              </div>
              <div className="phase-steps">
                <div className="step-body">
                  <p>Pure silicon is melted and grown into a single cylindrical crystal ingot via the Czochralski method. It is sliced into thin 300mm wafers and polished to atomic smoothness.</p>
                </div>
              </div>
            </article>

            <article className="phase-card stage-card-wide">
              <div className="phase-header">
                <span className="phase-tag">STEP 2</span>
                <h3 className="phase-title">Front-End-of-Line (FEOL) – Transistors &amp; High-Aspect-Ratio Capacitors</h3>
              </div>
              <div className="phase-steps" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: "16px" }}>
                <div className="ras-item">
                  <strong>Isolation &amp; Doping</strong>
                  <p>Shallow trenches are etched and filled with oxide to isolate cells, and ion implantation dopes the silicon to form transistor channels.</p>
                </div>
                <div className="ras-item">
                  <strong>Cell &amp; Peripheral Transistors</strong>
                  <p>Access transistors (often buried wordlines to save space) are formed in the memory array. For peripheral I/O circuits, manufacturers apply High-K Metal Gate (HKMG) insulation films to prevent current leakage and boost switching speed.</p>
                </div>
                <div className="ras-item">
                  <strong>Deep Capacitor Formation</strong>
                  <p>Unlike logic chips, DRAM requires deep, tall cylindrical holes etched into thick insulating layers. These holes are lined with ultra-thin High-K dielectric films and metal electrodes via Atomic Layer Deposition (ALD) to hold maximum electric charge in a tiny footprint.</p>
                </div>
              </div>
            </article>

            <article className="phase-card stage-card-wide">
              <div className="phase-header">
                <span className="phase-tag">STEP 3</span>
                <h3 className="phase-title">Middle-of-Line (MOL) &amp; Back-End-of-Line (BEOL) – Interconnects</h3>
              </div>
              <div className="phase-steps">
                <div className="step-body">
                  <p>Layers of insulating oxide and conductive copper or tungsten wiring are built up using repeated cycles of deposition, photolithography (DUV/EUV), plasma etching, and Chemical Mechanical Planarization (CMP) to connect the memory arrays to the control logic.</p>
                </div>
              </div>
            </article>

            <article className="phase-card">
              <div className="phase-header">
                <span className="phase-tag">STEP 4</span>
                <h3 className="phase-title">Wafer Testing, Thinning &amp; Dicing</h3>
              </div>
              <div className="phase-steps">
                <div className="step-body">
                  <ul className="sub-bullets">
                    <li>Automated probe cards test every die on the wafer for electrical faults and repair defective rows/columns using built-in redundant cells.</li>
                    <li>The backside of the wafer is ground ultra-thin (often down to ~30–50 micrometers) so multiple dies can fit inside thin mobile packages, then diced into individual chips using precision saws or lasers.</li>
                  </ul>
                </div>
              </div>
            </article>

            <article className="phase-card">
              <div className="phase-header">
                <span className="phase-tag">STEP 5</span>
                <h3 className="phase-title">Multi-Die Stacking &amp; Packaging (Backend)</h3>
              </div>
              <div className="phase-steps">
                <div className="step-body">
                  <ul className="sub-bullets">
                    <li>To reach high capacities (e.g., 8GB, 12GB, or 16GB), multiple LPDDR5 dies are stacked vertically (depth/width cascading) onto a substrate.</li>
                    <li>Dies are connected via micro-wire bonding or Through-Silicon Vias (TSVs), encapsulated in protective epoxy molding, and fitted with solder balls (typically a TFBGA or PoP—Package-on-Package format that mounts directly atop a smartphone SoC).</li>
                  </ul>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Part 2: Working Principle of LPDDR5 */}
      <section id="lpddr5-working" className="section">
        <div className="site-container">
          <div className="section-head" style={{ marginBottom: "12px" }}>
            <div>
              <div className="section-kicker">Architecture &amp; Operation</div>
              <h2 className="section-title">Part 2: Working Principle of LPDDR5</h2>
            </div>
          </div>

          <h3 className="sub-section-title">1. Basic Data Storage (1T1C Cell)</h3>
          <div className="basic-cell-grid">
            <article className="principle-card">
              <div className="principle-head">
                <span className="principle-num">01</span>
                <h4 className="principle-title">Binary Representation</h4>
              </div>
              <p className="principle-text">
                Each bit of data is stored in a single cell consisting of one access transistor and one storage capacitor. A charged capacitor represents a binary 1, while a discharged capacitor represents a binary 0.
              </p>
            </article>

            <article className="principle-card">
              <div className="principle-head">
                <span className="principle-num">02</span>
                <h4 className="principle-title">Wordlines &amp; Bitlines</h4>
              </div>
              <p className="principle-text">
                When a Wordline is energized, the access transistor turns on, connecting the capacitor to a Bitline so a sense amplifier can read its charge or write new data.
              </p>
            </article>

            <article className="principle-card">
              <div className="principle-head">
                <span className="principle-num">03</span>
                <h4 className="principle-title">Dynamic Refresh</h4>
              </div>
              <p className="principle-text">
                Because capacitor charge naturally leaks away over milliseconds, the memory controller periodically reads and recharges ("refreshes") every row to preserve data.
              </p>
            </article>
          </div>

          <h3 className="sub-section-title">2. Key Architectural Innovations in LPDDR5</h3>
          <p className="section-desc" style={{ maxWidth: "860px" }}>
            LPDDR5 achieves speeds up to 6,400 Mbps while cutting power consumption compared to LPDDR4X through several specialized mechanisms:
          </p>

          <div className="principle-grid">
            <article className="principle-card principle-card-wide">
              <div className="principle-head">
                <span className="principle-num">01</span>
                <h4 className="principle-title">Multi-Clocking Architecture (CK, WCK, RDQS)</h4>
              </div>
              <p className="principle-text">
                Instead of running a single high-speed clock for everything, LPDDR5 splits clocking into separate domains:
              </p>
              <div className="ras-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))" }}>
                <div className="ras-item">
                  <strong>CK (Command Clock)</strong>
                  <p>Runs at a lower frequency (1/2 or 1/4 of the data clock) to handle commands and addresses (CA), saving power and simplifying signal timing.</p>
                </div>
                <div className="ras-item">
                  <strong>WCK (Write Clock) &amp; RDQS (Read Data Strobe)</strong>
                  <p>Dedicated, high-speed unidirectional strobes handle data transfers (DQ), reducing signal jitter and enabling fast bursts.</p>
                </div>
              </div>
            </article>

            <article className="principle-card">
              <div className="principle-head">
                <span className="principle-num">02</span>
                <h4 className="principle-title">16-Bank / 4-Bank Group Organization</h4>
              </div>
              <p className="principle-text">
                Memory cells are divided into 16 banks grouped into 4 bank groups (similar to DDR5). While one bank group is busy reading or writing, the controller can simultaneously prepare ("precharge" or "activate") another bank group, hiding latency and boosting throughput.
              </p>
            </article>

            <article className="principle-card">
              <div className="principle-head">
                <span className="principle-num">03</span>
                <h4 className="principle-title">Dynamic Voltage and Frequency Scaling (DVFS)</h4>
              </div>
              <p className="principle-text">
                LPDDR5 dynamically adjusts its core (VDD2) and I/O (VDDQ) operating voltages across multiple frequency set points (FSPs). During light tasks or idle periods, it drops to ultra-low voltages (e.g., 0.3V–0.5V I/O and 0.9V–1.05V core) to maximize battery life.
              </p>
            </article>

            <article className="principle-card">
              <div className="principle-head">
                <span className="principle-num">04</span>
                <h4 className="principle-title">Data-Copy &amp; Write-X Commands</h4>
              </div>
              <p className="principle-text">
                To avoid wasting energy moving repetitive data across the bus, Data-Copy lets the chip duplicate data internally from one location to another, while Write-X fills entire memory blocks with all-zeros (or all-ones) using a single command without transmitting data bits.
              </p>
            </article>

            <article className="principle-card">
              <div className="principle-head">
                <span className="principle-num">05</span>
                <h4 className="principle-title">Link ECC (Error Correction Code)</h4>
              </div>
              <p className="principle-text">
                High-speed transfers over tiny mobile traces are prone to bit flips; built-in Link ECC automatically detects and corrects single-bit errors between the SoC and the DRAM die.
              </p>
            </article>
          </div>
        </div>
      </section>
    </div>
    {/* End Topic Panel: LPDDR5 */}

    {/* Topic Panel: NVMe SSD (Overview + Manufacturing Process + Working Principle) */}
    <div id="topic-nvme" className={activeTab === 'nvme' ? 'block' : 'hidden'} role="tabpanel" data-topic-panel="nvme">
      {/* NVMe SSD Overview Section */}
      <section id="nvme-overview" className="lpddr-overview">
        <div className="site-container">
          <div className="overview-grid">
            <div>
              <div className="overview-badge">3D NAND &amp; PCIe Storage</div>
              <h2 className="overview-title">NVMe SSD Architecture &amp; Operation</h2>
              <p className="overview-lead">
                An NVMe (Non-Volatile Memory Express) SSD stores data using 3D NAND flash memory chips and communicates directly with the CPU over high-speed PCIe lanes. Its operation breaks down into how the memory chips are built and how the drive functions once assembled.
              </p>
              <div className="overview-metrics">
                <div className="overview-metric">
                  <div className="overview-metric-val">200 – 300+ Layers</div>
                  <div className="overview-metric-lbl">3D NAND Vertical Stacking</div>
                </div>
                <div className="overview-metric">
                  <div className="overview-metric-val">64,000 × 64,000</div>
                  <div className="overview-metric-lbl">Queues × Commands</div>
                </div>
                <div className="overview-metric">
                  <div className="overview-metric-val">Up to 16 Dies</div>
                  <div className="overview-metric-lbl">Stacked per Package</div>
                </div>
                <div className="overview-metric">
                  <div className="overview-metric-val">Direct PCIe Lanes</div>
                  <div className="overview-metric-lbl">CPU Low-Latency Bus</div>
                </div>
              </div>
            </div>

            <div className="media-frame">
              <img src="/assets/nvme-dual.jpg" alt="M.2 NVMe SSD alongside SATA SSD storage unit" loading="lazy" decoding="async" />
              <div className="media-caption">
                <span>NVMe M.2 &amp; SATA Form Factors</span>
                <span className="mono-tag">Direct PCIe vs SATA</span>
              </div>
            </div>
          </div>

          {/* Visual Hardware Gallery */}
          <div className="chip-gallery" aria-label="NVMe SSD module visuals">
            <div className="chip-card">
              <img src="/assets/nvme-cyan.jpg" alt="M.2 NVMe SSD PCB layout with controller and NAND packages" loading="lazy" decoding="async" />
              <div className="chip-card-foot">
                <span className="chip-card-title">M.2 NVMe PCB Architecture</span>
                <span className="chip-card-sub">Controller + 3D NAND + Cache</span>
              </div>
            </div>
            <div className="chip-card">
              <img src="/assets/nvme-gold.jpg" alt="High-speed NVMe SSD module close-up with gold PCIe edge connector" loading="lazy" decoding="async" />
              <div className="chip-card-foot">
                <span className="chip-card-title">High-Speed PCIe Edge Interface</span>
                <span className="chip-card-sub">Multi-Lane Direct CPU Link</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Part 1: NVMe SSD Chip Manufacturing Process */}
      <section id="nvme-manufacturing" className="section section-surface">
        <div className="site-container">
          <div className="section-head" style={{ marginBottom: "12px" }}>
            <div>
              <div className="section-kicker">Cleanroom Fabrication</div>
              <h2 className="section-title">Part 1: NVMe SSD Chip Manufacturing Process</h2>
              <p className="section-desc" style={{ maxWidth: "860px" }}>
                The core of an NVMe SSD consists of 3D NAND flash chips (for storage) and a controller chip (for management). Both are fabricated in cleanrooms from ultra-pure silicon.
              </p>
            </div>
          </div>

          <div className="stage-stack">
            <article className="phase-card">
              <div className="phase-header">
                <span className="phase-tag">STEP 1</span>
                <h3 className="phase-title">Silicon Ingot &amp; Wafer Creation</h3>
              </div>
              <div className="phase-steps">
                <div className="step-body">
                  <ul className="sub-bullets" style={{ marginTop: "0" }}>
                    <li>Sand (silica) is purified into electronic-grade silicon, melted, and grown into a single-crystal cylindrical ingot.</li>
                    <li>The ingot is sliced into ultra-thin discs called wafers (typically 300mm wide) and polished to a mirror finish.</li>
                  </ul>
                </div>
              </div>
            </article>

            <article className="phase-card">
              <div className="phase-header">
                <span className="phase-tag">STEP 2</span>
                <h3 className="phase-title">Deposition (Building Layers)</h3>
              </div>
              <div className="phase-steps">
                <div className="step-body">
                  <ul className="sub-bullets" style={{ marginTop: "0" }}>
                    <li>Thin layers of conducting, insulating, and semiconducting materials are deposited onto the wafer.</li>
                    <li>For modern 3D NAND, manufacturers alternate layers of silicon oxide (insulator) and silicon nitride (charge-trapping layer) vertically—stacking over 200 to 300+ layers high like a skyscraper.</li>
                  </ul>
                </div>
              </div>
            </article>

            <article className="phase-card">
              <div className="phase-header">
                <span className="phase-tag">STEP 3</span>
                <h3 className="phase-title">Photolithography &amp; Etching</h3>
              </div>
              <div className="phase-steps">
                <div className="step-body">
                  <ul className="sub-bullets" style={{ marginTop: "0" }}>
                    <li>The wafer is coated with a light-sensitive chemical called photoresist.</li>
                    <li>Extreme Ultraviolet (EUV) or Deep Ultraviolet (DUV) light shines through a patterned mask (reticle), projecting microscopic circuit blueprints onto the wafer.</li>
                    <li>Chemicals or plasma gases etch away the unmasked areas. In 3D NAND, this drills billions of microscopic vertical channels straight through all the stacked layers.</li>
                  </ul>
                </div>
              </div>
            </article>

            <article className="phase-card">
              <div className="phase-header">
                <span className="phase-tag">STEP 4</span>
                <h3 className="phase-title">Doping &amp; Metallization</h3>
              </div>
              <div className="phase-steps">
                <div className="step-body">
                  <ul className="sub-bullets" style={{ marginTop: "0" }}>
                    <li><strong>Doping:</strong> Ions are implanted into specific regions of the silicon to alter its electrical properties, creating transistors and memory cells.</li>
                    <li><strong>Metallization:</strong> Copper or tungsten is deposited into the etched channels and trenches to create the electrical wiring that connects billions of individual memory cells.</li>
                  </ul>
                </div>
              </div>
            </article>

            <article className="phase-card">
              <div className="phase-header">
                <span className="phase-tag">STEP 5</span>
                <h3 className="phase-title">Wafer Testing &amp; Dicing</h3>
              </div>
              <div className="phase-steps">
                <div className="step-body">
                  <ul className="sub-bullets" style={{ marginTop: "0" }}>
                    <li>Automated probes test each individual chip (die) on the wafer for defects.</li>
                    <li>A diamond saw or laser cuts the wafer into hundreds of individual rectangular dies.</li>
                  </ul>
                </div>
              </div>
            </article>

            <article className="phase-card">
              <div className="phase-header">
                <span className="phase-tag">STEP 6</span>
                <h3 className="phase-title">Packaging &amp; PCB Assembly</h3>
              </div>
              <div className="phase-steps">
                <div className="step-body">
                  <ul className="sub-bullets" style={{ marginTop: "0" }}>
                    <li><strong>Die Stacking:</strong> To achieve high capacities (like 1TB or 2TB), up to 16 NAND dies are stacked vertically inside a single black protective package and connected via microscopic gold wires or Through-Silicon Vias (TSVs).</li>
                    <li><strong>Surface Mounting:</strong> The NAND packages, the NVMe Controller chip, and optional DRAM cache chips are soldered onto a small green/black Printed Circuit Board (PCB)—most commonly in the M.2 form factor.</li>
                  </ul>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Part 2: Working Principle of an NVMe SSD */}
      <section id="nvme-working" className="section">
        <div className="site-container">
          <div className="section-head" style={{ marginBottom: "12px" }}>
            <div>
              <div className="section-kicker">Storage Physics &amp; Protocol</div>
              <h2 className="section-title">Part 2: Working Principle of an NVMe SSD</h2>
              <p className="section-desc" style={{ maxWidth: "860px" }}>
                Once installed in a computer, the NVMe SSD operates without any moving parts by trapping electrons inside microscopic cells.
              </p>
            </div>
          </div>

          <h3 className="sub-section-title">1. How Data is Stored (NAND Flash Physics)</h3>
          <div className="basic-cell-grid">
            <article className="principle-card">
              <div className="principle-head">
                <span className="principle-num">01</span>
                <h4 className="principle-title">Charge Trap Flash</h4>
              </div>
              <p className="principle-text">
                Modern SSDs use Charge Trap Flash cells. Each cell consists of a control gate, an insulating oxide layer, and a charge-trapping nitride layer.
              </p>
            </article>

            <article className="principle-card">
              <div className="principle-head">
                <span className="principle-num">02</span>
                <h4 className="principle-title">Writing Data</h4>
              </div>
              <p className="principle-text">
                When you save a file, the SSD applies a high voltage to the control gate. This forces electrons to tunnel through the insulating barrier and get "trapped" in the nitride layer. Because the insulator blocks them from escaping, the data remains saved even when the power is turned off (non-volatile).
              </p>
            </article>

            <article className="principle-card">
              <div className="principle-head">
                <span className="principle-num">03</span>
                <h4 className="principle-title">Reading Data</h4>
              </div>
              <p className="principle-text">
                The controller applies a smaller voltage to measure how easily current flows through the cell. Trapped electrons repel current, allowing the drive to determine the stored binary value (1s and 0s). Modern TLC (Triple-Level Cell) and QLC (Quad-Level Cell) drives measure precise voltage levels to store 3 or 4 bits of data per single cell.
              </p>
            </article>
          </div>

          <h3 className="sub-section-title">2. The Role of the NVMe Controller</h3>
          <p className="section-desc" style={{ maxWidth: "860px" }}>
            The controller is the "brain" of the SSD. Because NAND flash degrades slightly every time it is written to and cannot overwrite existing data directly (it must erase an entire block before writing new data), the controller handles critical background tasks:
          </p>
          <div className="basic-cell-grid">
            <article className="principle-card">
              <div className="principle-head">
                <span className="principle-num">01</span>
                <h4 className="principle-title">Wear Leveling</h4>
              </div>
              <p className="principle-text">
                Spreads writes evenly across all memory cells so no single area wears out prematurely.
              </p>
            </article>

            <article className="principle-card">
              <div className="principle-head">
                <span className="principle-num">02</span>
                <h4 className="principle-title">Garbage Collection</h4>
              </div>
              <p className="principle-text">
                Consolidates valid data and erases stale blocks in the background to keep write speeds fast.
              </p>
            </article>

            <article className="principle-card">
              <div className="principle-head">
                <span className="principle-num">03</span>
                <h4 className="principle-title">Error Correction (ECC)</h4>
              </div>
              <p className="principle-text">
                Detects and fixes bit errors caused by electron leakage over time.
              </p>
            </article>
          </div>

          <h3 className="sub-section-title">3. Why NVMe is So Fast (The Protocol)</h3>
          <p className="section-desc" style={{ maxWidth: "860px" }}>
            Older SSDs used the SATA interface, which was originally designed for spinning mechanical hard drives and communicated through a single, narrow data bottleneck.
          </p>
          <div className="protocol-compare">
            <article className="principle-card">
              <div className="principle-head">
                <span className="principle-num">01</span>
                <h4 className="principle-title">Direct PCIe Connection</h4>
              </div>
              <p className="principle-text">
                NVMe bypasses older storage controllers and connects directly to the CPU via PCIe (Peripheral Component Interconnect Express) lanes—acting like a multi-lane superhighway.
              </p>
            </article>

            <article className="principle-card">
              <div className="principle-head">
                <span className="principle-num">02</span>
                <h4 className="principle-title">Massive Parallelism</h4>
              </div>
              <p className="principle-text">
                While older protocols (AHCI) supported only 1 command queue with 32 commands at a time, NVMe supports up to 64,000 queues with 64,000 commands per queue. This allows modern multi-core CPUs to read and write thousands of files simultaneously with minimal latency.
              </p>
            </article>
          </div>
        </div>
      </section>
    </div>
    {/* End Topic Panel: NVMe SSD */}

    {/* Topic Panel: RAM / DRAM (Overview + Working Principle + Manufacturing Process) */}
    <div id="topic-dram" className={activeTab === 'dram' ? 'block' : 'hidden'} role="tabpanel" data-topic-panel="dram">
      {/* RAM / DRAM Overview Section */}
      <section id="dram-overview" className="lpddr-overview">
        <div className="site-container">
          <div className="overview-grid">
            <div>
              <div className="overview-badge">Dynamic Random-Access Memory</div>
              <h2 className="overview-title">RAM / DRAM Architecture &amp; Manufacturing</h2>
              <p className="overview-lead">
                RAM chips store data as tiny electrical charges inside billions of microscopic transistor-capacitor pairs, which are fabricated onto pure silicon wafers through repeated cycles of photolithography, etching, and layering. Modern system RAM is DRAM (Dynamic Random-Access Memory). Here is how it works at a microscopic level and how it is manufactured from raw sand to a finished stick.
              </p>
              <div className="overview-metrics">
                <div className="overview-metric">
                  <div className="overview-metric-val">1T1C Cell</div>
                  <div className="overview-metric-lbl">Transistor + Capacitor Pair</div>
                </div>
                <div className="overview-metric">
                  <div className="overview-metric-val">300 mm</div>
                  <div className="overview-metric-lbl">Single-Crystal Silicon Wafer</div>
                </div>
                <div className="overview-metric">
                  <div className="overview-metric-val">99.9999999%</div>
                  <div className="overview-metric-lbl">Pure Electronic-Grade Silicon</div>
                </div>
                <div className="overview-metric">
                  <div className="overview-metric-val">12 Steps</div>
                  <div className="overview-metric-lbl">Raw Sand to Finished Stick</div>
                </div>
              </div>
            </div>

            <div className="media-frame">
              <img src="/assets/ram-sodimm.jpg" alt="Client SODIMM DRAM memory module with gold contact pins" loading="lazy" decoding="async" />
              <div className="media-caption">
                <span>Client SODIMM DRAM Module</span>
                <span className="mono-tag">Compact System Memory</span>
              </div>
            </div>
          </div>

          {/* Wide Server DRAM Showcase (no duplicate image) */}
          <div className="media-frame" style={{ marginTop: "36px" }}>
            <img src="/assets/ram-server.jpg" alt="Enterprise green server DRAM DIMM modules installed in a data center rack" style={{ maxHeight: "400px", objectFit: "cover" }} loading="lazy" decoding="async" />
            <div className="media-caption">
              <span>Enterprise Server DRAM Modules</span>
              <span className="mono-tag">High-Density Data Center Memory Array</span>
            </div>
          </div>
        </div>
      </section>

      {/* Part 1: Working Principle of DRAM */}
      <section id="dram-working" className="section section-surface">
        <div className="site-container">
          <div className="section-head" style={{ marginBottom: "12px" }}>
            <div>
              <div className="section-kicker">Memory Cell Physics</div>
              <h2 className="section-title">Part 1: Working Principle of DRAM</h2>
              <p className="section-desc" style={{ maxWidth: "860px" }}>
                A DRAM chip is a massive grid of microscopic memory cells, where each cell holds 1 bit of data (1 or 0).
              </p>
            </div>
          </div>

          <h3 className="sub-section-title">The 1T1C Cell Structure</h3>
          <p className="section-desc" style={{ marginTop: "0", marginBottom: "16px" }}>Every memory cell consists of two components:</p>
          <div className="protocol-compare" style={{ marginTop: "0", marginBottom: "40px" }}>
            <article className="principle-card">
              <div className="principle-head">
                <span className="principle-num">01</span>
                <h4 className="principle-title">Capacitor (The Bucket)</h4>
              </div>
              <p className="principle-text">
                Holds a tiny electrical charge. A charged capacitor represents a 1, while an empty (discharged) capacitor represents a 0.
              </p>
            </article>

            <article className="principle-card">
              <div className="principle-head">
                <span className="principle-num">02</span>
                <h4 className="principle-title">Transistor (The Gatekeeper)</h4>
              </div>
              <p className="principle-text">
                Acts as an electronic switch that lets electricity flow into or out of the capacitor when activated.
              </p>
            </article>
          </div>

          <h3 className="sub-section-title">How Data is Accessed (Word Lines &amp; Bit Lines)</h3>
          <p className="section-desc" style={{ marginTop: "0" }}>The cells are arranged in a grid connected by two sets of microscopic wires:</p>
          <div className="basic-cell-grid">
            <article className="principle-card">
              <div className="principle-head">
                <span className="principle-num">01</span>
                <h4 className="principle-title">Word Lines (Rows)</h4>
              </div>
              <p className="principle-text">
                Connect to the gate of every transistor in a row. Sending voltage down a word line turns all transistors in that row "on."
              </p>
            </article>

            <article className="principle-card">
              <div className="principle-head">
                <span className="principle-num">02</span>
                <h4 className="principle-title">Bit Lines (Columns)</h4>
              </div>
              <p className="principle-text">
                Connect to the capacitors to read or write data.
              </p>
            </article>

            <article className="principle-card">
              <div className="principle-head">
                <span className="principle-num">03</span>
                <h4 className="principle-title">Reading &amp; Writing</h4>
              </div>
              <p className="principle-text">
                To write a 1, the word line opens the transistor and the bit line pushes charge into the capacitor. To read data, the transistor opens and a sense amplifier detects whether a tiny trickle of charge flows out onto the bit line.
              </p>
            </article>
          </div>

          <article className="principle-card principle-card-wide">
            <div className="principle-head">
              <span className="principle-num">!</span>
              <h3 className="principle-title">Why It Is "Dynamic" (Refreshing)</h3>
            </div>
            <p className="principle-text">
              Because the capacitors are microscopic, they naturally leak electricity in just a few milliseconds. To prevent data loss, the memory controller must read and recharge every cell thousands of times per second—a process called memory refreshing. When power is turned off, the capacitors drain completely, which is why RAM is volatile memory.
            </p>
          </article>
        </div>
      </section>

      {/* Part 2: RAM Chip Manufacturing Process */}
      <section id="dram-manufacturing" className="section">
        <div className="site-container">
          <div className="section-head" style={{ marginBottom: "12px" }}>
            <div>
              <div className="section-kicker">Sand to Finished Stick</div>
              <h2 className="section-title">Part 2: RAM Chip Manufacturing Process</h2>
              <p className="section-desc" style={{ maxWidth: "860px" }}>
                Making RAM requires ultra-clean environments (cleanrooms) with virtually zero dust particles, as a single speck can ruin microscopic circuits.
              </p>
            </div>
          </div>

          <div className="phase-grid">
            {/* Phase 1 */}
            <article className="phase-card stage-card-wide">
              <div className="phase-header">
                <span className="phase-tag">PHASE 1</span>
                <h3 className="phase-title">Wafer Creation</h3>
              </div>
              <ol className="phase-steps" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: "18px" }}>
                <li className="phase-step">
                  <span className="step-badge">1</span>
                  <div className="step-body">
                    <strong>Silicon Purification &amp; Ingot Growth</strong>
                    <p>Quartz sand is refined into 99.9999999% pure silicon, melted at over 1,400°C, and slowly pulled into a large cylindrical single-crystal ingot (typically 300 mm in diameter).</p>
                  </div>
                </li>
                <li className="phase-step">
                  <span className="step-badge">2</span>
                  <div className="step-body">
                    <strong>Slicing &amp; Polishing</strong>
                    <p>Diamond saws slice the cylinder into thin discs called wafers, which are chemically and mechanically polished to a mirror-smooth finish.</p>
                  </div>
                </li>
              </ol>
            </article>

            {/* Phase 2 */}
            <article className="phase-card stage-card-wide">
              <div className="phase-header">
                <span className="phase-tag">PHASE 2</span>
                <h3 className="phase-title">Wafer Fabrication (Front-End)</h3>
              </div>
              <div style={{ padding: "18px 24px 0" }}>
                <p style={{ margin: "0", fontSize: "14px", color: "var(--muted)" }}>Manufacturers build billions of transistors and deep trench/stacked capacitors layer by layer across hundreds of repeated steps:</p>
              </div>
              <ol className="phase-steps" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: "18px" }}>
                <li className="phase-step">
                  <span className="step-badge">3</span>
                  <div className="step-body">
                    <strong>Oxidation &amp; Deposition</strong>
                    <p>The wafer is heated to grow a thin insulating layer of silicon dioxide, and specialized gases deposit conducting or insulating thin films onto the surface.</p>
                  </div>
                </li>
                <li className="phase-step">
                  <span className="step-badge">4</span>
                  <div className="step-body">
                    <strong>Photolithography</strong>
                    <p>The wafer is coated with a light-sensitive liquid called photoresist. Deep Ultraviolet (DUV) or Extreme Ultraviolet (EUV) light shines through a patterned glass stencil (photomask) to project microscopic circuit blueprints onto the wafer.</p>
                  </div>
                </li>
                <li className="phase-step">
                  <span className="step-badge">5</span>
                  <div className="step-body">
                    <strong>Etching</strong>
                    <p>Chemical solutions or plasma gases eat away the exposed areas of the wafer not protected by the hardened photoresist, carving out the circuit patterns.</p>
                  </div>
                </li>
                <li className="phase-step">
                  <span className="step-badge">6</span>
                  <div className="step-body">
                    <strong>Ion Implantation (Doping)</strong>
                    <p>High-speed beams shoot impurity atoms (like boron or phosphorus) into exposed silicon regions to alter their electrical conductivity, forming the active parts of the transistors.</p>
                  </div>
                </li>
                <li className="phase-step">
                  <span className="step-badge">7</span>
                  <div className="step-body">
                    <strong>Metallization &amp; Planarization</strong>
                    <p>Copper or tungsten is deposited into the etched trenches to form the word lines and bit lines that wire the cells together. A polishing machine (CMP) flattens the surface before the next layer begins.</p>
                  </div>
                </li>
              </ol>
            </article>

            {/* Phase 3 */}
            <article className="phase-card stage-card-wide">
              <div className="phase-header">
                <span className="phase-tag">PHASE 3</span>
                <h3 className="phase-title">Testing, Dicing &amp; Packaging (Back-End)</h3>
              </div>
              <ol className="phase-steps" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: "18px" }}>
                <li className="phase-step">
                  <span className="step-badge">8</span>
                  <div className="step-body">
                    <strong>Wafer Probing</strong>
                    <p>Automated microscopic needles test every individual chip (die) on the wafer to map out working vs. defective chips.</p>
                  </div>
                </li>
                <li className="phase-step">
                  <span className="step-badge">9</span>
                  <div className="step-body">
                    <strong>Dicing</strong>
                    <p>A precision diamond saw or laser cuts the wafer into hundreds of individual rectangular silicon dies.</p>
                  </div>
                </li>
                <li className="phase-step">
                  <span className="step-badge">10</span>
                  <div className="step-body">
                    <strong>Packaging</strong>
                    <p>Working dies are mounted onto a tiny substrate, wired with microscopic gold or copper connections, and sealed inside a protective black epoxy resin shell.</p>
                  </div>
                </li>
              </ol>
            </article>

            {/* Phase 4 */}
            <article className="phase-card stage-card-wide">
              <div className="phase-header">
                <span className="phase-tag">PHASE 4</span>
                <h3 className="phase-title">Module Assembly (Making the RAM Stick)</h3>
              </div>
              <ol className="phase-steps" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: "18px" }}>
                <li className="phase-step">
                  <span className="step-badge">11</span>
                  <div className="step-body">
                    <strong>Surface Mount Technology (SMT)</strong>
                    <p>High-speed pick-and-place robots position the finished DRAM chips—along with a Power Management IC (on DDR5) and an SPD chip storing speed profiles—onto a green or black Printed Circuit Board (PCB) coated in solder paste.</p>
                  </div>
                </li>
                <li className="phase-step">
                  <span className="step-badge">12</span>
                  <div className="step-body">
                    <strong>Reflow Soldering &amp; Binning</strong>
                    <p>The board passes through a reflow oven to melt the solder and permanently bond the chips. Finally, finished RAM sticks undergo extreme temperature and stress testing (burn-in) and are sorted (binned) by maximum stable clock speed before heat spreaders are attached.</p>
                  </div>
                </li>
              </ol>
            </article>
          </div>
        </div>
      </section>
    </div>
    {/* End Topic Panel: RAM / DRAM */}

    {/* Topic Panel: CPU (Overview + Manufacturing Process + Working Principle) */}
    <div id="topic-cpu" className={activeTab === 'cpu' ? 'block' : 'hidden'} role="tabpanel" data-topic-panel="cpu">
      {/* CPU Overview Section */}
      <section id="cpu-overview" className="lpddr-overview">
        <div className="site-container">
          <div className="overview-grid">
            <div>
              <div className="overview-badge">Central Processing Unit</div>
              <h2 className="overview-title">CPU Architecture &amp; Manufacturing</h2>
              <p className="overview-lead">
                A CPU is made by transforming purified silicon into billions of microscopic transistor switches through photolithography, and it works by executing binary instructions in a rapid fetch-decode-execute cycle.
              </p>
              <div className="overview-metrics">
                <div className="overview-metric">
                  <div className="overview-metric-val">10 – 15 Weeks</div>
                  <div className="overview-metric-lbl">Cleanroom Fabrication Cycle</div>
                </div>
                <div className="overview-metric">
                  <div className="overview-metric-val">99.99999%</div>
                  <div className="overview-metric-lbl">Purified Silicon Purity</div>
                </div>
                <div className="overview-metric">
                  <div className="overview-metric-val">4 Stages</div>
                  <div className="overview-metric-lbl">Fetch · Decode · Execute · Writeback</div>
                </div>
                <div className="overview-metric">
                  <div className="overview-metric-val">GHz Clock</div>
                  <div className="overview-metric-lbl">Billions of Pulses per Second</div>
                </div>
              </div>
            </div>

            <div className="media-frame">
              <img src="/assets/cpu-blue.jpg" alt="CPU Central Processing Unit lifted over illuminated socket pins" loading="lazy" decoding="async" />
              <div className="media-caption">
                <span>Central Processing Unit (CPU)</span>
                <span className="mono-tag">Billions of Transistors</span>
              </div>
            </div>
          </div>

          {/* Wide Processor Package Showcase (no duplicate image) */}
          <div className="media-frame" style={{ marginTop: "36px" }}>
            <img src="/assets/cpu-gold.jpg" alt="Processor die mounted on substrate with gold pin array" style={{ maxHeight: "400px", objectFit: "cover" }} loading="lazy" decoding="async" />
            <div className="media-caption">
              <span>Processor Die &amp; Substrate Packaging</span>
              <span className="mono-tag">Multi-Layer Copper Interconnects</span>
            </div>
          </div>
        </div>
      </section>

      {/* Part 1: CPU Manufacturing Process Steps */}
      <section id="cpu-manufacturing" className="section section-surface">
        <div className="site-container">
          <div className="section-head" style={{ marginBottom: "12px" }}>
            <div>
              <div className="section-kicker">Cleanroom Fabrication</div>
              <h2 className="section-title">Part 1: CPU Manufacturing Process Steps</h2>
              <p className="section-desc" style={{ maxWidth: "860px" }}>
                Fabricating a modern processor takes 10 to 15 weeks inside ultra-clean rooms and involves hundreds of precise, repeating steps.
              </p>
            </div>
          </div>

          <div className="stage-stack">
            <article className="phase-card">
              <div className="phase-header">
                <span className="phase-tag">STEP 1</span>
                <h3 className="phase-title">Chip Design and Photomask Creation</h3>
              </div>
              <div className="phase-steps">
                <div className="step-body">
                  <p>Engineers use computer-aided design (CAD) tools to map out billions of transistors and logic circuits. These blueprints are etched onto high-precision glass plates called photomasks.</p>
                </div>
              </div>
            </article>

            <article className="phase-card">
              <div className="phase-header">
                <span className="phase-tag">STEP 2</span>
                <h3 className="phase-title">Silicon Ingot Growth and Wafer Slicing</h3>
              </div>
              <div className="phase-steps">
                <div className="step-body">
                  <p>Quartz sand is melted and refined to 99.99999% pure silicon. A seed crystal is dipped into the molten silicon and slowly pulled upward to form a solid, single-crystal cylinder (ingot). Diamond saws slice this ingot into thin wafers (under 1 mm thick), which are polished to a mirror finish.</p>
                </div>
              </div>
            </article>

            <article className="phase-card">
              <div className="phase-header">
                <span className="phase-tag">STEP 3</span>
                <h3 className="phase-title">Photolithography</h3>
              </div>
              <div className="phase-steps">
                <div className="step-body">
                  <p>The wafer is coated with a light-sensitive chemical called photoresist. Deep or Extreme Ultraviolet (EUV) light shines through the photomask onto the wafer, shrinking and projecting the circuit pattern onto the surface.</p>
                </div>
              </div>
            </article>

            <article className="phase-card">
              <div className="phase-header">
                <span className="phase-tag">STEP 4</span>
                <h3 className="phase-title">Etching</h3>
              </div>
              <div className="phase-steps">
                <div className="step-body">
                  <p>A developer chemical washes away the exposed photoresist. Next, plasma gas or liquid chemicals etch away the unprotected silicon underneath, carving microscopic trenches for the transistors.</p>
                </div>
              </div>
            </article>

            <article className="phase-card">
              <div className="phase-header">
                <span className="phase-tag">STEP 5</span>
                <h3 className="phase-title">Doping (Ion Implantation)</h3>
              </div>
              <div className="phase-steps">
                <div className="step-body">
                  <p>The exposed silicon areas are bombarded with charged ions (such as boron or phosphorus). This alters the silicon's electrical conductivity to create negative (N-type) and positive (P-type) regions that form working transistors.</p>
                </div>
              </div>
            </article>

            <article className="phase-card">
              <div className="phase-header">
                <span className="phase-tag">STEP 6</span>
                <h3 className="phase-title">Metallization (Interconnects)</h3>
              </div>
              <div className="phase-steps">
                <div className="step-body">
                  <p>To wire the billions of transistors together, insulating layers (dielectrics) and conductive metals (mostly copper) are deposited onto the wafer. Chemical mechanical planarization (CMP) grinds each layer completely flat before the next layer is built on top, creating a multi-story 3D grid of wiring.</p>
                </div>
              </div>
            </article>

            <article className="phase-card stage-card-wide">
              <div className="phase-header">
                <span className="phase-tag">STEP 7</span>
                <h3 className="phase-title">Testing, Dicing, and Packaging</h3>
              </div>
              <div className="phase-steps">
                <div className="step-body">
                  <p>Automated probes test each individual chip (die) on the wafer for defects. A diamond saw slices the wafer into separate dies. Good dies are mounted onto a protective substrate, topped with an integrated heat spreader, and sorted ("binned") by speed and power efficiency.</p>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Part 2: Working Principle of a CPU */}
      <section id="cpu-working" className="section">
        <div className="site-container">
          <div className="section-head" style={{ marginBottom: "18px" }}>
            <div>
              <div className="section-kicker">Logic &amp; Instruction Execution</div>
              <h2 className="section-title">Part 2: Working Principle of a CPU</h2>
              <p className="section-desc" style={{ maxWidth: "880px" }}>
                At its hardware core, a CPU is an organized network of transistors acting as microscopic electronic switches. By turning electrical current on (1) or off (0), combinations of transistors form logic gates (AND, OR, NOT) that perform binary math and logical comparisons. To run programs, the CPU continuously repeats a core operational loop known as the Instruction Cycle:
              </p>
            </div>
          </div>

          <div className="table-card" style={{ marginBottom: "24px" }}>
            <div className="table-scroll">
              <table className="spec-table">
                <thead>
                  <tr>
                    <th>Stage</th>
                    <th>Key Component Involved</th>
                    <th>What Happens</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="mono">1. Fetch</td>
                    <td><strong>Program Counter (PC) &amp; Control Unit</strong></td>
                    <td>The CPU retrieves the next binary instruction from system memory (RAM) or internal cache using the address stored in the Program Counter.</td>
                  </tr>
                  <tr>
                    <td className="mono">2. Decode</td>
                    <td><strong>Instruction Decoder</strong></td>
                    <td>The Control Unit translates the binary instruction into specific electrical signals that tell other parts of the chip what action to take.</td>
                  </tr>
                  <tr>
                    <td className="mono">3. Execute</td>
                    <td><strong>Arithmetic Logic Unit (ALU)</strong></td>
                    <td>The ALU carries out the actual operation—such as adding numbers, comparing values, or moving data between ultra-fast internal storage slots called registers.</td>
                  </tr>
                  <tr>
                    <td className="mono">4. Writeback</td>
                    <td><strong>Registers / Cache</strong></td>
                    <td>The final result of the calculation is written back into a register or system memory before the cycle immediately restarts for the next instruction.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <article className="principle-card principle-card-wide">
            <div className="principle-head">
              <span className="principle-num">Hz</span>
              <h3 className="principle-title">Internal System Clock Synchronization</h3>
            </div>
            <p className="principle-text">
              An internal system clock synchronizes these steps by sending out billions of electrical pulses per second (measured in gigahertz, or GHz), ensuring every transistor switches in lockstep without data collisions.
            </p>
          </article>
        </div>
      </section>
    </div>
    {/* End Topic Panel: CPU */}

    {/* Topic Panel: GPU (Overview + Manufacturing Process + Working Principle) */}
    <div id="topic-gpu" className={activeTab === 'gpu' ? 'block' : 'hidden'} role="tabpanel" data-topic-panel="gpu">
      {/* GPU Overview Section */}
      <section id="gpu-overview" className="lpddr-overview">
        <div className="site-container">
          <div className="overview-grid">
            <div>
              <div className="overview-badge">SIMT Parallel Processing</div>
              <h2 className="overview-title">GPU Architecture &amp; Manufacturing</h2>
              <p className="overview-lead">
                GPU chips are manufactured through a multi-step semiconductor fabrication process starting from raw silicon sand and operate on the principle of massive parallel processing. While a CPU uses a few complex cores to handle sequential tasks quickly, a GPU packs thousands of smaller, specialized cores onto a single chip to execute millions of simultaneous calculations—primarily for graphics rendering and artificial intelligence.
              </p>
              <div className="overview-metrics">
                <div className="overview-metric">
                  <div className="overview-metric-val">Thousands</div>
                  <div className="overview-metric-lbl">Smaller Parallel Cores</div>
                </div>
                <div className="overview-metric">
                  <div className="overview-metric-val">4nm / 3nm</div>
                  <div className="overview-metric-lbl">EUV Lithography Nodes</div>
                </div>
                <div className="overview-metric">
                  <div className="overview-metric-val">HBM / GDDR7</div>
                  <div className="overview-metric-lbl">Ultra-High Memory Bandwidth</div>
                </div>
                <div className="overview-metric">
                  <div className="overview-metric-val">60 – 240+ FPS</div>
                  <div className="overview-metric-lbl">3D Frame Rendering Pipeline</div>
                </div>
              </div>
            </div>

            <div className="media-frame">
              <img src="/assets/gpu-die.jpg" alt="Exposed silicon GPU die mounted on substrate with PCB circuit traces" loading="lazy" decoding="async" />
              <div className="media-caption">
                <span>GPU Silicon Die &amp; Substrate</span>
                <span className="mono-tag">CUDA / Stream / Tensor / RT</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Part 1: GPU Chip Manufacturing Process */}
      <section id="gpu-manufacturing" className="section section-surface">
        <div className="site-container">
          <div className="section-head" style={{ marginBottom: "12px" }}>
            <div>
              <div className="section-kicker">Cleanroom Fabrication</div>
              <h2 className="section-title">Part 1: GPU Chip Manufacturing Process</h2>
              <p className="section-desc" style={{ maxWidth: "860px" }}>
                Fabricating a modern GPU (by companies like TSMC or Samsung) takes several months and involves hundreds of precise steps inside ultra-clean rooms.
              </p>
            </div>
          </div>

          <div className="stage-stack">
            <article className="phase-card">
              <div className="phase-header">
                <span className="phase-tag">STEP 1</span>
                <h3 className="phase-title">Silicon Ingot Growth &amp; Wafer Slicing</h3>
              </div>
              <div className="phase-steps">
                <div className="step-body">
                  <ul className="sub-bullets" style={{ marginTop: "0" }}>
                    <li>High-purity silica sand is melted and purified into electronic-grade silicon.</li>
                    <li>A seed crystal is dipped into the molten silicon and slowly pulled upward while rotating, forming a large cylindrical single-crystal ingot (boule).</li>
                    <li>Diamond saws slice the ingot into paper-thin circular discs called wafers (typically 300mm in diameter), which are polished to a mirror finish.</li>
                  </ul>
                </div>
              </div>
            </article>

            <article className="phase-card">
              <div className="phase-header">
                <span className="phase-tag">STEP 2</span>
                <h3 className="phase-title">Oxidation &amp; Deposition</h3>
              </div>
              <div className="phase-steps">
                <div className="step-body">
                  <ul className="sub-bullets" style={{ marginTop: "0" }}>
                    <li>Wafers are heated in a furnace to grow a thin insulating layer of silicon dioxide on the surface.</li>
                    <li>Additional layers of conducting (copper, aluminum) and semiconducting materials are deposited onto the wafer using techniques like Chemical Vapor Deposition (CVD).</li>
                  </ul>
                </div>
              </div>
            </article>

            <article className="phase-card">
              <div className="phase-header">
                <span className="phase-tag">STEP 3</span>
                <h3 className="phase-title">Photolithography (Patterning)</h3>
              </div>
              <div className="phase-steps">
                <div className="step-body">
                  <ul className="sub-bullets" style={{ marginTop: "0" }}>
                    <li>The wafer is coated with a light-sensitive liquid called photoresist.</li>
                    <li>Extreme Ultraviolet (EUV) light shines through a photomask (a stencil containing the microscopic circuit blueprint of the GPU) onto the wafer.</li>
                    <li>Exposed areas of the photoresist chemically change, allowing the circuit pattern to be transferred onto the wafer at the nanometer scale (e.g., 4nm or 3nm).</li>
                  </ul>
                </div>
              </div>
            </article>

            <article className="phase-card">
              <div className="phase-header">
                <span className="phase-tag">STEP 4</span>
                <h3 className="phase-title">Etching &amp; Ion Implantation (Doping)</h3>
              </div>
              <div className="phase-steps">
                <div className="step-body">
                  <ul className="sub-bullets" style={{ marginTop: "0" }}>
                    <li><strong>Etching:</strong> Chemicals or plasma gases wash away the unhardened photoresist and carve microscopic trenches into the underlying layers.</li>
                    <li><strong>Doping:</strong> Ion implanters shoot charged particles (like boron or phosphorus) into exposed silicon regions to alter their electrical conductivity, creating the source and drain regions of billions of transistors.</li>
                  </ul>
                </div>
              </div>
            </article>

            <article className="phase-card">
              <div className="phase-header">
                <span className="phase-tag">STEP 5</span>
                <h3 className="phase-title">Metallization (Interconnects)</h3>
              </div>
              <div className="phase-steps">
                <div className="step-body">
                  <ul className="sub-bullets" style={{ marginTop: "0" }}>
                    <li>Because a single GPU contains tens of billions of transistors, they must be wired together.</li>
                    <li>Dozens of microscopic layers of copper wiring (interconnects) separated by insulating layers are built vertically on top of the transistors—resembling a multi-story city grid.</li>
                  </ul>
                </div>
              </div>
            </article>

            <article className="phase-card">
              <div className="phase-header">
                <span className="phase-tag">STEP 6</span>
                <h3 className="phase-title">Testing, Dicing &amp; Packaging</h3>
              </div>
              <div className="phase-steps">
                <div className="step-body">
                  <ul className="sub-bullets" style={{ marginTop: "0" }}>
                    <li><strong>Wafer Testing:</strong> Automated probes test each individual GPU die on the wafer for defects. Faulty cores may be disabled to "bin" the chip as a lower-tier model.</li>
                    <li><strong>Dicing:</strong> A precision laser or diamond saw cuts the wafer into individual rectangular GPU dies.</li>
                    <li><strong>Packaging:</strong> Working dies are mounted onto a protective substrate, connected via tiny solder bumps, paired with High Bandwidth Memory (HBM) or GDDR memory on a printed circuit board (PCB), and topped with a heat spreader.</li>
                  </ul>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Part 2: Working Principle of a GPU */}
      <section id="gpu-working" className="section">
        <div className="site-container">
          <div className="section-head" style={{ marginBottom: "12px" }}>
            <div>
              <div className="section-kicker">High-Throughput Compute</div>
              <h2 className="section-title">Part 2: Working Principle of a GPU</h2>
              <p className="section-desc" style={{ maxWidth: "860px" }}>
                A GPU operates on a SIMT (Single Instruction, Multiple Threads) architecture, designed for high throughput rather than low latency.
              </p>
            </div>
          </div>

          <div className="basic-cell-grid" style={{ marginBottom: "24px" }}>
            <article className="principle-card">
              <div className="principle-head">
                <span className="principle-num">01</span>
                <h3 className="principle-title">Massive Parallelism</h3>
              </div>
              <p className="principle-text">
                Instead of having 8 to 24 large, complex cores like a CPU, a GPU features thousands of smaller cores (e.g., NVIDIA CUDA cores or AMD Stream Processors). All cores execute the same instruction simultaneously across different pieces of data.
              </p>
            </article>

            <article className="principle-card">
              <div className="principle-head">
                <span className="principle-num">02</span>
                <h3 className="principle-title">Matrix &amp; Vector Math</h3>
              </div>
              <p className="principle-text">
                Graphics rendering and AI rely heavily on linear algebra (multiplying large matrices and vectors). GPUs include dedicated hardware—such as Tensor Cores (for AI matrix math) and RT Cores (for ray tracing)—to complete these calculations in a single clock cycle.
              </p>
            </article>

            <article className="principle-card">
              <div className="principle-head">
                <span className="principle-num">03</span>
                <h3 className="principle-title">High Memory Bandwidth</h3>
              </div>
              <p className="principle-text">
                To keep thousands of cores fed with data without stalling, GPUs use wide memory buses and ultra-fast memory (GDDR6X, GDDR7, or HBM) located right next to the chip.
              </p>
            </article>
          </div>

          <article className="principle-card principle-card-wide">
            <div className="principle-head">
              <span className="principle-num">04</span>
              <h3 className="principle-title">The Graphics Rendering Pipeline</h3>
            </div>
            <p className="principle-text">
              When rendering a 3D frame, the GPU moves data through a specialized assembly line:
            </p>
            <div className="ras-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
              <div className="ras-item">
                <strong>1. Vertex Processing</strong>
                <p>Takes 3D coordinates of objects in a virtual scene and maps them to a 2D screen perspective.</p>
              </div>
              <div className="ras-item">
                <strong>2. Rasterization</strong>
                <p>Breaks down 3D shapes (triangles) into individual screen pixels (fragments).</p>
              </div>
              <div className="ras-item">
                <strong>3. Pixel/Fragment Shading</strong>
                <p>Calculates the exact color, lighting, shadows, and texture for every single pixel simultaneously.</p>
              </div>
              <div className="ras-item">
                <strong>4. Output Merging</strong>
                <p>Combines all processed pixels into a finished frame and sends it to the frame buffer to be displayed on your monitor—repeating this process 60 to 240+ times per second.</p>
              </div>
            </div>
          </article>
        </div>
      </section>
    </div>
    {/* End Topic Panel: GPU */}

    {/* Online Services Section */}
    <section id="home-services" className="border-t border-[var(--border)] bg-[var(--surface)] py-16">
      <div className="site-container">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <div className="section-kicker">Online Technical Support</div>
            <h2 className="section-title">Need Hands-On Help? Our Services</h2>
            <p className="section-desc">
              Submit your problem online, get clear guidance, and use prepaid Shares only when your issue can be solved remotely.
            </p>
          </div>
          <Link href="/services" className="btn btn-outline btn-sm">
            All Services <ArrowRight size={15} />
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {PLACEHOLDER_SERVICES.map((service) => (
            <Link
              key={service.slug}
              href={`/services/${service.slug}`}
              className="group flex flex-col overflow-hidden rounded-xl border border-[var(--border)] bg-white shadow-xs transition hover:-translate-y-1 hover:border-[#005CB9]/35 hover:shadow-md"
            >
              <div className="relative aspect-[16/10] overflow-hidden border-b border-[var(--border)] bg-[var(--navy-950)]">
                <Image
                  src={service.image}
                  alt={service.title}
                  fill
                  loading="lazy"
                  sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover transition duration-300 group-hover:scale-105"
                />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <span className="badge badge-info mb-2.5 w-fit">{service.category}</span>
                <h3 className="m-0 mb-2 text-[16px] leading-snug font-bold text-[var(--navy-950)]">
                  {service.title}
                </h3>
                <p className="m-0 mb-4 text-[13.5px] leading-relaxed text-[var(--muted)]">
                  {service.summary}
                </p>
                <span className="mt-auto inline-flex items-center gap-1.5 text-[13.5px] font-bold text-[var(--blue-600)] group-hover:text-[var(--navy-900)]">
                  Learn More <ArrowRight size={14} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>

    </main>
  );
}
