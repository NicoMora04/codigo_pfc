import React, { useEffect } from 'react';
import { ActivityIndicator, ImageBackground, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import BrandLogo from './BrandLogo';
import { colors } from '../../theme/colors';

// Tiempo mínimo visual al montar la pantalla; no altera la restauración de sesión.
export const STARTUP_MINIMUM_MS = 1200;
export default function StartupScreen({ onMinimumElapsed }) {
  useEffect(() => {
    const timer = setTimeout(() => onMinimumElapsed(true), STARTUP_MINIMUM_MS);
    return () => clearTimeout(timer);
  }, [onMinimumElapsed]);
  return (
    <ImageBackground source={require('../../../assets/startup-background.png')}
      resizeMode="cover" style={styles.background}>
      <StatusBar style="dark" />
      <View style={styles.content}>
        <BrandLogo size={150} />
        <Text accessibilityRole="header" style={styles.name}>GeoVoluntario</Text>
        <Text style={styles.tagline}>Pequeñas acciones, grandes cambios.</Text>
        <ActivityIndicator size="large" color={colors.primary} style={styles.spinner} />
        <Text accessibilityLiveRegion="polite" style={styles.loading}>Cargando aplicación…</Text>
      </View>
    </ImageBackground>
  );
}
const styles = StyleSheet.create({
  background: { flex: 1, backgroundColor: colors.primarySoft, justifyContent: 'center' },
  content: { alignItems: 'center', paddingHorizontal: 24, paddingBottom: 80 },
  name: { fontSize: 34, fontWeight: '800', letterSpacing: -1, color: colors.primaryDark, textAlign: 'center', marginTop: 12 },
  tagline: { fontSize: 15, color: colors.primaryDark, textAlign: 'center', marginTop: 8 },
  spinner: { marginTop: 28 },
  loading: { fontSize: 14, color: colors.primaryDark, marginTop: 10, textAlign: 'center' },
});
