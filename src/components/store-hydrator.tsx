'use client';

import { useEffect } from 'react';
import { useOjolStore } from '@/lib/store';

export function StoreHydrator() {
  useEffect(() => {
    void useOjolStore.persist.rehydrate();
  }, []);
  return null;
}
