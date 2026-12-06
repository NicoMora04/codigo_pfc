import { useState } from 'react';
import { nextTabVisit } from '../utils/navigationPerformance';
export default function useTabMotion(screen, session, main) {
  const [visit, setVisit] = useState(() => ({ session: null, screen: null, visited: [], revisit: false }));
  const next = nextTabVisit(visit, screen, session, main);
  if (next !== visit) setVisit(next);
  return next.revisit;
}
