/* ============================================================
   Shared Interactive Logic for Products (Home) & Newsroom
   ============================================================ */

(function () {
  'use strict';

  const cfg = window.SITE_CONFIG || {};
  const PRODUCTS = window.PRODUCTS || [];
  const PRODUCT_CATEGORIES = window.PRODUCT_CATEGORIES || [];
  const ARTICLES = window.ARTICLES || [];
  const NEWS_CATEGORIES = window.NEWS_CATEGORIES || [];

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* ------------------------------------------------------------
     Toast Notification
     ------------------------------------------------------------ */
  let toastTimer = null;
  function showToast(message) {
    let el = $('#site-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'site-toast';
      el.className = 'toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 3200);
  }

  /* ------------------------------------------------------------
     Hydrate Brand Labels & Header / Mobile Menu
     ------------------------------------------------------------ */
  function initChrome() {
    $$('[data-brand-name]').forEach((el) => (el.textContent = cfg.brandName || 'CXMT'));
    $$('[data-brand-sub]').forEach((el) => (el.textContent = cfg.brandSubtitle || 'Memory Technologies'));
    $$('[data-copyright]').forEach((el) => (el.textContent = cfg.copyright || ''));
    $$('[data-press-email]').forEach((el) => (el.textContent = cfg.pressEmail || 'press@example-memory.com'));

    const header = $('.site-header');
    if (header) {
      const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 12);
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
    }

    const toggle = $('#mobile-toggle');
    const nav = $('#primary-nav');
    if (toggle && nav) {
      toggle.addEventListener('click', () => {
        const open = nav.classList.toggle('open');
        toggle.setAttribute('aria-expanded', String(open));
      });
      $$('a', nav).forEach((a) =>
        a.addEventListener('click', () => {
          nav.classList.remove('open');
          toggle.setAttribute('aria-expanded', 'false');
        })
      );
    }

    const subtabs = $$('.cxmt-subtab');
    const topicPanels = $$('[data-topic-panel]');
    if (subtabs.length) {
      function activateTopic(target) {
        if (!target) return;
        const matchTab = subtabs.find((t) => t.dataset.topicTab === target);
        if (!matchTab) return;
        subtabs.forEach((t) => {
          const isActive = t === matchTab;
          t.classList.toggle('active', isActive);
          t.setAttribute('aria-selected', String(isActive));
        });
        if (topicPanels.length) {
          topicPanels.forEach((panel) => {
            panel.classList.toggle('active', panel.dataset.topicPanel === target);
          });
        }
      }

      // Support optional deep link like index.html?tab=nvme (default stays LPDDR6)
      const requestedTab = new URLSearchParams(window.location.search).get('tab');
      if (requestedTab) activateTopic(requestedTab);

      subtabs.forEach((tab) => {
        tab.addEventListener('click', () => activateTopic(tab.dataset.topicTab));
      });
    }
  }

  /* ------------------------------------------------------------
     Modal Helper
     ------------------------------------------------------------ */
  function openModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeModal(el) {
    if (!el) return;
    el.classList.remove('open');
    if (!$('.modal-backdrop.open')) {
      document.body.style.overflow = '';
    }
  }

  function initModals() {
    $$('.modal-backdrop').forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeModal(backdrop);
      });
    });

    $$('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.closest('.modal-backdrop')));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        $$('.modal-backdrop.open').forEach((m) => closeModal(m));
      }
    });

    $$('[data-open-inquiry]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const productInput = $('#inquiry-product');
        if (productInput && btn.dataset.productName) {
          productInput.value = btn.dataset.productName;
        }
        openModal('inquiry-modal');
      });
    });

    const inquiryForm = $('#inquiry-form');
    if (inquiryForm) {
      inquiryForm.addEventListener('submit', (e) => {
        e.preventDefault();
        closeModal($('#inquiry-modal'));
        inquiryForm.reset();
        showToast('Inquiry submitted! Our engineering team will respond shortly.');
      });
    }
  }

  /* ------------------------------------------------------------
     Copy Press Email Helper
     ------------------------------------------------------------ */
  function initCopyButtons() {
    $$('[data-copy-text]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const val = btn.dataset.copyText === 'press-email'
          ? (cfg.pressEmail || 'press@example-memory.com')
          : btn.dataset.copyText;
        try {
          await navigator.clipboard.writeText(val);
          showToast(`Copied: ${val}`);
        } catch {
          showToast(val);
        }
      });
    });
  }

  /* ------------------------------------------------------------
     Products Page (Home)
     ------------------------------------------------------------ */
  function initProductsPage() {
    const grid = $('#product-grid');
    if (!grid) return;

    const pillsWrap = $('#product-category-pills');
    const searchInput = $('#product-search');
    const statusFilter = $('#product-status-filter');
    const resultCount = $('#product-result-count');
    const specTableBody = $('#spec-table-body');
    const compareBar = $('#compare-bar');
    const compareChips = $('#compare-chips');
    const compareCount = $('#compare-count');
    const compareOpenBtn = $('#compare-open-btn');
    const compareClearBtn = $('#compare-clear-btn');

    const urlParams = new URLSearchParams(window.location.search);
    const initialCat = urlParams.get('category') || 'all';

    let state = {
      category: PRODUCT_CATEGORIES.some((c) => c.id === initialCat) ? initialCat : 'all',
      query: '',
      status: 'all',
      compareIds: []
    };

    function renderPills() {
      if (!pillsWrap) return;
      pillsWrap.innerHTML = PRODUCT_CATEGORIES.map(
        (cat) => `
          <button
            type="button"
            class="pill ${state.category === cat.id ? 'active' : ''}"
            data-cat="${esc(cat.id)}"
          >${esc(cat.label)}</button>
        `
      ).join('');

      $$('.pill', pillsWrap).forEach((btn) => {
        btn.addEventListener('click', () => {
          state.category = btn.dataset.cat;
          renderPills();
          renderProducts();
          renderSpecTable();
        });
      });
    }

    function getFilteredProducts() {
      const q = state.query.trim().toLowerCase();
      return PRODUCTS.filter((p) => {
        const matchCat = state.category === 'all' || p.category === state.category;
        const matchStatus = state.status === 'all' || p.statusType === state.status;
        const haystack = [
          p.name, p.code, p.categoryLabel, p.speed, p.density,
          p.summary, ...(p.formFactors || []), ...(p.applications || [])
        ].join(' ').toLowerCase();
        const matchQuery = !q || haystack.includes(q);
        return matchCat && matchStatus && matchQuery;
      });
    }

    function renderProducts() {
      const items = getFilteredProducts();
      if (resultCount) {
        resultCount.textContent = `Showing ${items.length} of ${PRODUCTS.length} product families`;
      }

      if (!items.length) {
        grid.innerHTML = `
          <div class="empty-state">
            <h3>No matching products found</h3>
            <p>Try clearing your search term or switching back to all categories.</p>
            <button type="button" class="btn btn-outline" id="reset-product-filters">Reset Filters</button>
          </div>
        `;
        const resetBtn = $('#reset-product-filters');
        if (resetBtn) {
          resetBtn.addEventListener('click', () => {
            state.category = 'all';
            state.query = '';
            state.status = 'all';
            if (searchInput) searchInput.value = '';
            if (statusFilter) statusFilter.value = 'all';
            renderPills();
            renderProducts();
            renderSpecTable();
          });
        }
        return;
      }

      grid.innerHTML = items.map((p) => {
        const isSelected = state.compareIds.includes(p.id);
        const badgeCls = p.statusType === 'mp' ? 'badge-mp' : 'badge-sample';
        return `
          <article class="product-card ${isSelected ? 'selected' : ''}" data-product-id="${esc(p.id)}">
            <div class="product-media">
              <img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy" />
              <div class="badge-row">
                <span class="badge badge-category">${esc(p.categoryLabel)}</span>
                <span class="badge ${badgeCls}">${esc(p.status)}</span>
              </div>
            </div>
            <div class="product-body">
              <h3 class="product-title">${esc(p.name)}</h3>
              <p class="product-summary">${esc(p.summary)}</p>
              <div class="spec-mini-grid">
                <div>
                  <div class="spec-mini-lbl">Data Rate</div>
                  <div class="spec-mini-val">${esc(p.speed)}</div>
                </div>
                <div>
                  <div class="spec-mini-lbl">Density</div>
                  <div class="spec-mini-val">${esc(p.density)}</div>
                </div>
                <div>
                  <div class="spec-mini-lbl">Voltage</div>
                  <div class="spec-mini-val">${esc(p.voltage)}</div>
                </div>
                <div>
                  <div class="spec-mini-lbl">Part Code</div>
                  <div class="spec-mini-val">${esc(p.code)}</div>
                </div>
              </div>
              <div class="tag-list">
                ${p.formFactors.map((f) => `<span class="chip">${esc(f)}</span>`).join('')}
              </div>
              <div class="product-footer">
                <label class="compare-label">
                  <input type="checkbox" data-compare-toggle="${esc(p.id)}" ${isSelected ? 'checked' : ''} />
                  <span>Compare</span>
                </label>
                <button type="button" class="btn btn-primary btn-sm" data-view-product="${esc(p.id)}">
                  View Specs
                </button>
              </div>
            </div>
          </article>
        `;
      }).join('');

      $$('[data-view-product]', grid).forEach((btn) => {
        btn.addEventListener('click', () => openProductModal(btn.dataset.viewProduct));
      });

      $$('[data-compare-toggle]', grid).forEach((cb) => {
        cb.addEventListener('change', () => toggleCompare(cb.dataset.compareToggle, cb));
      });
    }

    function renderSpecTable() {
      if (!specTableBody) return;
      const items = getFilteredProducts();
      specTableBody.innerHTML = items.map((p) => {
        const badgeCls = p.statusType === 'mp' ? 'badge-mp' : 'badge-sample';
        return `
          <tr>
            <td>
              <strong>${esc(p.name)}</strong><br />
              <span class="mono" style="font-size:12px;color:var(--muted);">${esc(p.code)}</span>
            </td>
            <td>${esc(p.categoryLabel)}</td>
            <td class="mono">${esc(p.speed)}</td>
            <td class="mono">${esc(p.density)}</td>
            <td class="mono">${esc(p.voltage)}</td>
            <td>${esc(p.package)}</td>
            <td><span class="badge ${badgeCls}">${esc(p.status)}</span></td>
            <td>
              <button type="button" class="btn btn-outline btn-sm" data-table-view="${esc(p.id)}">Details</button>
            </td>
          </tr>
        `;
      }).join('') || `
        <tr><td colspan="8" style="text-align:center;padding:32px;color:var(--muted);">No products match the active filter.</td></tr>
      `;

      $$('[data-table-view]', specTableBody).forEach((btn) => {
        btn.addEventListener('click', () => openProductModal(btn.dataset.tableView));
      });
    }

    function openProductModal(id) {
      const p = PRODUCTS.find((item) => item.id === id);
      if (!p) return;
      const content = $('#product-modal-content');
      const titleEl = $('#product-modal-title');
      const kickerEl = $('#product-modal-kicker');
      if (kickerEl) kickerEl.textContent = `${p.categoryLabel}  ·  ${p.code}`;
      if (titleEl) titleEl.textContent = p.name;
      if (content) {
        const badgeCls = p.statusType === 'mp' ? 'badge-mp' : 'badge-sample';
        content.innerHTML = `
          <img class="modal-hero-img" src="${esc(p.image)}" alt="${esc(p.name)}" />
          <div style="display:flex;align-items:center;gap:10px;margin-bottom:14px;flex-wrap:wrap;">
            <span class="badge ${badgeCls}">${esc(p.status)}</span>
            ${p.applications.map((a) => `<span class="chip">${esc(a)}</span>`).join('')}
          </div>
          <p style="margin:0 0 16px;font-size:15px;color:var(--body);">${esc(p.summary)}</p>
          <div class="spec-kv-grid">
            <div class="spec-kv"><div class="spec-kv-k">Max Data Rate</div><div class="spec-kv-v">${esc(p.speed)}</div></div>
            <div class="spec-kv"><div class="spec-kv-k">Density Options</div><div class="spec-kv-v">${esc(p.density)}</div></div>
            <div class="spec-kv"><div class="spec-kv-k">Operating Voltage</div><div class="spec-kv-v">${esc(p.voltage)}</div></div>
            <div class="spec-kv"><div class="spec-kv-k">Package / Format</div><div class="spec-kv-v">${esc(p.package)}</div></div>
            <div class="spec-kv"><div class="spec-kv-k">Bus Width</div><div class="spec-kv-v">${esc(p.busWidth)}</div></div>
            <div class="spec-kv"><div class="spec-kv-k">Temperature Grade</div><div class="spec-kv-v">${esc(p.tempRange)}</div></div>
          </div>
          <h4 style="margin:0 0 10px;color:var(--ink);">Key Engineering Highlights</h4>
          <ul style="margin:0 0 22px;padding-left:20px;color:var(--body);">
            ${p.highlights.map((h) => `<li style="margin-bottom:6px;">${esc(h)}</li>`).join('')}
          </ul>
          <div style="display:flex;gap:12px;flex-wrap:wrap;padding-top:16px;border-top:1px solid var(--border);">
            <button type="button" class="btn btn-primary" id="modal-request-datasheet">Request Datasheet / Sample</button>
            <button type="button" class="btn btn-outline" data-close-inner>Close</button>
          </div>
        `;
        $('#modal-request-datasheet', content).addEventListener('click', () => {
          closeModal($('#product-modal'));
          const input = $('#inquiry-product');
          if (input) input.value = `${p.name} (${p.code})`;
          openModal('inquiry-modal');
        });
        $('[data-close-inner]', content).addEventListener('click', () => closeModal($('#product-modal')));
      }
      openModal('product-modal');
    }

    function toggleCompare(id, checkbox) {
      if (state.compareIds.includes(id)) {
        state.compareIds = state.compareIds.filter((x) => x !== id);
      } else {
        if (state.compareIds.length >= 3) {
          if (checkbox) checkbox.checked = false;
          showToast('You can compare up to 3 products at a time.');
          return;
        }
        state.compareIds.push(id);
      }
      renderProducts();
      updateCompareBar();
    }

    function updateCompareBar() {
      if (!compareBar) return;
      const count = state.compareIds.length;
      compareBar.classList.toggle('visible', count > 0);
      if (compareCount) compareCount.textContent = `${count} selected`;
      if (compareChips) {
        compareChips.innerHTML = state.compareIds.map((id) => {
          const p = PRODUCTS.find((item) => item.id === id);
          if (!p) return '';
          return `
            <span class="compare-chip">
              ${esc(p.code)}
              <button type="button" aria-label="Remove ${esc(p.name)}" data-remove-compare="${esc(id)}">×</button>
            </span>
          `;
        }).join('');
        $$('[data-remove-compare]', compareChips).forEach((btn) => {
          btn.addEventListener('click', () => toggleCompare(btn.dataset.removeCompare));
        });
      }
      if (compareOpenBtn) compareOpenBtn.disabled = count < 2;
    }

    function openCompareModal() {
      const selected = state.compareIds.map((id) => PRODUCTS.find((p) => p.id === id)).filter(Boolean);
      const wrap = $('#compare-table-wrap');
      if (!wrap || selected.length < 2) {
        showToast('Select at least 2 products to compare.');
        return;
      }
      const rows = [
        { label: 'Part Code', fn: (p) => `<span class="mono">${esc(p.code)}</span>` },
        { label: 'Category', fn: (p) => esc(p.categoryLabel) },
        { label: 'Status', fn: (p) => `<span class="badge ${p.statusType === 'mp' ? 'badge-mp' : 'badge-sample'}">${esc(p.status)}</span>` },
        { label: 'Max Data Rate', fn: (p) => `<span class="mono">${esc(p.speed)}</span>` },
        { label: 'Density Options', fn: (p) => `<span class="mono">${esc(p.density)}</span>` },
        { label: 'Operating Voltage', fn: (p) => `<span class="mono">${esc(p.voltage)}</span>` },
        { label: 'Bus Width', fn: (p) => esc(p.busWidth) },
        { label: 'Package', fn: (p) => esc(p.package) },
        { label: 'Form Factors', fn: (p) => esc(p.formFactors.join(', ')) },
        { label: 'Temperature', fn: (p) => esc(p.tempRange) }
      ];
      wrap.innerHTML = `
        <div class="table-scroll">
          <table class="spec-table" style="min-width:560px;">
            <thead>
              <tr>
                <th>Specification</th>
                ${selected.map((p) => `<th>${esc(p.name)}</th>`).join('')}
              </tr>
            </thead>
            <tbody>
              ${rows.map((r) => `
                <tr>
                  <td><strong>${esc(r.label)}</strong></td>
                  ${selected.map((p) => `<td>${r.fn(p)}</td>`).join('')}
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
      openModal('compare-modal');
    }

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        state.query = e.target.value;
        renderProducts();
        renderSpecTable();
      });
    }
    if (statusFilter) {
      statusFilter.addEventListener('change', (e) => {
        state.status = e.target.value;
        renderProducts();
        renderSpecTable();
      });
    }
    if (compareOpenBtn) compareOpenBtn.addEventListener('click', openCompareModal);
    if (compareClearBtn) {
      compareClearBtn.addEventListener('click', () => {
        state.compareIds = [];
        renderProducts();
        updateCompareBar();
      });
    }

    // Quick footer category links
    $$('[data-filter-category]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.category = btn.dataset.filterCategory;
        renderPills();
        renderProducts();
        renderSpecTable();
        $('#portfolio')?.scrollIntoView({ behavior: 'smooth' });
      });
    });

    renderPills();
    renderProducts();
    renderSpecTable();
    updateCompareBar();
  }

  /* ------------------------------------------------------------
     Newsroom Page
     ------------------------------------------------------------ */
  function initNewsroomPage() {
    const newsGrid = $('#news-grid');
    if (!newsGrid) return;

    const featuredWrap = $('#featured-article');
    const pillsWrap = $('#news-category-pills');
    const searchInput = $('#news-search');
    const sortSelect = $('#news-sort');
    const resultCount = $('#news-result-count');

    let state = {
      category: 'all',
      query: '',
      sort: 'newest'
    };

    function renderFeatured() {
      if (!featuredWrap) return;
      const featured = ARTICLES.find((a) => a.featured) || ARTICLES[0];
      if (!featured) return;
      featuredWrap.innerHTML = `
        <article class="featured-article">
          <div class="featured-media">
            <img src="${esc(featured.image)}" alt="${esc(featured.title)}" />
          </div>
          <div class="featured-body">
            <div class="meta-line">
              <span class="badge badge-category">${esc(featured.category)}</span>
              <span>${esc(featured.dateDisplay)}</span>
              <span>·</span>
              <span>${esc(featured.readTime)}</span>
            </div>
            <h2 class="featured-title">${esc(featured.title)}</h2>
            <p class="featured-excerpt">${esc(featured.excerpt)}</p>
            <div>
              <button type="button" class="btn btn-primary" data-read-article="${esc(featured.id)}">
                Read Full Release
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
              </button>
            </div>
          </div>
        </article>
      `;
      $('[data-read-article]', featuredWrap)?.addEventListener('click', (e) => {
        openArticleModal(e.currentTarget.dataset.readArticle);
      });
    }

    function renderPills() {
      if (!pillsWrap) return;
      pillsWrap.innerHTML = NEWS_CATEGORIES.map(
        (cat) => `
          <button
            type="button"
            class="pill ${state.category === cat.id ? 'active' : ''}"
            data-news-cat="${esc(cat.id)}"
          >${esc(cat.label)}</button>
        `
      ).join('');
      $$('.pill', pillsWrap).forEach((btn) => {
        btn.addEventListener('click', () => {
          state.category = btn.dataset.newsCat;
          renderPills();
          renderArticles();
        });
      });
    }

    function renderArticles() {
      const q = state.query.trim().toLowerCase();
      let items = ARTICLES.filter((a) => {
        const matchCat = state.category === 'all' || a.category === state.category;
        const hay = `${a.title} ${a.category} ${a.excerpt} ${(a.content || []).join(' ')}`.toLowerCase();
        const matchQ = !q || hay.includes(q);
        return matchCat && matchQ;
      });

      items.sort((a, b) =>
        state.sort === 'oldest'
          ? a.date.localeCompare(b.date)
          : b.date.localeCompare(a.date)
      );

      if (resultCount) {
        resultCount.textContent = `Showing ${items.length} of ${ARTICLES.length} newsroom updates`;
      }

      if (!items.length) {
        newsGrid.innerHTML = `
          <div class="empty-state">
            <h3>No articles match your filter</h3>
            <p>Try a different keyword or select all categories.</p>
            <button type="button" class="btn btn-outline" id="reset-news-filters">Show All Updates</button>
          </div>
        `;
        $('#reset-news-filters')?.addEventListener('click', () => {
          state.category = 'all';
          state.query = '';
          if (searchInput) searchInput.value = '';
          renderPills();
          renderArticles();
        });
        return;
      }

      newsGrid.innerHTML = items.map((a) => `
        <article class="news-card">
          <div class="news-media">
            <img src="${esc(a.image)}" alt="${esc(a.title)}" loading="lazy" />
          </div>
          <div class="news-body">
            <div class="meta-line">
              <span class="badge badge-sample">${esc(a.category)}</span>
              <span>${esc(a.dateDisplay)}</span>
            </div>
            <h3 class="news-title">${esc(a.title)}</h3>
            <p class="news-excerpt">${esc(a.excerpt)}</p>
            <div class="news-footer">
              <span style="font-size:12.5px;color:var(--subtle);font-weight:500;">${esc(a.readTime)}</span>
              <button type="button" class="read-link" data-read-article="${esc(a.id)}">
                Read More
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
              </button>
            </div>
          </div>
        </article>
      `).join('');

      $$('[data-read-article]', newsGrid).forEach((btn) => {
        btn.addEventListener('click', () => openArticleModal(btn.dataset.readArticle));
      });
    }

    function openArticleModal(id) {
      const a = ARTICLES.find((item) => item.id === id);
      if (!a) return;
      const kicker = $('#article-modal-kicker');
      const title = $('#article-modal-title');
      const body = $('#article-modal-content');
      if (kicker) kicker.textContent = `${a.category}  ·  ${a.dateDisplay}  ·  ${a.readTime}`;
      if (title) title.textContent = a.title;
      if (body) {
        body.innerHTML = `
          <img class="modal-hero-img" src="${esc(a.image)}" alt="${esc(a.title)}" />
          <div class="article-prose">
            ${a.content.map((p) => `<p>${esc(p)}</p>`).join('')}
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding-top:16px;border-top:1px solid var(--border);margin-top:20px;">
            <span style="font-size:13px;color:var(--muted);">Media inquiries: <strong>${esc(cfg.pressEmail || 'press@example-memory.com')}</strong></span>
            <button type="button" class="btn btn-outline btn-sm" id="article-close-inner">Close Article</button>
          </div>
        `;
        $('#article-close-inner', body)?.addEventListener('click', () => closeModal($('#article-modal')));
      }
      openModal('article-modal');
    }

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        state.query = e.target.value;
        renderArticles();
      });
    }
    if (sortSelect) {
      sortSelect.addEventListener('change', (e) => {
        state.sort = e.target.value;
        renderArticles();
      });
    }

    renderFeatured();
    renderPills();
    renderArticles();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initChrome();
    initModals();
    initCopyButtons();
    initProductsPage();
    initNewsroomPage();
  });
})();

