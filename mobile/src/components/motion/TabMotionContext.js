import { createContext } from 'react';
const secondary = Object.freeze({ main: false, revisit: false });
const first = Object.freeze({ main: true, revisit: false });
const returning = Object.freeze({ main: true, revisit: true });
export const TabMotionContext = createContext(secondary);
export function tabMotionContextValue(main, revisit) {
  return main ? (revisit ? returning : first) : secondary;
}
