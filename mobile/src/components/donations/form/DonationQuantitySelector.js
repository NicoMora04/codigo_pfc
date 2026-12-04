import React, {
  useState,
} from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';


import FormInput from '../../forms/FormInput';
import FormChoiceChips from '../../forms/FormChoiceChips';

import AppText from '../../ui/AppText';

import {
  colors,
  spacing,
} from '../../../theme';

import {
  DONATION_LIMITS,
} from '../../../utils/donationFormValidation';


// ======================================================
// UNIDADES SUGERIDAS
// ======================================================

const OTRA_UNIDAD = '__OTRA_UNIDAD__';


const UNIDADES = [

  {
    value: 'unidades',
    label: 'Unidades',
  },

  {
    value: 'kg',
    label: 'Kg',
  },

  {
    value: 'litros',
    label: 'Litros',
  },

  {
    value: 'cajas',
    label: 'Cajas',
  },

  {
    value: 'bolsas',
    label: 'Bolsas',
  },

  {
    value: 'paquetes',
    label: 'Paquetes',
  },

  {
    value: 'pares',
    label: 'Pares',
  },

 {
  value: OTRA_UNIDAD,
  label: 'Otra',
},

];


const esUnidadSugerida = unidad =>

  UNIDADES.some(opcion =>

    opcion.value !== OTRA_UNIDAD &&

    opcion.value === unidad

  );


// ======================================================
// SELECTOR DE CANTIDAD Y UNIDAD
// ======================================================

export default function DonationQuantitySelector({

  cantidad = '',

  unidad = '',

  errorCantidad,

  errorUnidad,

  onCambiarCantidad,

  onCambiarUnidad,

  disabled = false,

  style,

}) {

  const [

    modoPersonalizado,

    setModoPersonalizado,

  ] = useState(

    Boolean(unidad) &&

    !esUnidadSugerida(unidad)

  );


  const mostrarUnidadPersonalizada =

    modoPersonalizado ||

    (

      Boolean(unidad) &&

      !esUnidadSugerida(unidad)

    );


  const opcionSeleccionada =

    mostrarUnidadPersonalizada

      ? OTRA_UNIDAD

      : unidad || null;


  // ====================================================
  // CAMBIAR UNIDAD DE MEDIDA
  // ====================================================

  const manejarUnidad = valor => {

    if (disabled) {

      return;

    }


    if (valor === OTRA_UNIDAD) {

      setModoPersonalizado(true);


      if (esUnidadSugerida(unidad)) {

        onCambiarUnidad?.('');

      }


      return;

    }


    setModoPersonalizado(false);

    onCambiarUnidad?.(valor);

  };


  return (

    <View style={[styles.container, style]}>

      {/* CANTIDAD */}

     <FormInput
  label="Cantidad"
  required
  placeholder="Ej. 5"
  keyboardType="decimal-pad"
  value={cantidad}
  onChangeText={onCambiarCantidad}
  error={errorCantidad}
  disabled={disabled}
  autoCorrect={false}
  clearable
/>


      {/* UNIDAD DE MEDIDA */}

      <View style={styles.unitSection}>

        <AppText

          variant="body"

          color={colors.textStrong}

          style={styles.label}

        >

          Unidad de medida

          <AppText color={colors.error}>

            {' *'}

          </AppText>

        </AppText>


        <FormChoiceChips

          options={UNIDADES}

          value={opcionSeleccionada}

          onChange={manejarUnidad}

          disabled={disabled}

        />


        {mostrarUnidadPersonalizada ? (

          <FormInput

            label="Otra unidad"

            required

            placeholder="Ej. juegos, metros, rollos"

            icon="create-outline"

            value={unidad}

            onChangeText={onCambiarUnidad}

            maxLength={DONATION_LIMITS.MAX_UNIDAD}

            showCounter

            error={errorUnidad}

            disabled={disabled}

          />

        ) : Boolean(errorUnidad) ? (

          <AppText

            variant="caption"

            color={colors.error}

            accessibilityLiveRegion="polite"

          >

            {errorUnidad}

          </AppText>

        ) : null}

      </View>

   </View>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  unitSection: {

    gap: spacing.sm,

  },


  label: {

    fontSize: 14,

    fontWeight: '600',

  },


  preview: {

    backgroundColor: colors.primarySoft,

    borderRadius: 12,

    padding: spacing.sm,

    gap: spacing.xxs,

  },


  previewValue: {

    fontWeight: '700',

  },
  container: {
  width: '100%',
  gap: spacing.md,
},

});