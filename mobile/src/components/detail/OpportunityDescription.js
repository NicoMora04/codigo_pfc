import React from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import {
  AppText,
  AppIcon,
} from '../ui';

import DetailSection
  from './DetailSection';

import ExpandableText
  from '../ui/ExpandableText';

import {
  colors,
  spacing,
  radius,
} from '../../theme';


// ======================================================
// VALIDAR CONTENIDO TEXTUAL
// ======================================================

function obtenerTextoValido(valor) {

  if (typeof valor !== 'string') {

    return null;

  }

  const texto = valor.trim();

  return texto.length > 0

    ? texto

    : null;

}


// ======================================================
// DESCRIPCIÓN Y REQUISITOS
// ======================================================

export default function OpportunityDescription({

  descripcion,

  requisitos,

  style,

}) {

  const descripcionValida =
    obtenerTextoValido(descripcion);

  const requisitosValidos =
    obtenerTextoValido(requisitos);


  return (

    <DetailSection

      title="Sobre la oportunidad"

      icon="document-text-outline"

      style={style}

      contentStyle={styles.content}

    >

      {/* DESCRIPCIÓN */}

      <View style={styles.block}>

        <AppText

          variant="bodyMedium"

          color={colors.textStrong}

          style={styles.blockTitle}

          accessibilityRole="header"

        >

          Descripción

        </AppText>

        {descripcionValida ? (

          <ExpandableText

            text={descripcionValida}

            maxLines={4}

            textStyle={styles.descriptionText}

            accessibilityName="Descripción de la oportunidad"

          />

        ) : (

          <AppText

            variant="body"

            color={colors.textSecondary}

            style={styles.descriptionText}

          >

            La organización no proporcionó
            una descripción adicional de esta oportunidad.

          </AppText>

        )}

      </View>


      {/* SEPARADOR */}

      <View style={styles.divider} />


      {/* REQUISITOS */}

      <View style={styles.block}>

        <View style={styles.sectionHeader}>

          <AppIcon

            name="clipboard-outline"

            size={20}

            color={colors.primary}

          />

          <AppText

            variant="bodyMedium"

            color={colors.textStrong}

            accessibilityRole="header"

            style={[

              styles.blockTitle,

              styles.flexText,

            ]}

          >

            Requisitos

          </AppText>

        </View>


        {requisitosValidos ? (

          <ExpandableText

            text={requisitosValidos}

            maxLines={4}

            textStyle={styles.descriptionText}

            accessibilityName="Requisitos de la oportunidad"

          />

        ) : (

          <View style={styles.emptyRequirements}>

            <AppIcon

              name="information-circle-outline"

              size={19}

              color={colors.textSecondary}

            />

            <AppText

              variant="secondary"

              color={colors.textSecondary}

              style={styles.flexText}

            >

              La organización no especificó
              requisitos adicionales para participar.

            </AppText>

          </View>

        )}

      </View>

    </DetailSection>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  content: {

    gap: spacing.sm,

  },

  block: {

    gap: spacing.xs,

  },

  blockTitle: {

    fontWeight: '600',

  },

  descriptionText: {

    lineHeight: 24,

  },

  divider: {

    height: 1,

    width: '100%',

    backgroundColor: colors.divider,

  },

  sectionHeader: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.xs,

  },

  emptyRequirements: {

    flexDirection: 'row',

    alignItems: 'flex-start',

    gap: spacing.xs,

    padding: spacing.xs,

    borderRadius: radius.sm,

    backgroundColor: colors.surfaceSecondary,

  },

  flexText: {

    flex: 1,

    minWidth: 0,

  },

});