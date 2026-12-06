import React, {
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  View,
  StyleSheet,
  Keyboard,
} from 'react-native';

import BottomSheet
  from '../overlays/BottomSheet';

import FormInput
  from '../forms/FormInput';

import AppButton
  from '../ui/AppButton';

import AppText
  from '../ui/AppText';

import AppIcon
  from '../ui/AppIcon';

import {
  colors,
  spacing,
  radius,
} from '../../theme';


// ======================================================
// VALIDACIÓN DEL CORREO ELECTRÓNICO
// ======================================================

const EMAIL_REGEX =
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


const validarEmail = value => {

  const email = value.trim();

  if (!email) {

    return 'Ingresá tu correo electrónico.';

  }

  if (!EMAIL_REGEX.test(email)) {

    return 'Ingresá un correo electrónico válido.';

  }

  return null;

};


// ======================================================
// PANEL DE RECUPERACIÓN DE CONTRASEÑA
// MEJORAS UI/UX - ACTIVIDAD 5.7
// ======================================================

export default function ForgotPasswordSheet({

  visible = false,

  initialEmail = '',

  onClose,

  onClosed,

  onSendResetLink,

}) {

  // ====================================================
  // ESTADOS
  // ====================================================

  const [email, setEmail] =
    useState('');

  const [error, setError] =
    useState(null);

  const [requestError, setRequestError] =
    useState(null);

  const [touched, setTouched] =
    useState(false);

  const [loading, setLoading] =
    useState(false);


  // ====================================================
  // REFERENCIAS
  // ====================================================

  const emailRef = useRef(null);

  const submittingRef = useRef(false);


  // ====================================================
  // PREPARAR APERTURA DEL PANEL
  // ====================================================

  useEffect(() => {

    if (visible) {

      setEmail(
        typeof initialEmail === 'string'
          ? initialEmail.trim()
          : ''
      );

      setError(null);

      setRequestError(null);

      setTouched(false);

    }

  }, [visible, initialEmail]);


  // ====================================================
  // ACTUALIZAR CORREO
  // ====================================================

  const handleEmailChange = value => {

    setEmail(value);

    setRequestError(null);

    if (touched) {

      setError(
        validarEmail(value)
      );

    }

  };


  // ====================================================
  // VALIDACIÓN CONTEXTUAL
  // ====================================================

  const handleEmailBlur = () => {

    setTouched(true);

    setError(
      validarEmail(email)
    );

  };


  // ====================================================
  // CERRAR PANEL
  // ====================================================

  const handleClose = () => {

    if (
      loading ||
      submittingRef.current
    ) {

      return;

    }

    Keyboard.dismiss();

    onClose?.();

  };


  // ====================================================
  // ENVIAR SOLICITUD DE RECUPERACIÓN
  // ====================================================

  const handleSubmit = async () => {

    if (
      !visible ||
      loading ||
      submittingRef.current
    ) {

      return;

    }

    const normalizedEmail =
      email.trim();

    const validationError =
      validarEmail(normalizedEmail);

    setTouched(true);

    setError(validationError);

    setRequestError(null);


    if (validationError) {

      emailRef.current?.focus();

      return;

    }


    submittingRef.current = true;

    setLoading(true);

    Keyboard.dismiss();


    try {

      const result =
        await onSendResetLink(normalizedEmail);


      if (!result?.ok) {

        setRequestError(

          result?.error ||
          'No pudimos procesar la solicitud. Intentá nuevamente.'

        );

      }

    }

    catch (error) {

      setRequestError(

        'No pudimos procesar la solicitud. Verificá tu conexión e intentá nuevamente.'

      );

    }

    finally {

      submittingRef.current = false;

      setLoading(false);

    }

  };


  // ====================================================
  // PRESENTACIÓN
  // ====================================================

  return (

    <BottomSheet

      visible={visible}

      title="Recuperar contraseña"

      onClose={handleClose}

      onClosed={onClosed}

      closeDisabled={loading}

      dismissOnBackdrop={!loading}

      compactHeader

      draggable

    >

      <View style={styles.container}>

        {/* ICONO PRINCIPAL */}

        <View style={styles.iconContainer}>

          <AppIcon

            name="lock-closed-outline"

            size={34}

            color={colors.primary}

          />

        </View>


        {/* DESCRIPCIÓN */}

        <AppText

          variant="body"

          color={colors.textSecondary}

          align="center"

          style={styles.description}

        >

          Ingresá tu correo electrónico para recibir
          un enlace de recuperación.

        </AppText>


        {/* CORREO ELECTRÓNICO */}

        <FormInput

          ref={emailRef}

          label="Correo electrónico"

          icon="mail-outline"

          placeholder="Ingresá tu correo"

          value={email}

          onChangeText={handleEmailChange}

          onBlur={handleEmailBlur}

          error={error}

          keyboardType="email-address"

          autoCapitalize="none"

          autoCorrect={false}

          autoComplete="email"

          returnKeyType="send"

          onSubmitEditing={handleSubmit}

          disabled={loading}

        />


        {/* ERROR DE SOLICITUD */}

        {!!requestError && (

          <View style={styles.errorContainer}>

            <AppIcon

              name="alert-circle-outline"

              size={22}

              color={colors.error}

            />

            <AppText

              variant="secondary"

              color={colors.error}

              style={styles.errorText}

              accessibilityLiveRegion="polite"

            >

              {requestError}

            </AppText>

          </View>

        )}


        {/* ENVIAR SOLICITUD */}

        <AppButton

          title="Enviar enlace de recuperación"

          variant="primary"

          size="large"

          fullWidth

          loading={loading}

          loadingTitle="Enviando solicitud..."

          onPress={handleSubmit}

          style={styles.submitButton}

        />

      </View>

    </BottomSheet>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  container: {

    width: '100%',

    gap: spacing.md,

    paddingBottom: spacing.sm,

  },

  iconContainer: {

    width: 76,

    height: 76,

    borderRadius: 38,

    backgroundColor: colors.primarySoft,

    alignItems: 'center',

    justifyContent: 'center',

    alignSelf: 'center',

  },

  description: {

    lineHeight: 22,

    marginBottom: spacing.xs,

  },

  submitButton: {

    marginTop: spacing.xs,

  },

  errorContainer: {

    flexDirection: 'row',

    alignItems: 'flex-start',

    backgroundColor: colors.errorSoft,

    padding: spacing.sm,

    borderRadius: radius.md,

    gap: spacing.sm,

  },

  errorText: {

    flex: 1,

    lineHeight: 20,

  },

});