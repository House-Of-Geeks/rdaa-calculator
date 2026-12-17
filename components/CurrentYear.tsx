'use client';

import { useSyncExternalStore } from 'react';
import { getCurrentYear } from '@/lib/calculations';

const subscribe = () => () => {};
const getServerSnapshot = () => null;

// Shows the current year from the visitor's clock, so a statically cached page
// never shows a stale year. The server snapshot is empty, which keeps the
// server HTML and the first client render identical (no hydration mismatch).
export default function CurrentYear() {
  const year = useSyncExternalStore(subscribe, getCurrentYear, getServerSnapshot);
  return <span suppressHydrationWarning>{year ?? ''}</span>;
}
