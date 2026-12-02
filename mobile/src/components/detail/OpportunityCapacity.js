
import React from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import {
  AppText,
} from '../ui';

import DetailSection
  from './DetailSection';

import {
  colors,
  spacing,
  radius,
} from '../../theme';


// ======================================================
// CONFIGURACIÓN VISUAL
// ======================================================

const UMBRAL_ULTIMOS_CUPOS = 90;


// ======================================================
// VALIDAR CANTIDADES
// ======================================================

function obtenerCantidad(valor) {

  if (
    valor == null ||
    valor === ''
  ) {
    return null;
  }

  const cantidad = Number(valor);

  return Number.isInteger(cantidad) &&
    cantidad >= 0

    ? cantidad

    : null;

}


// ======================================================
// CUPOS DE LA OPORTUNIDAD
// ======================================================

export default function OpportunityCapacity({

  cupoTotal,

  cuposOcupados,

  cuposDisponibles,

  style,

}) {

  // ====================================================
  // DATOS DE OCUPACIÓN
  // ====================================================

  const total =
    obtenerCantidad(cupoTotal);

  const ocupadosInformados =
    obtenerCantidad(cuposOcupados);

  const disponiblesInformados =
    obtenerCantidad(cuposDisponibles);


  const ocupados =

    ocupadosInformados ??

    (
      total !== null &&
      disponiblesInformados !== null

        ? total - disponiblesInformados

        : null
    );


  const disponibles =

    disponiblesInformados ??

    (
      total !== null &&
      ocupados !== null

        ? total - ocupados

        : null
    );


  const datosValidos =

    total !== null &&

    total > 0 &&

    ocupados !== null &&

    disponibles !== null &&

    ocupados >= 0 &&

    disponibles >= 0 &&

    ocupados + disponibles === total;


  // ====================================================
  // INFORMACIÓN NO DISPONIBLE
  // ====================================================

  if (!datosValidos) {

    return (

      <DetailSection

        title="Cupos de voluntariado"

        icon="people-outline"

        style={style}

      >

        <AppText

          variant="secondary"

          color={colors.textSecondary}

        >

          No hay información disponible
          sobre los cupos de esta actividad.

        </AppText>

      </DetailSection>

    );

  }


  // ====================================================
  // PORCENTAJE DE OCUPACIÓN
  // ====================================================

  const porcentajeOcupacion =

    Math.min(

      (ocupados / total) * 100,

      100

    );


  const porcentajeVisible =

    Math.round(
      porcentajeOcupacion * 10
    ) / 10;


  // ====================================================
  // ESTADO VISUAL
  // ====================================================

  const sinCupos =
    disponibles === 0;


  const ultimosCupos =

    !sinCupos &&

    porcentajeOcupacion >=
      UMBRAL_ULTIMOS_CUPOS;


  const estado = sinCupos

    ? {
        label: 'Sin cupos',
        foreground: colors.error,
        background: colors.errorSoft,
      }

    : ultimosCupos

      ? {
          label: 'Últimos cupos',
          foreground: colors.warning,
          background: colors.warningSoft,
        }

      : {
          label: 'Disponible',
          foreground: colors.primary,
          background: colors.primarySoft,
        };


  // ====================================================
  // RENDER
  // ====================================================

  return (

    <DetailSection

      title="Cupos de voluntariado"

      subtitle="Disponibilidad de la actividad"

      icon="people-outline"

      style={style}

      contentStyle={styles.content}

    >

      {/* ============================================= */}
      {/* DISPONIBILIDAD PRINCIPAL */}
      {/* ============================================= */}

      <View style={styles.capacityHeader}>

        <View style={styles.availableContainer}>

          <AppText

            variant="sectionTitle"

            color={estado.foreground}

            style={styles.availableNumber}

          >

            {disponibles}

          </AppText>


          <AppText

            variant="secondary"

            color={colors.textSecondary}

          >

            Cupos disponibles

          </AppText>

        </View>


        <View

          style={[

            styles.statusBadge,

            {
              backgroundColor:
                estado.background,
            },

          ]}

        >

          <AppText

            variant="secondary"

            color={estado.foreground}

            style={styles.statusLabel}

          >

            {estado.label}

          </AppText>

        </View>

      </View>


      {/* ============================================= */}
      {/* ENCABEZADO DE OCUPACIÓN */}
      {/* ============================================= */}

      <View style={styles.progressHeader}>

        <AppText

          variant="secondary"

          color={colors.textSecondary}

        >

          Ocupación

        </AppText>


        <AppText

          variant="bodyMedium"

          color={estado.foreground}

        >

          {porcentajeVisible}%

        </AppText>

      </View>


      {/* ============================================= */}
      {/* BARRA DE OCUPACIÓN */}
      {/* ============================================= */}

      <View

        style={styles.progressTrack}

        accessible={true}

        accessibilityRole="progressbar"

        accessibilityLabel="Ocupación de cupos"

        accessibilityValue={{

          min: 0,

          max: total,

          now: ocupados,

          text:
            `${ocupados} de ${total} cupos ocupados`,

        }}

      >

        <View

          style={[

            styles.progressFill,

            {

              width:
                `${porcentajeOcupacion}%`,

              backgroundColor:
                estado.foreground,

            },

          ]}

        />

      </View>


      {/* ============================================= */}
      {/* RESUMEN */}
      {/* ============================================= */}

      <View style={styles.summaryRow}>

        <AppText

          variant="secondary"

          color={colors.textSecondary}

          style={styles.summaryText}

        >

          {ocupados} de {total} cupos ocupados

        </AppText>


        <AppText

          variant="secondary"

          color={colors.textSecondary}

        >

          {total} totales

        </AppText>

      </View>

    </DetailSection>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  content: {

    gap: spacing.sm,

  },


  capacityHeader: {

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'space-between',

    flexWrap: 'wrap',

    gap: spacing.sm,

    marginTop: spacing.xs,

  },


  availableContainer: {

    flexShrink: 1,

    gap: spacing.xxs,

  },


  availableNumber: {

    fontSize: 32,

    lineHeight: 42,

  },


  statusBadge: {

    borderRadius: 999,

    paddingHorizontal: spacing.sm,

    paddingVertical: spacing.xs,

  },


  statusLabel: {

    fontWeight: '600',

  },


  progressHeader: {

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'space-between',

    marginTop: spacing.xs,

  },


  progressTrack: {

    width: '100%',

    height: 10,

    borderRadius: 999,

    backgroundColor:
      colors.surfaceSecondary,

    overflow: 'hidden',

  },


  progressFill: {

    height: '100%',

    borderRadius: 999,

  },


  summaryRow: {

    flexDirection: 'row',

    justifyContent: 'space-between',

    alignItems: 'center',

    flexWrap: 'wrap',

    gap: spacing.xs,

  },


  summaryText: {

    flexShrink: 1,

  },

});
