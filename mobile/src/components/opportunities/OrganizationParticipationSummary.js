import React, { useMemo } from 'react';

import {
  View,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';

import {
  AppText,
  AppIcon,
  AppButton,
} from '../ui';

import DetailSection
  from '../detail/DetailSection';

import ProfileAvatar
  from '../profile/ProfileAvatar';

import AnimatedPressable
  from '../motion/AnimatedPressable';

import {
  colors,
} from '../../theme';

import {
  resolverFotoVoluntario,
} from '../../utils/volunteerAvatarUtils';


// ======================================================
// CONFIGURACIÓN DE INDICADORES
// ======================================================

const INDICADORES = {

  PENDIENTE: {
    label: 'Pendientes',
    icon: 'time-outline',
    color: '#B45309',
    background: '#FFF6E5',
  },

  ACEPTADA: {
    label: 'Aceptadas',
    icon: 'checkmark-circle-outline',
    color: colors.primary,
    background: colors.primarySoft,
  },

  RECHAZADA: {
    label: 'Rechazadas',
    icon: 'close-circle-outline',
    color: colors.error,
    background: colors.errorSoft,
  },

  COMPLETADA: {
    label: 'Completadas',
    icon: 'checkmark-done-outline',
    color: colors.primary,
    background: colors.primarySoft,
  },

  AUSENTE: {
    label: 'Ausentes',
    icon: 'person-remove-outline',
    color: colors.error,
    background: colors.errorSoft,
  },

};


// ======================================================
// INDICADORES
// ======================================================

function IndicadorParticipacion({

  estado,
  cantidad,
  disabled,
  onPress,

}) {

  const config = INDICADORES[estado];

  return (

    <AnimatedPressable

      onPress={onPress}

      disabled={disabled}

      accessibilityRole="button"

      accessibilityLabel={
        `${config.label}: ${cantidad}`
      }

      style={[

        styles.indicator,

        {
          backgroundColor: config.background,
        },

      ]}

    >

      <AppIcon

        name={config.icon}

        size={21}

        color={config.color}

      />

      <AppText

        variant="subtitle"

        color={config.color}

        style={styles.indicatorValue}

      >

        {cantidad}

      </AppText>

      <AppText

        variant="caption"

        color={config.color}

        align="center"

      >

        {config.label}

      </AppText>

    </AnimatedPressable>

  );

}


// ======================================================
// FILA DE VOLUNTARIO
// ======================================================

function VoluntarioConfirmado({

  inscripcion,
  onVerPerfil,
  disabled,

}) {

  const nombre = [

    inscripcion.voluntario_nombre,

    inscripcion.voluntario_apellido,

  ]
    .filter(Boolean)
    .join(' ')
    .trim() || 'Voluntario';

  const uri = resolverFotoVoluntario(
    inscripcion.voluntario_foto_perfil_url
  );

  const imageSource = useMemo(

    () => uri ? { uri } : null,

    [uri]

  );

  return (

    <View style={styles.volunteerRow}>

      <ProfileAvatar

        name={nombre}

        imageSource={imageSource}

        size={48}

        borderWidth={0}

        backgroundColor={colors.primarySoft}

        foregroundColor={colors.primaryDark}

      />

      <View style={styles.flex}>

        <AppText

          variant="bodyMedium"

          color={colors.textStrong}

        >

          {nombre}

        </AppText>

        <AppText

          variant="caption"

          color={colors.textSecondary}

        >

          {inscripcion.estado === 'COMPLETADA'

            ? 'Participación completada'

            : 'Inscripción aceptada'

          }

        </AppText>

      </View>

      <AnimatedPressable
        onPress={() => onVerPerfil(inscripcion.id_inscripcion)}
        disabled={disabled || !onVerPerfil}
        accessibilityRole="button"
        accessibilityLabel={`Ver perfil de ${nombre}`}
        style={styles.viewAll}
      >
        <AppText variant="label" color={colors.primary}>Ver perfil</AppText>
        <AppIcon name="chevron-forward-outline" size={17} color={colors.primary} />
      </AnimatedPressable>

    </View>

  );

}


// ======================================================
// COMPONENTE PRINCIPAL
// ======================================================

export default function OrganizationParticipationSummary({

  oportunidad,

  inscripciones,

  loading,

  error,

  disabled = false,

  onReintentar,

  onGestionar,
  onVerPerfil,

}) {

  const estadoOportunidad =
    oportunidad?.estado;

  const finalizada =
    estadoOportunidad === 'FINALIZADA';

  const borrador =
    estadoOportunidad === 'BORRADOR';

  const cancelada =
    estadoOportunidad === 'CANCELADA';


  // ====================================================
  // CONTADORES
  // ====================================================

  const contadores = useMemo(() => {

    const resultado = {

      PENDIENTE: 0,

      ACEPTADA: 0,

      RECHAZADA: 0,

      COMPLETADA: 0,

      AUSENTE: 0,

    };

    (inscripciones || []).forEach(item => {

      if (
        Object.prototype.hasOwnProperty.call(
          resultado,
          item.estado
        )
      ) {

        resultado[item.estado] += 1;

      }

    });

    return resultado;

  }, [inscripciones]);


  // ====================================================
  // VOLUNTARIOS DE LA VISTA PREVIA
  // ====================================================

  const voluntarios = useMemo(

    () => (inscripciones || []).filter(item =>

      finalizada

        ? item.estado === 'COMPLETADA'

        : item.estado === 'ACEPTADA'

    ),

    [inscripciones, finalizada]

  );


  const indicadoresVisibles = finalizada

  ? [

      'ACEPTADA',

      'COMPLETADA',

      'AUSENTE',

    ]

  : estadoOportunidad === 'CERRADA'

    ? [

        'ACEPTADA',

        'RECHAZADA',

      ]

    : [

        'PENDIENTE',

        'ACEPTADA',

        'RECHAZADA',

      ];

  // ====================================================
  // ESTADOS SIN GESTIÓN DISPONIBLE
  // ====================================================

  if (borrador || cancelada) {

    return (

      <View style={styles.emptyPanel}>

        <AppIcon

          name="information-circle-outline"

          size={23}

          color={colors.textSecondary}

        />

        <AppText

          variant="secondary"

          color={colors.textSecondary}

          style={styles.flex}

        >

          {borrador

            ? 'Publicá la oportunidad para comenzar a recibir inscripciones.'

            : 'Esta oportunidad fue cancelada. La gestión de inscripciones no está disponible.'

          }

        </AppText>

      </View>

    );

  }


  // ====================================================
  // CARGA
  // ====================================================

  if (loading) {

    return (

      <View style={styles.loadingPanel}>

        <ActivityIndicator

          color={colors.primary}

          size="small"

        />

        <AppText

          variant="secondary"

          color={colors.textSecondary}

        >

          Cargando participación...

        </AppText>

      </View>

    );

  }


  // ====================================================
  // ERROR
  // ====================================================

  if (error) {

    return (

      <View style={styles.emptyPanel}>

        <View style={styles.flex}>

          <AppText

            variant="bodyMedium"

            color={colors.textStrong}

          >

            No se pudo cargar la participación

          </AppText>

          <AppText

            variant="caption"

            color={colors.textSecondary}

          >

            Volvé a intentar para consultar los voluntarios.

          </AppText>

        </View>

        <AppButton

          title="Reintentar"

          variant="outline"

          size="small"

          onPress={onReintentar}

        />

      </View>

    );

  }


  if (!Array.isArray(inscripciones)) {

    return null;

  }


  const pendientes =
    contadores.PENDIENTE;

    const pendientesParticipacion = finalizada
  ? contadores.ACEPTADA || 0
  : 0;
  const pendientesCalificar = finalizada

  ? inscripciones.filter(
      inscripcion =>
        inscripcion.estado === 'COMPLETADA' &&
        inscripcion.calificada_por_organizacion === false
    ).length

  : 0;

  // ====================================================
  // CONTENIDO
  // ====================================================

  return (

    <View style={styles.container}>


      {/* ESTADO DE LAS INSCRIPCIONES */}

      <DetailSection

        title={

          finalizada

            ? 'Resultados de participación'

            : 'Estado de las inscripciones'

        }

        icon="stats-chart-outline"

      >

        <View style={styles.indicatorRow}>

          {indicadoresVisibles.map(estado => (

            <IndicadorParticipacion

              key={estado}

              estado={estado}

              cantidad={contadores[estado]}

              disabled={disabled}

              onPress={() => onGestionar(estado)}

            />

          ))}

        </View>

        {finalizada && (

          <AppText

            variant="caption"

            color={colors.textSecondary}

          >

            Las inscripciones aceptadas corresponden
            a resultados de asistencia aún pendientes.

          </AppText>

        )}

      </DetailSection>


      {/* SOLICITUDES PENDIENTES */}

      {

        estadoOportunidad === 'PUBLICADA' &&

        pendientes > 0 && (

          <AnimatedPressable

            onPress={() => onGestionar('PENDIENTE')}

            disabled={disabled}

            accessibilityRole="button"

            style={styles.pendingPanel}

          >

            <AppIcon

              name="time-outline"

              size={25}

              color="#B45309"

            />

            <View style={styles.flex}>

              <AppText

                variant="bodyMedium"

                color="#B45309"

              >

                {pendientes}{' '}

                {pendientes === 1

                  ? 'solicitud pendiente'

                  : 'solicitudes pendientes'

                }

              </AppText>

              <AppText

                variant="caption"

                color={colors.textSecondary}

              >

                Revisá las solicitudes de los voluntarios.

              </AppText>

            </View>

            <AppIcon

              name="chevron-forward-outline"

              size={19}

              color="#B45309"

            />

          </AnimatedPressable>

        )

      }

      {/* PARTICIPACIONES PENDIENTES */}

{finalizada && pendientesParticipacion > 0 && (

  <AnimatedPressable

    onPress={() => onGestionar('ACEPTADA')}

    disabled={disabled}

    accessibilityRole="button"

    accessibilityLabel={
      `${pendientesParticipacion} participaciones pendientes de registrar`
    }

    style={styles.pendingPanel}

  >

    <AppIcon
      name="checkbox-outline"
      size={25}
      color="#B45309"
    />

    <View style={styles.flex}>

      <AppText
        variant="bodyMedium"
        color="#B45309"
      >
        Participaciones pendientes
      </AppText>

      <AppText
        variant="caption"
        color={colors.textSecondary}
      >
        {pendientesParticipacion}{' '}
        {
          pendientesParticipacion === 1
            ? 'voluntario por registrar'
            : 'voluntarios por registrar'
        }
      </AppText>

    </View>

    <AppIcon
      name="chevron-forward-outline"
      size={19}
      color="#B45309"
    />

  </AnimatedPressable>

)}
{/* CALIFICACIONES PENDIENTES */}

{finalizada && pendientesCalificar > 0 && (

  <AnimatedPressable

    onPress={() => onGestionar('POR_CALIFICAR')}

    disabled={disabled}

    accessibilityRole="button"

    accessibilityLabel={
      `${pendientesCalificar} voluntarios pendientes de calificar`
    }

    style={styles.pendingPanel}

  >

    <AppIcon
      name="star-outline"
      size={25}
      color="#B45309"
    />

    <View style={styles.flex}>

      <AppText
        variant="bodyMedium"
        color="#B45309"
      >
        Calificaciones pendientes
      </AppText>

      <AppText
        variant="caption"
        color={colors.textSecondary}
      >
        {pendientesCalificar}{' '}
        {
          pendientesCalificar === 1
            ? 'voluntario por calificar'
            : 'voluntarios por calificar'
        }
      </AppText>

    </View>

    <AppIcon
      name="chevron-forward-outline"
      size={19}
      color="#B45309"
    />

  </AnimatedPressable>

)}

{/* CALIFICACIONES COMPLETADAS */}

{
  finalizada &&
  contadores.COMPLETADA > 0 &&
  pendientesCalificar === 0 && (

    <View style={styles.completedPanel}>

      <AppIcon
        name="checkmark-circle-outline"
        size={23}
        color={colors.primary}
      />

      <AppText
        variant="bodyMedium"
        color={colors.primaryDark}
        style={styles.flex}
      >
        {
          contadores.ACEPTADA > 0
            ? 'Todos los participantes registrados fueron calificados.'
            : 'Todas las calificaciones están completadas.'
        }
      </AppText>

    </View>

  )
}

      {/* VISTA PREVIA DE VOLUNTARIOS */}

      <View style={styles.volunteersSection}>
        <AppText variant="subtitle" color={colors.textStrong}>
          {finalizada ? 'Voluntarios que completaron la actividad' : 'Voluntarios confirmados'} ({voluntarios.length})
        </AppText>
        {voluntarios.length > 0 ? (
          <>
            {voluntarios.slice(0, 3).map((item, index) => (
              <View key={item.id_inscripcion}>
                {index > 0 && <View style={styles.divider} />}
                <VoluntarioConfirmado inscripcion={item} onVerPerfil={onVerPerfil} disabled={disabled} />
              </View>
            ))}
            {voluntarios.length > 3 && (
              <AppText variant="caption" color={colors.textSecondary}>
                Mostrando 3 de {voluntarios.length}. Consultá el listado completo en Gestionar inscripciones.
              </AppText>
            )}
          </>
        ) : (
          <View style={styles.emptyVolunteers}>
            <AppIcon name="people-outline" size={22} color={colors.textSecondary} />
            <AppText variant="caption" color={colors.textSecondary} style={styles.flex}>
              {finalizada ? 'Ningún voluntario ha completado la actividad.' : 'Todavía no hay voluntarios confirmados.'}
            </AppText>
          </View>
        )}
      </View>

    </View>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  container: {
    gap: 14,
  },

  flex: {
    flex: 1,
    minWidth: 0,
  },

  indicatorRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 8,
  },

  indicator: {
    flex: 1,
    minWidth: 0,
    minHeight: 94,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },

  indicatorValue: {
    fontSize: 23,
    lineHeight: 29,
  },

  pendingPanel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#FFF6E5',
  },

  volunteerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 7,
  },

  divider: {
    height: 1,
    backgroundColor: colors.divider,
  },

  viewAll: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },

  volunteersSection: { gap: 10, paddingVertical: 8 },

  emptyVolunteers: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingVertical: 8,
    paddingHorizontal: 0,
  },

  emptyPanel: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },

  loadingPanel: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 20,
  },
  completedPanel: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 10,
  padding: 12,
  borderRadius: 12,
  backgroundColor: colors.primarySoft,
},

});