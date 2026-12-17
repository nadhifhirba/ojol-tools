'use client';

import { useEffect } from 'react';
import { todayWIB } from '@/lib/format';
import { useOjolStore } from '@/lib/store';

export function StoreHydrator() {
  useEffect(() => {
    void Promise.resolve(useOjolStore.persist.rehydrate()).then(() => useOjolStore.getState().seed(todayWIB()));
  }, []);
  return null;
}
