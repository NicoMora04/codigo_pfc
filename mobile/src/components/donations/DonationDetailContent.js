import React, {
  useState,
} from 'react';

import {
  View,
  ScrollView,
  Pressable,
  Image,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import TabScopedModal from '../navigation/TabScopedModal';

import AppText from '../ui/AppText';
import AppIcon from '../ui/AppIcon';

import DonationTimeline
  from './DonationTimeline';

import DonationThumbnail
  from './DonationThumbnail';

import {
  colors,
  spacing,
  radius,
} from '../../theme';

import {
  formatearFechaDonacion,
  formatearCantidadDonacion,
  obtenerUrlImagenDonacion,
} from '../../utils/donationUtils';

import {
  normalizarEstadoDonacion,
  muestraCoordinacionDonacion,
} from '../../utils/donationLifecycle';

import {
  formatearUbicacion,
} from '../../utils/formatearUbicacion';

import ContactInfoField
  from '../contact/ContactInfoField';


// ======================================================
// TÍTULO INTERNO
// ======================================================

function DetailSection({
  title,
  children,
  style,
}) {

  return (

    <View style={[styles.section, style]}>

      {!!title && (

        <AppText
          variant="subtitle"
          color={colors.primaryDark}
          accessibilityRole="header"
          style={styles.sectionTitle}
        >
          {title}
        </AppText>

      )}

      {children}

    </View>

  );

}


// ======================================================
// FILA DE INFORMACIÓN
// ======================================================

function DetailRow({
  label,
  value,
}) {

  return (

    <View style={styles.detailRow}>

      <AppText
        variant="secondary"
        color={colors.textSecondary}
        style={styles.rowLabel}
      >
        {label}
      </AppText>

      <AppText
        variant="bodyMedium"
        color={colors.textStrong}
        style={styles.rowValue}
      >
        {value == null || value === ''
          ? 'Sin información'
          : String(value)}
      </AppText>

    </View>

  );

}


// ======================================================
// CAMPO DE TEXTO EXTENSO
// ======================================================

function DetailField({
  label,
  value,
}) {

  return (

    <View style={styles.field}>

      <AppText
        variant="secondary"
        color={colors.textSecondary}
        style={styles.fieldLabel}
      >
        {label}
      </AppText>

      <AppText
        variant="body"
        color={colors.textStrong}
        style={styles.fieldValue}
      >
        {value == null || value === ''
          ? 'Sin información'
          : String(value)}
      </AppText>

    </View>

  );

}


// ======================================================
// AVISO CONTEXTUAL
// ======================================================

function DetailNotice({
  title,
  description,
  icon,
  tone = 'info',
  children,
}) {

  const palette = {

    info: {
      color: colors.info,
      background: colors.infoSoft,
    },

    success: {
      color: colors.success,
      background: colors.successSoft,
    },

    error: {
      color: colors.error,
      background: colors.errorSoft,
    },

    warning: {
      color: colors.warning,
      background: colors.warningSoft,
    },

  };

  const config =
    palette[tone] || palette.info;

  return (

    <View
      style={[
        styles.notice,
        {
          backgroundColor:
            config.background,
        },
      ]}
    >

      <View style={styles.noticeHeading}>

        <AppIcon
          name={icon}
          size={20}
          color={config.color}
        />

        <AppText
          variant="bodyMedium"
          color={config.color}
          style={styles.noticeTitle}
        >
          {title}
        </AppText>

      </View>

      {!!description && (

        <AppText
          variant="secondary"
          color={colors.textSecondary}
          style={styles.noticeDescription}
        >
          {description}
        </AppText>

      )}

      {children}

    </View>

  );

}


// ======================================================
// CONTENIDO REUTILIZABLE DEL DETALLE
// ======================================================

export default function DonationDetailContent({

  donacion,

  role = 'VOLUNTARIO',

  showTimeline = true,

  actions,
  donor,

}) {

  const [
    imagenExpandida,
    setImagenExpandida,
  ] = useState(false);

  const [
    errorImagen,
    setErrorImagen,
  ] = useState(false);


  React.useEffect(() => {

    setImagenExpandida(false);
    setErrorImagen(false);

  }, [
    donacion?.id_donacion,
    donacion?.imagen_url,
  ]);


  if (!donacion) {
    return null;
  }


  const estado =
    normalizarEstadoDonacion(donacion.estado);

  const esVoluntario =
    role === 'VOLUNTARIO';

  const ubicacion =
    formatearUbicacion(donacion);

  const imagenUrl =
    obtenerUrlImagenDonacion(
      donacion.imagen_url
    );


  return (

    <ScrollView

      style={styles.scroll}

      contentContainerStyle={
        styles.scrollContent
      }

      showsVerticalScrollIndicator

      nestedScrollEnabled
      keyboardShouldPersistTaps="handled"

    >

      {/* INFORMACIÓN GENERAL */}

      <DetailSection
        title="Detalles del aporte"
      >

        <DetailField

          label="Descripción"

          value={donacion.descripcion}

        />

        <DetailRow

          label="Cantidad"

          value={formatearCantidadDonacion(

            donacion.cantidad,

            donacion.unidad

          )}

        />

        <DetailRow

          label="Categoría"

          value={donacion.categoria}

        />

        <DetailRow

          label="Condición"

          value={
            donacion.condicion_bien
          }

        />

        <DetailRow

          label="Disponible desde"

          value={formatearFechaDonacion(

            donacion.disponible_desde,

            'compact'

          )}

        />

        <DetailRow

          label="Fecha de registro"

          value={formatearFechaDonacion(

            donacion.creada_en,

            'compact'

          )}

        />

      </DetailSection>


      {/* SEGUIMIENTO */}

      {showTimeline && (

        <DetailSection>

          <DonationTimeline

            estado={estado}

            fechaRegistro={
              donacion.creada_en
            }

            title="Seguimiento"

          />

          <AppText

            variant="caption"

            color={colors.textMuted}

            style={styles.timelineHelp}

          >

            Progreso según el estado actual
            de la donación.

          </AppText>

        </DetailSection>

      )}


      {donor && (
        <DetailSection>
          {donor}
        </DetailSection>
      )}

      {/* DONACIÓN RECHAZADA */}

      {estado === 'RECHAZADA' && (

        <DetailSection>

          <DetailNotice

            title="Motivo del rechazo"

            icon="close-circle-outline"

            tone="error"

            description={

              donacion.motivo_rechazo ||

              'No se indicó un motivo adicional.'

            }

          />

        </DetailSection>

      )}


      {/* COORDINACIÓN */}

      {muestraCoordinacionDonacion(estado) && (

        <DetailSection
          title="Datos de coordinación"
        >

          <DetailField

            label="Detalle acordado"

            value={
              donacion.detalle_coordinacion
            }

          />

       {esVoluntario ? (

  <ContactInfoField

    type="phone"

    label="Celular de contacto"

    value={donacion.telefono_contacto}

    allowWhatsApp

    fallback="No informado"

  />

) : (

  <DetailField

    label="Teléfono de contacto"

    value={donacion.telefono_contacto}

  />

)}

          {esVoluntario && (

            <AppText

              variant="caption"

              color={colors.textSecondary}

              style={styles.contextHelp}

            >

              Utilizá este contacto si necesitás
              comunicarte con la organización
              por cuestiones relacionadas
              con la entrega.

            </AppText>

          )}

        </DetailSection>

      )}


      {/* RECEPCIÓN CONFIRMADA */}

      {estado === 'RECIBIDA' && (

        <DetailSection>

          <DetailNotice

            title="Donación recibida"

            icon="checkmark-done-outline"

            tone="success"

            description={

              esVoluntario

                ? 'La organización confirmó la recepción de tu aporte. ¡Gracias por colaborar!'

                : 'La recepción del aporte fue confirmada.'

            }

          />

        </DetailSection>

      )}


      {/* UBICACIÓN */}

      <DetailSection
        title="Ubicación aproximada"
      >

        <View style={styles.locationRow}>

          <AppIcon

            name="location-outline"

            size={21}

            color={colors.primary}

          />

          <AppText

            variant="body"

            color={colors.textStrong}

            style={styles.locationText}

          >

            {ubicacion ||

              'No se indicó una ubicación.'}

          </AppText>

        </View>

      </DetailSection>


      {/* IMAGEN */}

      {!!imagenUrl && (

        <DetailSection
          title="Imagen del aporte"
        >

          <Pressable

            accessibilityRole="button"

            accessibilityLabel="Ver imagen en pantalla completa"
            onPress={() => {
              setErrorImagen(false);
              setImagenExpandida(true);
            }}

            style={({ pressed }) => [

              styles.imageAttachment,

              pressed && {
                opacity: 0.75,
              },

            ]}

          >

            <DonationThumbnail

              imagenUrl={
                donacion.imagen_url
              }

              categoria={
                donacion.categoria
              }

              size={64}

              resizeMode="contain"

            />

            <View style={styles.imageInfo}>

              <AppText

                variant="bodyMedium"

                color={colors.textStrong}

              >

                Imagen adjunta

              </AppText>

              <AppText

                variant="caption"

                color={colors.textSecondary}

              >

                Tocá para ver en pantalla completa

              </AppText>

            </View>

            <AppIcon

              name="expand-outline"

              size={20}

              color={colors.primary}

            />

          </Pressable>


          <TabScopedModal visible={imagenExpandida} animationType="fade"
            presentationStyle="fullScreen" onRequestClose={() => setImagenExpandida(false)}>
            <SafeAreaView style={styles.imageViewer}>
              <View style={styles.imageViewerHeader}>
                <AppText variant="subtitle" color="#FFFFFF">Imagen del aporte</AppText>
                <Pressable style={styles.closeImage} onPress={() => setImagenExpandida(false)}
                  accessibilityRole="button" accessibilityLabel="Cerrar imagen">
                  <AppIcon name="close-outline" size={30} color="#FFFFFF" />
                </Pressable>
              </View>
              <View style={styles.imageViewerBody}>
                {errorImagen ? (
                  <AppText color="#FFFFFF">No pudimos cargar la imagen.</AppText>
                ) : (
                  <Image source={{ uri: imagenUrl }} resizeMode="contain"
                    style={styles.expandedImage} onError={() => setErrorImagen(true)}
                    accessibilityLabel="Imagen ampliada del aporte" />
                )}
              </View>
            </SafeAreaView>
          </TabScopedModal>

        </DetailSection>

      )}


      {/* ACCIONES ESPECÍFICAS DEL ROL */}

      {actions != null && (esVoluntario || ['PENDIENTE', 'ACEPTADA'].includes(estado)) && (

        <DetailSection
          style={!esVoluntario ? styles.finalActionsSection : undefined}
        >
          {actions}
        </DetailSection>

      )}

    </ScrollView>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  scroll: {
    flex: 1,
    backgroundColor: colors.white,
  },

  scrollContent: {
    paddingBottom: spacing.lg,
  },

  section: {
    paddingHorizontal: 18,
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
    gap: spacing.sm,
  },

  // El margen inferior del contenido se conserva; no se dibuja una
  // línea después de las últimas acciones de gestión de Organización.
  finalActionsSection: {
    borderBottomWidth: 0,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },

  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingVertical: 4,
  },

  rowLabel: {
    flex: 1,
    fontSize: 13,
  },

  rowValue: {
    flex: 1,
    fontSize: 13,
    textAlign: 'right',
    fontWeight: '600',
  },

  field: {
    gap: 5,
    paddingVertical: spacing.xs,
  },

  fieldLabel: {
    fontSize: 13,
    fontWeight: '500',
  },

  fieldValue: {
    fontSize: 14,
    lineHeight: 21,
  },

  notice: {
    padding: spacing.md,
    borderRadius: radius.md,
    gap: spacing.sm,
  },

  noticeHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },

  noticeTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
  },

  noticeDescription: {
    fontSize: 13,
    lineHeight: 20,
  },

  contextHelp: {
    lineHeight: 18,
  },

  timelineHelp: {
    fontSize: 11,
    lineHeight: 16,
  },

  locationRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },

  locationText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 21,
  },

  imageAttachment: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.sm,
  },

  imageInfo: {
    flex: 1,
    gap: 4,
  },

  imageViewer: { flex: 1, backgroundColor: '#101312' },
  imageViewerHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
  },
  closeImage: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  imageViewerBody: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  expandedImage: {
    width: '100%',
    height: '100%',
  },

});
