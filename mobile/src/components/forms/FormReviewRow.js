import React from 'react';

import {
  View,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';

import AppText from '../ui/AppText';
import AppIcon from '../ui/AppIcon';

import {
  colors,
  spacing,
  radius,
} from '../../theme';


// ======================================================
// FILA REUTILIZABLE DE RESUMEN
// MEJORAS UI/UX - ACTIVIDAD 2.4
// ======================================================

export default function FormReviewRow({

  label,

  value,

  icon,

  emptyText = 'No indicado',

  vertical = false,

  divider = true,

  highlight = false,

  style,

}) {

  const { fontScale, width } =
    useWindowDimensions();


  const hasValue =

    value != null &&

    String(value).trim().length > 0;


  const visibleValue =

    hasValue

      ? String(value)

      : emptyText;


  const useVerticalLayout =

    vertical ||

    fontScale > 1.2 ||

    width < 340;


  return (

    <View

      style={[
        styles.container,
        divider && styles.divider,
        highlight && styles.highlight,
        style,
      ]}

    >

      {Boolean(icon) && (

        <View style={styles.iconContainer}>

          <AppIcon
            name={icon}
            size={20}
            color={colors.primary}
          />

        </View>

      )}


      <View

        style={[
          styles.content,
          useVerticalLayout &&
            styles.verticalContent,
        ]}

      >

        <AppText

          variant="caption"

          color={colors.textSecondary}

          style={[
            styles.label,
            useVerticalLayout &&
              styles.verticalLabel,
          ]}

        >

          {label}

        </AppText>


        <AppText

          variant="body"

          color={
            hasValue
              ? colors.textStrong
              : colors.textSecondary
          }

          align={
            useVerticalLayout
              ? 'left'
              : 'right'
          }

          style={[
            styles.value,
            !hasValue && styles.emptyValue,
            useVerticalLayout &&
              styles.verticalValue,
          ]}

        >

          {visibleValue}

        </AppText>

      </View>

    </View>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  container: {

    flexDirection: 'row',

    alignItems: 'flex-start',

    gap: spacing.sm,

    paddingVertical: spacing.sm,

  },

  divider: {

    borderBottomWidth: 1,

    borderBottomColor: colors.divider,

  },

  highlight: {

    backgroundColor: colors.primarySoft,

    borderRadius: radius.md,

    paddingHorizontal: spacing.sm,

  },

  iconContainer: {

    width: 34,

    height: 34,

    borderRadius: radius.md,

    backgroundColor: colors.primarySoft,

    alignItems: 'center',

    justifyContent: 'center',

    flexShrink: 0,

  },

  content: {

    flex: 1,

    minWidth: 0,

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'space-between',

    gap: spacing.sm,

    minHeight: 34,

  },

  verticalContent: {

    flexDirection: 'column',

    alignItems: 'flex-start',

    justifyContent: 'center',

    gap: spacing.xxs,

  },

  label: {

    flexShrink: 1,

    maxWidth: '46%',

    lineHeight: 18,

  },

  verticalLabel: {

    maxWidth: '100%',

  },

  value: {

    flex: 1,

    minWidth: 0,

    fontSize: 14,

    fontWeight: '600',

    lineHeight: 20,

  },

  verticalValue: {

    flex: 0,

    width: '100%',

  },

  emptyValue: {

    fontWeight: '400',

    fontStyle: 'italic',

  },

});