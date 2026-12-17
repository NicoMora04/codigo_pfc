import React, {

    useEffect,

    useLayoutEffect,

    useRef,

    useState,

} from 'react';
import {

    PASSWORD_MIN_LENGTH,

    validarPasswordNueva,

} from '../utils/passwordPolicy';

import {

    View,

    StyleSheet,

    ActivityIndicator,

    Keyboard,

    useWindowDimensions,

    ScrollView,

    KeyboardAvoidingView,

    Platform,

} from 'react-native';
import {
  useSafeAreaInsets,
} from 'react-native-safe-area-context';


// ======================================================
// SERVICIOS
// ======================================================

import {
  obtenerTiposActividad,
} from '../services/oportunidadService';

import {
  buscarUbicacionesPorTexto,
} from '../services/ubicacionService';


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

import FormStepIndicator
  from '../components/forms/FormStepIndicator';

import FormActivitySelector
    from '../components/forms/FormActivitySelector';

import FormSection
  from '../components/forms/FormSection';

import FormFooter
  from '../components/forms/FormFooter';

import PasswordRequirements
  from '../components/forms/PasswordRequirements';

import AppText
  from '../components/ui/AppText';

import AppIcon
  from '../components/ui/AppIcon';

import {useLegalConsent, LegalFields} from '../components/legal/LegalConsent';
import AppButton
  from '../components/ui/AppButton';

import AnimatedPressable
  from '../components/motion/AnimatedPressable';

import ScreenTransition
  from '../components/motion/ScreenTransition';

import ConfirmModal
  from '../components/ConfirmModal';


// ======================================================
// UTILIDADES
// ======================================================

import {
  construirTelefonoInternacional,
  validarTelefonoArgentina,
} from '../utils/telefono';

import {
  colors,
  spacing,
  radius,
} from '../theme';


// ======================================================
// CONFIGURACIÓN
// ======================================================

const STEPS = [

  'Datos',

  'Perfil',

  'Acceso',

];

const EMAIL_REGEX =
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const CUIT_REGEX =
  /^\d{11}$/;



const DESCRIPTION_MAX_LENGTH = 500;

const INITIAL_VALUES = {

  razonSocial: '',

  cuit: '',

  telefono: '',

  descripcion: '',

  email: '',

  password: '',

};

const STEP_FIELDS = {

  1: [
    'razonSocial',
    'cuit',
    'telefono',
    'ubicacion',
  ],

  2: [
    'descripcion',
    'tiposActividad',
  ],

  3: [
    'email',
    'password',
  ],

};


// ======================================================
// REGISTRO DE ORGANIZACIÓN
// ======================================================

export default function RegisterOrganizacion({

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


  // ====================================================
  // ESTADO DEL FORMULARIO
  // ====================================================

  const [step, setStep] =
    useState(1);

  const [values, setValues] =
    useState(INITIAL_VALUES);

  const [errors, setErrors] =
    useState({});

  const [touched, setTouched] =
    useState({});

  const [exitVisible, setExitVisible] =
    useState(false);

  const submittingRef = useRef(false);

  const scrollRef = useRef(null);
  const locationAutoScrollDoneRef = useRef(false);

const previousStepRef = useRef(step);
  // ====================================================
  // REFERENCIAS
  // ====================================================

  const razonSocialRef = useRef(null);

  const cuitRef = useRef(null);

  const telefonoRef = useRef(null);

  const ubicacionRef = useRef(null);

  const emailRef = useRef(null);

  const passwordRef = useRef(null);


  const fieldRefs = {

    razonSocial: razonSocialRef,

    cuit: cuitRef,

    telefono: telefonoRef,

    ubicacion: ubicacionRef,

    email: emailRef,

    password: passwordRef,

  };


  // ====================================================
  // ESTADO DE UBICACIÓN
  // ====================================================

  const [
    busquedaUbicacion,
    setBusquedaUbicacion,
  ] = useState('');

  const [
    resultadosUbicacion,
    setResultadosUbicacion,
  ] = useState([]);

  const [
    ubicacionSeleccionada,
    setUbicacionSeleccionada,
  ] = useState(null);

  const [
    buscandoUbicacion,
    setBuscandoUbicacion,
  ] = useState(false);

  const [
    errorBusqueda,
    setErrorBusqueda,
  ] = useState(null);

  const [
    reintentoUbicacion,
    setReintentoUbicacion,
  ] = useState(0);

  const [
    busquedaRealizada,
    setBusquedaRealizada,
  ] = useState(false);


  // ====================================================
  // ESTADO DE TIPOS DE ACTIVIDAD
  // ====================================================

  const [
    tiposActividad,
    setTiposActividad,
  ] = useState([]);

  const [
    tiposSeleccionados,
    setTiposSeleccionados,
  ] = useState([]);

  const [
    cargandoTipos,
    setCargandoTipos,
  ] = useState(true);

  const [
    errorTipos,
    setErrorTipos,
  ] = useState(null);

  const [
    reintentoTipos,
    setReintentoTipos,
  ] = useState(0);


  // ====================================================
// RESTABLECER DESPLAZAMIENTO AL CAMBIAR DE ETAPA
// ====================================================

useLayoutEffect(() => {

    if (previousStepRef.current === step) {

        return;

    }

    previousStepRef.current = step;


    const frame = requestAnimationFrame(() => {

        scrollRef.current?.scrollTo({

            y: 0,

            animated: false,

        });

    });


    return () => {

        cancelAnimationFrame(frame);

    };

}, [step]);

  // ====================================================
  // CARGAR TIPOS DE ACTIVIDAD
  // ====================================================

  useEffect(() => {

    let active = true;

    const cargarTipos = async () => {

      setCargandoTipos(true);

      setErrorTipos(null);

      try {

        const data =
          await obtenerTiposActividad();

        if (!active) {
          return;
        }

        const lista =
          Array.isArray(data?.tiposActividad)

            ? data.tiposActividad

            : [];

        setTiposActividad(lista);

        if (lista.length === 0) {

          setErrorTipos(
            'No hay tipos de actividad disponibles.'
          );

        }

      }

      catch (error) {

        if (!active) {
          return;
        }

        setErrorTipos(
          'No se pudieron cargar los tipos de actividad.'
        );

      }

      finally {

        if (active) {
          setCargandoTipos(false);
        }

      }

    };

    cargarTipos();

    return () => {
      active = false;
    };

  }, [reintentoTipos]);


  // ====================================================
  // BUSCAR UBICACIONES
  // ====================================================

  useEffect(() => {

    let active = true;

    if (

      ubicacionSeleccionada ||

      busquedaUbicacion.trim().length < 3

    ) {

      setResultadosUbicacion([]);

      setBuscandoUbicacion(false);

      setErrorBusqueda(null);

      setBusquedaRealizada(false);

      return;

    }

    setBuscandoUbicacion(true);

    setErrorBusqueda(null);

    setBusquedaRealizada(false);

    const timeout = setTimeout(async () => {

      try {

        const data =
          await buscarUbicacionesPorTexto(

            null,

            busquedaUbicacion.trim()

          );

        if (!active) {
          return;
        }

        setResultadosUbicacion(

          Array.isArray(data?.resultados)

            ? data.resultados

            : []

        );

        setBusquedaRealizada(true);

      }

      catch (error) {

        if (!active) {
          return;
        }

        setResultadosUbicacion([]);

        setErrorBusqueda(
          'No se pudo realizar la búsqueda de ubicación.'
        );

      }

      finally {

        if (active) {
          setBuscandoUbicacion(false);
        }

      }

    }, 600);

    return () => {

      active = false;

      clearTimeout(timeout);

    };

  }, [
    busquedaUbicacion,
    ubicacionSeleccionada,
    reintentoUbicacion,
  ]);

  // ======================================================
// DESPLAZAMIENTO AUTOMÁTICO DE RESULTADOS DE UBICACIÓN
// MEJORAS UI/UX - ACTIVIDAD 5.4
// ======================================================

useEffect(() => {

    if (

        step !== 1 ||

        buscandoUbicacion ||

        ubicacionSeleccionada ||

        resultadosUbicacion.length === 0 ||

        locationAutoScrollDoneRef.current

    ) {

        return;

    }


    const timeout = setTimeout(() => {

        if (!scrollRef.current) {
            return;
        }

        locationAutoScrollDoneRef.current = true;

        scrollRef.current.scrollToEnd({

            animated: true,

        });

    }, 150);


    return () => clearTimeout(timeout);

}, [

    step,

    buscandoUbicacion,

    ubicacionSeleccionada,

    resultadosUbicacion.length,

]);

  // ====================================================
  // VALIDACIÓN DE CAMPOS
  // ====================================================

  const validateField = (field, value) => {

    switch (field) {

      case 'razonSocial':

        if (!value.trim()) {
          return 'Ingresá la razón social.';
        }

        if (value.trim().length < 3) {
          return 'Ingresá al menos 3 caracteres.';
        }

        if (value.trim().length > 150) {
          return 'Máximo 150 caracteres.';
        }

        return null;


      case 'cuit':

        if (!CUIT_REGEX.test(value.trim())) {

          return 'El CUIT debe contener 11 dígitos.';

        }

        return null;


      case 'telefono':

        if (!value.trim()) {

          return 'Ingresá el celular institucional.';

        }

        if (!validarTelefonoArgentina(value)) {

          return (
            'Ingresá los 10 dígitos del celular, ' +
            'incluyendo el código de área.'
          );

        }

        return null;


      case 'ubicacion':

        if (!value) {

          return 'Seleccioná una ubicación de la lista.';

        }

        return null;


      case 'descripcion':

        if (
          value.trim().length >
          DESCRIPTION_MAX_LENGTH
        ) {

          return 'Máximo 500 caracteres.';

        }

        return null;


      case 'tiposActividad':

        if (
          !Array.isArray(value) ||
          value.length === 0
        ) {

          return 'Seleccioná al menos un tipo de actividad.';

        }

        return null;


      case 'email':

        if (!value.trim()) {

          return 'Ingresá el correo institucional.';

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


  // ====================================================
  // ACTUALIZAR CAMPOS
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
  // ACTUALIZAR UBICACIÓN
  // ====================================================

 const cambiarBusquedaUbicacion = texto => {

    const textoNormalizado = texto.trim();

    if (textoNormalizado.length === 0) {

        locationAutoScrollDoneRef.current = false;

    }

    setBusquedaUbicacion(texto);

    setUbicacionSeleccionada(null);

    // Limpiar únicamente cuando no se alcanza
    // la cantidad mínima de caracteres.

    if (textoNormalizado.length < 3) {

        setResultadosUbicacion([]);

    }

    if (touched.ubicacion) {

        setErrors(previous => ({

            ...previous,

            ubicacion:
                'Seleccioná una ubicación de la lista.',

        }));

    }

};

  const seleccionarUbicacion = resultado => {

    setUbicacionSeleccionada(resultado);

    setBusquedaUbicacion(

      resultado.detalle ||
      resultado.nombre ||
      ''

    );

    setResultadosUbicacion([]);

    setErrorBusqueda(null);

    setErrors(previous => ({

      ...previous,

      ubicacion: null,

    }));

    Keyboard.dismiss();

  };


  // ====================================================
  // ACTUALIZAR TIPOS DE ACTIVIDAD
  // ====================================================

  const cambiarTiposActividad = nuevosTipos => {

    setTiposSeleccionados(nuevosTipos);

    if (touched.tiposActividad) {

      setErrors(previous => ({

        ...previous,

        tiposActividad: validateField(

          'tiposActividad',

          nuevosTipos

        ),

      }));

    }

  };


  // ====================================================
  // OBTENER VALORES COMPLETOS
  // ====================================================

  const getAllValues = () => ({

    ...values,

    ubicacion: ubicacionSeleccionada,

    tiposActividad: tiposSeleccionados,

  });


  // ====================================================
  // VALIDAR ETAPAS
  // ====================================================

  const validateSteps = stepsToValidate => {

    const allValues = getAllValues();

    const nextErrors = {};

    const nextTouched = {};

    const fields = stepsToValidate.flatMap(

      number => STEP_FIELDS[number] || []

    );

    fields.forEach(field => {

      nextErrors[field] =
        validateField(field, allValues[field]);

      nextTouched[field] = true;

    });

    setErrors(previous => ({

      ...previous,

      ...nextErrors,

    }));

    setTouched(previous => ({

      ...previous,

      ...nextTouched,

    }));

    const firstInvalidField = fields.find(

      field => Boolean(nextErrors[field])

    );

    return {

      valid: !firstInvalidField,

      firstInvalidField,

    };

  };


  // ====================================================
  // AVANZAR ENTRE ETAPAS
  // ====================================================

  const handleNext = () => {

    if (loading || submittingRef.current) {
      return;
    }

    const result = validateSteps([step]);

    if (!result.valid) {

      fieldRefs[result.firstInvalidField]
        ?.current
        ?.focus();

      return;

    }

    Keyboard.dismiss();

    setStep(previous =>
      Math.min(3, previous + 1)
    );

  };


  const handlePrevious = () => {

    if (loading || submittingRef.current) {
      return;
    }

    Keyboard.dismiss();

    setStep(previous =>
      Math.max(1, previous - 1)
    );

  };


  // ====================================================
  // ABANDONAR REGISTRO
  // ====================================================

  const hasUnsavedChanges = () => {

    return (

      Object.values(values).some(
        value => value.length > 0
      ) ||

      busquedaUbicacion.length > 0 ||

      ubicacionSeleccionada !== null ||

      tiposSeleccionados.length > 0

    );

  };


  const handleBack = () => {

    if (loading || submittingRef.current) {
      return;
    }

    Keyboard.dismiss();

    if (step > 1) {

      handlePrevious();

      return;

    }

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
  // REGISTRAR ORGANIZACIÓN
  // ====================================================

  const handleSubmit = async () => {
    if (!legal.ready) return;

    if (loading || submittingRef.current) {
      return;
    }

    const result = validateSteps([1, 2, 3]);

    if (!result.valid) {

      const invalidStep = [1, 2, 3].find(

        number => STEP_FIELDS[number].includes(
          result.firstInvalidField
        )

      );

      if (invalidStep !== step) {

        Keyboard.dismiss();

        setStep(invalidStep || 1);

      } else {

        fieldRefs[result.firstInvalidField]
          ?.current
          ?.focus();

      }

      return;

    }

    const telefonoCompleto =
      construirTelefonoInternacional(

        PHONE_COUNTRIES[0].dialCode,

        values.telefono

      );

    submittingRef.current = true;

    Keyboard.dismiss();

    try {

      const resultado = await onRegister({
        aceptacion_legal: legal.payload,

        razon_social:
          values.razonSocial.trim(),

        cuit:
          values.cuit.trim(),

      telefono:
    telefonoCompleto,

contacto_institucional_visible:
    true,

email:
    values.email.trim(),

        password:
          values.password,

        descripcion:
          values.descripcion.trim(),

        ubicacion: {

          latitud:
            ubicacionSeleccionada.latitud,

          longitud:
            ubicacionSeleccionada.longitud,

          direccion:
            ubicacionSeleccionada.detalle ||
            ubicacionSeleccionada.nombre,

          localidad:
            ubicacionSeleccionada.localidad,

          provincia:
            ubicacionSeleccionada.provincia,

        },

        tipos_actividad:
          tiposSeleccionados,

        rol:
          'ORGANIZACION',

      });
      if (resultado?.legalChanged) legal.reload();

    }

    catch (error) {

      showAlert?.(

        'error',

        'No se pudo completar el registro',

        'Ocurrió un error inesperado. Intentá nuevamente.'

      );

    }

    finally {

      submittingRef.current = false;

    }

  };


  // ====================================================
  // MENSAJE DE ERROR REUTILIZABLE
  // ====================================================

  const renderError = message => {

    if (!message) {
      return null;
    }

    return (

      <View

        style={styles.errorRow}

        accessibilityLiveRegion="polite"

      >

        <AppIcon

          name="alert-circle-outline"

          size={15}

          color={colors.error}

        />

        <AppText

          variant="caption"

          color={colors.error}

          style={styles.flexText}

        >

          {message}

        </AppText>

      </View>

    );

  };


  // ====================================================
  // ETAPA 1 — DATOS INSTITUCIONALES
  // ====================================================

  const renderInstitutionalData = () => (

    <FormSection

      titulo="Datos institucionales"

      icono="business-outline"

      mostrarIcono

      separadorInferior={false}

      style={styles.section}

      contentStyle={styles.sectionContent}

    >

      <FormInput

        ref={razonSocialRef}

        label="Razón social"

        required

        icon="business-outline"

        placeholder="Nombre oficial"

        value={values.razonSocial}

        onChangeText={value =>
          handleChange('razonSocial', value)
        }

        onBlur={() =>
          handleBlur('razonSocial')
        }

        error={errors.razonSocial}

        maxLength={150}

        autoCapitalize="words"

        returnKeyType="next"

        submitBehavior="submit"

        onSubmitEditing={() =>
          cuitRef.current?.focus()
        }

        disabled={loading}

      />


      <FormInput

        ref={cuitRef}

        label="CUIT"

        required

        icon="card-outline"

        placeholder="30712345678"

        value={values.cuit}

        onChangeText={value =>
          handleChange(
            'cuit',
            value.replace(/\D/g, '')
          )
        }

        onBlur={() =>
          handleBlur('cuit')
        }

        error={errors.cuit}

        keyboardType="number-pad"

        maxLength={11}

        helperText={
          'Se utilizará para verificar la cuenta institucional.'
        }

        returnKeyType="next"

        submitBehavior="submit"

        onSubmitEditing={() =>
          telefonoRef.current?.focus()
        }

        disabled={loading}

      />


      <FormPhoneInput

        ref={telefonoRef}

        label="Celular institucional (WhatsApp)"

        required

        country={PHONE_COUNTRIES[0]}

        value={values.telefono}

        onChangeText={value =>
          handleChange('telefono', value)
        }

        onBlur={() =>
          handleBlur('telefono')
        }

        error={errors.telefono}

      helperText={
    'Ingresá un celular con WhatsApp activo. Será visible para los voluntarios registrados una vez verificada tu organización.'
}
        returnKeyType="next"

        onSubmitEditing={() =>
          ubicacionRef.current?.focus()
        }

        disabled={loading}

      />


      {/* UBICACIÓN INSTITUCIONAL */}

      <View style={styles.locationContainer}>

        <FormInput

          ref={ubicacionRef}

          label="Ubicación institucional"

          required

          icon="location-outline"

          placeholder="Buscá una dirección o localidad"

          value={busquedaUbicacion}

          onChangeText={cambiarBusquedaUbicacion}

          error={errors.ubicacion}

          clearable

          returnKeyType="search"

          disabled={loading}

        />


        {!ubicacionSeleccionada && (

          <AppText

            variant="caption"

            color={colors.textSecondary}

          >

            Buscá y seleccioná una ubicación.

          </AppText>

        )}


       {buscandoUbicacion &&
    resultadosUbicacion.length === 0 && (

          <View style={styles.loadingRow}>

            <ActivityIndicator

              size="small"

              color={colors.primary}

            />

            <AppText variant="caption">

              Buscando ubicaciones...

            </AppText>

          </View>

        )}


        {!!errorBusqueda && (

          <View style={styles.feedbackCard}>

            {renderError(errorBusqueda)}

            <AppButton

              title="Reintentar"

              variant="ghost"

              size="small"

              onPress={() =>
                setReintentoUbicacion(
                  previous => previous + 1
                )
              }

            />

          </View>

        )}


        {!buscandoUbicacion &&
          !errorBusqueda &&
          busquedaRealizada &&
          !ubicacionSeleccionada &&
          resultadosUbicacion.length === 0 && (

            <AppText

              variant="caption"

              color={colors.textSecondary}

            >

              No encontramos ubicaciones. Probá otra búsqueda.

            </AppText>

          )}


        {!ubicacionSeleccionada &&
    resultadosUbicacion.map(resultado => (

            <AnimatedPressable

              key={String(resultado.placeId)}

              onPress={() =>
                seleccionarUbicacion(resultado)
              }

              accessibilityRole="button"

              style={[
    styles.locationResult,

    buscandoUbicacion &&
        styles.locationResultUpdating,
]}
              disabled={buscandoUbicacion}

accessibilityState={{
    disabled: buscandoUbicacion,
}}

            >

              <AppIcon

                name="location-outline"

                size={20}

                color={colors.primary}

              />

              <View style={styles.flexText}>

                <AppText variant="label">

                  {resultado.nombre}

                </AppText>

                {!!resultado.detalle && (

                  <AppText

                    variant="caption"

                    color={colors.textSecondary}

                  >

                    {resultado.detalle}

                  </AppText>

                )}

              </View>

              <AppIcon

                name="chevron-forward-outline"

                size={17}

                color={colors.textSecondary}

              />

            </AnimatedPressable>

          ))}


        {!!ubicacionSeleccionada && (

          <View style={styles.selectedLocation}>

            <AppIcon

              name="checkmark-circle"

              size={23}

              color={colors.primary}

            />

            <View style={styles.flexText}>

              <AppText

                variant="label"

                color={colors.primaryDark}

              >

                Ubicación seleccionada

              </AppText>

              <AppText variant="caption">

                {

                  ubicacionSeleccionada.detalle ||

                  ubicacionSeleccionada.nombre

                }

              </AppText>

              <AppText

                variant="caption"

                color={colors.textSecondary}

              >

                {

                  [

                    ubicacionSeleccionada.localidad,

                    ubicacionSeleccionada.provincia,

                  ]

                    .filter(Boolean)

                    .join(', ')

                }

              </AppText>

            </View>

            <AnimatedPressable

              onPress={() =>
                cambiarBusquedaUbicacion('')
              }

              accessibilityRole="button"

              accessibilityLabel="Cambiar ubicación"

              style={styles.locationClear}

            >

              <AppIcon

                name="close-outline"

                size={22}

                color={colors.primaryDark}

              />

            </AnimatedPressable>

          </View>

        )}

      </View>

    </FormSection>

  );


  // ====================================================
  // ETAPA 2 — PERFIL INSTITUCIONAL
  // ====================================================

  const renderInstitutionalProfile = () => (

    <FormSection

      titulo="Perfil institucional"

      icono="people-outline"

      mostrarIcono

      separadorInferior={false}

      style={styles.section}

      contentStyle={styles.sectionContent}

    >

      <FormInput

        label="Descripción institucional"

        optional

        placeholder={
          'Contanos brevemente qué actividades realiza tu organización...'
        }

        value={values.descripcion}

        onChangeText={value =>
          handleChange('descripcion', value)
        }

        multiline

        minHeight={compact ? 85 : 112}

        maxLength={DESCRIPTION_MAX_LENGTH}

        showCounter

        error={errors.descripcion}

        disabled={loading}

      />


      <View style={styles.activitiesContainer}>

        <AppText

          variant="body"

          color={colors.textStrong}

          style={styles.fieldLabel}

        >

          Tipos de actividad

          <AppText color={colors.error}>

            {' *'}

          </AppText>

        </AppText>


        <AppText

          variant="caption"

          color={colors.textSecondary}

        >

          Seleccioná una o más categorías que representen las actividades de tu organización.

        </AppText>


        {cargandoTipos ? (

          <View style={styles.loadingRow}>

            <ActivityIndicator

              color={colors.primary}

              size="small"

            />

            <AppText variant="caption">

              Cargando actividades...

            </AppText>

          </View>

        ) : errorTipos ? (

          <View style={styles.feedbackCard}>

            {renderError(errorTipos)}

            <AppButton

              title="Reintentar"

              variant="ghost"

              size="small"

              onPress={() =>
                setReintentoTipos(
                  previous => previous + 1
                )
              }

            />

          </View>

        ) : (

         <FormActivitySelector

    options={tiposActividad}

    value={tiposSeleccionados}

    onChange={cambiarTiposActividad}

    disabled={loading}

    compact={compact}

/>

        )}


        {tiposSeleccionados.length > 0 && (

          <AppText

            variant="caption"

            color={colors.primary}

          >

            {

              tiposSeleccionados.length === 1

                ? '1 actividad seleccionada'

                : `${tiposSeleccionados.length} actividades seleccionadas`

            }

          </AppText>

        )}


        {renderError(errors.tiposActividad)}

      </View>

    </FormSection>

  );


  // ====================================================
  // ETAPA 3 — DATOS DE ACCESO
  // ====================================================

  const renderAccessData = () => (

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

        label="Correo institucional"

        required

        icon="mail-outline"

        placeholder="contacto@organizacion.org"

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


      <AppText

        variant="caption"

        color={colors.textSecondary}

        style={styles.emailNotice}

      >

        Utilizarás este correo para iniciar sesión y estará disponible como contacto para los voluntarios registrados una vez verificada tu organización.

      </AppText>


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

          returnKeyType="done"

          onSubmitEditing={handleSubmit}

          disabled={loading}

        />

        <PasswordRequirements

          password={values.password}

          minLength={PASSWORD_MIN_LENGTH}

        />

      </View>


      {/* VERIFICACIÓN INSTITUCIONAL */}

      <View style={styles.verificationCard}>

        <View style={styles.verificationIcon}>

          <AppIcon

            name="shield-checkmark-outline"

            size={25}

            color={colors.primary}

          />

        </View>

        <View style={styles.flexText}>

          <AppText

            variant="label"

            color={colors.primaryDark}

          >

            Verificación institucional

          </AppText>

          <AppText

            variant="caption"

            color={colors.textSecondary}

            style={styles.verificationText}

          >

            Una vez registrada, tu cuenta deberá pasar por un proceso de verificación para operar como organización en la plataforma.

          </AppText>

        </View>

      </View>

    </FormSection>

  );


  // ====================================================
  // PRESENTACIÓN PRINCIPAL
  // ====================================================

 return (

    <KeyboardAvoidingView

        style={styles.screen}

        behavior={
            Platform.OS === 'ios'
                ? 'padding'
                : undefined
        }

    >

        {/* ============================================== */}
        {/* ENCABEZADO FIJO                                */}
        {/* ============================================== */}

        <View style={styles.stickyHeader}>

            <View

                style={[

                    styles.headerContent,

                    compact && styles.headerContentCompact,

                ]}

            >

                <AuthFormHeader

                    navigationTitle="Crear cuenta"

                    onBack={handleBack}

                    backLabel={
                        step === 1
                            ? 'Volver a la selección de rol'
                            : 'Volver a la etapa anterior'
                    }

                    backDisabled={loading}

                    showNavigation

                    showBrand={false}

                    showHeading={false}

                    compact={compact}

                />


                <FormStepIndicator

                    steps={STEPS}

                    currentStep={step}
                    variant="auth"

                    completedSteps={

                        Array.from(

                            { length: step - 1 },

                            (_, index) => index + 1

                        )

                    }

                    style={styles.stepIndicator}

                />

            </View>

        </View>


        {/* ============================================== */}
        {/* CONTENIDO DESPLAZABLE                          */}
        {/* ============================================== */}

        <ScrollView

            ref={scrollRef}

            style={styles.scrollArea}

            contentContainerStyle={
                styles.scrollContent
            }

            keyboardShouldPersistTaps="handled"

            keyboardDismissMode="on-drag"

            showsVerticalScrollIndicator={false}

            overScrollMode="never"

            bounces={false}

        >

            <AuthBackground showBottom={false}>

                <View

                    style={[

                        styles.container,

                        compact &&
                            styles.containerCompact,

                    ]}

                >

                    {/* IDENTIDAD Y TÍTULO */}

                    <AuthFormHeader

                        title="Registro de organización"

                        subtitle="Conectá tu organización con la comunidad."

                        showNavigation={false}

                        showBrand

                        showHeading

                        compact={compact}

                        style={styles.formHeading}

                    />


                    {/* CONTENIDO DE LA ETAPA */}

                    <ScreenTransition

                        transitionKey={
                            `registro-organizacion-${step}`
                        }

                        direction="up"

                        duration={220}

                        offset={8}

                    >

                        {step === 1 && <LegalFields legal={legal} soloLectura/>}
                        {step === 1 &&
                            renderInstitutionalData()}

                        {step === 2 &&
                            renderInstitutionalProfile()}

                        {step === 3 &&
                            renderAccessData()}
                        {step === 3 && <LegalFields legal={legal}/>}

                    </ScreenTransition>

                </View>

            </AuthBackground>

        </ScrollView>


        {/* ============================================== */}
        {/* NAVEGACIÓN INFERIOR FIJA                       */}
        {/* ============================================== */}

        <FormFooter

            primaryLabel={
                step === 3
                    ? 'Crear cuenta'
                    : 'Continuar'
            }

            primaryIcon={
                step === 3
                    ? 'checkmark-circle-outline'
                    : 'arrow-forward-outline'
            }

            primaryIconPosition={
                step === 3
                    ? 'left'
                    : 'right'
            }

            onPrimary={
                step === 3
                    ? handleSubmit
                    : handleNext
            }

            primaryDisabled={
                (step === 3 && !legal.ready) || (step === 2 &&
                (cargandoTipos || Boolean(errorTipos)))
            }

            secondaryLabel="Anterior"

            secondaryIcon="arrow-back-outline"

            onSecondary={handlePrevious}

            showSecondary={step > 1}

            loading={loading}

            loadingTitle="Creando cuenta..."

            style={styles.footer}

        />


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

    </KeyboardAvoidingView>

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

    paddingTop: 8,

    paddingBottom: 20,

},


 containerCompact: {

    paddingHorizontal: 20,

    paddingTop: 4,

    paddingBottom: 16,

},
stepIndicator: {

    marginTop: 10,

},


  section: {

    paddingTop: 4,

    paddingBottom: 4,

    gap: 8,

    backgroundColor: 'transparent',

  },


  sectionContent: {

    gap: 10,

  },


  locationContainer: {

    gap: 6,

  },


  activitiesContainer: {

    gap: spacing.sm,

    marginTop: 4,

  },


  fieldLabel: {

    fontSize: 14,

    fontWeight: '600',

  },


  flexText: {

    flex: 1,

    minWidth: 0,

  },


  loadingRow: {

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'center',

    gap: 8,

    paddingVertical: spacing.sm,

  },


  errorRow: {

    flexDirection: 'row',

    alignItems: 'flex-start',

    gap: spacing.xxs,

  },


  feedbackCard: {

    backgroundColor: colors.surfaceSecondary,

    borderRadius: radius.lg,

    padding: spacing.sm,

    gap: spacing.xs,

  },
  locationResultUpdating: {

    opacity: 0.55,

},


  locationResult: {

    flexDirection: 'row',

    alignItems: 'center',

    backgroundColor: colors.surface,

    borderWidth: 1,

    borderColor: colors.border,

    borderRadius: radius.lg,

    padding: spacing.sm,

    gap: spacing.sm,

  },


  selectedLocation: {

    flexDirection: 'row',

    alignItems: 'center',

    backgroundColor: colors.primarySoft,

    borderRadius: radius.lg,

    padding: spacing.sm,

    gap: spacing.sm,

  },


  locationClear: {

    minWidth: 44,

    minHeight: 44,

    alignItems: 'center',

    justifyContent: 'center',

  },


  emailNotice: {

    marginTop: -4,

    lineHeight: 17,

  },


  passwordContainer: {

    gap: 6,

  },


  verificationCard: {

    flexDirection: 'row',

    alignItems: 'flex-start',

    padding: spacing.md,

    backgroundColor: colors.primarySoft,

    borderRadius: radius.lg,

    gap: spacing.sm,

    marginTop: spacing.xs,

  },


  verificationIcon: {

    width: 40,

    height: 40,

    borderRadius: 20,

    backgroundColor: colors.white,

    alignItems: 'center',

    justifyContent: 'center',

  },


  verificationText: {

    marginTop: 4,

    lineHeight: 18,

  },

footer: {

    width: '100%',

    flexShrink: 0,

    backgroundColor: colors.white,

    borderTopWidth: 1,

    borderTopColor: colors.divider,

},
footerCompact: {

    marginHorizontal: -20,

},
// ======================================================
// CONTENEDOR GENERAL
// ======================================================

screen: {

    flex: 1,

    width: '100%',

    backgroundColor: colors.white,

},


// ======================================================
// ENCABEZADO FIJO
// ======================================================

stickyHeader: {

    width: '100%',

    flexShrink: 0,

    backgroundColor: '#CFE5DF',

    borderBottomWidth: 1,

    borderBottomColor: colors.border,

},

headerContent: {

    width: '100%',

    maxWidth: 520,

    alignSelf: 'center',

    paddingHorizontal: 22,

    paddingTop: 6,

    paddingBottom: 12,

},

headerContentCompact: {

    paddingHorizontal: 20,

    paddingTop: 4,

    paddingBottom: 8,

},


// ======================================================
// ÁREA DESPLAZABLE
// ======================================================

scrollArea: {

    flex: 1,

    width: '100%',

},

scrollContent: {

    flexGrow: 1,

},

formHeading: {

    marginBottom: 16,

},

});