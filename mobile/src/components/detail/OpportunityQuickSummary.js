import React from 'react';

import {
  View,
  StyleSheet,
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

import {
  formatearFechaCorta,
  formatearHorario,
} from '../../utils/dateUtils';


// ======================================================
// FILA COMPACTA DE INFORMACIÓN
// ======================================================

function SummaryItem({

  icon,
  value,
  color = colors.textStrong,
  iconColor = colors.primary,

}) {

  return (

    <View style={styles.summaryItem}>

      <AppIcon

        name={icon}

        size={20}

        color={iconColor}

      />

      <AppText

        variant="bodyMedium"

        color={color}

        style={styles.itemText}

      >

        {value}

      </AppText>

    </View>

  );

}


// ======================================================
// RESUMEN PRINCIPAL DE LA OPORTUNIDAD
// ======================================================

export default function OpportunityQuickSummary({

  oportunidad,

  informacionCupos,

  style,

}) {

  if (!oportunidad) {

    return null;

  }


  // ====================================================
  // FECHA Y HORARIO
  // ====================================================

  const fechaInicio =
    formatearFechaCorta(
      oportunidad.fecha_inicio
    );

  const horarioInicio =
    formatearHorario(
      oportunidad.fecha_inicio
    );

  const textoFecha = fechaInicio

    ? horarioInicio

      ? `${fechaInicio} · ${horarioInicio} h`

      : fechaInicio

    : 'Fecha de inicio no informada';


  // ====================================================
  // DISPONIBILIDAD
  // ====================================================

  const disponibles =
    informacionCupos?.disponibilidadConfirmada ?? null;

  const textoCupos =

    informacionCupos?.ilimitado ? 'Cupos ilimitados' : disponibles === null

      ? 'Disponibilidad por consultar'

      : disponibles === 0

        ? 'Sin cupos disponibles'

        : disponibles === 1

          ? '1 cupo disponible'

          : `${disponibles} cupos disponibles`;


  const colorCupos =

    informacionCupos?.ilimitado ? colors.primaryDark : disponibles === null

      ? colors.textSecondary

      : disponibles === 0

        ? colors.error

        : colors.primaryDark;


  // ====================================================
  // UBICACIÓN GENERAL
  // ====================================================

const ubicacion = [

  oportunidad.direccion,

  oportunidad.localidad,

  oportunidad.provincia,

]

    .filter(valor =>

      typeof valor === 'string' &&

      valor.trim() !== ''

    )

    .map(valor => valor.trim())

    .join(', ');


  // ====================================================
  // RENDER
  // ====================================================

  return (

    <View style={[styles.container, style]}>

      <SummaryItem

        icon="calendar-outline"

        value={textoFecha}

      />

      <SummaryItem

        icon="location-outline"

        value={
          ubicacion || 'Ubicación no informada'
        }

      />

      <SummaryItem

        icon="people-outline"

        value={textoCupos}

        color={colorCupos}

        iconColor={colorCupos}

      />

    </View>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  container: {

    width: '100%',

    backgroundColor: colors.surfaceSecondary,

    borderRadius: radius.lg,

    paddingHorizontal: spacing.md,

    paddingVertical: spacing.sm,

    gap: spacing.xs,

  },


  summaryItem: {

    minHeight: 24,

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.sm,

  },


  itemText: {

    flex: 1,

    minWidth: 0,

  },

});