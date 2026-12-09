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

import {
  tieneCoordenadasValidas,
  esUbicacionAproximada,
  formatearRadioAproximado,
} from '../map/mapLocationUtils';


// ======================================================
// VALIDAR INFORMACIÓN TEXTUAL
// ======================================================

function obtenerTextoValido(valor) {

  return typeof valor === 'string'

    ? valor.trim()

    : '';

}


// ======================================================
// UBICACIÓN DE LA OPORTUNIDAD
// ======================================================

export default function OpportunityLocation({

  oportunidad,

  children,

  style,

}) {

  if (!oportunidad) {

    return null;

  }


  // ====================================================
  // INFORMACIÓN GEOGRÁFICA
  // ====================================================

  const esAproximada =

    oportunidad.tipo_ubicacion === 'RADIO' ||

    esUbicacionAproximada(oportunidad);


  const tieneCoordenadas =

    tieneCoordenadasValidas(oportunidad);


  const direccion =

    obtenerTextoValido(
      oportunidad.direccion
    );


  const localidad =

    obtenerTextoValido(
      oportunidad.localidad
    );


  const provincia =

    obtenerTextoValido(
      oportunidad.provincia
    );


  const localidadProvincia = [

    localidad,

    provincia,

  ]
    .filter(Boolean)
    .join(', ');


  const radioKm = Number(
    oportunidad.radio_km
  );


  const tieneRadio =

    Number.isFinite(radioKm) &&

    radioKm > 0;


  // ====================================================
  // RENDER
  // ====================================================

  return (

    <View

      style={[
        styles.container,
        style,
      ]}

    >

      <AppText

        variant="sectionTitle"

        color={colors.textStrong}

        accessibilityRole="header"

      >

        ¿Dónde se realiza?

      </AppText>


      <DetailSection

        title="Ubicación"

        icon="location-outline"

      >

        

        {/* DIRECCIÓN DE REFERENCIA */}

{!!direccion && (

  <AppText
    variant="bodyMedium"
    color={colors.textStrong}
  >
    {direccion}
  </AppText>

)}


        {/* LOCALIDAD Y PROVINCIA */}

        {!!localidadProvincia && (

          <AppText

            variant="body"

            color={colors.textSecondary}

          >

            {localidadProvincia}

          </AppText>

        )}


        {/* UBICACIÓN SIN DIRECCIÓN INFORMADA */}

        {!localidadProvincia && !direccion && (

          <AppText

            variant="secondary"

            color={colors.textSecondary}

          >

            {tieneCoordenadas

              ? 'Consultá la ubicación en el mapa.'

              : 'No se informó una dirección para esta oportunidad.'}

          </AppText>

        )}


        {/* INFORMACIÓN DE UBICACIÓN APROXIMADA */}

        {esAproximada && (

          <View style={styles.approximateCard}>

            <View style={styles.approximateHeader}>

              <AppIcon

                name="information-circle-outline"

                size={22}

                color={colors.warning}

              />

              <AppText

                variant="bodyMedium"

                color={colors.warning}

                style={styles.approximateTitle}

              >

                Ubicación aproximada

              </AppText>

            </View>


            {tieneRadio && (

              <AppText

                variant="secondary"

                color={colors.warning}

              >

                Radio de referencia:{' '}

                {formatearRadioAproximado(oportunidad)} 

              </AppText>

            )}


            <AppText

              variant="secondary"

              color={colors.textSecondary}

            >

              La direccion es aproximada, no necesariamente
              es el punto exacto de la actividad.

            </AppText>

          </View>

        )}

        {children}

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


  approximateCard: {

    padding: spacing.sm,

    borderRadius: radius.md,

    backgroundColor: colors.warningSoft,

    gap: spacing.xs,

    marginTop: spacing.xxs,

  },


  approximateHeader: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.xs,

  },


  approximateTitle: {

    flex: 1,

    minWidth: 0,

  },

});