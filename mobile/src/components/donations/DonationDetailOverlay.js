import React from 'react';

import {
  View,
  Pressable,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';

import {
  obtenerVisualCategoriaDonacion,
} from '../../utils/donationUtils';

import ExpandableCardOverlay
  from '../motion/ExpandableCardOverlay';

import DonationCard
  from './DonationCard';

import DonationStatusBadge
  from './DonationStatusBadge';

import DonationDetailContent
  from './DonationDetailContent';

import AppText from '../ui/AppText';
import AppIcon from '../ui/AppIcon';

import {
  colors,
  spacing,
  radius,
} from '../../theme';


// ======================================================
// DETALLE EXPANDIBLE DE DONACIONES
// ======================================================

export default function DonationDetailOverlay({

  visible = false,

  preview,

  origin,

  donacion,

  loading = false,

  error = null,

  onClose,

  onRetry,

  role = 'VOLUNTARIO',

  counterpartName,

  actions,
  donor,
  donorProfile,
  onBackFromDonorProfile,
  closeDisabled = false,

}) {

  const datosVisibles =
    donacion || preview;

  const categoria =
    datosVisibles?.categoria ||
    'Donación';

    const visual =
  obtenerVisualCategoriaDonacion(
    categoria
  );

  const contraparte =
    counterpartName ||
    datosVisibles?.organizacion ||
    preview?.organizacion ||
    'Sin identificar';


  return (

    <ExpandableCardOverlay

      visible={visible}

      origin={origin}

      horizontalMargin={12}

      verticalMargin={16}

      backdropOpacity={0.52}

      openDuration={340}

      closeDuration={280}

      onClose={onClose}
      closeDisabled={closeDisabled}
      onBeforeClose={donorProfile ? onBackFromDonorProfile : undefined}
      fullScreenContent={donorProfile}

      compactContent={

        preview ? (

          <DonationCard

            donacion={preview}

            variant="grid"

            showCounterpart={role !== 'ORGANIZACION'}

            counterpartName={

              counterpartName ||
              preview.organizacion

            }

            disabled

            style={styles.previewCard}

          />

        ) : null

      }

    >

      {({
  requestClose,
  interactionReady,
  contentReady,
}) => (

        <View style={styles.container}>
          {/* Mantener el contenido montado conserva su scroll y sus formularios. */}
          <View
            style={styles.detailLayer}
            pointerEvents={donorProfile ? 'none' : 'auto'}
            importantForAccessibility={donorProfile ? 'no-hide-descendants' : 'auto'}
            accessibilityElementsHidden={Boolean(donorProfile)}
          >

          {/* ENCABEZADO FIJO */}

          <View

  style={[

    styles.header,

    {
      backgroundColor:
        visual.backgroundColor,
    },

  ]}

>

  {/* DECORACIÓN DEL ENCABEZADO */}

  <View

    pointerEvents="none"

    importantForAccessibility="no-hide-descendants"

    style={[

      styles.headerDecorationLarge,

      {
        backgroundColor:
          visual.iconColor,
      },

    ]}

  />

  <View

    pointerEvents="none"

    importantForAccessibility="no-hide-descendants"

    style={[

      styles.headerDecorationSmall,

      {
        backgroundColor:
          visual.iconColor,
      },

    ]}

  />

            <View style={styles.topRow}>

              <View style={styles.identifier}>

               <AppIcon

            name={visual.icon}

            size={20}

            color={visual.iconColor}

          />

                <AppText

                  variant="label"

                  color={visual.iconColor}

                  style={styles.eyebrow}

                >

                  DETALLE DEL APORTE

                </AppText>

              </View>


              <Pressable

                accessibilityRole="button"

                accessibilityLabel="Cerrar detalle de donación"

                onPress={requestClose}
                disabled={!interactionReady}

                style={({ pressed }) => [

                  styles.closeButton,

                  pressed && {
                    opacity: 0.6,
                  },

                ]}

              >

                <AppIcon

                  name="close-outline"

                  size={25}

                  color={colors.textSecondary}

                />

              </Pressable>

            </View>


            <AppText

              variant="screenTitle"

              color={visual.iconColor}

              accessibilityRole="header"

              style={styles.title}

            >

              {categoria}

            </AppText>


            {role !== 'ORGANIZACION' && (
              <AppText
                variant="secondary"
                color={colors.textSecondary}
                style={styles.counterpart}
              >
                {contraparte}
              </AppText>
            )}


            <DonationStatusBadge

              estado={datosVisibles?.estado}

              detailed

            />

          </View>


        {/* CONTENIDO */}

{!contentReady ? (

  <View style={styles.animationPlaceholder} />

) : loading ? (

            <View style={styles.feedback}>

              <ActivityIndicator

                size="large"

                color={colors.primary}

              />

              <AppText

                variant="secondary"

                color={colors.textSecondary}

              >

                {role === 'ORGANIZACION' ? 'Consultando el aporte...' : 'Consultando tu donación...'}

              </AppText>

            </View>

          ) : error ? (

            <View style={styles.feedback}>

              <AppIcon

                name="cloud-offline-outline"

                size={42}

                color={colors.textSecondary}

              />

              <AppText

                variant="subtitle"

                color={colors.textStrong}

                style={styles.feedbackTitle}

              >

                {error.titulo ||

                  'No pudimos cargar el detalle'}

              </AppText>

              <AppText

                variant="secondary"

                color={colors.textSecondary}

                style={styles.feedbackText}

              >

                {error.mensaje ||

                  'Intentá nuevamente.'}

              </AppText>


              {error.reintentable !== false && (

                <Pressable

                  accessibilityRole="button"

                  onPress={onRetry}

                  style={styles.retryButton}

                >

                  <AppIcon

                    name="refresh-outline"

                    size={19}

                    color={colors.white}

                  />

                  <AppText

                    variant="bodyMedium"

                    color={colors.white}

                  >

                    Reintentar

                  </AppText>

                </Pressable>

              )}

            </View>

          ) : donacion ? (

            <DonationDetailContent

              donacion={donacion}

              role={role}

              actions={actions}
              donor={donor}

            />

          ) : (

            <View style={styles.feedback}>

              <AppText

                variant="secondary"

                color={colors.textSecondary}

              >

                Información no disponible.

              </AppText>

            </View>

          )}
          </View>

        </View>

      )}

    </ExpandableCardOverlay>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: colors.white,
  },

  detailLayer: {
    flex: 1,
  },

  previewCard: {
    flex: 1,
    width: '100%',
    borderWidth: 0,
  },

  header: {

  paddingHorizontal: 18,

  paddingTop: 12,

  paddingBottom: 18,

  gap: 7,

  overflow: 'hidden',

  borderBottomWidth: 1,

  borderBottomColor: 'rgba(0,0,0,0.06)',

},

headerDecorationLarge: {

  position: 'absolute',

  width: 240,

  height: 240,

  borderRadius: 120,

  top: -130,

  right: -55,

  opacity: 0.08,

},

headerDecorationSmall: {

  position: 'absolute',

  width: 160,

  height: 160,

  borderRadius: 80,

  bottom: -115,

  left: -30,

  opacity: 0.07,

},

closeButton: {

  width: 44,

  height: 44,

  borderRadius: radius.full,

  backgroundColor: 'rgba(255,255,255,0.75)',

  justifyContent: 'center',

  alignItems: 'center',

},
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },

  identifier: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },

  eyebrow: {
    flexShrink: 1,
    fontSize: 11,
    letterSpacing: 0.8,
    fontWeight: '600',
  },

  
  title: {
    fontSize: 26,
    lineHeight: 32,
    letterSpacing: -0.4,
  },

  counterpart: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 3,
  },

  feedback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 30,
    gap: spacing.md,
  },

  feedbackTitle: {
    textAlign: 'center',
  },

  feedbackText: {
    textAlign: 'center',
    lineHeight: 20,
  },

  retryButton: {
    minHeight: 44,
    paddingHorizontal: 20,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  animationPlaceholder: {

  flex: 1,

  backgroundColor: colors.white,

},

});