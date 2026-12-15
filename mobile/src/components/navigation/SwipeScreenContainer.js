import React from 'react';
import { Animated, Platform, StyleSheet, View } from 'react-native';
import { SwipeExclusionContext } from './SwipeGestureExclusion';

// Un solo responder por pantalla principal. No se cambia el árbol de las
// pantallas, el scroll, las barras del sistema ni la navegación inferior.
export default function SwipeScreenContainer({ children, translateX, panHandlers, enabled, onExcludeTouch, touchHandlers, trackWidth, onViewportLayout }) {
  // Nunca aplicar una transformación de la pista a una pantalla secundaria.
  if (Platform.OS !== 'android') return children;
  return (
    <SwipeExclusionContext.Provider value={enabled ? onExcludeTouch : null}>
      <View collapsable={false} onLayout={onViewportLayout} style={styles.viewport} {...(enabled ? panHandlers : {})} {...(enabled ? touchHandlers : {})}>
        {/* Sin gestos, no trasladar un árbol nativo de varias pantallas. */}
        {enabled ? (
          <Animated.View collapsable={false} style={[styles.screen, trackWidth ? { width: trackWidth } : null, { transform: [{ translateX }] }]}>
            {children}
          </Animated.View>
        ) : (
          <View collapsable={false} style={styles.staticScreen}>{children}</View>
        )}
      </View>
    </SwipeExclusionContext.Provider>
  );
}

const styles = StyleSheet.create({
  viewport: { flex: 1, width: '100%', overflow: 'hidden' },
  staticScreen: { flex: 1, width: '100%' },
  screen: { flex: 1, width: '100%', alignSelf: 'flex-start', flexShrink: 0 },
});
