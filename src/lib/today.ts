'use client';

import { useSyncExternalStore } from 'react';
import { todayWIB } from './format';
import { TODAY } from './store';

function subscribe(onChange: () => void) {
  const timer = window.setInterval(onChange, 60000);
  window.addEventListener('focus', onChange);
  return () => {
    window.clearInterval(timer);
    window.removeEventListener('focus', onChange);
  };
}

export function useToday() {
  return useSyncExternalStore(subscribe, () => todayWIB(), () => TODAY);
}
