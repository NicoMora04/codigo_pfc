import {
  View,
  StyleSheet,
} from 'react-native';

import React from 'react';

import AppText from '../../ui/AppText';
import AppIcon from '../../ui/AppIcon';

import FormSection
  from '../../forms/FormSection';

import FormReviewRow
  from '../../forms/FormReviewRow';

import {
  colors,
  spacing,
  radius,
} from '../../../theme';

import {
  formatearFechaVisible,
  normalizarTexto,
} from '../../../utils/donationFormValidation';

import FormImagePicker
  from '../../forms/FormImagePicker';


// ======================================================
// ETAPA 3 - CONFIRMACIÓN DE DONACIÓN
// MEJORAS UI/UX - ACTIVIDAD 2.4
// ======================================================

export default function DonationReviewStep({

  formulario,

  disabled = false,

  style,

}) {




  const imagenUri =

    formulario?.datos?.imagenSeleccionada?.uri ||
    null;


 


  if (!formulario) {

    return null;

  }


  const {

    datos = {},

    categoriaSeleccionada,

    informacionImagen,

    registroPendienteConfirmacion,

    errorRegistro,

  } = formulario;


  const edicionDeshabilitada =

    disabled ||

    formulario.navegacionBloqueada ||

    registroPendienteConfirmacion;


  const cantidadVisible = [

    datos.cantidad,

    normalizarTexto(datos.unidad),

  ].filter(valor =>

    valor != null &&
    String(valor).trim()

  ).join(' ');




  return (

    <View style={[styles.container, style]}>


      {/* ================================================
          PRESENTACIÓN DE LA ETAPA
      ================================================ */}

      <View style={styles.stepHeader}>

        <View style={styles.stepBadge}>

          <AppIcon

            name="clipboard-outline"

            size={15}

            color={colors.primary}

          />

          <AppText

            variant="caption"

            color={colors.primaryDark}

            style={styles.stepBadgeText}

          >

            PASO 03 · CONFIRMACIÓN

          </AppText>

        </View>


        <AppText

          variant="title"

          color={colors.textStrong}

          accessibilityRole="header"

          style={styles.stepTitle}

        >

          ¡Ya casi está!

        </AppText>


        <AppText

          variant="secondary"

          color={colors.textSecondary}

          style={styles.stepDescription}

        >

          Revisá los detalles de tu aporte antes de enviarlo a la organización. Podés editar cualquier sección si lo necesitás.

        </AppText>

      </View>


      {/* ================================================
          REGISTRO PENDIENTE DE CONFIRMACIÓN
      ================================================ */}

      {registroPendienteConfirmacion &&
        !formulario.bloqueado && (

          <View

            style={styles.pendingBox}

            accessibilityLiveRegion="polite"

          >

            <AppIcon

              name="time-outline"

              size={24}

              color={colors.warning}

            />


            <View style={styles.messageContent}>

              <AppText

                variant="buttonSmall"

                color={colors.warning}

              >

                Envío pendiente de confirmación

              </AppText>


              <AppText

                variant="caption"

                color={colors.warning}

                style={styles.messageText}

              >

                Conservamos los datos de tu aporte para evitar generar una donación duplicada al reintentar.

              </AppText>

            </View>

          </View>

      )}


      {/* ================================================
          ERROR DE REGISTRO
      ================================================ */}

      {Boolean(errorRegistro) && (

        <View

          style={styles.errorBox}

          accessibilityLiveRegion="polite"

        >

          <AppIcon

            name="alert-circle-outline"

            size={23}

            color={colors.error}

          />


          <View style={styles.messageContent}>

            <AppText

              variant="buttonSmall"

              color={colors.error}

            >

              No pudimos finalizar el envío

            </AppText>


            <AppText

              variant="caption"

              color={colors.error}

              style={styles.messageText}

            >

              {errorRegistro}

            </AppText>

          </View>

        </View>

      )}


      {/* ================================================
          RESUMEN DEL APORTE
      ================================================ */}

      <FormSection

        titulo="Tu aporte"

        icono="gift-outline"

        tono="primary"

        textoAccion="Editar"

        iconoAccion="create-outline"

        onAccion={formulario.editarAporte}

        accionDeshabilitada={edicionDeshabilitada}

        mostrarSeparador

        contentStyle={styles.reviewContent}

      >

        <FormReviewRow

          label="Categoría"

          value={categoriaSeleccionada?.nombre}

          icon="grid-outline"

        />


        <FormReviewRow

          label="Descripción"

          value={datos.descripcion}

          icon="document-text-outline"

          vertical

        />


        <FormReviewRow

          label="Cantidad"

          value={cantidadVisible}

          icon="cube-outline"

          highlight

        />


        <FormReviewRow

          label="Condición"

          value={datos.condicionBien}

          icon="sparkles-outline"

          divider={false}

        />

      </FormSection>


      {/* ================================================
          RESUMEN DE DISPONIBILIDAD
      ================================================ */}

      <FormSection

        titulo="Disponibilidad"

        icono="calendar-outline"

        tono="info"

        textoAccion="Editar"

        iconoAccion="create-outline"

        onAccion={formulario.editarDisponibilidad}

        accionDeshabilitada={edicionDeshabilitada}

        mostrarSeparador

        contentStyle={styles.reviewContent}

      >

        <FormReviewRow

          label="Disponible desde"

          value={formatearFechaVisible(
            datos.disponibleDesde
          )}

          icon="calendar-outline"

        />


        <FormReviewRow

          label="Ubicación"

          value={formulario.descripcionUbicacion}

          emptyText="Sin ubicación indicada"

          icon="location-outline"

          vertical

        />


       {/* IMAGEN DE REFERENCIA */}

<View style={styles.imageSection}>

  <FormReviewRow
    label="Imagen"
    value={
      imagenUri
        ? 'Imagen seleccionada'
        : null
    }
    emptyText="Sin imagen"
    icon="image-outline"
    divider={false}
  />

  {Boolean(imagenUri) && (

    <FormImagePicker
      variant="attachment"
      imageUri={imagenUri}
      fileName={informacionImagen?.nombre}
      fileSizeLabel={informacionImagen?.tamanioVisible}
      fileFormat={informacionImagen?.formato}
    />

  )}

</View>

      </FormSection>


      {/* ================================================
          INFORMACIÓN POSTERIOR AL REGISTRO
      ================================================ */}

      <View style={styles.nextStepsBox}>

        <View style={styles.nextStepsHeader}>

          <View style={styles.nextStepsIcon}>

            <AppIcon

              name="heart-outline"

              size={24}

              color={colors.primary}

            />

          </View>


          <View style={styles.messageContent}>

            <AppText

              variant="subtitle"

              color={colors.primaryDark}

              style={styles.nextStepsTitle}

            >

              ¿Qué sucede después?

            </AppText>

          </View>

        </View>


        <View style={styles.timeline}>

          <NextStepItem

            number="1"

            title="Enviás tu aporte"

            description="La donación quedará pendiente de revisión."

          />


          <NextStepItem

            number="2"

            title="La organización lo evalúa"

            description="Revisará los bienes y la información que proporcionaste."

          />


          <NextStepItem

            number="3"

            title="Coordinan la entrega"

            description="Si la organización acepta tu ofrecimiento, podrán coordinar los detalles de la entrega."

            last

          />

        </View>


        <View style={styles.trackingNotice}>

          <AppIcon

            name="time-outline"

            size={18}

            color={colors.primary}

          />


          <AppText

            variant="caption"

            color={colors.primaryDark}

            style={styles.messageText}

          >

            Podés consultar el estado de tu aporte desde Mis donaciones.

          </AppText>

        </View>

      </View>

    </View>

  );

}


// ======================================================
// ELEMENTO DE LA SECUENCIA POSTERIOR AL REGISTRO
// ======================================================

function NextStepItem({

  number,

  title,

  description,

  last = false,

}) {

  return (

    <View style={styles.timelineItem}>

      <View style={styles.timelineMarker}>

        <View style={styles.timelineNumber}>

          <AppText

            variant="buttonSmall"

            color={colors.white}

          >

            {number}

          </AppText>

        </View>


        {!last && (

          <View style={styles.timelineLine} />

        )}

      </View>


      <View

        style={[

          styles.timelineContent,

          last && styles.timelineLastContent,

        ]}

      >

        <AppText

          variant="buttonSmall"

          color={colors.textStrong}

        >

          {title}

        </AppText>


        <AppText

          variant="caption"

          color={colors.textSecondary}

          style={styles.messageText}

        >

          {description}

        </AppText>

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

    gap: spacing.md,

  },

  stepHeader: {

    gap: spacing.xs,

    paddingVertical: spacing.xs,

  },

  stepBadge: {

    flexDirection: 'row',

    alignItems: 'center',

    alignSelf: 'flex-start',

    gap: spacing.xxs,

    backgroundColor: colors.primarySoft,

    borderRadius: radius.full,

    paddingHorizontal: spacing.sm,

    paddingVertical: spacing.xxs,

  },

  stepBadgeText: {

    fontSize: 10,

    fontWeight: '700',

    letterSpacing: 0.6,

  },

  stepTitle: {

    fontSize: 24,

    lineHeight: 30,

    fontWeight: '700',

  },

  stepDescription: {

    lineHeight: 21,

  },


  // RESUMEN

  reviewContent: {

    gap: 0,

  },


  // MENSAJES

  pendingBox: {

    flexDirection: 'row',

    alignItems: 'flex-start',

    gap: spacing.sm,

    backgroundColor: colors.warningSoft,

    borderRadius: radius.lg,

    padding: spacing.md,

  },

  errorBox: {

    flexDirection: 'row',

    alignItems: 'flex-start',

    gap: spacing.sm,

    backgroundColor: colors.errorSoft,

    borderRadius: radius.lg,

    padding: spacing.md,

  },

  messageContent: {

    flex: 1,

    minWidth: 0,

    gap: spacing.xxs,

  },

  messageText: {

    flexShrink: 1,

    lineHeight: 18,

  },


  // IMAGEN

  imageSection: {

    gap: spacing.xs,

  },

  imageCard: {

    borderRadius: radius.lg,

    overflow: 'hidden',

    backgroundColor: colors.surfaceSecondary,

  },

  image: {

    width: '100%',

    aspectRatio: 16 / 10,

    maxHeight: 260,

  },

  imageFallback: {

    minHeight: 130,

    alignItems: 'center',

    justifyContent: 'center',

    gap: spacing.sm,

    padding: spacing.md,

  },

  imageInformation: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.sm,

    padding: spacing.sm,

  },


  // PRÓXIMOS PASOS

  nextStepsBox: {

    backgroundColor: colors.primarySoft,

    borderRadius: radius['2xl'],

    padding: spacing.md,

    gap: spacing.md,

  },

  nextStepsHeader: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.sm,

  },

  nextStepsIcon: {

    width: 44,

    height: 44,

    borderRadius: radius.md,

    backgroundColor: colors.white,

    alignItems: 'center',

    justifyContent: 'center',

  },

  nextStepsTitle: {

    fontWeight: '700',

    fontSize: 17,

  },

  timeline: {

    width: '100%',

  },

  timelineItem: {

    flexDirection: 'row',

    alignItems: 'stretch',

    gap: spacing.sm,

  },

  timelineMarker: {

    width: 30,

    alignItems: 'center',

  },

  timelineNumber: {

    width: 28,

    height: 28,

    borderRadius: 14,

    backgroundColor: colors.primary,

    alignItems: 'center',

    justifyContent: 'center',

  },

  timelineLine: {

    flex: 1,

    width: 2,

    backgroundColor: colors.primaryLight,

    marginVertical: spacing.xxs,

  },

  timelineContent: {

    flex: 1,

    minWidth: 0,

    gap: spacing.xxs,

    paddingBottom: spacing.md,

  },

  timelineLastContent: {

    paddingBottom: 0,

  },

  trackingNotice: {

    flexDirection: 'row',

    alignItems: 'flex-start',

    gap: spacing.xs,

    paddingTop: spacing.sm,

    borderTopWidth: 1,

    borderTopColor: colors.border,

  },

});