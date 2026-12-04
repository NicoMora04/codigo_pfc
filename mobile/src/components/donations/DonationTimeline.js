import React from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import AppText from '../ui/AppText';
import AppIcon from '../ui/AppIcon';

import {
  colors,
  spacing,
  radius,
} from '../../theme';

import {
  formatearFechaDonacion,
} from '../../utils/donationUtils';


// ======================================================
// SEGUIMIENTO DEL PROGRESO DE UNA DONACIÓN
// COMPONENTE COMPARTIDO ENTRE ROLES
// ======================================================

const STANDARD_STEPS = [

  {
    id: 'REGISTRADA',
    title: 'Donación registrada',
    description: 'El aporte fue registrado.',
    icon: 'checkmark-outline',
  },

  {
    id: 'ACEPTADA',
    title: 'Donación aceptada',
    description: 'La organización acepta el aporte.',
    icon: 'checkmark-outline',
  },

  {
    id: 'COORDINADA',
    title: 'Entrega coordinada',
    description: 'Se acuerdan los detalles de entrega.',
    icon: 'calendar-outline',
  },

  {
    id: 'RECIBIDA',
    title: 'Donación recibida',
    description: 'La organización confirma la recepción.',
    icon: 'checkmark-done-outline',
  },

];


const STATUS_INDEX = {

  PENDIENTE: 0,

  ACEPTADA: 1,

  COORDINADA: 2,

  RECIBIDA: 3,

};


// ======================================================
// CONSTRUIR REPRESENTACIÓN DEL PROGRESO
// ======================================================

function construirEtapas(estado) {

  if (estado === 'RECHAZADA') {

    return [

      {

        ...STANDARD_STEPS[0],

        visualState: 'completed',

      },

      {

        id: 'RECHAZADA',

        title: 'Donación rechazada',

        description:
          'La organización no pudo aceptar el aporte.',

        icon: 'close-outline',

        visualState: 'rejected',

      },

    ];

  }


  const indiceActual =
    STATUS_INDEX[estado];


  return STANDARD_STEPS.map(

    (etapa, index) => ({

      ...etapa,

      visualState:

        indiceActual === undefined

          ? 'pending'

          : index < indiceActual

            ? 'completed'

            : index === indiceActual

              ? 'current'

              : 'pending',

    })

  );

}


// ======================================================
// COMPONENTE PRINCIPAL
// ======================================================

export default function DonationTimeline({

  estado,

  fechaRegistro,

  title = 'Seguimiento',

  style,

}) {

  const etapas =
    construirEtapas(estado);


  return (

    <View style={[styles.container, style]}>

      {!!title && (

        <AppText

          variant="subtitle"

          color={colors.textStrong}

          accessibilityRole="header"

          style={styles.sectionTitle}

        >

          {title}

        </AppText>

      )}


      {etapas.map((etapa, index) => {

        const completed =

          etapa.visualState === 'completed';


        const current =

          etapa.visualState === 'current';


        const rejected =

          etapa.visualState === 'rejected';


        const pending =

          etapa.visualState === 'pending';


        const last =

          index === etapas.length - 1;


        const color = rejected

          ? colors.error

          : completed || current

            ? colors.primary

            : colors.textMuted;


        return (

          <View

            key={etapa.id}

            style={styles.step}

            accessible

            accessibilityLabel={

              `${etapa.title}, ${

                rejected

                  ? 'rechazada'

                  : current

                    ? 'estado actual'

                    : completed

                      ? 'completada'

                      : 'pendiente'

              }`

            }

          >

            {/* INDICADOR Y CONECTOR */}

            <View style={styles.indicatorColumn}>

              <View

                style={[

                  styles.marker,

                  completed &&
                    styles.markerCompleted,

                  current &&
                    styles.markerCurrent,

                  rejected &&
                    styles.markerRejected,

                  pending &&
                    styles.markerPending,

                ]}

              >

                {current ? (

                  <View style={
                    styles.currentDot
                  } />

                ) : pending ? (

                  <View style={
                    styles.pendingDot
                  } />

                ) : (

                  <AppIcon

                    name={etapa.icon}

                    size={15}

                    color={colors.white}

                  />

                )}

              </View>


              {!last && (

                <View

                  style={[

                    styles.connector,

                    completed &&

                    estilosConectorCompleto(

                      etapas[index + 1]

                    ),

                  ]}

                />

              )}

            </View>


            {/* CONTENIDO DE LA ETAPA */}

            <View

              style={[

                styles.stepContent,

                last && styles.lastStep,

              ]}

            >

              <AppText

                variant="secondary"

                color={

                  pending

                    ? colors.textMuted

                    : colors.textStrong

                }

                style={[

                  styles.stepTitle,

                  current && {

                    color,

                  },

                  rejected && {

                    color,

                  },

                ]}

              >

                {etapa.title}

              </AppText>


              {etapa.id === 'REGISTRADA' &&
                !!fechaRegistro && (

                <AppText

                  variant="caption"

                  color={colors.textSecondary}

                >

                  {formatearFechaDonacion(

                    fechaRegistro,

                    'compact'

                  )}

                </AppText>

              )}


              {current && (

                <AppText

                  variant="caption"

                  color={colors.primary}

                  style={styles.currentLabel}

                >

                  Estado actual

                </AppText>

              )}


              {rejected && (

                <AppText

                  variant="caption"

                  color={colors.error}

                >

                  {etapa.description}

                </AppText>

              )}

            </View>

          </View>

        );

      })}

    </View>

  );

}


function estilosConectorCompleto(
  siguienteEtapa
) {

  if (

    siguienteEtapa?.visualState === 'completed' ||

    siguienteEtapa?.visualState === 'current'

  ) {

    return styles.connectorCompleted;

  }

  return null;

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  container: {

    width: '100%',

  },

  sectionTitle: {

    fontSize: 17,

    fontWeight: '600',

    marginBottom: spacing.md,

  },

  step: {

    flexDirection: 'row',

    gap: spacing.sm,

    minHeight: 52,

  },

  indicatorColumn: {

    width: 28,

    alignItems: 'center',

  },

  marker: {

    width: 26,

    height: 26,

    borderRadius: radius.full,

    borderWidth: 1.5,

    alignItems: 'center',

    justifyContent: 'center',

  },

  markerCompleted: {

    borderColor: colors.primary,

    backgroundColor: colors.primary,

  },

  markerCurrent: {

    borderColor: colors.primary,

    backgroundColor: colors.primarySoft,

  },

  markerRejected: {

    borderColor: colors.error,

    backgroundColor: colors.error,

  },

  markerPending: {

    borderColor: colors.border,

    backgroundColor: colors.white,

  },

  currentDot: {

    width: 10,

    height: 10,

    borderRadius: radius.full,

    backgroundColor: colors.primary,

  },

  pendingDot: {

    width: 7,

    height: 7,

    borderRadius: radius.full,

    backgroundColor: colors.border,

  },

  connector: {

    flex: 1,

    width: 2,

    minHeight: 12,

    backgroundColor: colors.divider,

  },

  connectorCompleted: {

    backgroundColor: colors.primary,

  },

  stepContent: {

    flex: 1,

    paddingTop: 3,

    paddingBottom: spacing.md,

    gap: 3,

  },

  lastStep: {

    paddingBottom: 0,

  },

  stepTitle: {

    fontSize: 14,

    fontWeight: '600',

  },

  currentLabel: {

    fontWeight: '600',

  },

});