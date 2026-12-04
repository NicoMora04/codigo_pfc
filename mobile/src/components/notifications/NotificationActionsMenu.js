import React from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import {
  AppText,
  AppIcon,
} from '../ui';

import BottomSheet
  from '../overlays/BottomSheet';

import AnimatedPressable
  from '../motion/AnimatedPressable';

import {
  colors,
  spacing,
  radius,
} from '../../theme';


// ======================================================
// OPCIÓN INDIVIDUAL DEL MENÚ
// ======================================================

function MenuAction({

  action,

  divider = true,

  disabled = false,

  onPress,

}) {

  const colorAccion =

    action.destructive

      ? colors.error

      : colors.primary;


  const fondoIcono =

    action.destructive

      ? colors.errorSoft

      : colors.primarySoft;


  const estaDeshabilitada =

    disabled ||

    Boolean(action.disabled);


  return (

    <AnimatedPressable

      onPress={onPress}

      disabled={estaDeshabilitada}

      accessibilityRole="button"

      accessibilityLabel={action.label}

      accessibilityState={{
        disabled: estaDeshabilitada,
      }}

      style={[

        styles.actionRow,

        divider &&
          styles.actionDivider,

        estaDeshabilitada &&
          styles.actionDisabled,

      ]}

    >

      {/* ICONO */}

      <View style={[

        styles.iconContainer,

        {
          backgroundColor: fondoIcono,
        },

      ]}>

        <AppIcon

          name={
            action.icon ||
            'notifications-outline'
          }

          size={22}

          color={colorAccion}

        />

      </View>


      {/* TEXTO */}

      <View style={styles.actionContent}>

        <AppText

          variant="bodyMedium"

          color={
            action.destructive

              ? colors.error

              : colors.textStrong
          }

        >

          {action.label}

        </AppText>


        {!!action.description && (

          <AppText

            variant="caption"

            color={colors.textSecondary}

          >

            {action.description}

          </AppText>

        )}

      </View>


      {/* INDICADOR */}

      <AppIcon

        name="chevron-forward-outline"

        size={17}

        color={colors.textSecondary}

      />

    </AnimatedPressable>

  );

}


// ======================================================
// MENÚ REUTILIZABLE DE NOTIFICACIONES
// MEJORAS UI/UX - ACTIVIDAD 2.13
// ======================================================

export default function NotificationActionsMenu({

  visible = false,

  title = 'Gestionar notificaciones',

  actions = [],

  onClose,

  onSelectAction,

  processing = false,

}) {

  const opciones =

    Array.isArray(actions)

      ? actions.filter(Boolean)

      : [];


  return (

    <BottomSheet

      visible={visible}

      title={title}

      onClose={onClose}

      closeDisabled={processing}

      dismissOnBackdrop={!processing}

    >

      <View style={styles.container}>

        {opciones.map((accion, index) => (

          <MenuAction

            key={accion.id}

            action={accion}

            divider={
              index < opciones.length - 1
            }

            disabled={processing}

            onPress={() =>

              onSelectAction?.(accion.id)

            }

          />

        ))}

      </View>

    </BottomSheet>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  container: {

    width: '100%',

  },


  actionRow: {

    flexDirection: 'row',

    alignItems: 'center',

    minHeight: 60,

    paddingVertical: spacing.sm,

    gap: spacing.sm,

  },


  actionDivider: {

    borderBottomWidth: 1,

    borderBottomColor: colors.divider,

  },


  iconContainer: {

    width: 44,

    height: 44,

    borderRadius: radius.md,

    alignItems: 'center',

    justifyContent: 'center',

    flexShrink: 0,

  },


  actionContent: {

    flex: 1,

    minWidth: 0,

    gap: spacing.xxs,

  },


  actionDisabled: {

    opacity: 0.45,

  },

});