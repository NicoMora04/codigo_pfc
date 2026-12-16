import React, {
  useState,
} from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import AppText from '../../ui/AppText';
import AppIcon from '../../ui/AppIcon';

import FormSection from '../../forms/FormSection';
import FormInput from '../../forms/FormInput';
import FormChoiceChips from '../../forms/FormChoiceChips';
import DonationImageSection from './DonationImageSection';

import DonationCategorySelector
  from './DonationCategorySelector';

import DonationQuantitySelector
  from './DonationQuantitySelector';

import {
  colors,
  spacing,
  radius,
} from '../../../theme';

import {
  DONATION_LIMITS,
} from '../../../utils/donationFormValidation';


// ======================================================
// CONDICIONES SUGERIDAS
// ======================================================

const OTRA_CONDICION = '__OTRA_CONDICION__';


const CONDICIONES = [

  {
    value: 'Nuevo',
    label: 'Nuevo',
  },

  {
    value: 'Usado',
    label: 'Usado',
  },

  {
    value: OTRA_CONDICION,
    label: 'Otra condición',
  },

];


const esCondicionSugerida = condicion =>

  CONDICIONES.some(opcion =>

    opcion.value !== OTRA_CONDICION &&

    opcion.value === condicion

  );


// ======================================================
// ETAPA 1 - TU APORTE
// MEJORAS UI/UX - ACTIVIDAD 2.4
// ======================================================

export default function DonationContributionStep({

  formulario,

  datos = {},

  errores = {},

  categorias = [],

  onCambiarCampo,

  onSeleccionarCategoria,

  disabled = false,

  style,

}) {

  const [

    condicionPersonalizada,

    setCondicionPersonalizada,

  ] = useState(

    Boolean(datos.condicionBien) &&

    !esCondicionSugerida(datos.condicionBien)

  );


  const mostrarCondicionPersonalizada =

    condicionPersonalizada ||

    (

      Boolean(datos.condicionBien) &&

      !esCondicionSugerida(datos.condicionBien)

    );


  const condicionSeleccionada =

    mostrarCondicionPersonalizada

      ? OTRA_CONDICION

      : datos.condicionBien || null;


  // ====================================================
  // ACTUALIZAR CAMPO DEL FORMULARIO
  // ====================================================

  const actualizar = (campo, valor) => {

    if (disabled) {

      return;

    }


    onCambiarCampo?.(

      campo,

      valor

    );

  };


  // ====================================================
  // CAMBIAR CONDICIÓN DEL BIEN
  // ====================================================

  const manejarCondicion = valor => {

    if (disabled) {

      return;

    }


    if (valor === OTRA_CONDICION) {

      setCondicionPersonalizada(true);


      if (

        esCondicionSugerida(

          datos.condicionBien

        )

      ) {

        actualizar(

          'condicionBien',

          ''

        );

      }


      return;

    }


    setCondicionPersonalizada(false);


    actualizar(

      'condicionBien',

      valor

    );

  };


  // ====================================================
  // PRESENTACIÓN
  // ====================================================

  return (

    <View style={[styles.container, style]}>


      {/* ================================================
          PRESENTACIÓN DE LA ETAPA
      ================================================ */}
            <View style={styles.stepHeader}>

              <AppText
                variant="title"
                color={colors.textStrong}
                accessibilityRole="header"
                style={styles.stepTitle}
              >
                ¿Qué querés donar?
              </AppText>

            </View>
      {/* ERROR DE ORGANIZACIÓN */}

      {Boolean(errores.organizacion) && (

        <View

          style={styles.organizationError}

          accessibilityLiveRegion="polite"

        >

          <AppIcon

            name="alert-circle-outline"

            size={22}

            color={colors.error}

          />


          <AppText

            variant="secondary"

            color={colors.error}

            style={styles.errorText}

          >

            {errores.organizacion}

          </AppText>

        </View>

      )}


      {/* ================================================
          CATEGORÍA DE DONACIÓN
      ================================================ */}
<FormSection
  titulo="Categoría"
  obligatorio
  error={errores.idCategoria}
>
  <DonationCategorySelector
    categorias={categorias}
    categoriaSeleccionada={datos.idCategoria}
    onSeleccionar={onSeleccionarCategoria}
    disabled={disabled}
  />
</FormSection>


   {/* ==================================================
    DETALLES DEL APORTE
================================================== */}

<FormSection
  titulo="Detalles del aporte"
>

 <FormInput
  label="Descripción"
  required
  placeholder="Describí los bienes que querés donar..."
  value={datos.descripcion}
  onChangeText={texto =>
    actualizar('descripcion', texto)
  }
  multiline
  minHeight={88}
  error={errores.descripcion}
  disabled={disabled}
/>

  <DonationQuantitySelector
    cantidad={datos.cantidad}
    unidad={datos.unidad}
    errorCantidad={errores.cantidad}
    errorUnidad={errores.unidad}
    onCambiarCantidad={valor =>
      actualizar('cantidad', valor)
    }
    onCambiarUnidad={valor =>
      actualizar('unidad', valor)
    }
    disabled={disabled}
  />

</FormSection>

      {/* ================================================
          CONDICIÓN DEL BIEN
      ================================================ */}

      <FormSection
  titulo="Condición del bien"
  obligatorio
>

        <FormChoiceChips

          options={CONDICIONES}

          value={condicionSeleccionada}

          onChange={manejarCondicion}

          disabled={disabled}

        />


        {mostrarCondicionPersonalizada ? (

          <FormInput

            label="Otra condición"

            required

            placeholder="Describí el estado de los bienes"

            value={datos.condicionBien}

            onChangeText={texto =>

              actualizar(

                'condicionBien',

                texto

              )

            }

            maxLength={DONATION_LIMITS.MAX_CONDICION}

            showCounter

            error={errores.condicionBien}

            disabled={disabled}

          />

        ) : Boolean(errores.condicionBien) ? (

          <AppText

            variant="caption"

            color={colors.error}

            accessibilityLiveRegion="polite"

          >

            {errores.condicionBien}

          </AppText>

        ) : null}


      </FormSection>

      <DonationImageSection formulario={formulario} disabled={disabled} />

    </View>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  container: {
  width: '100%',
  gap: spacing.xs,
},


stepHeader: {
  paddingTop: spacing.xs,
  paddingBottom: 0,
},

stepTitle: {
  fontSize: 22,
  lineHeight: 28,
  fontWeight: '700',
},


  stepBadge: {

    flexDirection: 'row',

    alignItems: 'center',

    alignSelf: 'flex-start',

    gap: spacing.xxs,

    paddingHorizontal: spacing.sm,

    paddingVertical: spacing.xxs,

    backgroundColor: colors.primarySoft,

    borderRadius: radius.full,

  },


  stepBadgeText: {

    fontSize: 10,

    fontWeight: '700',

    letterSpacing: 0.6,

  },


  // ERRORES

  organizationError: {

    flexDirection: 'row',

    alignItems: 'flex-start',

    gap: spacing.sm,

    backgroundColor: colors.errorSoft,

    borderRadius: radius.lg,

    padding: spacing.md,

  },


  errorText: {

    flex: 1,

  },


  // CONSEJOS

  tip: {

    flexDirection: 'row',

    alignItems: 'flex-start',

    gap: spacing.xs,

    backgroundColor: colors.primarySoft,

    padding: spacing.sm,

    borderRadius: radius.md,

  },


  tipText: {

    flex: 1,

    lineHeight: 18,

  },


  // PRÓXIMA ETAPA

  nextStepNotice: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.sm,

    backgroundColor: colors.surfaceSecondary,

    borderRadius: radius.lg,

    padding: spacing.md,

  },


  nextStepIcon: {

    width: 42,

    height: 42,

    backgroundColor: colors.surface,

    borderRadius: radius.md,

    alignItems: 'center',

    justifyContent: 'center',

    flexShrink: 0,

  },


  nextStepContent: {

    flex: 1,

    minWidth: 0,

    gap: spacing.xxs,

  },


  nextStepDescription: {

    lineHeight: 18,

  },

});
