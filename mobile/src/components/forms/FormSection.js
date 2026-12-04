import React from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import AppText from '../ui/AppText';
import AppIcon from '../ui/AppIcon';
import AppButton from '../ui/AppButton';

import {
  colors,
  spacing,
  radius,
  semanticColors,
} from '../../theme';


// ======================================================
// SECCIÓN REUTILIZABLE DE FORMULARIOS
// ======================================================

export default function FormSection({
  titulo,
  descripcion,
  icono,
  tono = 'primary',

  variante = 'plain',
  mostrarIcono = variante === 'card',
  mostrarSeparador = false,
  separadorInferior = true,

  obligatorio = false,
  opcional = false,

  textoAccion,
  iconoAccion,
  onAccion,
  accionDeshabilitada = false,

  error = null,

  children,
  style,
  contentStyle,
}) {

  const esTarjeta = variante === 'card';

  const visual =
    semanticColors[tono] ||
    semanticColors.primary;

  const tieneError =
    typeof error === 'string' &&
    error.trim().length > 0;

  const mostrarAccion =
    Boolean(textoAccion) &&
    typeof onAccion === 'function';

  const tieneEncabezado =
    Boolean(titulo) ||
    mostrarAccion ||
    Boolean(mostrarIcono && icono);


  return (
    <View
      style={[
        styles.container,
        esTarjeta
          ? styles.cardContainer
          : styles.plainContainer,

        !esTarjeta &&
          separadorInferior &&
          styles.bottomDivider,

        esTarjeta &&
          tieneError &&
          styles.cardError,

        style,
      ]}
    >

      {/* ENCABEZADO */}

      {tieneEncabezado && (

        <View style={styles.header}>

          {mostrarIcono && icono && (

            <View
              style={[
                styles.iconContainer,
                {
                  backgroundColor:
                    visual.background,
                },
              ]}
            >
              <AppIcon
                name={icono}
                size={20}
                color={visual.foreground}
              />
            </View>

          )}

          <View style={styles.headerContent}>

          {Boolean(titulo) && (

            <AppText
              variant="subtitle"
              color={colors.textStrong}
              accessibilityRole="header"
              style={styles.title}
            >
              {titulo}

              {obligatorio && (
                <AppText
                  color={colors.error}
                  style={styles.requiredMark}
                >
                  {' *'}
                </AppText>
              )}

            </AppText>

          )}

          {!obligatorio && opcional && (

            <AppText
              variant="caption"
              color={colors.textSecondary}
              style={styles.optionalLabel}
            >
              Opcional
            </AppText>

          )}

        </View>

          {mostrarAccion && (
            <AppButton
              title={textoAccion}
              iconLeft={iconoAccion}
              variant="ghost"
              size="small"
              onPress={onAccion}
              disabled={accionDeshabilitada}
              style={styles.headerAction}
            />
          )}

        </View>

      )}


      {/* DESCRIPCIÓN */}

      {Boolean(descripcion) && (
        <AppText
          variant="secondary"
          color={colors.textSecondary}
          style={styles.description}
        >
          {descripcion}
        </AppText>
      )}


      {/* SEPARADOR INTERNO */}

      {mostrarSeparador && (
        <View style={styles.divider} />
      )}


      {/* CONTENIDO */}

      {children != null && (
        <View
          style={[
            styles.content,
            contentStyle,
          ]}
        >
          {children}
        </View>
      )}


      {/* ERROR */}

      {tieneError && (
        <View
          style={styles.errorContainer}
          accessibilityLiveRegion="polite"
        >
          <AppIcon
            name="alert-circle-outline"
            size={16}
            color={colors.error}
          />

          <AppText
            variant="caption"
            color={colors.error}
            style={styles.errorText}
          >
            {error}
          </AppText>
        </View>
      )}

    </View>
  );
}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  container: {
    width: '100%',
    gap: spacing.sm,
  },

  plainContainer: {
    backgroundColor: colors.white,
    paddingVertical: spacing.md,
  },

  cardContainer: {
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
  },

  bottomDivider: {
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
    paddingBottom: spacing.lg,
  },

  cardError: {
    borderColor: colors.error,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },

  headerContent: {
  flex: 1,
  minWidth: 0,
  flexDirection: 'row',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: spacing.xs,
},
  title: {
    fontSize: 17,
    fontWeight: '600',
    lineHeight: 23,
  },

  requiredMark: {
    fontWeight: '600',
  },

  iconContainer: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },

  headerAction: {
    paddingHorizontal: spacing.xs,
    flexShrink: 0,
  },

  description: {
    fontSize: 13,
    lineHeight: 20,
  },

  divider: {
    height: 1,
    backgroundColor: colors.divider,
  },

  content: {
    width: '100%',
    gap: spacing.md,
  },

  errorContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.xxs,
  },

  errorText: {
    flex: 1,
    lineHeight: 18,
  },
  optionalLabel: {
  fontSize: 11,
},

});