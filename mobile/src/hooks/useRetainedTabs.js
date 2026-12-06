import { useState } from 'react';
import { nextRetainedTabs } from '../utils/tabDeckUtils';
export default function useRetainedTabs(screen, session, enabled) {
  const [previous, setPrevious] = useState(() => ({ screen: null, session: null, group: null, pages: [], warm: false }));
  const next = nextRetainedTabs(previous, screen, session, enabled);
  if (next !== previous) setPrevious(next);
  return next;
}
