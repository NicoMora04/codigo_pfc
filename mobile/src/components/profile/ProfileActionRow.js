import React from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import AppText from '../ui/AppText';
import AppIcon from '../ui/AppIcon';

import AnimatedPressable
  from '../motion/AnimatedPressable';

import {
  colors,
  spacing,
  radius,
} from '../../theme';


// ======================================================
// ACCIÓN REUTILIZABLE DE PERFIL Y CONFIGURACIÓN
// ======================================================

export default function ProfileActionRow({

  icon,

  title,

  description,

  value,

  onPress,

  disabled = false,

  destructive = false,

showChevron = true,
expanded,
divider = true,
  iconColor,

  iconBackground,

  accessibilityLabel,

  style,

}) {

  const bloqueado =

    disabled ||

    typeof onPress !== 'function';


  const colorIcono = iconColor || (

    destructive

      ? colors.error

      : colors.primary

  );


  const fondoIcono = iconBackground || (

    destructive

      ? colors.errorSoft

      : colors.primarySoft

  );


  return (

    <AnimatedPressable

      onPress={onPress}

      disabled={bloqueado}

      scaleTo={0.985}

      accessibilityRole="button"

      accessibilityLabel={

        accessibilityLabel ||

        [title, value, description]
  .filter(item =>
    item != null &&
    String(item).trim() !== ''
  )
  .join('. ')

      }

      accessibilityState={{
  disabled: bloqueado,

  ...(typeof expanded === 'boolean'
    ? { expanded }
    : {}),
}}

      style={({ pressed }) => [

        styles.container,

        divider && styles.divider,

        pressed && styles.pressed,

        bloqueado && styles.disabled,

        style,

      ]}

    >

      {!!icon && (

        <View

          style={[

            styles.iconContainer,

            {
              backgroundColor: fondoIcono,
            },

          ]}

        >

          <AppIcon

            name={icon}

            size={21}

            color={colorIcono}

          />

        </View>

      )}


      <View style={styles.content}>

        <AppText

          variant="body"

          color={

            destructive

              ? colors.error

              : colors.textStrong

          }

          style={styles.title}

        >

          {title}

        </AppText>


        {!!description && (

          <AppText

            variant="caption"

            color={colors.textSecondary}

          >

            {description}

          </AppText>

        )}

      </View>


      {value != null && String(value) !== '' && (

        <AppText

          variant="caption"

          color={colors.textSecondary}

          style={styles.value}

        >

          {String(value)}

        </AppText>

      )}


      {showChevron && (

  <AppIcon

    name={
      expanded
        ? 'chevron-down-outline'
        : 'chevron-forward-outline'
    }

    size={18}

          color={

            destructive

              ? colors.error

              : colors.textSecondary

          }

        />

      )}

    </AnimatedPressable>

  );

}


const styles = StyleSheet.create({

  container: {

    width: '100%',

    minHeight: 68,

    flexDirection: 'row',

    alignItems: 'center',

    paddingVertical: spacing.sm,

    gap: spacing.sm,

    backgroundColor: colors.white,

  },

  divider: {

    borderBottomWidth: 1,

    borderBottomColor: colors.divider,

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

    gap: 4,

  },

  title: {

    fontWeight: '600',

  },

  value: {

    flexShrink: 1,

    maxWidth: '25%',

  },

  pressed: {

    backgroundColor: colors.primarySoft,

  },

  disabled: {

    opacity: 0.55,

  },

});