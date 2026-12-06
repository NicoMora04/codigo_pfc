import React from 'react';
import { Platform, View } from 'react-native';
import { SafeAreaInsetsContext, useSafeAreaInsets } from 'react-native-safe-area-context';

// Android: un solo propietario del inset inferior. Los componentes internos
// conservan sus mínimos de padding, pero no vuelven a sumar la barra del sistema.
export function SystemBarContent({ children }) {
  const insets = useSafeAreaInsets();
  if (Platform.OS !== 'android') return children;
  return <SafeAreaInsetsContext.Provider value={{ ...insets, bottom: 0 }}>{children}</SafeAreaInsetsContext.Provider>;
}
export function SystemBarInset({ backgroundColor = '#62666B' } = {}) {
  const insets = useSafeAreaInsets();
  if (Platform.OS !== 'android') return null;
  return <View pointerEvents="none" importantForAccessibility="no-hide-descendants" style={{ height: insets.bottom, flexShrink: 0, backgroundColor }} />;
}
