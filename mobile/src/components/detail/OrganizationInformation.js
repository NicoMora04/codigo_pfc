import React from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import {
  AppText,
  AppIcon,
} from '../ui';

import ExpandableText
  from '../ui/ExpandableText';

import {
  colors,
  spacing,
  radius,
} from '../../theme';


// ======================================================
// INFORMACIÓN INSTITUCIONAL
// ======================================================

export default function OrganizationInformation({

  descripcion,

  style,

}) {

  const texto =

    typeof descripcion === 'string'

      ? descripcion.trim()

      : '';


  return (

    <View style={[styles.container, style]}>

      {/* ENCABEZADO */}

      <View style={styles.header}>

        <View style={styles.headerIcon}>

          <AppIcon

            name="information-circle-outline"

            size={25}

            color={colors.primary}

          />

        </View>

        <View style={styles.headerText}>

          <AppText

            variant="subtitle"

            color={colors.textStrong}

            accessibilityRole="header"

          >

            Sobre la organización

          </AppText>

          <AppText

            variant="secondary"

            color={colors.textSecondary}

          >

            Conocé su propósito y quiénes son.

          </AppText>

        </View>

      </View>


      {/* DESCRIPCIÓN INSTITUCIONAL */}

      {texto ? (

        <ExpandableText

          text={texto}

          maxLines={4}

          textStyle={styles.description}

          accessibilityName="Descripción institucional"

        />

      ) : (

        <View style={styles.emptyContainer}>

          <AppIcon

            name="document-text-outline"

            size={23}

            color={colors.textSecondary}

          />

          <AppText

            variant="secondary"

            color={colors.textSecondary}

            style={styles.emptyText}

          >

            Esta organización todavía no publicó
            una descripción institucional.

          </AppText>

        </View>

      )}

    </View>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  container: {

    width: '100%',

    gap: spacing.md,

    borderBottomWidth: 1,

    borderBottomColor: colors.divider,

    paddingBottom: spacing.lg,

  },

  header: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.sm,

  },

  headerIcon: {

    width: 48,

    height: 48,

    borderRadius: radius.md,

    backgroundColor: colors.primarySoft,

    alignItems: 'center',

    justifyContent: 'center',

    flexShrink: 0,

  },

  headerText: {

    flex: 1,

    minWidth: 0,

    gap: spacing.xxs,

  },

  description: {

    lineHeight: 25,

  },

  emptyContainer: {

    flexDirection: 'row',

    alignItems: 'center',

    backgroundColor: colors.surfaceSecondary,

    borderRadius: radius.md,

    padding: spacing.md,

    gap: spacing.sm,

  },

  emptyText: {

    flex: 1,

    minWidth: 0,

  },

});