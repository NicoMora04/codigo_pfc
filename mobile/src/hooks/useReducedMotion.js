import { useSyncExternalStore } from 'react';
import { AccessibilityInfo } from 'react-native';
let value;
let subscription = null;
let generation = 0;
const listeners = new Set();
const snapshot = () => value;
function publish(next) {
  if (Object.is(value, next)) return;
  value = next;
  for (const listener of [...listeners]) listener();
}
function subscribe(listener) {
  listeners.add(listener);
  if (!subscription) {
    const current = ++generation;
    let eventReceived = false;
    subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', enabled => {
      if (current !== generation) return;
      eventReceived = true;
      publish(enabled);
    });
    Promise.resolve().then(() => AccessibilityInfo.isReduceMotionEnabled()).then(enabled => {
      if (current === generation && !eventReceived) publish(enabled);
    }).catch(() => {
      if (current === generation && !eventReceived) publish(true);
    });
  }
  return () => {
    listeners.delete(listener);
    if (!listeners.size) {
      ++generation;
      subscription?.remove();
      subscription = null;
      value = undefined;
    }
  };
}
export default function useReducedMotion(initialValue = true) {
  const preference = useSyncExternalStore(subscribe, snapshot, snapshot);
  return preference === undefined ? initialValue : preference;
}
