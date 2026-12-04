import React from 'react';

import {

  View,

  StyleSheet,

} from 'react-native';

import AppText from '../../ui/AppText';
import AppIcon from '../../ui/AppIcon';

import FormSection
  from '../../forms/FormSection';

import FormDateSelector
  from '../../forms/FormDateSelector';

import FormImagePicker
  from '../../forms/FormImagePicker';

import DonationLocationSelector
  from './DonationLocationSelector';

import {

  colors,

  spacing,

  radius,

} from '../../../theme';

import {

  obtenerInicioDia,

} from '../../../utils/donationFormValidation';


// ======================================================
// ETAPA 2 - DISPONIBILIDAD
// MEJORAS UI/UX - ACTIVIDAD 2.4
// ======================================================

export default function DonationAvailabilityStep({

  formulario,

  disabled = false,

  style,

}) {

  if (!formulario) {

    return null;

  }


  const {

    datos = {},

    errores = {},

    informacionImagen,

  } = formulario;


  const controlesDeshabilitados =

    disabled ||

    formulario.bloqueado ||

    formulario.registroPendienteConfirmacion;


  const errorImagen =

    formulario.errorSeleccionImagen ||

    errores.imagenSeleccionada ||

    null;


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
    Coordinemos tu aporte
  </AppText>

</View>

      {/* ================================================
          FECHA DE DISPONIBILIDAD
      ================================================ */}

   <FormSection
  titulo="Fecha de disponibilidad"
  descripcion="Indicá desde qué día estarán disponibles los bienes para su entrega."
  obligatorio
>

  <FormDateSelector
    value={datos.disponibleDesde}
    minimumDate={obtenerInicioDia(new Date())}
    showQuickOptions
    selectedLabel="Disponible desde"
    placeholder="Seleccionar fecha"
    onChange={fecha => {
      formulario.actualizarCampo(
        'disponibleDesde',
        fecha
      );
    }}
    error={errores.disponibleDesde}
    disabled={controlesDeshabilitados}
  />

</FormSection>

      {/* ================================================
          UBICACIÓN OPCIONAL
      ================================================ */}

     <FormSection
  titulo="Ubicación"
  descripcion="Indicá dónde se encuentran los bienes para facilitar la coordinación de la entrega."
  opcional
>
        <DonationLocationSelector

          modoUbicacion={

            datos.modoUbicacion

          }

          tieneUbicacion={

            formulario.tieneUbicacion

          }

          descripcionUbicacion={

            formulario.descripcionUbicacion

          }

          busquedaUbicacion={

            datos.busquedaUbicacion

          }

          resultadosUbicacion={

            formulario.resultadosUbicacion

          }

          buscandoUbicacion={

            formulario.buscandoUbicacion

          }

          obteniendoUbicacion={

            formulario.obteniendoUbicacion

          }

          sinResultadosUbicacion={

            formulario.sinResultadosUbicacion

          }

          errorBusquedaUbicacion={

            formulario.errorBusquedaUbicacion

          }

          errorUbicacionGPS={

            formulario.errorUbicacionGPS

          }

          error={errores.ubicacion}

          onActivarManual={

            formulario.activarUbicacionManual

          }

          onCambiarBusqueda={

            formulario.actualizarBusquedaUbicacion

          }

          onSeleccionarResultado={

            formulario.seleccionarUbicacionManual

          }

          onObtenerGPS={

            formulario.obtenerUbicacionActual

          }

          onReintentarBusqueda={

            formulario.reintentarBusquedaUbicacion

          }

          onQuitarUbicacion={

            formulario.quitarUbicacion

          }

          disabled={controlesDeshabilitados}

        />

      </FormSection>


      {/* ================================================
          IMAGEN OPCIONAL
      ================================================ */}

    <FormSection
  titulo="Imagen de referencia"
  descripcion="Adjuntá una fotografía para que la organización pueda conocer mejor tu aporte."
  opcional
  separadorInferior={false}
>

        <FormImagePicker

          imageUri={

            datos.imagenSeleccionada?.uri ||

            null

          }

          fileName={

            informacionImagen?.nombre

          }

          fileSizeLabel={

            informacionImagen?.tamanioVisible

          }

          fileFormat={

            informacionImagen?.formato

          }

          imageDimensions={

            informacionImagen?.dimensiones

          }

          loading={

            formulario.seleccionandoImagen

          }

          disabled={controlesDeshabilitados}

          error={errorImagen}

          onSelect={

            formulario.seleccionarImagen

          }

          onRemove={

            formulario.quitarImagen

          }

          onDismissError={

            formulario.limpiarErrorSeleccionImagen

          }

          variant="attachment"
          title="Agregar fotografía"

          description=""

          formatsLabel="JPG, PNG o WEBP"

          maxSizeLabel="Hasta 5 MB"

          selectLabel="Seleccionar imagen"

          helperText="Podés continuar sin adjuntar una fotografía."

          aspectRatio={16 / 10}

        />

      </FormSection>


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

});