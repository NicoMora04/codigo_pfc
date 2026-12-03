import React from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import {
  AppText,
  AppIcon,
} from '../ui';

import AnimatedPressable
  from '../motion/AnimatedPressable';

import {
  colors,
  spacing,
  animationScale,
} from '../../theme';


export default function SearchResultsHeader({

  cantidad = 0,

  loading = false,

  hayFiltros = false,

  onLimpiarFiltros,

  error = null,

  tipoResultado = 'oportunidades',

}) {

// ======================================================
// TERMINOLOGÍA SEGÚN EL TIPO DE RESULTADO
// ======================================================

const esOrganizaciones =
  tipoResultado === 'organizaciones';

const entidadSingular = esOrganizaciones

  ? 'organización'

  : 'oportunidad';

const entidadPlural = esOrganizaciones

  ? 'organizaciones'

  : 'oportunidades';


// ======================================================
// MENSAJE DE RESULTADOS
// ======================================================

const textoCantidad = loading

  ? `Buscando ${entidadPlural}...`

  : error

    ? 'Resultados no disponibles'

    : cantidad === 0

      ? `No se encontraron ${entidadPlural}`

      : cantidad === 1

        ? `1 ${entidadSingular} encontrada`

        : `${cantidad} ${entidadPlural} encontradas`;
        
  return (

    <View style={styles.container}>

      <AppText
  variant="sectionTitle"
  color={colors.textStrong}
  accessibilityRole="header"
>
  Resultados de búsqueda
</AppText>

      <View style={styles.secondaryRow}>

        <AppText
          variant="secondary"
          color={colors.textSecondary}
          accessibilityLiveRegion="polite"
          style={styles.description}
        >
          {textoCantidad}
        </AppText>

        {hayFiltros &&
          typeof onLimpiarFiltros === 'function' && (

          <AnimatedPressable

            accessibilityRole="button"

            accessibilityLabel="Limpiar todos los filtros"

            accessibilityState={{
              disabled: loading,
            }}

            disabled={loading}

            onPress={onLimpiarFiltros}

            scaleTo={animationScale.buttonPressed}

            style={[
              styles.clearButton,
              loading && styles.disabled,
            ]}

          >

            <AppIcon
              name="close-circle-outline"
              size={17}
              color={colors.primary}
            />

            <AppText
              variant="buttonSmall"
              color={colors.primary}
            >
              Limpiar
            </AppText>

          </AnimatedPressable>

        )}

      </View>

    </View>

  );

}


const styles = StyleSheet.create({

 container: {

  width: '100%',

  marginBottom: spacing.sm,

  gap: spacing.xs,

},

  secondaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
    marginTop: spacing.xxs,
  },

  description: {
    flex: 1,
    minWidth: 0,
  },

  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xxs,
    minHeight: 48,
    paddingHorizontal: spacing.xxs,
  },

  disabled: {
    opacity: 0.5,
  },

});