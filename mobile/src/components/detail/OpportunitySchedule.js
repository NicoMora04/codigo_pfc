import React, {
  useState,
} from 'react';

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

import {
  formatearFechaCalendario,
  formatearAnio,
  formatearHorario,
} from '../../utils/dateUtils';


// ======================================================
// TARJETA INDIVIDUAL DE FECHA Y HORARIO
// ======================================================

function ScheduleCard({

  label,

  fecha,

  destacada = false,

  style,

}) {

  const fechaFormateada =
    formatearFechaCalendario(fecha);

  const anio =
    formatearAnio(fecha);

  const horario =
    formatearHorario(fecha);


  const colorPrincipal = destacada

    ? colors.primaryDark

    : colors.textStrong;


  return (

    <View

      style={[

        styles.scheduleCard,

        destacada
          ? styles.scheduleCardPrimary
          : styles.scheduleCardSecondary,

        style,

      ]}

    >

      {/* ICONO */}

      <View style={styles.iconContainer}>

        <AppIcon

          name="calendar-outline"

          size={23}

          color={colorPrincipal}

        />

      </View>


      {/* ETIQUETA */}

      <AppText

        variant="label"

        color={colors.textSecondary}

      >

        {label}

      </AppText>


      {/* FECHA */}

      <View style={styles.dateContainer}>

        <AppText

          variant="bodyMedium"

          color={colorPrincipal}

          style={styles.dateText}

        >

          {fechaFormateada ||
            'Fecha no informada'}

        </AppText>


        {!!anio && (

          <AppText

            variant="secondary"

            color={colors.textSecondary}

          >

            {anio}

          </AppText>

        )}

      </View>


      {/* HORARIO */}

      {!!fechaFormateada && (

        <View style={styles.timeRow}>

          <AppIcon

            name="time-outline"

            size={17}

            color={colorPrincipal}

          />

          <AppText

            variant="secondary"

            color={colorPrincipal}

            style={styles.timeText}

          >

            {horario
              ? `${horario} h`
              : 'Horario no informado'}

          </AppText>

        </View>

      )}

    </View>

  );

}


// ======================================================
// COMPONENTE PRINCIPAL
// ======================================================

export default function OpportunitySchedule({

  fechaInicio,

  fechaFin,

  style,

}) {

  const { fontScale } =
    useWindowDimensions();


  const [
    anchoDisponible,
    setAnchoDisponible,
  ] = useState(0);


  // Mantener dos columnas únicamente cuando
  // exista espacio suficiente.

  const usarDosColumnas =

    anchoDisponible >= 280 &&

    fontScale <= 1.2;


  return (

    <View

      style={[
        styles.container,
        style,
      ]}

    >

      {/* ENCABEZADO */}

      <View style={styles.sectionHeader}>

        <AppIcon

          name="calendar-outline"

          size={22}

          color={colors.primary}

        />

        <AppText

          variant="subtitle"

          color={colors.textStrong}

          accessibilityRole="header"

          style={styles.sectionTitle}

        >

          Fecha y horario

        </AppText>

      </View>


      {/* TARJETAS */}

      <View

        onLayout={event => {

          const ancho =
            event.nativeEvent.layout.width;

          setAnchoDisponible(actual =>

            actual === ancho
              ? actual
              : ancho

          );

        }}

        style={[

          styles.cardsContainer,

          usarDosColumnas

            ? styles.twoColumns

            : styles.singleColumn,

        ]}

      >

        <ScheduleCard

          label="Inicio"

          fecha={fechaInicio}

          destacada

          style={
            usarDosColumnas
              ? styles.columnCard
              : null
          }

        />


        <ScheduleCard

          label="Fin previsto"

          fecha={fechaFin}

          style={
            usarDosColumnas
              ? styles.columnCard
              : null
          }

        />

      </View>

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


  // ENCABEZADO

  sectionHeader: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.xs,

  },

  sectionTitle: {

    flex: 1,

    minWidth: 0,

  },


  // DISTRIBUCIÓN

 cardsContainer: {

  width: '100%',

  alignSelf: 'stretch',

  minWidth: 0,

  gap: spacing.sm,

},

  twoColumns: {

    flexDirection: 'row',

    alignItems: 'stretch',

  },

  singleColumn: {

    flexDirection: 'column',

  },

  columnCard: {

  flexGrow: 1,

  flexShrink: 1,

  flexBasis: 0,

  minWidth: 0,

},

  // TARJETAS

  scheduleCard: {

  minWidth: 0,

  padding: spacing.sm,

  borderRadius: radius.lg,

  borderWidth: 1,

  gap: spacing.xs,

},

  scheduleCardPrimary: {

    backgroundColor:
      colors.primarySoft,

    borderColor:
      colors.border,

  },

  scheduleCardSecondary: {

    backgroundColor:
      colors.surfaceSecondary,

    borderColor:
      colors.border,

  },


  // ICONO

  iconContainer: {

    width: 40,

    height: 40,

    borderRadius: radius.md,

    backgroundColor:
      colors.white,

    alignItems: 'center',

    justifyContent: 'center',

    marginBottom: spacing.xxs,

  },


  // FECHA

  dateContainer: {

    flexGrow: 1,

    gap: spacing.xxs,

  },

  dateText: {

    fontSize: 16,

    lineHeight: 23,

  },


  // HORARIO

  timeRow: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.xxs,

    borderTopWidth: 1,

    borderTopColor: colors.border,

    paddingTop: spacing.xs,

    marginTop: spacing.xxs,

  },

  timeText: {

    flex: 1,

    minWidth: 0,

  },

});