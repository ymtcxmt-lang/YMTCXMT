'use client';

import { useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { PRODUCT_TABS, type ProductTabId } from '@/lib/site';

export function TabFromUrl({ onTab }: { onTab: (tab: ProductTabId) => void }) {
  const searchParams = useSearchParams();

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam && PRODUCT_TABS.some((t) => t.id === tabParam)) {
      onTab(tabParam as ProductTabId);
    }
  }, [searchParams, onTab]);

  return null;
}
