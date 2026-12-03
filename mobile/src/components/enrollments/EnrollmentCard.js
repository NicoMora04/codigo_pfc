import React from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import {
  AppText,
  AppIcon,
  AppButton,
} from '../ui';

import EnrollmentStatusBadge
  from '../cards/EnrollmentStatusBadge';

import {
  colors,
  spacing,
  radius,
  shadows,
  dimensions,
} from '../../theme';

import {
  formatearFechaCorta,
  formatearAnio,
} from '../../utils/dateUtils';

import {
  obtenerEstadoVisualInscripcion,
  puedeCancelarInscripcion,
  puedeOcultarInscripcion,
  puedeCalificarInscripcion,
  inscripcionCalificada,
} from '../../utils/enrollmentUtils';


// ======================================================
// FILA DE INFORMACIÓN
// ======================================================

function EnrollmentInfoRow({

  icon,

  children,

}) {

  return (

    <View style={styles.infoRow}>

      <AppIcon

        name={icon}

        size={16}

        color={colors.textSecondary}

      />

      <AppText

        variant="caption"

        color={colors.textSecondary}

        style={styles.infoText}

      >

        {children}

      </AppText>

    </View>

  );

}


// ======================================================
// TARJETA DE INSCRIPCIÓN
// MEJORAS UI/UX - ACTIVIDAD 1.12
// ======================================================

export default function EnrollmentCard({

  inscripcion,

  onVerDetalle,

  onCancelar,

  onOcultar,

  onCalificar,

  loading = false,

  loadingCalificacion = false,

  style,
  accionInscripcion = null,

}) {

  if (!inscripcion) {

    return null;

  }


  // ====================================================
  // INFORMACIÓN PRINCIPAL
  // ====================================================

  const titulo =

    inscripcion.oportunidad_titulo ||

    'Oportunidad de voluntariado';


  const organizacion =

    inscripcion.organizacion_nombre ||

    'Organización social';


  const estadoVisual =

    obtenerEstadoVisualInscripcion(inscripcion);


  const fecha =

    formatearFechaCorta(inscripcion.fecha_inicio);


  const anio =

    formatearAnio(inscripcion.fecha_inicio);


  const fechaCompleta =

    fecha && anio

      ? `${fecha} ${anio}`

      : fecha;


  // ====================================================
  // ACCIONES DISPONIBLES
  // ====================================================

  const puedeCancelar =

    puedeCancelarInscripcion(inscripcion);


  const puedeOcultar =

    puedeOcultarInscripcion(inscripcion);


  const puedeCalificar =

    puedeCalificarInscripcion(inscripcion);


  const yaCalificada =

    inscripcionCalificada(inscripcion);


// ======================================================
// PROCESAMIENTO INDIVIDUAL DE LA TARJETA
// ======================================================

const existeAccionEnCurso =
  accionInscripcion !== null;


const esInscripcionProcesada =

  existeAccionEnCurso &&

  String(accionInscripcion.idInscripcion) ===
    String(inscripcion.id_inscripcion);


const cancelando =

  esInscripcionProcesada &&

  accionInscripcion.tipo === 'CANCELAR';


const quitando =

  esInscripcionProcesada &&

  accionInscripcion.tipo === 'QUITAR';


const accionesBloqueadas =

  loading ||

  loadingCalificacion ||

  existeAccionEnCurso;


  return (

    <View style={[styles.card, style]}>

      {/* ============================================= */}
      {/* ESTADO DE LA INSCRIPCIÓN */}
      {/* ============================================= */}

      <EnrollmentStatusBadge

        estado={estadoVisual}

        compacto

        style={styles.statusBadge}

      />


      {/* ============================================= */}
      {/* INFORMACIÓN DE LA ACTIVIDAD */}
      {/* ============================================= */}

      <View style={styles.body}>

        <AppText

          variant="cardTitle"

          color={colors.textStrong}

        >

          {titulo}

        </AppText>


        <View style={styles.metadata}>

          <EnrollmentInfoRow
            icon="business-outline"
          >

            {organizacion}

          </EnrollmentInfoRow>


          <EnrollmentInfoRow
            icon="calendar-outline"
          >

            {fechaCompleta ||
              'Fecha no disponible'}

          </EnrollmentInfoRow>

        </View>


      </View>


      {/* ============================================= */}
      {/* ACCIONES DE LA INSCRIPCIÓN */}
      {/* ============================================= */}

      <View style={styles.actions}>

        {/* CONSULTAR DETALLE */}

        <AppButton

          title="Ver detalle"

          variant="outline"

          size="small"

          iconRight="arrow-forward-outline"

          fullWidth

          style={styles.actionButton}

          disabled={

            accionesBloqueadas ||

            typeof onVerDetalle !== 'function'

          }

          onPress={() =>

            onVerDetalle?.(

              inscripcion.id_oportunidad,

              inscripcion.estado

            )

          }

          accessibilityLabel={
            `Ver detalle de ${titulo}`
          }

        />


       {/* CANCELAR INSCRIPCIÓN */}

{puedeCancelar && (

  <AppButton

    title="Cancelar"

    variant="destructiveOutline"

    size="small"

    iconLeft="close-circle-outline"

    fullWidth

    style={styles.actionButton}

    loading={cancelando}

    loadingTitle="Cancelando..."

    disabled={

      accionesBloqueadas ||

      typeof onCancelar !== 'function'

    }

    onPress={() =>

      onCancelar?.(inscripcion)

    }

    accessibilityLabel={

      cancelando

        ? `Cancelando inscripción a ${titulo}`

        : `Cancelar inscripción a ${titulo}`

    }

  />

)}

        {/* CALIFICAR ORGANIZACIÓN */}

        {puedeCalificar && (

          <AppButton

            title="Calificar"

            variant="primary"

            size="small"

            iconLeft="star-outline"

            fullWidth

            style={styles.actionButton}

            disabled={

              accionesBloqueadas ||

              typeof onCalificar !== 'function'

            }

            onPress={() =>

              onCalificar?.(inscripcion)

            }

            accessibilityLabel={
              `Calificar a ${organizacion}`
            }

          />

        )}


        {/* ORGANIZACIÓN YA CALIFICADA */}

        {yaCalificada && (

          <View

            accessible

            accessibilityLabel="Organización calificada"

            style={styles.ratedBadge}

          >

            <AppIcon

              name="checkmark-circle-outline"

              size={18}

              color={colors.success}

            />

            <AppText

              variant="label"

              color={colors.success}

              align="center"

              style={styles.ratedText}

            >

              Calificado

            </AppText>

          </View>

        )}


        {/* QUITAR INSCRIPCIÓN DEL LISTADO */}

{puedeOcultar && (

  <AppButton

    title="Quitar"

    variant="neutralOutline"

    size="small"

    iconLeft="trash-outline"

    fullWidth

    style={styles.actionButton}

    loading={quitando}

    loadingTitle="Quitando..."

    disabled={

      accionesBloqueadas ||

      typeof onOcultar !== 'function'

    }

    onPress={() =>

      onOcultar?.(inscripcion)

    }

    accessibilityLabel={

      quitando

        ? `Quitando ${titulo} de Mis inscripciones`

        : `Quitar ${titulo} de Mis inscripciones`

    }

  />

)}

      </View>

    </View>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  card: {

    flex: 1,

    minWidth: 0,

    backgroundColor: colors.surface,

    borderWidth: 1,

    borderColor: colors.border,

    borderRadius: radius.lg,

    padding: spacing.sm,

    gap: spacing.sm,

    ...shadows.card,

  },

  statusBadge: {

    alignSelf: 'stretch',

  },

  body: {

    flex: 1,

    gap: spacing.sm,

  },

  metadata: {

    gap: spacing.xs,

  },

  infoRow: {

    flexDirection: 'row',

    alignItems: 'flex-start',

    gap: spacing.xxs,

  },

  infoText: {

    flex: 1,

    minWidth: 0,

  },

  actions: {

    marginTop: 'auto',

    borderTopWidth: 1,

    borderTopColor: colors.divider,

    paddingTop: spacing.sm,

    gap: spacing.xs,

  },

  actionButton: {

    paddingHorizontal: spacing.xs,

  },


  ratedBadge: {

    minHeight: dimensions.minTouchTarget,

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'center',

    gap: spacing.xxs,

    paddingHorizontal: spacing.xs,

    paddingVertical: spacing.xs,

    backgroundColor: colors.successSoft,

    borderRadius: radius.md,

  },

  ratedText: {

    flexShrink: 1,

  },

});