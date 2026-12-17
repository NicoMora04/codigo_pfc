import React, {
  useRef,
  useState,
  useLayoutEffect,
} from 'react';

import {
  View,
  StyleSheet,
  Keyboard,
  useWindowDimensions,
} from 'react-native';

import {
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import {

    PASSWORD_MIN_LENGTH,

    validarPasswordNueva,

} from '../utils/passwordPolicy';


// ======================================================
// COMPONENTES REUTILIZABLES
// ======================================================

import AuthBackground
  from '../components/auth/AuthBackground';

import AuthFormHeader
  from '../components/auth/AuthFormHeader';

import FormInput
  from '../components/forms/FormInput';

import FormPhoneInput, {
    PHONE_COUNTRIES,
} from '../components/forms/FormPhoneInput';

import {
    construirTelefonoInternacional,
    validarTelefonoArgentina,
} from '../utils/telefono';

import FormSection
  from '../components/forms/FormSection';

import PasswordRequirements
  from '../components/forms/PasswordRequirements';

import {useLegalConsent, LegalFields} from '../components/legal/LegalConsent';
import AppButton
  from '../components/ui/AppButton';

import ConfirmModal
  from '../components/ConfirmModal';

import AnimatedEntrance
  from '../components/motion/AnimatedEntrance';

import {
  colors,
  spacing,
} from '../theme';


// ======================================================
// CONFIGURACIÓN Y VALIDACIONES
// ======================================================

const EMAIL_REGEX =
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/;





const INITIAL_VALUES = {

  nombre: '',

  apellido: '',

  telefono: '',

  email: '',

  password: '',

};


const FIELD_ORDER = [

  'nombre',

  'apellido',

  'telefono',

  'email',

  'password',

];


// ======================================================
// VALIDACIÓN DE CAMPOS
// ======================================================

const validateField = (field, value) => {

  switch (field) {

    case 'nombre':

      if (!value.trim()) {

        return 'Ingresá tu nombre.';

      }

      if (value.trim().length < 2) {

        return 'Mínimo 2 caracteres.';

      }

      return null;


    case 'apellido':

      if (!value.trim()) {

        return 'Ingresá tu apellido.';

      }

      if (value.trim().length < 2) {

        return 'Mínimo 2 caracteres.';

      }

      return null;


case 'telefono':

    if (value.trim() === '') {

        return null;

    }


    if (!validarTelefonoArgentina(value)) {

        return (

            'Ingresá los 10 dígitos de tu celular, ' +

            'incluyendo el código de área.'

        );

    }


    return null;

    case 'email':

      if (!value.trim()) {

        return 'Ingresá tu correo electrónico.';

      }

      if (!EMAIL_REGEX.test(value.trim())) {

        return 'Ingresá un correo electrónico válido.';

      }

      return null;

case 'password':

    return validarPasswordNueva(value);


    default:

      return null;

  }

};


// ======================================================
// REGISTRO DE VOLUNTARIO
// MEJORAS UI/UX - ACTIVIDAD 5.3
// ======================================================

export default function RegisterVoluntario({

  onRegister,

  onBack,

  nativeBackRef,

  loading = false,

  showAlert,

}) {
  const legal = useLegalConsent();


  // ====================================================
  // ADAPTACIÓN AL DISPOSITIVO
  // ====================================================

  const {
    width,
    height,
    fontScale,
  } = useWindowDimensions();

  const insets = useSafeAreaInsets();


  const availableHeight = Math.max(

    0,

    height - insets.top - insets.bottom

  );


  const compact =

    availableHeight < 800 ||

    fontScale > 1.2;


  const useTwoColumns =

    width >= 350 &&

    fontScale <= 1.2;


  // ====================================================
  // ESTADO DEL FORMULARIO
  // ====================================================

  const [values, setValues] =
    useState(INITIAL_VALUES);

  const [errors, setErrors] =
    useState({});

  const [touched, setTouched] =
    useState({});

  const [exitVisible, setExitVisible] =
    useState(false);

  const submittingRef = useRef(false);


  // ====================================================
  // REFERENCIAS DE LOS CAMPOS
  // ====================================================

  const nombreRef = useRef(null);

  const apellidoRef = useRef(null);

  const telefonoRef = useRef(null);

  const emailRef = useRef(null);

  const passwordRef = useRef(null);


  const fieldRefs = {

    nombre: nombreRef,

    apellido: apellidoRef,

    telefono: telefonoRef,

    email: emailRef,

    password: passwordRef,

  };


  // ====================================================
  // ACTUALIZACIÓN Y VALIDACIÓN CONTEXTUAL
  // ====================================================

  const handleChange = (field, value) => {

    setValues(previous => ({

      ...previous,

      [field]: value,

    }));


    if (touched[field]) {

      setErrors(previous => ({

        ...previous,

        [field]: validateField(field, value),

      }));

    }

  };


  const handleBlur = field => {

    setTouched(previous => ({

      ...previous,

      [field]: true,

    }));


    setErrors(previous => ({

      ...previous,

      [field]: validateField(

        field,

        values[field]

      ),

    }));

  };


  // ====================================================
  // VALIDACIÓN COMPLETA
  // ====================================================

  const validateForm = () => {

    const nextErrors = {};

    const nextTouched = {};


    FIELD_ORDER.forEach(field => {

      nextErrors[field] = validateField(

        field,

        values[field]

      );

      nextTouched[field] = true;

    });


    setErrors(nextErrors);

    setTouched(nextTouched);


    const firstInvalidField =
      FIELD_ORDER.find(

        field => Boolean(nextErrors[field])

      );


    if (firstInvalidField) {

      fieldRefs[firstInvalidField]

        ?.current

        ?.focus();

      return false;

    }


    return true;

  };


  // ====================================================
  // PREVENIR PÉRDIDA ACCIDENTAL DE INFORMACIÓN
  // ====================================================

  const hasUnsavedChanges = () => {

    return Object.values(values).some(

      value => value.length > 0

    );

  };


  const handleBack = () => {

    if (loading || submittingRef.current) {

      return;

    }


    Keyboard.dismiss();


    if (hasUnsavedChanges()) {

      setExitVisible(true);

      return;

    }


    onBack?.();

  };


  // INT-M01: el botón Android comparte la lógica del botón visual.
  // Actualizar el callback tras cada render para usar los datos y etapa vigentes.
  useLayoutEffect(() => {
    if (!nativeBackRef) return;
    const onNativeBack = () => {
      if (loading || submittingRef.current || exitVisible) return;
      if (Keyboard.isVisible?.()) {
        Keyboard.dismiss();
        return;
      }
      handleBack();
    };
    nativeBackRef.current = onNativeBack;
    return () => {
      if (nativeBackRef.current === onNativeBack) nativeBackRef.current = null;
    };
  });

  const confirmExit = () => {

    if (loading || submittingRef.current) {

      return;

    }

    setExitVisible(false);

    onBack?.();

  };


  // ====================================================
  // ENVÍO DEL REGISTRO
  // ====================================================

  const handleSubmit = async () => {
    if (!legal.ready) return;

    if (loading || submittingRef.current) {

      return;

    }


    if (!validateForm()) {

      return;

    }


    submittingRef.current = true;

    Keyboard.dismiss();


    try {

      const resultado = await onRegister({
        aceptacion_legal: legal.payload,

        nombre: values.nombre.trim(),

        apellido: values.apellido.trim(),

        email: values.email.trim(),

        password: values.password,

        telefono: values.telefono.trim()

    ? construirTelefonoInternacional(

        PHONE_COUNTRIES[0].dialCode,

        values.telefono

    )

    : null,

        rol: 'VOLUNTARIO',

      });
      if (resultado?.legalChanged) legal.reload();

    } catch (error) {

      showAlert?.(

        'error',

        'No se pudo completar el registro',

        'Ocurrió un error inesperado. Intentá nuevamente.'

      );

    } finally {

      submittingRef.current = false;

    }

  };


  // ====================================================
  // PRESENTACIÓN
  // ====================================================

  return (

    <AuthBackground showBottom={false}>

      <View

        style={[

          styles.container,

          compact && styles.containerCompact,

        ]}

      >

        {/* ============================================== */}
        {/* ENCABEZADO                                     */}
        {/* ============================================== */}

        <AnimatedEntrance index={0}>

          <AuthFormHeader

            navigationTitle="Crear cuenta"

            title="Registro de voluntario"

            subtitle="Sumate a una comunidad que ayuda."

            onBack={handleBack}

            backLabel="Volver a la selección de rol"

            backDisabled={loading}

            compact={compact}

          />

        </AnimatedEntrance>


        {/* ============================================== */}
        {/* DATOS PERSONALES                               */}
        {/* ============================================== */}

        <AnimatedEntrance

          index={1}

          style={styles.personalSection}

        >

          <FormSection

            titulo="Datos personales"

            icono="person-outline"

            mostrarIcono

            style={styles.section}

            contentStyle={styles.sectionContent}

          >

            <View

              style={[

                styles.nameFields,

                useTwoColumns
                  ? styles.nameFieldsRow
                  : styles.nameFieldsColumn,

              ]}

            >

              <View

                style={

                  useTwoColumns
                    ? styles.halfField
                    : styles.fullField

                }

              >

           <FormInput

    ref={nombreRef}

    label="Nombre"

    required

    placeholder="Tu nombre"

    value={values.nombre}

    onChangeText={value =>
        handleChange('nombre', value)
    }

    onBlur={() =>
        handleBlur('nombre')
    }

    error={errors.nombre}

    autoCapitalize="words"

    autoComplete="given-name"

    returnKeyType="next"

    submitBehavior="submit"

    onSubmitEditing={() =>
        apellidoRef.current?.focus()
    }

    disabled={loading}

/>
              </View>


              <View

                style={

                  useTwoColumns
                    ? styles.halfField
                    : styles.fullField

                }

              >

                <FormInput

                  ref={apellidoRef}

                  label="Apellido"

                  required

                  placeholder="Tu apellido"

                  value={values.apellido}

                  onChangeText={value =>
                    handleChange('apellido', value)
                  }

                  onBlur={() =>
                    handleBlur('apellido')
                  }

                  error={errors.apellido}

                  autoCapitalize="words"

                  autoComplete="family-name"

                  returnKeyType="next"

                  submitBehavior="submit"

                  onSubmitEditing={() =>
                    telefonoRef.current?.focus()
                  }

                  disabled={loading}

                />

              </View>

            </View>


            <FormPhoneInput

    ref={telefonoRef}

   label="Celular"

    optional

    country={PHONE_COUNTRIES[0]}

    value={values.telefono}

    onChangeText={value =>
        handleChange('telefono', value)
    }

    onBlur={() =>
        handleBlur('telefono')
    }

    error={errors.telefono}

    returnKeyType="next"

    onSubmitEditing={() =>
        emailRef.current?.focus()
    }

    disabled={loading}

/>
          </FormSection>

        </AnimatedEntrance>


        {/* ============================================== */}
        {/* DATOS DE ACCESO                                */}
        {/* ============================================== */}

        <AnimatedEntrance index={2}>

          <FormSection

            titulo="Datos de acceso"

            icono="lock-closed-outline"

            mostrarIcono

            separadorInferior={false}

            style={styles.section}

            contentStyle={styles.sectionContent}

          >

            <FormInput

              ref={emailRef}

              label="Correo electrónico"

              required

              icon="mail-outline"

              placeholder="ejemplo@correo.com"

              value={values.email}

              onChangeText={value =>
                handleChange('email', value)
              }

              onBlur={() =>
                handleBlur('email')
              }

              error={errors.email}

              keyboardType="email-address"

              autoCapitalize="none"

              autoCorrect={false}

              autoComplete="email"

              returnKeyType="next"

              submitBehavior="submit"

              onSubmitEditing={() =>
                passwordRef.current?.focus()
              }

              disabled={loading}

            />


            <View style={styles.passwordContainer}>

              <FormInput

                ref={passwordRef}

                label="Contraseña"

                required

                icon="lock-closed-outline"

                placeholder="Creá tu contraseña"

                value={values.password}

                onChangeText={value =>
                  handleChange('password', value)
                }

                onBlur={() =>
                  handleBlur('password')
                }

                error={errors.password}

                secureTextEntry

                togglePasswordVisibility

                autoCapitalize="none"

                autoCorrect={false}

                autoComplete="new-password"

                returnKeyType="go"

                onSubmitEditing={handleSubmit}

                disabled={loading}

              />


              <PasswordRequirements

                password={values.password}

                minLength={PASSWORD_MIN_LENGTH}

              />

            </View>

          </FormSection>

        </AnimatedEntrance>


        {/* ============================================== */}
        {/* ACCIÓN PRINCIPAL                               */}
        {/* ============================================== */}

        <AnimatedEntrance

          index={3}

          style={[

            styles.actions,

            compact && styles.actionsCompact,

          ]}

        >

          <LegalFields legal={legal}/>
          <AppButton
            disabled={!legal.ready}

            title="Crear mi cuenta"

            iconRight="arrow-forward-outline"

            variant="primary"

           size="medium"

            fullWidth

            loading={loading}

            loadingTitle="Creando tu cuenta..."

            onPress={handleSubmit}

            style={styles.submitButton}

          />

        </AnimatedEntrance>


      </View>


      {/* ============================================== */}
      {/* CONFIRMACIÓN DE SALIDA                         */}
      {/* ============================================== */}

      <ConfirmModal

        visible={exitVisible}

        title="¿Querés salir del registro?"

        message={
          'Los datos que ingresaste se perderán si abandonás el formulario.'
        }

        cancelText="Continuar"

        confirmText="Salir"

        destructive

        icon="alert-circle-outline"

        onCancel={() =>
          setExitVisible(false)
        }

        onConfirm={confirmExit}

      />

    </AuthBackground>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  container: {

    flexGrow: 1,

    width: '100%',

    maxWidth: 520,

    alignSelf: 'center',

    paddingHorizontal: 22,

    paddingTop: 10,

   paddingBottom: 16,

    justifyContent: 'center',

  },


  containerCompact: {

    paddingHorizontal: 20,

    paddingTop: 6,

    paddingBottom: 20,

  },


  personalSection: {

    marginTop: 4,

  },


  section: {

    paddingTop: 8,

    paddingBottom: 10,

    gap: 8,

    backgroundColor: colors.transparent,

  },


  sectionContent: {

    gap: 10,

  },


  nameFields: {

    width: '100%',

    gap: 10,

  },


  nameFieldsRow: {

    flexDirection: 'row',

    alignItems: 'flex-start',

  },


  nameFieldsColumn: {

    flexDirection: 'column',

  },


  halfField: {

    flex: 1,

    minWidth: 0,

  },


  fullField: {

    width: '100%',

  },


  passwordContainer: {

    gap: 6,

  },


actions: {

  marginTop: 10,

},

actionsCompact: {

  marginTop: 6,

},


  submitButton: {

    backgroundColor: colors.primaryDark,

    borderColor: colors.primaryDark,

  },

});