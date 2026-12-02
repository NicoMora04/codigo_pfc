import React, {
  useEffect,
  useRef,
} from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import BottomSheet
  from '../overlays/BottomSheet';

import AffinityBadge, {
  obtenerPorcentajeAfinidad,
} from '../cards/AffinityBadge';

import {
  AppText,
  AppIcon,
  AppButton,
} from '../ui';

import {
  colors,
  spacing,
  radius,
} from '../../theme';


export default function RecommendationReasonsSheet({

  oportunidad,

  onClose,

}) {

  // Conservar el último contenido durante
  // la animación de cierre.

  const ultimaOportunidad = useRef(null);

  useEffect(() => {

    if (oportunidad) {

      ultimaOportunidad.current =
        oportunidad;

    }

  }, [oportunidad]);


  const datos =
    oportunidad ||
    ultimaOportunidad.current;

const porcentajeAfinidad =
  obtenerPorcentajeAfinidad(
    datos?.puntaje
  );

const razones =

  Array.isArray(datos?.razones)

    ? datos.razones.filter(

        razon =>

          typeof razon === 'string' &&

          razon.trim() !== ''

      )

    : [];


  return (

    <BottomSheet

      visible={Boolean(oportunidad)}

      onClose={onClose}

      title="¿Por qué te la recomendamos?"

      footer={

        <AppButton

          title="Entendido"

          fullWidth

          onPress={onClose}

        />

      }

    >

      {/* INFORMACIÓN DE LA OPORTUNIDAD */}

      <View style={styles.summary}>

        <AppText

          variant="subtitle"

          color={colors.primaryDark}

        >

          {datos?.titulo}

        </AppText>

        {!!datos?.organizacion && (

          <AppText

            variant="secondary"

            color={colors.textSecondary}

          >

            {datos.organizacion}

          </AppText>

        )}

        <View style={styles.affinityRow}>

          <AffinityBadge

            puntaje={datos?.puntaje}

          />

          {porcentajeAfinidad !== null && (

              <AppText

                variant="caption"

                color={colors.primaryDark}

              >

                de afinidad con tu perfil

              </AppText>

            )}

        </View>

      </View>


      {/* RAZONES REALES DE LA RECOMENDACIÓN */}

      <AppText

        variant="cardTitle"

        style={styles.reasonsTitle}

      >

        Factores considerados

      </AppText>


      <View style={styles.reasons}>

        {razones.map((razon, index) => (

          <View

            key={String(index)}

            style={styles.reasonRow}

          >

            <View style={styles.reasonIcon}>

              <AppIcon

                name="checkmark"

                size={18}

                color={colors.success}

              />

            </View>

            <AppText

              variant="body"

              style={styles.reasonText}

            >

              {razon}

            </AppText>

          </View>

        ))}

      </View>


      {/* ACLARACIÓN */}

      <View style={styles.infoContainer}>

        <AppIcon

          name="information-circle-outline"

          size={20}

          color={colors.textSecondary}

        />

        <AppText

          variant="caption"

          color={colors.textSecondary}

          style={styles.infoText}

        >

           La afinidad es un puntaje orientativo calculado
  por el sistema. Las recomendaciones pueden
  cambiar según tus intereses, participación,
  ubicación y oportunidades disponibles.

        </AppText>

      </View>

    </BottomSheet>

  );

}


const styles = StyleSheet.create({

  summary: {

    backgroundColor: colors.primarySoft,

    padding: spacing.md,

    borderRadius: radius.lg,

    gap: spacing.xs,

  },

  affinityRow: {

    flexDirection: 'row',

    alignItems: 'center',

    flexWrap: 'wrap',

    gap: spacing.xs,

    marginTop: spacing.xs,

  },

  reasonsTitle: {

    marginTop: spacing.xl,

    marginBottom: spacing.md,

  },

  reasons: {

    gap: spacing.md,

  },

  reasonRow: {

    flexDirection: 'row',

    alignItems: 'flex-start',

    gap: spacing.sm,

  },

  reasonIcon: {

    width: 32,

    height: 32,

    borderRadius: radius.full,

    backgroundColor: colors.successSoft,

    alignItems: 'center',

    justifyContent: 'center',

  },

  reasonText: {

    flex: 1,

    paddingTop: spacing.xxs,

  },

  infoContainer: {

    flexDirection: 'row',

    alignItems: 'flex-start',

    backgroundColor: colors.surfaceSecondary,

    borderRadius: radius.md,

    padding: spacing.sm,

    gap: spacing.xs,

    marginTop: spacing.xl,

  },

  infoText: {

    flex: 1,

  },

});