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
// DESCRIPCIÓN Y REQUISITOS DE LA OPORTUNIDAD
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

    <View

      style={[
        styles.container,
        style,
      ]}

    >

      {/* ============================================= */}
      {/* ENCABEZADO GENERAL */}
      {/* ============================================= */}

      <AppText

        variant="sectionTitle"

        color={colors.textStrong}

        accessibilityRole="header"

      >

        Sobre la oportunidad

      </AppText>


      {/* ============================================= */}
      {/* DESCRIPCIÓN */}
      {/* ============================================= */}

      <DetailSection

        title="Descripción"

        icon="document-text-outline"

      >

        <AppText

          variant="body"

          color={
            descripcionValida

              ? colors.text

              : colors.textSecondary
          }

          style={styles.descriptionText}

        >

          {descripcionValida ||

            'La organización no proporcionó una descripción adicional de esta oportunidad.'}

        </AppText>

      </DetailSection>


      {/* ============================================= */}
      {/* REQUISITOS */}
      {/* ============================================= */}

      <DetailSection

        title="Requisitos"

        icon="clipboard-outline"

      >

        {requisitosValidos ? (

          <AppText

            variant="body"

            color={colors.text}

            style={styles.descriptionText}

          >

            {requisitosValidos}

          </AppText>

        ) : (

          <View style={styles.emptyRequirements}>

            <AppIcon

              name="information-circle-outline"

              size={21}

              color={colors.textSecondary}

            />

            <AppText

              variant="secondary"

              color={colors.textSecondary}

              style={styles.emptyText}

            >

              La organización no especificó
              requisitos adicionales para participar.

            </AppText>

          </View>

        )}

      </DetailSection>

    </View>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  container: {

    width: '100%',

    gap: spacing.sm,

  },


  descriptionText: {

    lineHeight: 25,

  },


  emptyRequirements: {

    flexDirection: 'row',

    alignItems: 'flex-start',

    gap: spacing.xs,

    padding: spacing.sm,

    borderRadius: radius.sm,

    backgroundColor: colors.surfaceSecondary,

  },


  emptyText: {

    flex: 1,

    minWidth: 0,

  },

});