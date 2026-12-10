import React, {
  useRef,
  useState,
} from 'react';

import {
  View,
  StyleSheet,
  Keyboard,
  Pressable,
  useWindowDimensions,
} from 'react-native';

import {
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

import ForgotPasswordSheet
  from '../components/auth/ForgotPasswordSheet';

import PasswordRecoverySuccessModal
  from '../components/auth/PasswordRecoverySuccessModal';

// ======================================================
// COMPONENTES REUTILIZABLES
// ======================================================

import AuthBackground
  from '../components/auth/AuthBackground';

import AuthHeader
  from '../components/auth/AuthHeader';

  import RoleSelectionSheet
  from '../components/auth/RoleSelectionSheet';

import FormInput
  from '../components/forms/FormInput';

import AppButton
  from '../components/ui/AppButton';

import AppText
  from '../components/ui/AppText';

import AnimatedEntrance
  from '../components/motion/AnimatedEntrance';


// ======================================================
// SISTEMA DE DISEÑO
// ======================================================

import {
  colors,
  spacing,
} from '../theme';


// ======================================================
// VALIDACIONES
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


const validarPassword = value => {

  if (!value) {

    return 'Ingresá tu contraseña.';

  }

  return null;

};


// ======================================================
// PANTALLA DE INICIO DE SESIÓN
// MEJORAS UI/UX - ACTIVIDAD 5.1
// ======================================================

export default function LoginScreen({

  onLogin,

  onNavigateRegister,

  onSendResetLink,

  roleSelectionVisible = false,

  onOpenRoleSelection,

  onCloseRoleSelection,

  loading = false,

}) {


  // ====================================================
  // DIMENSIONES DEL DISPOSITIVO
  // ====================================================

  const {
    height,
    width,
    fontScale,
  } = useWindowDimensions();


const insets = useSafeAreaInsets();


// Altura disponible descontando las áreas seguras.

const availableHeight = Math.max(

  0,

  height - insets.top - insets.bottom

);


// Dispositivos de altura reducida.

const smallScreen =

  availableHeight < 660;


// Distribución compacta.

const compactScreen =

  availableHeight < 800 ||

  width < 360 ||

  fontScale > 1.25;


// Altura adaptable de la ilustración.

const illustrationHeight =

  smallScreen

    ? 75

    : compactScreen

      ? 95

      : Math.min(

          145,

          availableHeight * 0.15

        );


  // ====================================================
  // ESTADOS DEL FORMULARIO
  // ====================================================

  const [email, setEmail] = useState('');

  const [password, setPassword] = useState('');


  const [errors, setErrors] = useState({

    email: null,

    password: null,

  });


  const [touched, setTouched] = useState({

    email: false,

    password: false,

  });


  const submittingRef = useRef(false);

// ======================================================
// RECUPERACIÓN DE CONTRASEÑA
// MEJORAS UI/UX - ACTIVIDAD 5.7
// ======================================================

const [
  forgotPasswordVisible,
  setForgotPasswordVisible,
] = useState(false);


const [
  recoveryInitialEmail,
  setRecoveryInitialEmail,
] = useState('');


const [
  recoverySuccessVisible,
  setRecoverySuccessVisible,
] = useState(false);

const [

    recoveryValidityMinutes,

    setRecoveryValidityMinutes,

] = useState(null);

const recoveryPendingRef =
  useRef(false);


const recoveryPanelActiveRef =
  useRef(false);
  // ====================================================
  // REFERENCIAS
  // ====================================================

  const emailRef = useRef(null);

  const passwordRef = useRef(null);


  // ====================================================
  // ACTUALIZACIÓN DEL CORREO
  // ====================================================

  const handleEmailChange = value => {

    setEmail(value);

    if (touched.email) {

      setErrors(previous => ({

        ...previous,

        email: validarEmail(value),

      }));

    }

  };


  // ====================================================
  // ACTUALIZACIÓN DE CONTRASEÑA
  // ====================================================

  const handlePasswordChange = value => {

    setPassword(value);

    if (touched.password) {

      setErrors(previous => ({

        ...previous,

        password: validarPassword(value),

      }));

    }

  };


  // ====================================================
  // VALIDACIÓN CONTEXTUAL
  // ====================================================

  const handleEmailBlur = () => {

    setTouched(previous => ({

      ...previous,

      email: true,

    }));

    setErrors(previous => ({

      ...previous,

      email: validarEmail(email),

    }));

  };


  const handlePasswordBlur = () => {

    setTouched(previous => ({

      ...previous,

      password: true,

    }));

    setErrors(previous => ({

      ...previous,

      password: validarPassword(password),

    }));

  };


  // ====================================================
  // INICIAR SESIÓN
  // ====================================================

  const handleSubmit = async () => {

    if (loading || submittingRef.current) {

      return;

    }


    const normalizedEmail = email.trim();


    const nextErrors = {

      email: validarEmail(normalizedEmail),

      password: validarPassword(password),

    };


    setTouched({

      email: true,

      password: true,

    });


    setErrors(nextErrors);


    // Priorizar el primer campo incorrecto.

    if (nextErrors.email) {

      emailRef.current?.focus();

      return;

    }


    if (nextErrors.password) {

      passwordRef.current?.focus();

      return;

    }


    // Evitar solicitudes simultáneas.

    submittingRef.current = true;


    Keyboard.dismiss();


    try {

      await onLogin(

        normalizedEmail,

        password

      );

    } finally {

      submittingRef.current = false;

    }

  };


//====================================
// ABRIR PANEL DE RECUPERACIÓN
// ======================================================

const handleForgotPassword = () => {

  if (

    loading ||

    submittingRef.current ||

    roleSelectionVisible ||

    recoveryPanelActiveRef.current ||

    recoverySuccessVisible

  ) {

    return;

  }


  Keyboard.dismiss();

  recoveryPendingRef.current = false;
  setRecoveryValidityMinutes(null);

  recoveryPanelActiveRef.current = true;

  setRecoveryInitialEmail(
    email.trim()
  );

  setForgotPasswordVisible(true);

};
// ======================================================
// CERRAR PANEL DE RECUPERACIÓN
// ======================================================

const handleCloseForgotPassword = () => {

  recoveryPendingRef.current = false;

  setForgotPasswordVisible(false);

};


// ======================================================
// PROCESAR SOLICITUD DE RECUPERACIÓN
// ======================================================

const handleSendRecoveryLink = async (
    recoveryEmail
) => {

    const result =
        await onSendResetLink(recoveryEmail);


    if (result?.ok) {

        setRecoveryValidityMinutes(

            result.vigenciaMinutos ?? null

        );


        // Mostrar la confirmacion despues
        // del cierre del BottomSheet.

        recoveryPendingRef.current = true;

        setForgotPasswordVisible(false);

    }


    return result;

};

// ======================================================
// FINALIZAR CIERRE DEL PANEL
// ======================================================

const handleRecoverySheetClosed = () => {

  recoveryPanelActiveRef.current = false;

  if (recoveryPendingRef.current) {

    recoveryPendingRef.current = false;

    setRecoverySuccessVisible(true);

  }

};


// ======================================================
// CERRAR CONFIRMACIÓN
// ======================================================

const handleCloseRecoverySuccess = () => {

  setRecoverySuccessVisible(false);

};
  // ====================================================
  // NAVEGACIÓN A REGISTRO
  // ====================================================

const handleRegister = () => {

 if (

  loading ||

  submittingRef.current ||

  recoveryPanelActiveRef.current ||

  recoverySuccessVisible ||

  roleSelectionVisible

) {

  return;

}

  Keyboard.dismiss();

  onOpenRoleSelection?.();

};

  // ====================================================
  // PRESENTACIÓN
  // ====================================================

  return (

    <AuthBackground>

     <View
  style={[

    styles.container,

    compactScreen &&
      styles.containerCompact,

    smallScreen &&
      styles.containerSmall,

  ]}
>
        {/* ============================================== */}
        {/* IDENTIDAD Y BIENVENIDA                         */}
        {/* ============================================== */}

        <View style={styles.stableHeader}>

       <AuthHeader

          title="¡Bienvenido!"

          subtitle="Ingresá a tu cuenta para seguir haciendo la diferencia."

          showBrand

          showSlogan

          showIllustration

          illustrationHeight={illustrationHeight}

          compact={compactScreen}

          centered

        />
        </View>


        {/* ============================================== */}
        {/* FORMULARIO                                     */}
        {/* ============================================== */}

      <AnimatedEntrance

  index={1}

  style={[

    styles.form,

    compactScreen && styles.formCompact,

  ]}

>

          {/* Correo electrónico */}

          <FormInput

            ref={emailRef}

            label="Correo electrónico"

            icon="mail-outline"

            placeholder="Ingresá tu correo"

            value={email}

            onChangeText={handleEmailChange}

            onBlur={handleEmailBlur}

            error={errors.email}

            keyboardType="email-address"

            autoCapitalize="none"

            autoCorrect={false}

            autoComplete="email"

            returnKeyType="next"

            submitBehavior="submit"

            onSubmitEditing={() => {

              passwordRef.current?.focus();

            }}

            disabled={loading}

          />


          {/* Contraseña */}

          <FormInput

            ref={passwordRef}

            label="Contraseña"

            icon="lock-closed-outline"

            placeholder="Ingresá tu contraseña"

            value={password}

            onChangeText={handlePasswordChange}

            onBlur={handlePasswordBlur}

            error={errors.password}

            secureTextEntry

            togglePasswordVisibility

            autoCapitalize="none"

            autoCorrect={false}

            autoComplete="current-password"

            returnKeyType="go"

            onSubmitEditing={handleSubmit}

            disabled={loading}

           style={[

  styles.passwordField,

  compactScreen && styles.passwordFieldCompact,

]}

          />


          {/* Recuperación de contraseña */}

          <Pressable

            accessibilityRole="button"

            accessibilityLabel={
              'Recuperar contraseña'
            }

            accessibilityState={{
              disabled: loading,
            }}

            disabled={loading}

            onPress={handleForgotPassword}

            style={({ pressed }) => [

              styles.forgotPassword,

              pressed && styles.linkPressed,

              loading && styles.linkDisabled,

            ]}

          >

            <AppText

              variant="buttonSmall"

              color={colors.primary}

              align="right"

            >

              ¿Olvidaste tu contraseña?

            </AppText>

          </Pressable>


          {/* Iniciar sesión */}

          <AppButton

            title="Iniciar sesión"

            iconRight="arrow-forward-outline"

            variant="primary"

            size="large"

            fullWidth

            loading={loading}

            loadingTitle="Iniciando sesión..."

            onPress={handleSubmit}

            style={styles.loginButton}

          />

        </AnimatedEntrance>


        {/* ============================================== */}
        {/* REGISTRO                                       */}
        {/* ============================================== */}

    <AnimatedEntrance

  index={2}

  style={[

    styles.registerSection,

    compactScreen && styles.registerSectionCompact,

  ]}

>

          <View style={styles.divider}>

            <View style={styles.dividerLine} />

            <AppText

              variant="secondary"

              color={colors.textSecondary}

              align="center"

              style={styles.dividerText}

            >

              ¿Todavía no tenés cuenta?

            </AppText>

            <View style={styles.dividerLine} />

          </View>


          <AppButton

            title="Crear una cuenta"

            iconLeft="person-add-outline"

            variant="outline"

            size="large"

            fullWidth

            disabled={loading}

            onPress={handleRegister}

            style={styles.registerButton}

          />

        </AnimatedEntrance>

      </View>


      {/* ============================================== */}
      {/* PANEL EMERGENTE DE SELECCIÓN DE ROL            */}
      {/* MEJORAS UI/UX - ACTIVIDAD 5.2                  */}
      {/* ============================================== */}

      <RoleSelectionSheet

        visible={roleSelectionVisible}

        onClose={onCloseRoleSelection}

        onSelectRole={onNavigateRegister}

      />

      {/* ==============================================
    PANEL DE RECUPERACIÓN DE CONTRASEÑA
    MEJORAS UI/UX - ACTIVIDAD 5.7
============================================== */}

<ForgotPasswordSheet

  visible={forgotPasswordVisible}

  initialEmail={recoveryInitialEmail}

  onClose={handleCloseForgotPassword}

  onClosed={handleRecoverySheetClosed}

  onSendResetLink={handleSendRecoveryLink}

/>


{/* ==============================================
    CONFIRMACIÓN DE SOLICITUD DE RECUPERACIÓN
============================================== */}

<PasswordRecoverySuccessModal

    visible={recoverySuccessVisible}

    vigenciaMinutos={recoveryValidityMinutes}

    onClose={handleCloseRecoverySuccess}

/>

    </AuthBackground>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  // ====================================================
  // CONTENEDOR PRINCIPAL
  // ====================================================

  container: {

    flexGrow: 1,

    width: '100%',

    maxWidth: 460,

    alignSelf: 'center',

    paddingHorizontal: 24,

    paddingTop: 20,

    paddingBottom: 28,

    justifyContent: 'center',

  },


  containerCompact: {

    paddingHorizontal: 22,

    paddingTop: 14,

    paddingBottom: 20,

  },


  containerSmall: {

    paddingHorizontal: 20,

    paddingTop: 8,

    paddingBottom: 14,

  },


  // ====================================================
  // FORMULARIO
  // ====================================================

  stableHeader: {
    width: '100%',
    flexShrink: 0,
  },

  form: {

    width: '100%',

    marginTop: 20,

  },


  formCompact: {

    marginTop: 12,

  },


  passwordField: {

    marginTop: 14,

  },


  passwordFieldCompact: {

    marginTop: 8,

  },


  // ====================================================
  // RECUPERACIÓN DE CONTRASEÑA
  // ====================================================

  forgotPassword: {

    alignSelf: 'flex-end',

    minHeight: 44,

    justifyContent: 'center',

    paddingVertical: 4,

  },


  linkPressed: {

    opacity: 0.6,

  },


  linkDisabled: {

    opacity: 0.5,

  },


  // ====================================================
  // BOTONES
  // ====================================================

  loginButton: {

    marginTop: 2,

    backgroundColor: colors.primaryDark,

    borderColor: colors.primaryDark,

  },


  registerSection: {

    width: '100%',

    marginTop: 18,

  },


  registerSectionCompact: {

    marginTop: 12,

  },


  registerButton: {

    backgroundColor: colors.white,

  },


  // ====================================================
  // DIVISOR
  // ====================================================

  divider: {

    flexDirection: 'row',

    alignItems: 'center',

    marginBottom: 10,

    gap: spacing.sm,

  },


  dividerLine: {

    flex: 1,

    height: 1,

    backgroundColor: colors.divider,

  },


  dividerText: {

    flexShrink: 1,

  },

});