import OpportunityPhotoLayer from '../opportunities/OpportunityPhotoLayer';
import React from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import { obtenerPresentacionPopup }
  from '../map/mapOpportunityPresentation';

import {
  esOportunidadPublicadaVigente,
} from '../../utils/opportunityAvailability';

import {
  AppText,
  AppIcon,
  AppBadge,
  AppButton,
} from '../ui';

import {
  obtenerInformacionCupos,
} from '../../utils/capacityUtils';
import {
  obtenerEstadoVisualInscripcion,
} from '../../utils/enrollmentUtils';

import AnimatedPressable
  from '../motion/AnimatedPressable';

import AffinityBadge
  from './AffinityBadge';
  import EnrollmentStatusBadge
  from './EnrollmentStatusBadge';

import {
  formatearFechaCorta,
} from '../../utils/dateUtils';

import {
  colors,
  spacing,
  radius,
  shadows,
  animationScale,
  getCategoryVisual,
} from '../../theme';




// ======================================================
// COMPONENTE PRINCIPAL
// ======================================================

export default function OpportunityCard({

   oportunidad,

  recomendada = false,

  variante = 'compact',

  inscripcion = null,

  onInscribirse,

  onVerDetalle,

  onVerMotivos,

  style,
  loadingInscripcion = false,
  enviandoInscripcion = false,

}) {

  if (!oportunidad) {
    return null;
  }

  const esBusqueda = variante === 'search';
  const categoria =
    oportunidad.tipo_actividad ||
    'Voluntariado';

  const visual =
    getCategoryVisual(categoria);

  const { estado: estadoOperativo } =
    obtenerPresentacionPopup(oportunidad);

 const fecha =
  formatearFechaCorta(
    oportunidad.fecha_inicio
  );

  // ======================================================
// DISPONIBILIDAD PARA INSCRIPCIÓN
// ======================================================

const informacionCupos =
  obtenerInformacionCupos({
    cupoIlimitado: oportunidad.cupo_ilimitado,

    cupoTotal:
      oportunidad.cupo_total,

    cuposOcupados:
      oportunidad.cupos_ocupados,

    cuposDisponibles:
      oportunidad.cupos_disponibles,

  });


const cupos =
  informacionCupos.disponibilidadConfirmada;


const tieneCuposInformados =
  informacionCupos.ilimitado || cupos !== null;


const sinCupos =
  cupos === 0;

  const inscripcionesAbiertas =
  esOportunidadPublicadaVigente(
    oportunidad
  );
  // ======================================================
// ESTADO VISUAL EFECTIVO DE PARTICIPACIÓN
// MEJORAS UI/UX - ACTIVIDAD 1.13
// ======================================================

const estadoVisualParticipacion =

  obtenerEstadoVisualInscripcion({

    estado: inscripcion?.estado ?? null,

    oportunidad_estado: oportunidad.estado,

  });

// ======================================================
// DISTANCIA
// ======================================================

const distancia = Number(
  oportunidad.distancia_km
);

const tieneDistancia =

  oportunidad.distancia_km != null &&

  oportunidad.distancia_km !== '' &&

  Number.isFinite(distancia) &&

  distancia >= 0;


const distanciaFormateada = tieneDistancia

  ? distancia.toLocaleString(
      'es-AR',
      {
        maximumFractionDigits: 1,
      }
    )

  : null;  

  const tieneMotivos =

  recomendada &&

  Array.isArray(oportunidad.razones) &&

  oportunidad.razones.length > 0 &&

  typeof onVerMotivos === 'function';


  return (

    <View
      style={[
        styles.card,
        style,
      ]}
    >

      {/* ============================================= */}
      {/* ACCIÓN PRINCIPAL: CONSULTAR OPORTUNIDAD */}
      {/* ============================================= */}

      <AnimatedPressable

        style={styles.mainAction}

        scaleTo={animationScale.cardPressed}

        accessibilityRole="button"

        accessibilityLabel={
          `Ver detalle de ${oportunidad.titulo}`
        }

        disabled={
          typeof onVerDetalle !== 'function'
        }

        onPress={() =>
          onVerDetalle?.(
            oportunidad.id_oportunidad
          )
        }

      >

        {/* =========================================== */}
        {/* CABECERA VISUAL */}
        {/* =========================================== */}

        <View

          style={[
            styles.visualHeader,
            {
              backgroundColor:
                visual.backgroundColor,
            },
          ]}

        >

          {!!oportunidad.imagen_version && (
            <View style={styles.photoHeader}>
              <AppIcon name={visual.icon} size={28} color={visual.iconColor} />
              <OpportunityPhotoLayer oportunidad={oportunidad} />
              {recomendada && <View style={styles.photoAffinity}><AffinityBadge puntaje={oportunidad.puntaje} /></View>}
            </View>
          )}
          <View style={[styles.visualTopRow, oportunidad.imagen_version && styles.photoCategoryRow]}>

            <View style={styles.categoryIcon}>

              <AppIcon

                name={visual.icon}

                size={28}

                color={visual.iconColor}

              />

            </View>

            {!!oportunidad.imagen_version && <AppText variant="label" color={visual.iconColor} numberOfLines={2} style={styles.photoCategoryLabel}>{categoria}</AppText>}

            {recomendada && !oportunidad.imagen_version && (

              <AffinityBadge

                puntaje={
                  oportunidad.puntaje
                }

              />

            )}

          </View>

          {!oportunidad.imagen_version && (
          <AppText

            variant="label"

            color={visual.iconColor}

            numberOfLines={2}

            style={styles.categoryLabel}

          >

            {categoria}

          </AppText>
          )}

        </View>


        {/* =========================================== */}
        {/* INFORMACIÓN PRINCIPAL */}
        {/* =========================================== */}

        <View style={styles.body}>

          <View style={styles.statusContainer}>
            {estadoOperativo && (
              <AppBadge
                label={estadoOperativo.label}
                variant={estadoOperativo.variant}
                style={styles.statusBadge}
                textStyle={styles.statusText}
              />
            )}
          </View>

          <AppText

            variant="cardTitle"

            color={colors.textStrong}

            numberOfLines={2}

            style={styles.title}

          >

            {oportunidad.titulo ||
              'Oportunidad de voluntariado'}

          </AppText>

          {!!oportunidad.organizacion && (

            <AppText

              variant="caption"

              color={colors.textSecondary}

              numberOfLines={2}

              style={styles.organization}

            >

              {oportunidad.organizacion}

            </AppText>

          )}


          {/* ========================================= */}
          {/* FECHA Y DISPONIBILIDAD */}
          {/* ========================================= */}

          <View style={styles.metadata}>

            {!!fecha && (

              <View style={styles.infoRow}>

                <AppIcon

                  name="calendar-outline"

                  size={16}

                  color={colors.textSecondary}

                />

                <AppText

                  variant="caption"

                  color={colors.textSecondary}

                  style={styles.infoText}

                >

                  {fecha}

                </AppText>

              </View>

            )}

            {tieneCuposInformados && (

              <View style={styles.infoRow}>

                <AppIcon

                  name="people-outline"

                  size={16}

                  color={
                    informacionCupos.ilimitado || cupos > 0
                      ? colors.primary
                      : colors.textSecondary
                  }

                />

                <AppText

                  variant="caption"

                  color={
                    informacionCupos.ilimitado || cupos > 0
                      ? colors.primary
                      : colors.textSecondary
                  }

                  style={styles.infoText}

                >

                  {informacionCupos.ilimitado ? 'Cupos ilimitados' : cupos === 0

                    ? 'Sin cupos'

                    : cupos === 1

                      ? '1 cupo libre'

                      : `${cupos} cupos libres`}

                </AppText>

              </View>

            )}

            {!!oportunidad.localidad && (

              <View style={styles.infoRow}>

                <AppIcon

                  name="location-outline"

                  size={16}

                  color={colors.textSecondary}

                />

                <AppText

                  variant="caption"

                  color={colors.textSecondary}

                  numberOfLines={1}

                  style={styles.infoText}

                >

                  {oportunidad.localidad}

                </AppText>

              </View>

            )}

            {esBusqueda && tieneDistancia && (

  <View style={styles.infoRow}>

    <AppIcon

      name="navigate-outline"

      size={16}

      color={colors.primary}

    />

    <AppText

      variant="bodyMedium"

      color={colors.primary}

      style={styles.infoText}

    >

      A {distanciaFormateada} km

    </AppText>

  </View>

)}

          </View>


          {/* ========================================= */}
          {/* INDICADOR DE NAVEGACIÓN */}
          {/* ========================================= */}

          <View style={styles.detailAction}>

            <AppText

              variant="buttonSmall"

              color={colors.primary}

            >

              Ver detalle

            </AppText>

            <AppIcon

              name="arrow-forward-outline"

              size={17}

              color={colors.primary}

            />

          </View>

        </View>

      </AnimatedPressable>

      {/* ================================================= */}
{/* ACCIONES DE INSCRIPCIÓN - VARIANTE BÚSQUEDA */}
{/* ================================================= */}

{esBusqueda && (

  <View style={styles.enrollmentSection}>

    {inscripcion || estadoVisualParticipacion ? (

  <EnrollmentStatusBadge

    estado={estadoVisualParticipacion}

  />

) : !inscripcionesAbiertas || sinCupos ? (

      <View style={styles.noCapacity}>

        <AppIcon

          name="people-outline"

          size={17}

          color={colors.textSecondary}

        />

        <AppText

          variant="label"

          color={colors.textSecondary}

          align="center"

          style={styles.enrollmentText}

        >

          {
  !inscripcionesAbiertas
    ? 'Inscripciones cerradas'
    : 'Cupo completo'
}

        </AppText>

      </View>

    ) : (

      <AppButton

  title="Inscribirme"

  loadingTitle="Enviando..."

  size="small"

  fullWidth

  loading={enviandoInscripcion}

  disabled={

  loadingInscripcion ||

  !inscripcionesAbiertas ||

  sinCupos ||

  typeof onInscribirse !== 'function'

}

onPress={() => {

  if (

    !loadingInscripcion &&

    !sinCupos &&

    esOportunidadPublicadaVigente(
      oportunidad
    )

  ) {

    onInscribirse?.(
      oportunidad.id_oportunidad
    );

  }

}}

  accessibilityLabel="Inscribirme en esta oportunidad"

/>

    )}

  </View>

)}


      {/* ============================================= */}
      {/* ACCIÓN SECUNDARIA: EXPLICAR RECOMENDACIÓN */}
      {/* ============================================= */}

      {tieneMotivos && (

        <AnimatedPressable

          accessibilityRole="button"

          accessibilityLabel={
            `Por qué se recomienda ${oportunidad.titulo}`
          }

          onPress={() =>
            onVerMotivos(oportunidad)
          }

          style={styles.reasonAction}

        >

          <AppIcon

            name="information-circle-outline"

            size={16}

            color={colors.primary}

          />

          <AppText

            variant="caption"

            color={colors.primary}

            style={styles.reasonText}

          >

            ¿Por qué para mí?

          </AppText>

        </AnimatedPressable>

      )}

    </View>

  );

}


const styles = StyleSheet.create({
  photoHeader: { height: 88, marginTop: -spacing.sm, marginHorizontal: -spacing.sm, marginBottom: spacing.xs, alignSelf: 'stretch', overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  photoCategoryRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'nowrap', gap: spacing.xs },
  photoCategoryLabel: { flex: 1, minWidth: 0, marginTop: 0, minHeight: 0, fontSize: 12 },
  photoAffinity: { position: 'absolute', top: spacing.xs, right: spacing.xs },


  card: {

    flex: 1,

    minWidth: 0,

    backgroundColor: colors.surface,

    borderRadius: radius.lg,

    borderWidth: 1,

    borderColor: colors.border,

    ...shadows.card,

  },

  mainAction: {

    flex: 1,

  },

  visualHeader: {
    overflow: 'hidden',

    minHeight: 88,

    padding: spacing.sm,

    borderTopLeftRadius: radius.lg - 1,

    borderTopRightRadius: radius.lg - 1,

    justifyContent: 'space-between',

  },

  visualTopRow: {

    flexDirection: 'row',

    justifyContent: 'space-between',

    alignItems: 'flex-start',

    flexWrap: 'wrap',

    gap: spacing.xxs,

  },

  categoryIcon: {

    width: 36,

    height: 36,

    backgroundColor:
      'rgba(255,255,255,0.65)',

    borderRadius: radius.md,

    alignItems: 'center',

    justifyContent: 'center',

  },

  categoryLabel: {

    marginTop: spacing.xs,

    minHeight: 34,

    fontSize: 12,

  },

  body: {
  flex: 1,
  paddingHorizontal: spacing.sm,
  paddingTop: spacing.sm,
  paddingBottom: spacing.xxs,
  },

 statusContainer: {

  minHeight: 24,

  flexDirection: 'row',

  flexWrap: 'wrap',

  alignItems: 'center',

  gap: 4,

},

  statusBadge: {

    paddingHorizontal: 7,

  },

  statusText: {

    fontSize: 10,

  },

  title: {

    marginTop: spacing.xs,

  },

  organization: {

    marginTop: spacing.xxs,

  },

  metadata: {

    gap: spacing.xxs,

    marginTop: spacing.sm,

    marginBottom: spacing.sm,

  },

  infoRow: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.xxs,

  },

  infoText: {

    flex: 1,

  },

  detailAction: {

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'space-between',

    minHeight: 48,

    gap: spacing.xxs,

    borderTopWidth: 1,

    borderTopColor: colors.divider,

    marginTop: 'auto',

  },

  reasonAction: {

    minHeight: 48,

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'center',

    gap: spacing.xxs,

    paddingHorizontal: spacing.xs,

    borderTopWidth: 1,

    borderTopColor: colors.divider,

    backgroundColor: colors.primarySoft,

    borderBottomLeftRadius: radius.lg - 1,

    borderBottomRightRadius: radius.lg - 1,

  },

  reasonText: {

    flexShrink: 1,

  },
  enrollmentSection: {

  borderTopWidth: 1,

  borderTopColor: colors.divider,

  padding: spacing.xs,

},

noCapacity: {

  minHeight: 48,

  flexDirection: 'row',

  alignItems: 'center',

  justifyContent: 'center',

  gap: spacing.xxs,

  padding: spacing.xs,

  backgroundColor: colors.surfaceSecondary,

  borderRadius: radius.sm,

},

enrollmentText: {

  flexShrink: 1,

},

});