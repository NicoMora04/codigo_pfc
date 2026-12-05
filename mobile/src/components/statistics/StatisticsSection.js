import React from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import AppText from '../ui/AppText';
import AppIcon from '../ui/AppIcon';
import InfoPopover from '../ui/InfoPopover';

import {
  colors,
  spacing,
  radius,
} from '../../theme';


// ======================================================
// CONTENEDOR REUTILIZABLE DE ESTADÍSTICAS
// MEJORAS UI/UX - ACTIVIDAD 4.11
// ======================================================

export default function StatisticsSection({

  title,

  description,

  information,

  icon,

  children,

  headerAction,

  showDivider = false,

  style,

  contentStyle,

}) {

  const hasInformation =
    typeof information === 'string' &&
    information.trim().length > 0;

  return (

    <View
      style={[
        styles.container,
        showDivider && styles.divider,
        style,
      ]}
    >

      {/* ENCABEZADO */}

      <View style={styles.header}>

        {!!icon && (

          <View style={styles.iconContainer}>

            <AppIcon
              name={icon}
              size={20}
              color={colors.primary}
            />

          </View>

        )}

        <View style={styles.headerContent}>

          <AppText
            variant="sectionTitle"
            color={colors.textStrong}
            accessibilityRole="header"
            style={styles.title}
          >

            {title}

          </AppText>

          {!!description && (

            <AppText
              variant="secondary"
              color={colors.textSecondary}
              style={styles.description}
            >

              {description}

            </AppText>

          )}

        </View>

        {hasInformation && (

          <InfoPopover

            title={title}

            description={information}

            iconSize={20}

            iconColor={colors.textSecondary}

          />

        )}

        {headerAction}

      </View>

      {/* CONTENIDO */}

      <View
        style={[
          styles.content,
          contentStyle,
        ]}
      >

        {children}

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

    paddingVertical: spacing.md,

    gap: spacing.sm,

  },

  divider: {

    borderBottomWidth: 1,

    borderBottomColor: colors.divider,

  },

  header: {

    flexDirection: 'row',

    alignItems: 'flex-start',

    gap: spacing.sm,

  },

  iconContainer: {

    width: 40,

    height: 40,

    borderRadius: radius.md,

    backgroundColor: colors.primarySoft,

    alignItems: 'center',

    justifyContent: 'center',

  },

  headerContent: {

    flex: 1,

    minWidth: 0,

    paddingTop: 2,

    gap: 4,

  },

 title: {

  fontSize: 18,

  lineHeight: 24,

},

  description: {

    fontSize: 13,

    lineHeight: 19,

  },

  content: {

    width: '100%',

    gap: spacing.sm,

  },

});