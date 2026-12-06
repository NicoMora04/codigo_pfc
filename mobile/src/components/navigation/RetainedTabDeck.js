import React, { memo, useLayoutEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { TabActivityContext, TabActivityRefContext } from './TabActivityContext';
import { TabMotionContext, tabMotionContextValue } from '../motion/TabMotionContext';
import { tabGroup, tabSlot, navigationNow, reportTabPerformance } from '../../utils/tabDeckUtils';

// Se comparan únicamente los elementos de presentación que App entrega al
// panel. Los datos se comparan por identidad; los estilos pequeños por valor.
// Un panel inactivo no necesita cambiar sus callbacks al cambiar otro panel.
// Al activarse SIEMPRE recibe el elemento nuevo y callbacks de la sesión actual.
function equalStyle(a, b, depth = 0) {
  if (Object.is(a, b)) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || depth >= 4 || Array.isArray(a) !== Array.isArray(b)) return false;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every(key => Object.prototype.hasOwnProperty.call(b, key) && equalStyle(a[key], b[key], depth + 1));
}
function equalNode(a, b) {
  if (Object.is(a, b)) return true;
  if (Array.isArray(a) || Array.isArray(b)) return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((node, i) => equalNode(node, b[i]));
  if (!React.isValidElement(a) || !React.isValidElement(b) || a.type !== b.type || a.key !== b.key) return false;
  const keys = Object.keys(a.props);
  return keys.length === Object.keys(b.props).length && keys.every(key => {
    if (!Object.prototype.hasOwnProperty.call(b.props, key)) return false;
    const left = a.props[key], right = b.props[key];
    if (Object.is(left, right)) return true;
    if (key === 'children') return equalNode(left, right);
    if (typeof left === 'function' && typeof right === 'function') return true;
    if (key === 'style' || key.endsWith('Style') || key === 'edges') return equalStyle(left, right);
    return false;
  });
}
const ScreenContent = memo(function ScreenContent({ element }) { return element; }, (a, b) => !b.active && equalNode(a.element, b.element));

function TabPane({ screen, active, main, positioned = main, revisit, width, globalScrollRef, renderScreen, session }) {
  const localScrollRef = useRef(null);
  const activityRef = useRef({ active, generation: 0 });
  useLayoutEffect(() => {
    activityRef.current = { active, generation: activityRef.current.generation + 1 };
    return () => { activityRef.current = { active: false, generation: activityRef.current.generation + 1 }; };
  }, [active]);
  const createdAt = useRef(navigationNow());
  const firstLayout = useRef(false);
  const previousActive = useRef(false);
  const activatedAt = navigationNow();
  useLayoutEffect(() => {
    if (!active) { previousActive.current = false; return; }
    const node = localScrollRef.current;
    globalScrollRef.current = node;
    if (!previousActive.current) {
      reportTabPerformance('activate-commit', { screen, retained: firstLayout.current, ms: Math.round(navigationNow() - activatedAt) });
    }
    previousActive.current = true;
    return () => { if (globalScrollRef.current === node) globalScrollRef.current = null; };
  }, [active, globalScrollRef, screen, session]);
  const onLayout = () => {
    if (firstLayout.current) return;
    firstLayout.current = true;
    reportTabPerformance('pane-first-layout', { screen, ms: Math.round(navigationNow() - createdAt.current) });
  };
  return (
    <View
      style={positioned ? [styles.page, { left: tabSlot(screen) * width, width }] : styles.single}
      pointerEvents={active ? 'auto' : 'none'}
      importantForAccessibility={active ? 'auto' : 'no-hide-descendants'}
      accessibilityElementsHidden={!active}
      onLayout={onLayout}
      collapsable={false}
    >
      <TabActivityRefContext.Provider value={activityRef}>
      <TabActivityContext.Provider value={active}>
        <TabMotionContext.Provider value={tabMotionContextValue(main, main && (!active || revisit))}>
          <ScreenContent active={active} element={renderScreen(screen, localScrollRef)} />
        </TabMotionContext.Provider>
      </TabActivityContext.Provider>
      </TabActivityRefContext.Provider>
    </View>
  );
}

export default function RetainedTabDeck({ deck, screen, session, revisit, globalScrollRef, renderScreen }) {
  if (!deck) return <TabPane key={`single:${session}:${screen}`} screen={screen} active main={!!tabGroup(screen)} positioned={false} revisit={revisit} globalScrollRef={globalScrollRef} renderScreen={renderScreen} session={session} />;
  return (
    <View collapsable={false} style={[styles.track, { width: deck.trackWidth }]}>
      {deck.pages.map(page => <TabPane key={`${session}:${page}`} screen={page} active={page === screen} main revisit={page === screen ? revisit : true} width={deck.width} globalScrollRef={globalScrollRef} renderScreen={renderScreen} session={session} />)}
    </View>
  );
}
const styles = StyleSheet.create({
  track: { flex: 1, position: 'relative', alignSelf: 'flex-start', flexShrink: 0 },
  single: { flex: 1, width: '100%' },
  page: { position: 'absolute', top: 0, bottom: 0, backgroundColor: '#FFFFFF', overflow: 'hidden' },
});
