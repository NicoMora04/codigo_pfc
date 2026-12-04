import React from 'react';

import {
  View,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';

import {
  AppText,
  AppIcon,
} from '../ui';

import AnimatedPressable
  from '../motion/AnimatedPressable';

import {
  colors,
  spacing,
  radius,
} from '../../theme';

import {
  getNotificationVisual,
} from './notificationVisuals';

import {
  formatNotificationDate,
} from '../../utils/notificationDates';


// ======================================================
// NOTIFICACIÓN REUTILIZABLE
// MEJORAS UI/UX - ACTIVIDAD 2.13
// ======================================================

export default function NotificationCard({

  notificacion,

  actionLabel,

  onAction,

  onMarkRead,

  onHide,

  processing = false,
  disabled = false,

  statusLabel = null,

  statusAvailable = false,

  ahora,

  style,

}) {

  if (!notificacion) {
    return null;
  }


  const noLeida =
    !notificacion.leida_en;


  const visual =
    getNotificationVisual(notificacion.tipo);


  const fecha =
    formatNotificationDate(
      notificacion.creada_en,
      ahora
    );


  const tieneAccion =

    Boolean(actionLabel) &&

    typeof onAction === 'function';


  const puedeMarcarLeida =

    noLeida &&

    typeof onMarkRead === 'function';


  const puedeOcultar =

    typeof onHide === 'function';


  const tieneAcciones =

    tieneAccion ||

    puedeMarcarLeida ||

    puedeOcultar;

    const accionesDeshabilitadas =
  processing || disabled;

  return (

    <View style={[styles.container, style]}>


      {/* ICONO DE CATEGORÍA */}

      <View

        accessible={false}

        importantForAccessibility="no-hide-descendants"

        style={[

          styles.iconContainer,

          {
            backgroundColor: visual.backgroundColor,
          },

        ]}

      >

        <AppIcon

          name={visual.icon}

          size={23}

          color={visual.color}

        />

      </View>


      {/* CONTENIDO */}

      <View style={styles.content}>


        {/* TÍTULO */}

        <View style={styles.titleRow}>

          <AppText

            variant="bodyMedium"

            color={colors.textStrong}

            style={[

              styles.title,

              noLeida && styles.unreadTitle,

            ]}

          >

            {notificacion.titulo || 'Notificación'}

          </AppText>


          {noLeida && (

            <View

              accessible

              accessibilityLabel="Notificación no leída"

              style={styles.unreadDot}

            />

          )}

        </View>


        {/* MENSAJE */}

        <AppText

          variant="secondary"

          color={colors.textSecondary}

          style={styles.message}

        >

          {notificacion.mensaje ||
            'Sin información adicional.'}

        </AppText>


        {/* FECHA */}

        <AppText

          variant="caption"

          color={colors.textSecondary}

          style={styles.date}

        >

          {fecha}

        </AppText>


        {/* ESTADO DE DISPONIBILIDAD */}

        {!!statusLabel && (

          <View style={[

            styles.statusBadge,

            statusAvailable

              ? styles.statusAvailable

              : styles.statusUnavailable,

          ]}>

            <AppIcon

              name={
                statusAvailable

                  ? 'checkmark-circle-outline'

                  : 'information-circle-outline'
              }

              size={15}

              color={
                statusAvailable

                  ? colors.primaryDark

                  : colors.textSecondary
              }

            />


            <AppText

              variant="caption"

              color={
                statusAvailable

                  ? colors.primaryDark

                  : colors.textSecondary
              }

              style={styles.statusText}

            >

              {statusLabel}

            </AppText>

          </View>

        )}


        {/* ACCIONES */}

        {tieneAcciones && (

          <View style={styles.actionsRow}>


            {/* NAVEGACIÓN */}

            <View style={styles.navigationContainer}>

              {tieneAccion && (

                <AnimatedPressable

                  onPress={() =>
                    onAction(notificacion)
                  }

                  disabled={accionesDeshabilitadas}

                  accessibilityRole="button"

                  accessibilityLabel={actionLabel}

                  accessibilityState={{
  disabled: accionesDeshabilitadas,
}}

                  style={styles.navigationButton}

                >

                  <AppText

                    variant="label"

                    color={colors.primary}

                    style={styles.navigationText}

                  >

                    {actionLabel}

                  </AppText>


                  <AppIcon

                    name="arrow-forward-outline"

                    size={17}

                    color={colors.primary}

                  />

                </AnimatedPressable>

              )}

            </View>


            {/* ACCIONES INDIVIDUALES */}

            {processing ? (

              <View style={styles.iconButton}>

                <ActivityIndicator

                  size="small"

                  color={colors.primary}

                />

              </View>

            ) : (

              <View style={styles.managementActions}>


                {/* MARCAR COMO LEÍDA */}

                {puedeMarcarLeida && (

                  <AnimatedPressable

                    onPress={() =>
                      onMarkRead(notificacion)
                    }

                    accessibilityRole="button"

                   accessibilityLabel="Marcar como leída"

disabled={accionesDeshabilitadas}

accessibilityState={{
  disabled: accionesDeshabilitadas,
}}

style={[
  styles.iconButton,
  accionesDeshabilitadas &&
    styles.iconButtonDisabled,
]}

                  >

                    <AppIcon

                      name="checkmark-done-outline"

                      size={23}

                      color={colors.primary}

                    />

                  </AnimatedPressable>

                )}


                {/* OCULTAR NOTIFICACIÓN */}

                {puedeOcultar && (

                  <AnimatedPressable

                    onPress={() =>
                      onHide(notificacion)
                    }

                    accessibilityRole="button"

                    accessibilityLabel="Eliminar notificación"

disabled={accionesDeshabilitadas}

accessibilityState={{
  disabled: accionesDeshabilitadas,
}}

style={[
  styles.iconButton,
  accionesDeshabilitadas &&
    styles.iconButtonDisabled,
]}

                   
                  >

                    <AppIcon

                      name="trash-outline"

                      size={21}

                      color={colors.textSecondary}

                    />

                  </AnimatedPressable>

                )}

              </View>

            )}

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

    width: '100%',

    flexDirection: 'row',

    alignItems: 'flex-start',

    backgroundColor: colors.surface,

    paddingVertical: spacing.md,

    paddingHorizontal: spacing.sm,

    borderBottomWidth: 1,

    borderBottomColor: colors.divider,

    gap: spacing.sm,

  },


  iconContainer: {

    width: 42,

    height: 42,

    borderRadius: radius.md,

    alignItems: 'center',

    justifyContent: 'center',

    flexShrink: 0,

  },


  content: {

    flex: 1,

    minWidth: 0,

    gap: spacing.xs,

  },


  titleRow: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.sm,

  },


  title: {

    flex: 1,

    minWidth: 0,

    fontSize: 15,

    lineHeight: 21,

    fontWeight: '500',

  },


  unreadTitle: {

    fontWeight: '700',

  },


  unreadDot: {

    width: 8,

    height: 8,

    borderRadius: 4,

    backgroundColor: colors.warning,

    flexShrink: 0,

  },


  message: {

    lineHeight: 20,

  },


  date: {

    marginTop: spacing.xxs,

  },


  statusBadge: {

    alignSelf: 'flex-start',

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.xxs,

    paddingHorizontal: spacing.xs,

    paddingVertical: spacing.xxs,

    borderRadius: radius.sm,

  },


  statusAvailable: {

    backgroundColor: colors.primarySoft,

  },


  statusUnavailable: {

    backgroundColor: colors.surfaceSecondary,

  },


  statusText: {

    fontWeight: '500',

  },


  actionsRow: {

    flexDirection: 'row',

    flexWrap: 'wrap',

    alignItems: 'center',

    gap: spacing.xs,

  },


  navigationContainer: {

    flexGrow: 1,

    flexShrink: 1,

    flexBasis: 140,

    minWidth: 0,

  },


  navigationButton: {

    minHeight: 44,

    alignSelf: 'flex-start',

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.xs,

  },


  navigationText: {

    fontWeight: '600',

    flexShrink: 1,

  },


  managementActions: {

    flexDirection: 'row',

    alignItems: 'center',

    marginLeft: 'auto',

  },


  iconButton: {

    width: 44,

    height: 44,

    alignItems: 'center',

    justifyContent: 'center',

    flexShrink: 0,

  },
  iconButtonDisabled: {

  opacity: 0.45,

},

});