import React from 'react';

import {
  View,
  StyleSheet,
  useWindowDimensions,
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
  radius,
  animationScale,
} from '../../theme';


// ======================================================
// PESTAÑAS DISPONIBLES
// ======================================================

export const DETAIL_TABS = Object.freeze({

  INFORMACION: 'INFORMACION',

  UBICACION: 'UBICACION',

  PARTICIPACION: 'PARTICIPACION',

});


const TAB_OPTIONS = [

  {
    id: DETAIL_TABS.INFORMACION,
    label: 'Información',
    icon: 'document-text-outline',
    activeIcon: 'document-text',
  },

  {
    id: DETAIL_TABS.UBICACION,
    label: 'Ubicación',
    icon: 'location-outline',
    activeIcon: 'location',
  },

  {
    id: DETAIL_TABS.PARTICIPACION,
    label: 'Participación',
    icon: 'people-outline',
    activeIcon: 'people',
  },

];


// ======================================================
// PESTAÑA INDIVIDUAL
// ======================================================

function DetailTabItem({

  opcion,

  activa,

  onPress,

  vertical,

  compact,

}) {
  return (

    <AnimatedPressable

      accessibilityRole="tab"

      accessibilityLabel={opcion.label}

      accessibilityState={{

        selected: activa,

      }}

      onPress={onPress}

      scaleTo={animationScale.chipPressed}

   style={[
  styles.tab,
  compact && !vertical && styles.tabCompact,
  vertical && styles.tabVertical,
  activa && styles.tabActive,
]}

    >

      {/* ICONO */}

      <View

        style={[

          styles.iconContainer,

          activa && styles.iconContainerActive,

        ]}

      >

        <AppIcon

          name={

            activa

              ? opcion.activeIcon

              : opcion.icon

          }

          size={21}

          color={

            activa

              ? colors.primary

              : colors.textSecondary

          }

        />

      </View>


      {/* NOMBRE DE LA PESTAÑA */}

      <AppText

        variant="label"

        color={

          activa

            ? colors.primaryDark

            : colors.textSecondary

        }

        align="center"

    style={[
  styles.tabLabel,
  compact && !vertical && styles.tabLabelCompact,
  activa && styles.tabLabelActive,
  vertical && styles.tabLabelVertical,
]}

      >

        {opcion.label}

      </AppText>


      {/* INDICADOR DE SELECCIÓN */}

      <View

        accessible={false}

        pointerEvents="none"

        style={[

          styles.indicator,

          vertical && styles.indicatorVertical,

          activa && styles.indicatorActive,

        ]}

      />

    </AnimatedPressable>

  );

}


// ======================================================
// SELECTOR DE PESTAÑAS
// ======================================================

export default function OpportunityDetailTabs({

  value = DETAIL_TABS.INFORMACION,

  onChange,

  opciones = TAB_OPTIONS,

  style,

}) {

  const { width, fontScale } =
    useWindowDimensions();

const usarModoCompacto =
  opciones.length > 3;

const usarDistribucionVertical =
  width < 340 ||
  fontScale > 1.3 ||
  (
    usarModoCompacto &&
    fontScale > 1.1
  );


  return (

    <View

      accessibilityRole="tablist"

      style={[

        styles.container,

        usarDistribucionVertical &&
          styles.containerVertical,

        style,

      ]}

    >
{opciones.map(opcion => (

        <DetailTabItem

          key={opcion.id}

          opcion={opcion}
          compact={usarModoCompacto}

          activa={value === opcion.id}

          vertical={usarDistribucionVertical}

          onPress={() => {

            if (value !== opcion.id) {

              onChange?.(opcion.id);

            }

          }}

        />

      ))}

    </View>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  container: {

    width: '100%',

    flexDirection: 'row',

    alignItems: 'stretch',

    backgroundColor: colors.white,

    borderBottomWidth: 1,

    borderBottomColor: colors.border,

  },


  containerVertical: {

    flexDirection: 'column',

    borderWidth: 1,

    borderColor: colors.border,

    borderRadius: radius.md,

    overflow: 'hidden',

  },


  tab: {

    flexGrow: 1,

    flexShrink: 1,

    flexBasis: 0,

    minWidth: 0,

    minHeight: 64,

    alignItems: 'center',

    justifyContent: 'center',

    position: 'relative',

    paddingHorizontal: spacing.xxs,

    paddingTop: spacing.xxs,

    paddingBottom: spacing.xs,

    gap: spacing.xxs,

    backgroundColor: colors.white,

  },


  tabVertical: {

    flexBasis: 'auto',

    width: '100%',

    minHeight: 52,

    flexDirection: 'row',

    justifyContent: 'flex-start',

    paddingHorizontal: spacing.sm,

    paddingVertical: spacing.xs,

    gap: spacing.sm,

  },


  tabActive: {

    backgroundColor: colors.primarySoft,

  },


  iconContainer: {

    width: 30,

    height: 30,

    borderRadius: radius.sm,

    alignItems: 'center',

    justifyContent: 'center',

  },


  iconContainerActive: {

    backgroundColor: colors.white,

  },


  tabLabel: {

    fontSize: 12,

    lineHeight: 17,

    textAlign: 'center',

  },


  tabLabelActive: {

    fontWeight: '600',

  },


  tabLabelVertical: {

    flex: 1,

    minWidth: 0,

    textAlign: 'left',

  },


  indicator: {

    position: 'absolute',

    bottom: 0,

    left: spacing.xs,

    right: spacing.xs,

    height: 3,

    borderTopLeftRadius: radius.xs,

    borderTopRightRadius: radius.xs,

    backgroundColor: colors.transparent,

  },


  indicatorVertical: {

    top: spacing.xs,

    bottom: spacing.xs,

    left: 0,

    right: undefined,

    width: 3,

    height: undefined,

  },


  indicatorActive: {

    backgroundColor: colors.primary,

  },
  tabCompact: {
  paddingHorizontal: 1,
},

tabLabelCompact: {
  fontSize: 10.5,
  lineHeight: 15,
},

});