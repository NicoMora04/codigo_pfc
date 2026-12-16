import React from 'react';
import FormSection from '../../forms/FormSection';
import FormImagePicker from '../../forms/FormImagePicker';

export default function DonationImageSection({ formulario, disabled }) {
  if (!formulario) return null;
  const { datos, errores, informacionImagen } = formulario;
  return (
    <FormSection titulo="Imagen de referencia"
      descripcion="Adjuntá una fotografía para que la organización pueda conocer mejor tu aporte."
      opcional separadorInferior={false}>
      <FormImagePicker
        imageUri={datos?.imagenSeleccionada?.uri || null}
        fileName={informacionImagen?.nombre}
        fileSizeLabel={informacionImagen?.tamanioVisible}
        fileFormat={informacionImagen?.formato}
        imageDimensions={informacionImagen?.dimensiones}
        loading={formulario.seleccionandoImagen}
        disabled={disabled || formulario.bloqueado || formulario.registroPendienteConfirmacion}
        error={formulario.errorSeleccionImagen || errores?.imagenSeleccionada || null}
        onSelect={formulario.seleccionarImagen}
        onRemove={formulario.quitarImagen}
        onDismissError={formulario.limpiarErrorSeleccionImagen}
        variant="attachment" title="Agregar fotografía" description=""
        formatsLabel="JPG, PNG o WEBP" maxSizeLabel="Hasta 5 MB"
        selectLabel="Seleccionar imagen"
        helperText="Podés continuar sin adjuntar una fotografía."
        aspectRatio={16 / 10}
      />
    </FormSection>
  );
}
