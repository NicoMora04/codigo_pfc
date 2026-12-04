import React, {
  useState,
  useEffect,
} from 'react';

import {
  View,
  Image,
  StyleSheet,
  ActivityIndicator,
  Pressable,
} from 'react-native';

import AppText from '../ui/AppText';
import AppIcon from '../ui/AppIcon';
import AppButton from '../ui/AppButton';

import AnimatedPressable
  from '../motion/AnimatedPressable';

import {
  colors,
  spacing,
  radius,
  animationScale,
} from '../../theme';


// ======================================================
// SELECTOR REUTILIZABLE DE IMÁGENES
// ======================================================

export default function FormImagePicker({
  imageUri = null,

  fileName,
  fileSizeLabel,
  fileFormat,
  imageDimensions,

  onSelect,
  onRemove,
  onDismissError,

  loading = false,
  disabled = false,
  error = null,

  variant = 'preview',

  title = 'Agregar fotografía',
  description,

  formatsLabel,
  maxSizeLabel,

  emptyIcon = 'image-outline',

  selectLabel = 'Seleccionar imagen',
  replaceLabel = 'Reemplazar imagen',
  removeLabel = 'Quitar imagen',

  aspectRatio = 16 / 10,
  resizeMode = 'cover',

  helperText,
  style,
}) {

  const [previewError, setPreviewError] =
    useState(false);

  useEffect(() => {
    setPreviewError(false);
  }, [imageUri]);

  const hasImage =
    typeof imageUri === 'string' &&
    imageUri.trim().length > 0;

  const isAttachment =
    variant === 'attachment';

  const actionDisabled =
    disabled || loading;

  const canSelect =
    !actionDisabled &&
    typeof onSelect === 'function';

  const hasError =
    typeof error === 'string' &&
    error.trim().length > 0;

  const metadata = [
    fileFormat,
    fileSizeLabel,
    !isAttachment && imageDimensions,
  ].filter(Boolean).join(' · ');

  const constraints = [
    formatsLabel,
    maxSizeLabel,
  ].filter(Boolean).join(' · ');


  // ====================================================
  // RENDERIZAR PREVISUALIZACIÓN
  // ====================================================

  const renderImage = (thumbnail = false) => {

    if (previewError) {

      return (
        <View style={styles.imageFallback}>

          <AppIcon
            name="image-outline"
            size={thumbnail ? 24 : 36}
            color={colors.textSecondary}
          />

        </View>
      );

    }

    return (
      <Image
        source={{ uri: imageUri }}
        style={styles.image}
        resizeMode={
          thumbnail ? 'contain' : resizeMode
        }
        accessibilityLabel="Imagen seleccionada"
        onError={() => setPreviewError(true)}
      />
    );

  };


  // ====================================================
  // PRESENTACIÓN
  // ====================================================

  return (
    <View style={[styles.container, style]}>

      {!hasImage ? (

        // ==============================================
        // SIN IMAGEN SELECCIONADA
        // ==============================================

        <AnimatedPressable
          onPress={onSelect}
          disabled={!canSelect}
          scaleTo={animationScale.cardPressed}
          accessibilityRole="button"
          accessibilityLabel={selectLabel}
          accessibilityState={{
            disabled: !canSelect,
            busy: loading,
          }}
          style={[
            styles.uploadArea,

            isAttachment &&
              styles.compactUploadArea,

            disabled &&
              styles.disabledArea,

            hasError &&
              styles.uploadAreaError,
          ]}
        >

          <View style={styles.uploadIcon}>

            {loading ? (

              <ActivityIndicator
                size="small"
                color={colors.primary}
              />

            ) : (

              <AppIcon
                name={
                  isAttachment
                    ? 'attach-outline'
                    : emptyIcon
                }
                size={25}
                color={colors.primary}
              />

            )}

          </View>


          <View
            style={
              isAttachment
                ? styles.compactUploadContent
                : styles.uploadContent
            }
          >

            <AppText
              variant="body"
              color={colors.primary}
              align={
                isAttachment ? 'left' : 'center'
              }
              style={styles.uploadTitle}
            >
              {
                loading
                  ? 'Seleccionando imagen...'
                  : title
              }
            </AppText>


            {Boolean(description) && (
              <AppText
                variant="caption"
                color={colors.textSecondary}
                align={
                  isAttachment ? 'left' : 'center'
                }
              >
                {description}
              </AppText>
            )}


            {Boolean(constraints) && (
              <AppText
                variant="caption"
                color={colors.textSecondary}
                align={
                  isAttachment ? 'left' : 'center'
                }
              >
                {constraints}
              </AppText>
            )}

          </View>


          {isAttachment && !loading && (
            <AppIcon
              name="add-outline"
              size={22}
              color={colors.primary}
            />
          )}

        </AnimatedPressable>

      ) : isAttachment ? (

        // ==============================================
        // IMAGEN COMO ARCHIVO ADJUNTO
        // ==============================================

        <View style={styles.attachmentContainer}>

          <View style={styles.attachmentCard}>

            <View style={styles.thumbnail}>

              {renderImage(true)}

              {loading && (
                <View style={styles.loadingOverlay}>
                  <ActivityIndicator
                    color={colors.white}
                    size="small"
                  />
                </View>
              )}

            </View>


            <View style={styles.fileContent}>

              <AppText
                variant="body"
                color={colors.textStrong}
                numberOfLines={1}
                style={styles.fileName}
              >
                {
                  fileName ||
                  'Imagen seleccionada'
                }
              </AppText>

              {Boolean(metadata) && (
                <AppText
                  variant="caption"
                  color={colors.textSecondary}
                  numberOfLines={2}
                >
                  {metadata}
                </AppText>
              )}

              {previewError && (
                <AppText
                  variant="caption"
                  color={colors.warning}
                >
                  Vista previa no disponible
                </AppText>
              )}

            </View>


            {typeof onRemove === 'function' && (
              <Pressable
                onPress={onRemove}
                disabled={actionDisabled}
                accessibilityRole="button"
                accessibilityLabel={removeLabel}
                accessibilityState={{
                  disabled: actionDisabled,
                }}
                style={[
                  styles.removeButton,
                  actionDisabled &&
                    styles.disabledArea,
                ]}
              >

                <AppIcon
                  name="close-outline"
                  size={23}
                  color={colors.textSecondary}
                />

              </Pressable>
            )}

          </View>


          {/* REEMPLAZAR ARCHIVO */}

          {typeof onSelect === 'function' && (
            <Pressable
              onPress={onSelect}
              disabled={!canSelect}
              accessibilityRole="button"
              accessibilityLabel={replaceLabel}
              style={[
                styles.replaceAction,
                !canSelect && styles.disabledArea,
              ]}
            >

              <AppIcon
                name="refresh-outline"
                size={17}
                color={colors.primary}
              />

              <AppText
                variant="buttonSmall"
                color={colors.primary}
              >
                {
                  loading
                    ? 'Seleccionando...'
                    : replaceLabel
                }
              </AppText>

            </Pressable>
          )}

        </View>

      ) : (

        // ==============================================
        // PREVISUALIZACIÓN CONVENCIONAL
        // ==============================================

        <View style={styles.previewCard}>

          <View
            style={[
              styles.imageContainer,
              { aspectRatio },
            ]}
          >

            {renderImage()}

            {loading && (
              <View style={styles.loadingOverlay}>
                <ActivityIndicator
                  color={colors.white}
                  size="large"
                />
              </View>
            )}

          </View>


          <AppText
            variant="body"
            color={colors.textStrong}
            numberOfLines={2}
            style={styles.fileName}
          >
            {
              fileName ||
              'Imagen seleccionada'
            }
          </AppText>

          {Boolean(metadata) && (
            <AppText
              variant="caption"
              color={colors.textSecondary}
            >
              {metadata}
            </AppText>
          )}

          <AppButton
            title={replaceLabel}
            variant="outline"
            iconLeft="refresh-outline"
            onPress={onSelect}
            disabled={
              disabled ||
              typeof onSelect !== 'function'
            }
            loading={loading}
            loadingTitle="..."
            fullWidth
          />

          {typeof onRemove === 'function' && (
            <AppButton
              title={removeLabel}
              variant="destructiveOutline"
              iconLeft="trash-outline"
              onPress={onRemove}
              disabled={actionDisabled}
              fullWidth
            />
          )}

        </View>

      )}


      {/* ERROR DE SELECCIÓN */}

      {hasError && (
        <View
          style={styles.errorBox}
          accessibilityLiveRegion="polite"
        >

          <AppIcon
            name="alert-circle-outline"
            size={20}
            color={colors.error}
          />

          <View style={styles.errorContent}>

            <AppText
              variant="caption"
              color={colors.error}
            >
              {error}
            </AppText>

            {typeof onDismissError === 'function' && (
              <AppButton
                title="Entendido"
                variant="ghost"
                size="small"
                onPress={onDismissError}
                disabled={actionDisabled}
              />
            )}

          </View>

        </View>
      )}


      {Boolean(helperText) && (
        <AppText
          variant="caption"
          color={colors.textSecondary}
        >
          {helperText}
        </AppText>
      )}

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


  // ÁREA DE CARGA

  uploadArea: {
    width: '100%',
    minHeight: 132,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.primaryLight,
    borderRadius: radius.lg,
    backgroundColor: colors.white,
    padding: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },

  compactUploadArea: {
    minHeight: 76,
    flexDirection: 'row',
    justifyContent: 'flex-start',
    padding: spacing.sm,
  },

  uploadAreaError: {
    borderColor: colors.error,
  },

  uploadIcon: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },

  uploadContent: {
    alignItems: 'center',
    gap: spacing.xxs,
  },

  compactUploadContent: {
    flex: 1,
    minWidth: 0,
    gap: spacing.xxs,
  },

  uploadTitle: {
    fontSize: 14,
    fontWeight: '600',
  },

  disabledArea: {
    opacity: 0.5,
  },


  // ARCHIVO ADJUNTO

  attachmentContainer: {
    gap: spacing.xs,
  },

  attachmentCard: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.white,
  },

  thumbnail: {
    width: 76,
    height: 76,
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: colors.surfaceSecondary,
    flexShrink: 0,
  },

  fileContent: {
    flex: 1,
    minWidth: 0,
    gap: spacing.xxs,
  },

  fileName: {
    fontSize: 13,
    fontWeight: '600',
  },

  removeButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },

  replaceAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    alignSelf: 'flex-start',
    minHeight: 44,
  },


  // PREVISUALIZACIÓN CONVENCIONAL

  previewCard: {
    gap: spacing.sm,
  },

  imageContainer: {
    width: '100%',
    maxHeight: 340,
    overflow: 'hidden',
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceSecondary,
  },

  image: {
    width: '100%',
    height: '100%',
  },

  imageFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
  },


  // ERRORES

  errorBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.xs,
    padding: spacing.sm,
    backgroundColor: colors.errorSoft,
    borderRadius: radius.md,
  },

  errorContent: {
    flex: 1,
    minWidth: 0,
    gap: spacing.xs,
  },

});