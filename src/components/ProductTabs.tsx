'use client';

import { Suspense, useState, type ReactNode } from 'react';
import { TabFromUrl } from '@/components/TabFromUrl';
import { PRODUCT_TABS, type ProductTabId } from '@/lib/site';

export function ProductTabs({ panels }: { panels: Record<ProductTabId, ReactNode> }) {
  const [activeTab, setActiveTab] = useState<ProductTabId>('lpddr6');

  return (
    <>
      <Suspense fallback={null}>
        <TabFromUrl onTab={setActiveTab} />
      </Suspense>

      <div className="cxmt-subnav" role="tablist" aria-label="Product topics">
        <div className="site-container cxmt-subnav-inner">
          {PRODUCT_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`cxmt-subtab ${activeTab === tab.id ? 'active' : ''}`}
              role="tab"
              aria-selected={activeTab === tab.id}
              aria-controls={`topic-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {PRODUCT_TABS.map((tab) => (
        <div
          key={tab.id}
          id={`topic-${tab.id}`}
          role="tabpanel"
          data-topic-panel={tab.id}
          hidden={activeTab !== tab.id}
          className={activeTab === tab.id ? 'block' : 'hidden'}
        >
          {panels[tab.id]}
        </div>
      ))}
    </>
  );
}
