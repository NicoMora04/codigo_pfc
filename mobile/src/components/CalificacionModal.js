import TabScopedModal from './navigation/TabScopedModal';
import React, {
  useEffect,
  useState,
} from 'react';

import {
  KeyboardAvoidingView,
    Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
  Keyboard,
} from 'react-native';

import {
  AppText,
  AppIcon,
  AppButton,
} from './ui';

import AnimatedPressable
  from './motion/AnimatedPressable';

import {
  colors,
  spacing,
  radius,
  shadows,
} from '../theme';
import { SwipeExcludedTextInput, SwipeExcludedView } from './navigation/SwipeGestureExclusion';



// ======================================================
// CONFIGURACIÓN DE VALORACIONES
// MEJORAS UI/UX - ACTIVIDAD 1.12
// ======================================================

const MAX_CARACTERES = 1000;

const VALORACIONES = Object.freeze({

  0: 'Seleccioná una puntuación',

  1: 'Muy mala',

  2: 'Mala',

  3: 'Regular',

  4: 'Muy buena',

  5: 'Excelente',

});


// ======================================================
// ESTRELLA INTERACTIVA
// ======================================================

function RatingStar({

  valor,

  puntuacion,

  onPress,

  disabled,

}) {

  const seleccionada =
    valor <= puntuacion;


  return (

    <AnimatedPressable

      onPress={onPress}

      disabled={disabled}

      scaleTo={0.88}

      accessibilityRole="button"

      accessibilityLabel={
        `${valor} de 5 estrellas`
      }

      accessibilityState={{

        selected: valor === puntuacion,

        disabled: Boolean(disabled),

      }}

      style={styles.starButton}

    >

      <AppIcon

        name={

          seleccionada

            ? 'star'

            : 'star-outline'

        }

        size={34}

        color={

          seleccionada

            ? colors.accent

            : colors.textSecondary

        }

      />

    </AnimatedPressable>

  );

}


// ======================================================
// MODAL REUTILIZABLE DE CALIFICACIÓN
// ======================================================

export default function CalificacionModal({

  visible,

  nombre,

  onCancelar,

  onEnviar,

  loading = false,

  pregunta =
    '¿Cómo evaluarías su participación en la actividad?',

  titulo = 'Calificar participación',

  mensajeAyuda =
    'Tu valoración contribuye a fortalecer nuestra comunidad solidaria.',

}) {

  const [

    puntuacion,

    setPuntuacion,

  ] = useState(0);


  const [

    comentario,

    setComentario,

  ] = useState('');


  const [

    comentarioEnFoco,

    setComentarioEnFoco,

  ] = useState(false);


  // ====================================================
  // REINICIAR FORMULARIO
  // ====================================================

  useEffect(() => {

    if (visible) {

      setPuntuacion(0);

      setComentario('');

      setComentarioEnFoco(false);

    }

  }, [visible]);


  // ====================================================
  // VALIDAR PUNTUACIÓN
  // ====================================================

  const puntuacionValida =

    Number.isInteger(puntuacion) &&

    puntuacion >= 1 &&

    puntuacion <= 5;


  // ====================================================
  // ENVIAR CALIFICACIÓN
  // ====================================================

  const handleEnviar = () => {

    if (

      loading ||

      !puntuacionValida ||

      typeof onEnviar !== 'function'

    ) {

      return;

    }


    Keyboard.dismiss();


    onEnviar(

      puntuacion,

      comentario.trim()

    );

  };


  // ====================================================
  // CERRAR MODAL
  // ====================================================

  const handleCancelar = () => {

    if (

      loading ||

      typeof onCancelar !== 'function'

    ) {

      return;

    }


    Keyboard.dismiss();

    onCancelar();

  };


  // ====================================================
  // PRESENTACIÓN
  // ====================================================

  return (

    <TabScopedModal

      visible={visible}

      transparent

      animationType="fade"

      onRequestClose={handleCancelar}

    >

      <KeyboardAvoidingView

        style={styles.keyboardContainer}

        behavior={

          Platform.OS === 'ios'

            ? 'padding'

            : undefined

        }

      >

        <ScrollView

          contentContainerStyle={styles.overlay}

          keyboardShouldPersistTaps="handled"

          showsVerticalScrollIndicator={false}

        >

          <SwipeExcludedView

            style={styles.modalCard}

            accessibilityViewIsModal={true}

          >
            {/* BOTÓN DE CIERRE */}

<AnimatedPressable
  onPress={handleCancelar}
  disabled={loading}
  scaleTo={0.92}
  accessibilityRole="button"
  accessibilityLabel="Cerrar calificación"
  accessibilityState={{
    disabled: loading,
  }}
  style={[
    styles.closeButton,
    loading && styles.closeButtonDisabled,
  ]}
>
  <AppIcon
    name="close-outline"
    size={24}
    color={colors.textSecondary}
  />
</AnimatedPressable>

            {/* ======================================= */}
            {/* ENCABEZADO */}
            {/* ======================================= */}

            <View style={styles.header}>

              <View style={styles.iconContainer}>

                <AppIcon

                  name="star-outline"

                  size={34}

                  color={colors.warning}

                />

              </View>


              <AppText

                variant="subtitle"

                color={colors.textStrong}

                align="center"

                accessibilityRole="header"

              >

                {titulo}

              </AppText>


              <View style={styles.nameContainer}>

                <AppText

                  variant="bodyMedium"

                  color={colors.primaryDark}

                  align="center"

                >

                  {nombre}

                </AppText>

              </View>


              <AppText

                variant="secondary"

                color={colors.textSecondary}

                align="center"

              >

                {pregunta}

              </AppText>

            </View>


            {/* ======================================= */}
            {/* SELECTOR DE ESTRELLAS */}
            {/* ======================================= */}

            <View style={styles.ratingSection}>

              <View style={styles.starsContainer}>

                {[1, 2, 3, 4, 5].map(valor => (

                  <RatingStar

                    key={valor}

                    valor={valor}

                    puntuacion={puntuacion}

                    disabled={loading}

                    onPress={() =>

                      setPuntuacion(valor)

                    }

                  />

                ))}

              </View>


              {/* DESCRIPCIÓN DE LA PUNTUACIÓN */}

              <View

                style={styles.ratingFeedback}

                accessibilityLiveRegion="polite"

              >

                <AppText

                  variant="bodyMedium"

                  color={

                    puntuacionValida

                      ? colors.textStrong

                      : colors.textSecondary

                  }

                  align="center"

                >

                  {VALORACIONES[puntuacion]}

                </AppText>


                {puntuacionValida && (

                  <AppText

                    variant="caption"

                    color={colors.textSecondary}

                    align="center"

                  >

                    {puntuacion} de 5 estrellas

                  </AppText>

                )}

              </View>

            </View>


            {/* ======================================= */}
            {/* COMENTARIO OPCIONAL */}
            {/* ======================================= */}

            <View style={styles.commentSection}>

              <AppText

                variant="label"

                color={colors.textStrong}

              >

                Comentario (opcional)

              </AppText>


              <SwipeExcludedTextInput

                style={[

                  styles.commentInput,

                  comentarioEnFoco &&
                    styles.commentInputFocused,

                  loading &&
                    styles.commentInputDisabled,

                ]}

                placeholder="Compartí tu experiencia..."

                placeholderTextColor={colors.textMuted}

                multiline

                numberOfLines={4}

                maxLength={MAX_CARACTERES}

                value={comentario}

                onChangeText={setComentario}

                onFocus={() =>
                  setComentarioEnFoco(true)
                }

                onBlur={() =>
                  setComentarioEnFoco(false)
                }

                editable={!loading}

                textAlignVertical="top"

                accessibilityLabel="Comentario opcional"

              />


              <AppText

                variant="caption"

                color={colors.textSecondary}

                align="right"

              >

                {comentario.length}/{MAX_CARACTERES}

              </AppText>

            </View>


            {/* ======================================= */}
            {/* MENSAJE DE AYUDA */}
            {/* ======================================= */}

            {!!mensajeAyuda && (

              <View style={styles.helpCard}>

                <AppIcon

                  name="heart-outline"

                  size={20}

                  color={colors.primary}

                />


                <AppText

                  variant="caption"

                  color={colors.primaryDark}

                  style={styles.helpText}

                >

                  {mensajeAyuda}

                </AppText>

              </View>

            )}


            {/* ======================================= */}
            {/* ACCIONES */}
            {/* ======================================= */}

            <View style={styles.actions}>

              <AppButton

                title="Enviar calificación"

                variant="primary"

                size="medium"


                fullWidth

                loading={loading}

                loadingTitle="Enviando calificación..."

                disabled={

                  !puntuacionValida ||

                  loading ||

                  typeof onEnviar !== 'function'

                }

                onPress={handleEnviar}

              />



            </View>

          </SwipeExcludedView>

        </ScrollView>

      </KeyboardAvoidingView>

    </TabScopedModal>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  keyboardContainer: {

    flex: 1,

    backgroundColor: colors.overlay,

  },


  overlay: {

    flexGrow: 1,

    justifyContent: 'center',

    alignItems: 'center',

    paddingHorizontal: spacing.md,

    paddingVertical: spacing.xl,

  },


  modalCard: {

    width: '100%',

    maxWidth: 400,

    backgroundColor: colors.surface,

    borderRadius: radius['2xl'],

    padding: spacing.md,

    gap: spacing.md,

    ...shadows.modal,

  },


  // ====================================================
  // ENCABEZADO
  // ====================================================

  header: {

    alignItems: 'center',
    gap: spacing.xs,
    paddingTop: spacing.sm,

  },


  iconContainer: {

    width: 64,

    height: 64,

    borderRadius: radius.full,

    backgroundColor: colors.accentSoft,

    alignItems: 'center',

    justifyContent: 'center',

  },


  nameContainer: {

    alignSelf: 'stretch',

    backgroundColor: colors.primarySoft,

    borderRadius: radius.md,

    paddingVertical: spacing.xs,

    paddingHorizontal: spacing.sm,

  },


  // ====================================================
  // VALORACIÓN
  // ====================================================

  ratingSection: {

    alignItems: 'center',

    gap: spacing.xs,

  },


  starsContainer: {

    width: '100%',

    flexDirection: 'row',

    justifyContent: 'center',

    alignItems: 'center',

    flexWrap: 'wrap',

  },


  starButton: {

    width: 48,

    minHeight: 48,

    alignItems: 'center',

    justifyContent: 'center',

  },


  ratingFeedback: {

    minHeight: 48,

    justifyContent: 'center',

    alignItems: 'center',

    gap: spacing.xxs,

  },


  // ====================================================
  // COMENTARIO
  // ====================================================

  commentSection: {

    gap: spacing.xxs,

  },


  commentInput: {

    width: '100%',

    minHeight: 104,

    backgroundColor: colors.surfaceSecondary,

    borderWidth: 1,

    borderColor: colors.border,

    borderRadius: radius.md,

    padding: spacing.sm,

    fontFamily: 'Inter_400Regular',

    fontSize: 14,

    lineHeight: 21,

    color: colors.text,

  },


  commentInputFocused: {

    borderColor: colors.primary,

    backgroundColor: colors.surface,

  },


  commentInputDisabled: {

    opacity: 0.65,

  },


  // ====================================================
  // MENSAJE DE AYUDA
  // ====================================================

  helpCard: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.xs,

    backgroundColor: colors.primarySoft,

    borderRadius: radius.md,

    padding: spacing.sm,

  },


  helpText: {

    flex: 1,

    minWidth: 0,

  },


  // ====================================================
  // ACCIONES
  // ====================================================

  actions: {

    gap: spacing.xs,

  },
  closeButton: {

  position: 'absolute',

  top: spacing.xs,

  right: spacing.xs,

  width: 48,

  height: 48,

  borderRadius: radius.full,

  backgroundColor: colors.surfaceSecondary,

  alignItems: 'center',

  justifyContent: 'center',

  zIndex: 1,

},

closeButtonDisabled: {

  opacity: 0.5,

},

});