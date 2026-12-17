'use client';

import { useSyncExternalStore } from 'react';
import { getCurrentYear } from '@/lib/calculations';

const subscribe = () => () => {};

// Renders the current year in Australia/Sydney time on the server, so the
// year is in the HTML. The browser then shows the year from the visitor's
// clock in Sydney time, so a cached page never shows a stale year.
// suppressHydrationWarning allows the two to differ around New Year.
export default function CurrentYear() {
  const year = useSyncExternalStore(subscribe, getCurrentYear, getCurrentYear);
  return <span suppressHydrationWarning>{year}</span>;
}
