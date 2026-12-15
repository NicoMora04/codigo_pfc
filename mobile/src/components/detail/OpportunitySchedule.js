import React from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import {
  AppText,
  AppIcon,
} from '../ui';

import DetailSection
  from './DetailSection';

import {
  colors,
  spacing,
  radius,
} from '../../theme';

import {
  formatearFechaCalendario,
  formatearAnio,
  formatearHorario,
} from '../../utils/dateUtils';


// ======================================================
// ELEMENTO DE LA SECUENCIA TEMPORAL
// ======================================================

function ScheduleItem({

  label,

  fecha,

  destacada = false,

  mostrarConexion = false,

}) {

  const fechaFormateada =
    formatearFechaCalendario(fecha);

  const anio =
    formatearAnio(fecha);

  const horario =
    formatearHorario(fecha);


  const textoFecha = fechaFormateada

    ? anio

      ? `${fechaFormateada} de ${anio}`

      : fechaFormateada

    : 'Fecha no informada';


  return (

    <View style={styles.scheduleItem}>

      {/* INDICADOR TEMPORAL */}

      <View

        style={styles.timelineColumn}

        accessible={false}

      >

        <View

          style={[

            styles.timelineDot,

            destacada &&
              styles.timelineDotPrimary,

          ]}

        />

        {mostrarConexion && (

          <View style={styles.timelineConnector} />

        )}

      </View>


      {/* INFORMACIÓN */}

      <View style={styles.itemContent}>

        <AppText

          variant="label"

          color={colors.textSecondary}

        >

          {label}

        </AppText>


        <AppText

          variant="bodyMedium"

          color={
            destacada
              ? colors.primaryDark
              : colors.textStrong
          }

        >

          {textoFecha}

        </AppText>


        {!!fechaFormateada && (

          <View style={styles.timeRow}>

            <AppIcon

              name="time-outline"

              size={16}

              color={colors.textSecondary}

            />

            <AppText

              variant="secondary"

              color={colors.textSecondary}

              style={styles.timeText}

            >

              {horario
                ? `${horario} h`
                : 'Horario no informado'}

            </AppText>

          </View>

        )}

      </View>

    </View>

  );

}


// ======================================================
// FECHA Y HORARIO DE LA OPORTUNIDAD
// ======================================================

export default function OpportunitySchedule({

  fechaInicio,

  fechaFin,

  style,

}) {

  return (

    <DetailSection

      title="Fecha y horario"

      icon="calendar-outline"

      style={style}

      contentStyle={styles.content}

    >

      <ScheduleItem

        label="Inicio"

        fecha={fechaInicio}

        destacada

        mostrarConexion

      />

      <ScheduleItem

        label="Fecha de finalización"

        fecha={fechaFin}

      />

    </DetailSection>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  content: {

    gap: 0,

  },


  scheduleItem: {

    flexDirection: 'row',

    alignItems: 'stretch',

    gap: spacing.sm,

  },


  timelineColumn: {

    width: 20,

    alignItems: 'center',

    paddingTop: spacing.xxs,

  },


  timelineDot: {

    width: 13,

    height: 13,

    borderRadius: radius.full,

    borderWidth: 2,

    borderColor: colors.primary,

    backgroundColor: colors.surface,

  },


  timelineDotPrimary: {

    backgroundColor: colors.primary,

  },


  timelineConnector: {

    flex: 1,

    width: 2,

    minHeight: 12,

    backgroundColor: colors.border,

  },


  itemContent: {

    flex: 1,

    minWidth: 0,

    gap: spacing.xxs,

    paddingBottom: spacing.sm,

  },


  timeRow: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.xxs,

  },


  timeText: {

    flex: 1,

    minWidth: 0,

  },

});