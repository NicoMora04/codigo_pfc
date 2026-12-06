import React from 'react';
import { Animated, Platform, StyleSheet, View } from 'react-native';
import { SwipeExclusionContext } from './SwipeGestureExclusion';

// Un solo responder por pantalla principal. No se cambia el árbol de las
// pantallas, el scroll, las barras del sistema ni la navegación inferior.
export default function SwipeScreenContainer({ children, translateX, panHandlers, enabled, onExcludeTouch, touchHandlers }) {
  if (Platform.OS !== 'android') return children;
  return (
    <SwipeExclusionContext.Provider value={enabled ? onExcludeTouch : null}>
      <View style={styles.viewport} {...(enabled ? panHandlers : {})} {...(enabled ? touchHandlers : {})}>
        <Animated.View style={[styles.screen, { transform: [{ translateX }] }]}>
          {children}
        </Animated.View>
      </View>
    </SwipeExclusionContext.Provider>
  );
}

const styles = StyleSheet.create({
  viewport: { flex: 1, width: '100%', overflow: 'hidden' },
  screen: { flex: 1, width: '100%' },
});
