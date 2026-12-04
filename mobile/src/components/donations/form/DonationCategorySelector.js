import React, {
  useState,
} from 'react';

import {
  View,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';

import AppText from '../../ui/AppText';
import AppIcon from '../../ui/AppIcon';

import AnimatedPressable
  from '../../motion/AnimatedPressable';

import {
  colors,
  spacing,
  radius,
  animationScale,
} from '../../../theme';

import {
  obtenerVisualCategoriaDonacion,
} from '../../../utils/donationUtils';

// ======================================================
// PALETA DEL FORMULARIO DE DONACIONES
// ICONOGRAFÍA CENTRALIZADA EN donationUtils.js
// ======================================================

const FORM_CATEGORY_PALETTES = {

  'nutrition-outline': {
    color: colors.success,
    background: colors.successSoft,
  },

  'shirt-outline': {
    color: colors.info,
    background: colors.infoSoft,
  },

  'water-outline': {
    color: colors.info,
    background: colors.infoSoft,
  },

  'medkit-outline': {
    color: colors.error,
    background: colors.errorSoft,
  },

  'book-outline': {
    color: colors.warning,
    background: colors.warningSoft,
  },

  'game-controller-outline': {
    color: colors.warning,
    background: colors.warningSoft,
  },

  'home-outline': {
    color: colors.primary,
    background: colors.primarySoft,
  },

  'desktop-outline': {
    color: colors.info,
    background: colors.infoSoft,
  },

  'construct-outline': {
    color: colors.neutral,
    background: colors.neutralSoft,
  },

  'paw-outline': {
    color: colors.warning,
    background: colors.warningSoft,
  },

};

// ======================================================
// SELECTOR DE CATEGORÍAS
// ======================================================

export default function DonationCategorySelector({

  categorias = [],

  categoriaSeleccionada = null,

  onSeleccionar,

  disabled = false,

  style,

}) {

  const { fontScale } =
    useWindowDimensions();


  const [
    anchoDisponible,
    setAnchoDisponible,
  ] = useState(0);


  const categoriasVisibles = Array.isArray(categorias)

    ? categorias.filter(categoria =>

        categoria?.id_categoria_donacion != null &&

        typeof categoria?.nombre === 'string' &&

        categoria.nombre.trim()

      )

    : [];


  // ====================================================
  // DISTRIBUCIÓN ADAPTABLE
  // ====================================================

  const usarDosColumnas =

    anchoDisponible >= 280 &&

    fontScale <= 1.2 &&

    categoriasVisibles.length > 1;


  const anchoTarjeta = usarDosColumnas

    ? (anchoDisponible - spacing.xs) / 2

    : '100%';





  return (

    <View

      style={[styles.container, style]}

      onLayout={event => {

        setAnchoDisponible(

          event.nativeEvent.layout.width

        );

      }}

    >

      {categoriasVisibles.length === 0 ? (

        <View style={styles.emptyContainer}>

          <AppIcon

            name="grid-outline"

            size={28}

            color={colors.textSecondary}

          />


          <AppText

            variant="body"

            color={colors.textSecondary}

            align="center"

          >

            No hay categorías disponibles.

          </AppText>

        </View>

      ) : (

        <View style={styles.grid}>

          {categoriasVisibles.map(categoria => {

            const id =
              categoria.id_categoria_donacion;


            const seleccionada =

              String(id) ===

                String(categoriaSeleccionada);


        const visualCompartida =
  obtenerVisualCategoriaDonacion(
    categoria.nombre
  );

const paletaFormulario =
  FORM_CATEGORY_PALETTES[
    visualCompartida.icon
  ] || {

    color: colors.primary,

    background: colors.primarySoft,

  };

const visual = {

  icon: visualCompartida.icon,

  ...paletaFormulario,

};

            return (

              <AnimatedPressable

                key={String(id)}

                onPress={() => onSeleccionar?.(id)}

                disabled={

                  disabled ||

                  typeof onSeleccionar !== 'function'

                }

                scaleTo={animationScale.cardPressed}

                accessibilityRole="button"

                accessibilityLabel={categoria.nombre}

                accessibilityState={{

                  selected: seleccionada,

                  disabled:

                    disabled ||

                    typeof onSeleccionar !== 'function',

                }}

                style={[

                  styles.categoryCard,

                  {

                    width: anchoTarjeta,

                  },

                  !usarDosColumnas &&
                    styles.categoryHorizontal,

                  seleccionada &&
                    styles.selectedCard,

                  disabled &&
                    styles.disabledCard,

                ]}

              >

                {/* ICONO */}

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

                    name={visual.icon}

                    size={21}

                    color={visual.color}

                  />

                </View>


                {/* NOMBRE */}

                <AppText

                  variant="body"

                  color={

                    seleccionada

                      ? colors.primaryDark

                      : colors.textStrong

                  }

                  style={[

                    styles.categoryName,

                    !usarDosColumnas &&
                      styles.horizontalName,

                  ]}

                >

                  {categoria.nombre}

                </AppText>


                {seleccionada && (
                <View style={styles.selectionIndicator}>
                  <AppIcon
                    name="checkmark-circle"
                    size={17}
                    color={colors.primary}
                  />
                </View>
              )}

              </AnimatedPressable>

            );

          })}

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


  grid: {

    flexDirection: 'row',

    flexWrap: 'wrap',

    alignItems: 'stretch',

    gap: spacing.xs,

  },


categoryCard: {
  minHeight: 64,
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'flex-start',
  backgroundColor: colors.surface,
  borderWidth: 1,
  borderColor: colors.border,
  borderRadius: radius.md,
  padding: spacing.xs,
  gap: spacing.xs,
},

categoryHorizontal: {
  minHeight: 64,
},

iconContainer: {
  width: 34,
  height: 34,
  borderRadius: radius.md,
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
},

categoryName: {
  flex: 1,
  minWidth: 0,
  fontSize: 13,
  lineHeight: 18,
  fontWeight: '500',
},

horizontalName: {
  flex: 1,
  minWidth: 0,
},

selectionIndicator: {
  flexShrink: 0,
  alignItems: 'center',
  justifyContent: 'center',
},



  selectedCard: {

    borderColor: colors.primary,

    backgroundColor: colors.primarySoft,

  },


  disabledCard: {

    opacity: 0.5,

  },


  emptyContainer: {

    alignItems: 'center',

    gap: spacing.sm,

    padding: spacing.lg,

    backgroundColor: colors.surfaceSecondary,

    borderRadius: radius.lg,

  },

});