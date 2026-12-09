import React from 'react';
import { StyleSheet } from 'react-native';

import ScreenHeader from './ScreenHeader';
import { colors } from '../../theme';

// Encabezado común de las secciones operativas de Organización.
// La altura mínima permite crecer si aumenta el tamaño de fuente.
export default function OrganizationSectionHeader({ title, subtitle, rightAction, style }) {
  return (
    <ScreenHeader
      layout="compact"
      title={title}
      subtitle={subtitle}
      rightAction={rightAction}
      style={[styles.container, style]}
      contentStyle={styles.content}
      titleStyle={styles.title}
      subtitleStyle={styles.subtitle}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 84,
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: colors.white,

    // Un píxel físico evita un separador grueso en pantallas de alta densidad.
    // ScreenHeader aporta el color del borde.
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  content: {
    gap: 4,
  },
  title: {
    fontSize: 26,
    lineHeight: 34,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
  },
});
