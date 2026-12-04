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


// ======================================================
// FILA REUTILIZABLE DE INFORMACIÓN
// ======================================================

export default function ProfileInfoRow({

  icon,

  label,

  value,

  fallback = 'No registrado',

  description,

  iconColor = colors.primary,

  iconBackground = colors.primarySoft,

  divider = true,

  rightContent,

  style,

}) {

  const tieneValor =

    value != null &&

    String(value).trim() !== '';


  return (

    <View

      style={[

        styles.container,

        divider && styles.divider,

        style,

      ]}

    >

      {!!icon && (

        <View

          style={[

            styles.iconContainer,

            {
              backgroundColor: iconBackground,
            },

          ]}

        >

          <AppIcon

            name={icon}

            color={iconColor}

            size={20}

          />

        </View>

      )}


      <View style={styles.content}>

        <AppText

          variant="caption"

          color={colors.textSecondary}

        >

          {label}

        </AppText>


        <AppText

          variant="body"

          color={

            tieneValor

              ? colors.textStrong

              : colors.textSecondary

          }

          selectable={tieneValor}

          style={styles.value}

        >

          {tieneValor ? String(value) : fallback}

        </AppText>


        {!!description && (

          <AppText

            variant="caption"

            color={colors.textSecondary}

            style={styles.description}

          >

            {description}

          </AppText>

        )}

      </View>


      {rightContent != null && (

        <View style={styles.rightContent}>

          {rightContent}

        </View>

      )}

    </View>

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

    gap: 3,

  },

  value: {

    fontWeight: '500',

  },

  description: {

    marginTop: spacing.xxs,

  },

  rightContent: {

    flexShrink: 0,

  },

});