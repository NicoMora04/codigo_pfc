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

import {
  colors,
  spacing,
  radius,
} from '../../theme';


// ======================================================
// CONFIGURACIÓN DE INDICADORES
// ======================================================

const INDICADORES = [

  {

    id: 'pendientes',

    label: 'Pendientes',

    icon: 'time-outline',

    color: colors.warning,

    backgroundColor: '#FFFBEB',

    iconBackgroundColor: colors.warningSoft,

    borderColor: '#FDE68A',

  },

  {

    id: 'aceptadas',

    label: 'Aceptadas',

    icon: 'checkmark-circle-outline',

    color: colors.success,

    backgroundColor: '#F0FDF4',

    iconBackgroundColor: colors.successSoft,

    borderColor: '#BBF7D0',

  },

  {

    id: 'completadas',

    label: 'Completadas',

    icon: 'ribbon-outline',

    color: colors.primaryDark,

    backgroundColor: '#F0F7F5',

    iconBackgroundColor: colors.primarySoft,

    borderColor: '#C5DFD6',

  },

];


// ======================================================
// TARJETA INDIVIDUAL DE RESUMEN
// ======================================================

function EnrollmentMetric({

  indicador,

  cantidad,

  horizontal = false,

}) {

  return (

    <View

      accessible

      accessibilityLabel={
        `${cantidad} ${indicador.label.toLowerCase()}`
      }

      style={[

  styles.metricCard,

  {

    backgroundColor: indicador.backgroundColor,

    borderColor: indicador.borderColor,

  },

  horizontal && styles.metricCardHorizontal,

]}

    >

      {/* ICONO */}

      <View

        style={[

          styles.iconContainer,

          {
            backgroundColor:
  indicador.iconBackgroundColor,
          },

        ]}

      >

        <AppIcon

          name={indicador.icon}

          size={24}

          color={indicador.color}

        />

      </View>


      {/* INFORMACIÓN */}

      <View

        style={[

          styles.metricContent,

          horizontal && styles.metricContentHorizontal,

        ]}

      >

        <AppText

            variant="metric"

            color={indicador.color}

            align={horizontal ? 'left' : 'center'}

            >

          {cantidad}

        </AppText>


        <AppText

          variant="label"

            color={indicador.color}

          align={horizontal ? 'left' : 'center'}

        >

          {indicador.label}

        </AppText>

      </View>

    </View>

  );

}


// ======================================================
// COMPONENTE PRINCIPAL
// ======================================================

export default function EnrollmentSummary({

  resumen,

  style,

}) {

  const { fontScale } =
    useWindowDimensions();


  const [
    anchoDisponible,
    setAnchoDisponible,
  ] = React.useState(null);


  // Adaptar la distribución cuando el espacio
  // disponible no permite mostrar los tres indicadores.

  const distribucionHorizontal =

    fontScale > 1.2 ||

    (
      anchoDisponible !== null &&
      anchoDisponible < 310
    );


  return (

    <View

      onLayout={evento => {

        const ancho =
          evento.nativeEvent.layout.width;

        setAnchoDisponible(actual =>

          actual === ancho

            ? actual

            : ancho

        );

      }}

      style={[

        styles.container,

        distribucionHorizontal &&
          styles.containerVertical,

        style,

      ]}

    >

      {INDICADORES.map(indicador => (

        <EnrollmentMetric

          key={indicador.id}

          indicador={indicador}

          cantidad={resumen?.[indicador.id] ?? 0}

          horizontal={distribucionHorizontal}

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

    gap: spacing.xs,

  },

  containerVertical: {

    flexDirection: 'column',

  },

  metricCard: {

  flex: 1,

  minWidth: 0,

  borderWidth: 1,

  borderRadius: radius.lg,

  alignItems: 'center',

  paddingVertical: spacing.sm,

  paddingHorizontal: spacing.xs,

  gap: spacing.xs,

},
  metricCardHorizontal: {

    flex: 0,

    width: '100%',

    flexDirection: 'row',

    paddingHorizontal: spacing.md,

    gap: spacing.md,

  },

iconContainer: {

  width: 42,

  height: 42,

  borderRadius: radius.md,

  alignItems: 'center',

  justifyContent: 'center',

},

  metricContent: {

  width: '100%',

  alignItems: 'center',

  gap: spacing.xxs,

},
  metricContentHorizontal: {

    flex: 1,

    width: undefined,

    minWidth: 0,

    alignItems: 'flex-start',

  },

  metricLabel: {

    fontWeight: undefined,

  },

});