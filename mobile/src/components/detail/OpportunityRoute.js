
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

import DetailSection
  from './DetailSection';

import AnimatedPressable
  from '../motion/AnimatedPressable';

import {
  colors,
  spacing,
  radius,
  animationScale,
} from '../../theme';


// ======================================================
// MEDIOS DE TRANSPORTE
// ======================================================

const MODOS_TRANSPORTE = [

  {
    id: 'driving-car',
    label: 'Auto',
    icon: 'car-outline',
  },

  {
    id: 'foot-walking',
    label: 'A pie',
    icon: 'walk-outline',
  },

  {
    id: 'cycling-regular',
    label: 'Bicicleta',
    icon: 'bicycle-outline',
  },

];


// ======================================================
// FORMATEAR DISTANCIA
// ======================================================

function formatearDistancia(valor) {

  if (valor == null || valor === '') {
    return 'No disponible';
  }

  const distancia = Number(valor);

  if (
    !Number.isFinite(distancia) ||
    distancia < 0
  ) {
    return 'No disponible';
  }

  return `${distancia.toFixed(1)} km`;

}


// ======================================================
// FORMATEAR DURACIÓN
// ======================================================

function formatearDuracion(valor) {

  if (valor == null || valor === '') {
    return 'No disponible';
  }

  const duracion = Number(valor);

  if (
    !Number.isFinite(duracion) ||
    duracion < 0
  ) {
    return 'No disponible';
  }

  const minutosTotales =
    Math.round(duracion);

  const horas =
    Math.floor(minutosTotales / 60);

  const minutos =
    minutosTotales % 60;

  if (horas === 0) {

    return `${minutos} min`;

  }

  return minutos === 0

    ? `${horas} h`

    : `${horas} h ${minutos} min`;

}


// ======================================================
// TARJETA DE MÉTRICA DE RUTA
// ======================================================

function RouteMetric({

  icon,

  label,

  value,

}) {

  return (

    <View style={styles.metricCard}>

      <AppIcon
        name={icon}
        size={23}
        color={colors.primary}
      />

      <AppText
        variant="secondary"
        color={colors.textSecondary}
      >
        {label}
      </AppText>

      <AppText
        variant="subtitle"
        color={colors.primaryDark}
      >
        {value}
      </AppText>

    </View>

  );

}


// ======================================================
// COMPONENTE PRINCIPAL
// ======================================================

export default function OpportunityRoute({

  perfilRuta,

  onCambiarPerfil,

  onCalcularRuta,

  calculandoRuta = false,

  errorRuta = '',

  ruta,

  esAproximada = false,

  style,

}) {

  const modoSeleccionado =

    MODOS_TRANSPORTE.find(

      modo => modo.id === perfilRuta

    );


  return (

    <DetailSection

      title="Cómo llegar"

      subtitle="Planificá tu recorrido"

      icon="navigate-outline"

      style={style}

      contentStyle={styles.content}

    >

      {/* ============================================= */}
      {/* SELECTOR DE TRANSPORTE */}
      {/* ============================================= */}

      <AppText

        variant="bodyMedium"

        color={colors.textStrong}

      >

        Elegí tu medio de transporte

      </AppText>


      <View style={styles.transportRow}>

        {MODOS_TRANSPORTE.map(modo => {

          const seleccionado =

            perfilRuta === modo.id;

          return (

            <AnimatedPressable

              key={modo.id}

              onPress={() =>

                onCambiarPerfil(modo.id)

              }

              disabled={calculandoRuta}

              scaleTo={
                animationScale.buttonPressed
              }

              accessibilityRole="radio"

              accessibilityLabel={modo.label}

              accessibilityState={{

                checked: seleccionado,

                disabled: calculandoRuta,

              }}

              style={[

                styles.transportCard,

                seleccionado &&
                  styles.transportCardActive,

                calculandoRuta &&
                  styles.transportCardDisabled,

              ]}

            >

              <View style={styles.selectionIndicator}>

                <AppIcon

                  name={

                    seleccionado

                      ? 'checkmark-circle'

                      : 'ellipse-outline'

                  }

                  size={16}

                  color={

                    seleccionado

                      ? colors.primary

                      : colors.disabled

                  }

                />

              </View>


              <AppIcon

                name={modo.icon}

                size={28}

                color={

                  seleccionado

                    ? colors.primary

                    : colors.textSecondary

                }

              />


              <AppText

                variant="secondary"

                align="center"

                color={

                  seleccionado

                    ? colors.primaryDark

                    : colors.textSecondary

                }

              >

                {modo.label}

              </AppText>

            </AnimatedPressable>

          );

        })}

      </View>


      {/* ============================================= */}
      {/* INFORMACIÓN DE UBICACIÓN */}
      {/* ============================================= */}

      <View style={styles.locationInfo}>

        <AppIcon

          name="locate-outline"

          size={23}

          color={colors.primary}

        />


        <View style={styles.infoContent}>

          <AppText

            variant="bodyMedium"

            color={colors.primaryDark}

          >

            Desde tu ubicación actual

          </AppText>


          <AppText

            variant="secondary"

            color={colors.textSecondary}

          >

            Si es necesario, solicitaremos permiso
            para acceder a tu ubicación y calcular
            el recorrido.

          </AppText>

        </View>

      </View>


      {/* ============================================= */}
      {/* ACCIÓN PRINCIPAL */}
      {/* ============================================= */}

      <AppButton

        title="Calcular ruta"

        loadingTitle="Calculando ruta..."

        iconLeft="navigate-outline"

        onPress={onCalcularRuta}

        loading={calculandoRuta}

        fullWidth={true}

        size="large"

      />


      {/* ============================================= */}
      {/* ERROR DE CÁLCULO */}
      {/* ============================================= */}

      {!!errorRuta && (

        <View

          style={styles.errorCard}

          accessibilityLiveRegion="polite"

        >

          <AppIcon

            name="alert-circle-outline"

            size={23}

            color={colors.error}

          />


          <View style={styles.infoContent}>

            <AppText

              variant="bodyMedium"

              color={colors.error}

            >

              No se pudo calcular la ruta

            </AppText>


            <AppText

              variant="secondary"

              color={colors.error}

            >

              {errorRuta}

            </AppText>

          </View>

        </View>

      )}


      {/* ============================================= */}
      {/* RESULTADO DEL CÁLCULO */}
      {/* ============================================= */}

      {!!ruta && !calculandoRuta && (

        <View

          style={styles.resultCard}

          accessibilityLiveRegion="polite"

        >

          <View style={styles.resultHeader}>

            <AppIcon

              name="checkmark-circle"

              size={23}

              color={colors.success}

            />


            <AppText

              variant="bodyMedium"

              color={colors.primaryDark}

            >

              Ruta encontrada

            </AppText>

          </View>


          {!!modoSeleccionado && (

            <View style={styles.resultTransport}>

              <AppIcon

                name={modoSeleccionado.icon}

                size={18}

                color={colors.primary}

              />


              <AppText

                variant="secondary"

                color={colors.textSecondary}

              >

                {modoSeleccionado.label}

              </AppText>

            </View>

          )}


          <View style={styles.metricsRow}>

            <RouteMetric

              icon="map-outline"

              label="Distancia"

              value={

                formatearDistancia(
                  ruta.distanciaKm
                )

              }

            />


            <RouteMetric

              icon="time-outline"

              label="Tiempo estimado"

              value={

                formatearDuracion(
                  ruta.duracionMin
                )

              }

            />

          </View>


          <View style={styles.mapNote}>

            <AppIcon

              name="information-circle-outline"

              size={18}

              color={colors.textSecondary}

            />


            <AppText

              variant="secondary"

              color={colors.textSecondary}

              style={styles.flexText}

            >

              El recorrido se muestra en el mapa
              de la oportunidad.

            </AppText>

          </View>


          {/* ========================================= */}
          {/* ADVERTENCIA DE UBICACIÓN APROXIMADA */}
          {/* ========================================= */}

          {esAproximada && (

            <View style={styles.approximateCard}>

              <AppIcon

                name="warning-outline"

                size={21}

                color={colors.warning}

              />


              <AppText

                variant="secondary"

                color={colors.warning}

                style={styles.flexText}

              >

                La ruta finaliza en el centro
                de la zona aproximada de la
                oportunidad.

              </AppText>

            </View>

          )}

        </View>

      )}

    </DetailSection>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  content: {

    gap: spacing.md,

  },


  transportRow: {

    flexDirection: 'row',

    flexWrap: 'wrap',

    gap: spacing.xs,

  },


  transportCard: {

    flexGrow: 1,

    flexBasis: 85,

    minHeight: 100,

    borderWidth: 2,

    borderColor: colors.border,

    borderRadius: radius.md,

    backgroundColor: colors.surface,

    alignItems: 'center',

    justifyContent: 'center',

    padding: spacing.sm,

    gap: spacing.xs,

  },


  transportCardActive: {

    borderColor: colors.primary,

    backgroundColor: colors.primarySoft,

  },


  transportCardDisabled: {

    opacity: 0.65,

  },


  selectionIndicator: {

    alignSelf: 'flex-end',

  },


  locationInfo: {

    flexDirection: 'row',

    alignItems: 'flex-start',

    backgroundColor: colors.neutralSoft,

    borderRadius: radius.md,

    padding: spacing.sm,

    gap: spacing.sm,

  },


  infoContent: {

    flex: 1,

    minWidth: 0,

    gap: spacing.xxs,

  },


  errorCard: {

    flexDirection: 'row',

    alignItems: 'flex-start',

    backgroundColor: colors.errorSoft,

    borderRadius: radius.md,

    padding: spacing.sm,

    gap: spacing.sm,

  },


  resultCard: {

    backgroundColor: colors.primarySoft,

    borderRadius: radius.lg,

    padding: spacing.md,

    gap: spacing.sm,

  },


  resultHeader: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.xs,

  },


  resultTransport: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.xs,

  },


  metricsRow: {

    flexDirection: 'row',

    flexWrap: 'wrap',

    gap: spacing.sm,

  },


  metricCard: {

    flexGrow: 1,

    flexBasis: 105,

    backgroundColor: colors.surface,

    borderRadius: radius.md,

    padding: spacing.sm,

    gap: spacing.xs,

  },


  mapNote: {

    flexDirection: 'row',

    alignItems: 'flex-start',

    gap: spacing.xs,

  },


  flexText: {

    flex: 1,

    minWidth: 0,

  },


  approximateCard: {

    flexDirection: 'row',

    alignItems: 'flex-start',

    backgroundColor: colors.warningSoft,

    borderRadius: radius.md,

    padding: spacing.sm,

    gap: spacing.xs,

  },

});
