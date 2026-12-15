import React from 'react';

import {
  View,
  Image,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Switch,
  useWindowDimensions,
} from 'react-native';

import DateTimePicker from '@react-native-community/datetimepicker';
import * as ImagePicker from 'expo-image-picker';
import { prepararFotoVoluntario } from '../utils/volunteerPhotoSelection';
import { photoPreview, persistOpportunityPhotoFlow } from '../utils/opportunityPhotoFlow';
import { consultarImagenOportunidad, subirImagenOportunidad, eliminarImagenOportunidad } from '../services/oportunidadImagenService';

import {
  AppButton,
  AppCard,
  AppIcon,
  AppText,
  CategoryChip,
} from '../components/ui';

import FormHeader from '../components/forms/FormHeader';
import FormStepIndicator from '../components/forms/FormStepIndicator';
import FormFooter from '../components/forms/FormFooter';
import FormInput from '../components/forms/FormInput';
import FormSection from '../components/forms/FormSection';
import FormReviewRow from '../components/forms/FormReviewRow';

import CarouselHint from '../components/ui/CarouselHint';
import AnimatedPressable from '../components/motion/AnimatedPressable';
import ScreenTransition from '../components/motion/ScreenTransition';

import HorizontalEdgeScroll from '../components/ui/HorizontalEdgeScroll';
import { horizontalRevealOffset } from '../utils/horizontalEdgeScrollUtils';

import ConfirmModal from '../components/ConfirmModal';
import MapaLeaflet from '../components/MapaLeaflet';

import {
  tieneCoordenadasValidas,
} from '../components/map/mapLocationUtils';

import useReducedMotion from '../hooks/useReducedMotion';

import {
  colors,
  spacing,
  getCategoryVisual,
} from '../theme';

import {
  obtenerReferenciaSesionActual as obtenerToken,
  esReferenciaSesionActual,
} from '../services/sessionManager';

import {
  buscarUbicacionesPorTexto,
  registrarUbicacion,
} from '../services/ubicacionService';

import {
  crearOportunidad,
  publicarOportunidad as publicarOportunidadService,
  actualizarOportunidad,
} from '../services/oportunidadService';

import {
  esErrorSesionGestionado,
} from '../utils/sessionErrors';

import {
  initialOpportunityForm,
  validateOpportunityStep,
  validateOpportunityForm,
  opportunityPayload,
} from '../utils/organizationOpportunityUtils';


// ======================================================
// CONSTANTES
// ======================================================

const STEPS = [
  'Información',
  'Participación',
  'Fecha y lugar',
  'Revisión',
];

const SECTION_TITLES = [
  'Información general',
  'Participación',
  'Fecha y ubicación',
];

const URGENCIES = [
  {
    value: 'BAJA',
    label: 'Baja',
    color: '#64748B',
    background: '#F1F5F9',
  },
  {
    value: 'MEDIA',
    label: 'Media',
    color: colors.warning,
    background: colors.warningSoft,
  },
  {
    value: 'ALTA',
    label: 'Alta',
    color: colors.error,
    background: colors.errorSoft,
  },
];

const LOCATION_TYPES = [
  {
    value: 'EXACTA',
    label: 'Ubicación exacta',
  },
  {
    value: 'RADIO',
    label: 'Por radio',
  },
];

const EMPTY = [];


// ======================================================
// FORMATO COMPACTO DE FECHAS
// ======================================================

function formatDate(value) {

  if (!value) {
    return 'Sin fecha';
  }

  const date = new Date(value);

  if (!Number.isFinite(date.getTime())) {
    return 'Sin fecha';
  }

  const day = date.toLocaleDateString('es-AR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const time = date.toLocaleTimeString('es-AR', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  return `${day} · ${time} h`;

}


// ======================================================
// ENCABEZADO DE CADA PASO
// ======================================================

function StepIntro({
  title,
  description,
  icon,
}) {

  return (

    <View style={styles.intro}>

      <View style={styles.introIcon}>

        <AppIcon
          name={icon}
          size={22}
          color={colors.primary}
        />

      </View>

      <View style={styles.flex}>

        <AppText
          variant="sectionTitle"
          color={colors.primaryDark}
          style={styles.introTitle}
        >
          {title}
        </AppText>

        <AppText
          variant="secondary"
          color={colors.textSecondary}
          style={styles.introDescription}
        >
          {description}
        </AppText>

      </View>

    </View>

  );

}


// ======================================================
// CAMPO DE TEXTO COMPACTO
// ======================================================

function CompactInput({
  multiline = false,
  minHeight,
  ...props
}) {

  return (

    <FormInput
      {...props}
      multiline={multiline}
      minHeight={
        minHeight ??
        (multiline ? 80 : 44)
      }
      style={styles.inputWrapper}
      containerStyle={styles.inputContainer}
      inputStyle={[
        styles.input,
        multiline && styles.multilineInput,
      ]}
    />

  );

}


// ======================================================
// MENSAJE DE ERROR INDIVIDUAL
// ======================================================

function FieldError({ message }) {

  if (!message) {
    return null;
  }

  return (

    <AppText
      variant="caption"
      color={colors.error}
      accessibilityLiveRegion="polite"
      style={styles.fieldError}
    >
      {message}
    </AppText>

  );

}


// ======================================================
// SELECTOR COMPACTO DE FECHA
// ======================================================

function DateField({
  label,
  value,
  onPress,
  disabled,
  error,
}) {

  return (

    <View style={styles.field}>

      <AppText variant="bodyMedium">

        {label}

        <AppText color={colors.error}>
          {' *'}
        </AppText>

      </AppText>

      <AnimatedPressable
        onPress={onPress}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={
          `${label}: ${
            value
              ? formatDate(value)
              : 'Seleccionar fecha y hora'
          }`
        }
        accessibilityState={{ disabled }}
        scaleTo={0.98}
        style={[
          styles.dateButton,
          error && styles.errorBorder,
          disabled && styles.disabled,
        ]}
      >

        <AppIcon
          name="calendar-outline"
          size={19}
          color={colors.primary}
        />

        <AppText
          variant="label"
          color={
            value
              ? colors.textStrong
              : colors.textSecondary
          }
          style={styles.flex}
        >
          {
            value
              ? formatDate(value)
              : 'Seleccionar fecha y hora'
          }
        </AppText>

      </AnimatedPressable>

      <FieldError message={error} />

    </View>

  );

}


// ======================================================
// SELECTOR HORIZONTAL DE CATEGORÍAS
// ======================================================

function CategorySelector({
  categories,
  value,
  onChange,
  disabled,
  error,
}) {

  const scrollRef = React.useRef(null);

  const offsets = React.useRef({});

  const reduceMotion = useReducedMotion();

  const [viewportWidth, setViewportWidth] =
    React.useState(0);

  const [contentWidth, setContentWidth] =
    React.useState(0);

  const showHint =
    viewportWidth > 0 &&
    contentWidth > viewportWidth + 2;

  const revealSelected = React.useCallback(() => {

    const x = offsets.current[String(value)];

    if (!Number.isFinite(x)) {
      return;
    }

    scrollRef.current?.scrollTo({
      x: horizontalRevealOffset(x, error ? 0 : 20, 8),
      animated: !reduceMotion,
    });

  }, [value, reduceMotion, error]);

  React.useEffect(() => {

    revealSelected();

  }, [revealSelected]);

  return (

    <View style={styles.field}>

      <AppText variant="bodyMedium">

        Tipo de actividad

        <AppText color={colors.error}>
          {' *'}
        </AppText>

      </AppText>

      <View
        style={[
          styles.categoryContainer,
          error && styles.errorBorder,
        ]}
      >

        <HorizontalEdgeScroll
          ref={scrollRef}
          inset={error ? 0 : 20}
          nestedScrollEnabled
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.categories}
          onLayout={event => {
            setViewportWidth(
              event.nativeEvent.layout.width
            );
          }}
          onContentSizeChange={width => {
            setContentWidth(width);
            revealSelected();
          }}
        >

          {categories.map(category => {

            const visual = getCategoryVisual(
              category.nombre
            );

            const selected =
              String(value) ===
              String(category.id_tipo_actividad);

            return (

              <View
                key={category.id_tipo_actividad}
                onLayout={event => {

                  offsets.current[
                    String(category.id_tipo_actividad)
                  ] = event.nativeEvent.layout.x;

                  if (selected) {
                    revealSelected();
                  }

                }}
              >

                <CategoryChip
                  variant="tile"
                  label={category.nombre}
                  icon={visual.icon}
                  backgroundColor={
                    visual.backgroundColor
                  }
                  iconColor={visual.iconColor}
                  selected={selected}
                  disabled={disabled}
                  onPress={() => {
                    onChange(
                      category.id_tipo_actividad
                    );
                  }}
                  style={styles.category}
                />

              </View>

            );

          })}

        </HorizontalEdgeScroll>

      </View>

      <CarouselHint
        visible={showHint}
        text="Deslizá para ver más categorías"
      />

      <FieldError message={error} />

    </View>

  );

}


// ======================================================
// SELECTOR SIMPLE DE OPCIONES
// ======================================================

function CompactChoices({
  options,
  value,
  onChange,
  disabled,
  error,
}) {

  return (

    <View style={styles.field}>

      <View
        style={[
          styles.choices,
          error && styles.choiceError,
        ]}
      >

        {options.map(option => {

          const selected =
            value === option.value;

          const selectedColor =
            option.color || colors.primary;

          const selectedBackground =
            option.background ||
            colors.primarySoft;

          return (

            <AnimatedPressable
              key={option.value}
              onPress={() => {
                onChange(option.value);
              }}
              disabled={disabled}
              accessibilityRole="button"
              accessibilityLabel={option.label}
              accessibilityState={{
                selected,
                disabled,
              }}
              scaleTo={0.97}
              style={[
                styles.choice,
                selected && {
                  backgroundColor:
                    selectedBackground,
                  borderColor:
                    selectedColor,
                },
                disabled && styles.disabled,
              ]}
            >

              <AppText
                variant="label"
                align="center"
                color={
                  selected
                    ? selectedColor
                    : colors.textSecondary
                }
              >
                {option.label}
              </AppText>

            </AnimatedPressable>

          );

        })}

      </View>

      <FieldError message={error} />

    </View>

  );

}


// ======================================================
// BARRA INFERIOR DE REVISIÓN
// ======================================================

function ReviewFooter({
  editing,
  disabled,
  processing,
  onSaveDraft,
  onPublish,
  onSaveChanges,
}) {

  const { width, fontScale } =
    useWindowDimensions();

  const stack =
    width < 340 ||
    fontScale > 1.2;

  return (

    <View style={styles.reviewFooter}>

      <View style={styles.reviewFooterContent}>

        {!editing ? (

          <View style={styles.footerHint}>

            <AppIcon
              name="information-circle-outline"
              size={17}
              color={colors.textSecondary}
            />

            <AppText
              variant="caption"
              color={colors.textSecondary}
              style={styles.flex}
            >
              Podés guardar un borrador o publicar
              tu oportunidad.
            </AppText>

          </View>

        ) : null}

        {processing ? (

          <View style={styles.footerHint}>

            <ActivityIndicator
              size="small"
              color={colors.primary}
            />

            <AppText
              variant="caption"
              color={colors.textSecondary}
            >
              Procesando la oportunidad…
            </AppText>

          </View>

        ) : null}

        <View
          style={[
            styles.reviewActions,
            stack && styles.reviewActionsStacked,
          ]}
        >

          {!editing ? (

            <View
              style={
                stack
                  ? styles.fullWidth
                  : styles.flex
              }
            >

              <AppButton
                title="Guardar borrador"
                variant="outline"
                onPress={onSaveDraft}
                disabled={disabled}
                fullWidth
                style={styles.footerButton}
              />

            </View>

          ) : null}

          <View
            style={
              stack
                ? styles.fullWidth
                : styles.flex
            }
          >

            <AppButton
              title={
                editing
                  ? 'Guardar cambios'
                  : 'Publicar'
              }
              variant="primary"
              onPress={
                editing
                  ? onSaveChanges
                  : onPublish
              }
              disabled={disabled}
              fullWidth
              style={styles.footerButton}
            />

          </View>

        </View>

      </View>

    </View>

  );

}


// ======================================================
// PANTALLA PRINCIPAL
// ======================================================

export default function OportunidadFormScreen({

  tiposActividad = EMPTY,

  onVolver,

  onGuardado,

  showAlert,

  oportunidadEditando,

  nativeBackRef,

  isContextCurrent,

  loading,

}) {

  const editing =
    Boolean(oportunidadEditando);

  const [initial] = React.useState(
    () => initialOpportunityForm(
      oportunidadEditando
    )
  );

  const [form, setForm] =
    React.useState(initial);

  const [step, setStep] =
    React.useState(editing ? 4 : 1);

  const [returnToReview, setReturnToReview] =
    React.useState(false);

  const [direction, setDirection] =
    React.useState('left');

  const [error, setError] =
    React.useState(null);

  const [confirmation, setConfirmation] =
    React.useState(null);

  const [processing, setProcessing] =
    React.useState(false);

  const [uncertain, setUncertain] =
    React.useState(null);

  const [picker, setPicker] =
    React.useState(null);

  const [results, setResults] =
    React.useState([]);

  const [searching, setSearching] =
    React.useState(false);

  const [searchError, setSearchError] =
    React.useState(false);

  const [searchRevision, retrySearch] =
    React.useReducer(n => n + 1, 0);

  const [mapVisible, setMapVisible] =
    React.useState(false);

  const [photoIntent, setPhotoIntent] = React.useState({ kind: 'keep' });
  const [originalPhoto, setOriginalPhoto] = React.useState(null);
  const [photoRead, setPhotoRead] = React.useState(editing ? 'loading' : 'ready');
  const [photoError, setPhotoError] = React.useState(null);
  const [photoRevision, retryPhoto] = React.useReducer(n => n + 1, 0);
  const [selectingPhoto, setSelectingPhoto] = React.useState(false);
  const photoPickerBusy = React.useRef(false);
  const checkpoint = React.useRef({ id: oportunidadEditando?.id_oportunidad || null, phase: null, dataSaved: false });
  const contextRef = React.useRef(isContextCurrent);
  contextRef.current = isContextCurrent;
  const [partialSaved, setPartialSaved] = React.useState(false);
  const [photoSaveError, setPhotoSaveError] = React.useState(null);
  const [photoWriteUnconfirmed, setPhotoWriteUnconfirmed] = React.useState(false);
  const inFlight = React.useRef(false);

  const mounted = React.useRef(false);

  const scroll = React.useRef(null);

  const fieldPositions = React.useRef({});

  const reduceMotion = useReducedMotion();

  const disabled = Boolean(
    loading ||
    processing ||
    selectingPhoto ||
    uncertain
  );

  React.useEffect(() => {

    mounted.current = true;

    return () => {
      mounted.current = false;
    };

  }, []);


  // Read the stored photo once per edit context, not on each wizard step.
  React.useEffect(() => {
    if (!editing) return;
    let cancelled = false;
    let token;
    const active = () => !cancelled && mounted.current && contextRef.current?.() && esReferenciaSesionActual(token);
    setPhotoRead('loading');
    setPhotoError(null);
    (async () => {
      try {
        token = await obtenerToken();
        if (!active()) return;
        const uri = await consultarImagenOportunidad(token, oportunidadEditando.id_oportunidad);
        if (!active()) return;
        setOriginalPhoto(uri);
        setPhotoRead('ready');
      } catch (e) {
        if (!active() || esErrorSesionGestionado(e)) return;
        setPhotoRead('error');
        setPhotoError('No se pudo consultar la fotografía actual. Reintentá la consulta.');
      }
    })();
    return () => { cancelled = true; };
  }, [editing, oportunidadEditando?.id_oportunidad, photoRevision]);

  const selectPhoto = async () => {
    if (photoPickerBusy.current || inFlight.current || disabled || !contextRef.current?.()) return;
    photoPickerBusy.current = true;
    setSelectingPhoto(true);
    setPhotoError(null);
    let token;
    const active = () => mounted.current && contextRef.current?.() && esReferenciaSesionActual(token);
    try {
      token = await obtenerToken();
      if (!active()) return;
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!active()) return;
      if (!permission.granted) throw new Error('Habilitá el acceso a las fotos en los permisos de la aplicación.');
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: false, allowsMultipleSelection: false, quality: 1 });
      if (!active() || result.canceled) return;
      const file = prepararFotoVoluntario(result.assets?.[0]);
      setPhotoIntent({ kind: 'replace', file });
    } catch (e) {
      if (active()) setPhotoError(e.message || 'No se pudo seleccionar la fotografía.');
    } finally {
      photoPickerBusy.current = false;
      if (mounted.current && contextRef.current?.()) setSelectingPhoto(false);
    }
  };

  const previewPhoto = photoPreview(photoIntent, originalPhoto);
  const removePhoto = () => {
    if (!contextRef.current?.() || disabled || photoPickerBusy.current || inFlight.current) return;
    // Removing a locally selected photo from a new opportunity is not a DELETE.
    setPhotoIntent({ kind: originalPhoto || editing || checkpoint.current.id ? 'remove' : 'keep' });
    setPhotoError(null);
  };

  // ====================================================
  // ACTUALIZACIÓN DE CAMPOS
  // ====================================================

  const setField = (name, value) => {

    if (inFlight.current || photoPickerBusy.current || uncertain) {
      return;
    }

    setForm(previous => ({
      ...previous,
      [name]: value,
    }));

    setError(previous =>

      previous?.field === name
        ? null
        : previous

    );

  };

  const dirty =
    JSON.stringify(initial) !==
    JSON.stringify(form) || photoIntent.kind !== 'keep' || partialSaved;


  // ====================================================
  // NAVEGACIÓN ENTRE PASOS
  // ====================================================

  const move = (
    next,
    fromReview = false
  ) => {

    if (photoPickerBusy.current || inFlight.current || disabled) return;

    setDirection(
      next > step ? 'left' : 'right'
    );

    setPicker(null);

    setError(null);

    setStep(next);

    setReturnToReview(fromReview);

  };

  React.useEffect(() => {

    scroll.current?.scrollTo({
      y: 0,
      animated: false,
    });

  }, [step]);


  // ====================================================
  // POSICIÓN DE LOS CAMPOS CON ERRORES
  // ====================================================

  const scrollToError = React.useCallback(

    problem => {

      if (!problem) {
        return;
      }

      const position =
        fieldPositions.current[
          `${problem.step}:${problem.field}`
        ];

      if (!Number.isFinite(position)) {
        return;
      }

      scroll.current?.scrollTo({
        y: Math.max(0, position - 12),
        animated: !reduceMotion,
      });

    },

    [reduceMotion]

  );

  React.useEffect(() => {

    if (!error) {
      return;
    }

    const frame = requestAnimationFrame(() => {

      scrollToError(error);

    });

    return () => cancelAnimationFrame(frame);

  }, [error, step, scrollToError]);

  const registerField = name => event => {

    const y = event.nativeEvent.layout.y;

    fieldPositions.current[
      `${step}:${name}`
    ] = y;

    if (
      error?.field === name &&
      error?.step === step
    ) {

      scrollToError(error);

    }

  };

  const fieldError = name =>

    error?.field === name
      ? error.message
      : null;


  // ====================================================
  // SALIDA DEL FORMULARIO
  // ====================================================

  const exit = React.useCallback(() => {

    if (inFlight.current || photoPickerBusy.current || loading) {
      return;
    }

    if (dirty || uncertain) {

      setConfirmation('EXIT');

    } else {

      onVolver();

    }

  }, [
    dirty,
    uncertain,
    loading,
    onVolver,
  ]);

  const refreshAndExit = async () => {
    if (inFlight.current || photoPickerBusy.current || !contextRef.current?.()) return;
    inFlight.current = true;
    setProcessing(true);
    try { await onGuardado(); }
    finally {
      inFlight.current = false;
      if (mounted.current && contextRef.current?.()) setProcessing(false);
    }
  };

  React.useLayoutEffect(() => {

    if (!nativeBackRef) {
      return;
    }

    nativeBackRef.current = exit;

    return () => {

      if (nativeBackRef.current === exit) {

        nativeBackRef.current = null;

      }

    };

  }, [exit, nativeBackRef]);


  // ====================================================
  // BÚSQUEDA DE UBICACIONES
  // ====================================================

  React.useEffect(() => {

    let cancelled = false;

    setSearchError(false);

    setResults([]);

    setSearching(false);

    const query =
      form.busquedaUbicacion.trim();

    if (
      step !== 3 ||
      form.ubicacionSeleccionada ||
      query.length < 3 ||
      uncertain
    ) {

      return;

    }

    const timeout = setTimeout(async () => {

      setSearching(true);

      let token;

      try {

        token = await obtenerToken();

        if (
          cancelled ||
          !esReferenciaSesionActual(token)
        ) {
          return;
        }

        const data =
          await buscarUbicacionesPorTexto(
            token,
            query
          );

        if (
          !cancelled &&
          esReferenciaSesionActual(token)
        ) {

          setResults(
            Array.isArray(data?.resultados)
              ? data.resultados
              : []
          );

        }

      } catch (e) {

        if (
          !cancelled &&
          !esErrorSesionGestionado(e) &&
          esReferenciaSesionActual(token)
        ) {

          setSearchError(true);

        }

      } finally {

        if (!cancelled) {

          setSearching(false);

        }

      }

    }, 600);

    return () => {

      cancelled = true;

      clearTimeout(timeout);

    };

  }, [
    form.busquedaUbicacion,
    form.ubicacionSeleccionada,
    step,
    searchRevision,
    uncertain,
  ]);


  // ====================================================
  // CAMBIAR UBICACIÓN
  // ====================================================

  const locationInput = text => {

    if (disabled) {
      return;
    }

    setMapVisible(false);

    setResults([]);

    setForm(previous => ({
      ...previous,
      busquedaUbicacion: text,
      ubicacionSeleccionada: null,
    }));

    setError(previous =>

      previous?.field === 'ubicacionSeleccionada'
        ? null
        : previous

    );

  };

  const chooseLocation = item => {

    if (disabled) {
      return;
    }

    setResults([]);

    setMapVisible(false);

    setForm(previous => ({
      ...previous,
      busquedaUbicacion: item.nombre,
      ubicacionSeleccionada: item,
    }));

    setError(previous =>

      previous?.field === 'ubicacionSeleccionada'
        ? null
        : previous

    );

  };

  const changeLocationType = value => {

    if (disabled) {
      return;
    }

    setForm(previous => ({
      ...previous,

      tipoUbicacion: value,

      radioKm:
        value === 'EXACTA'
          ? ''
          : previous.radioKm,
    }));

    setError(previous =>

      previous?.field === 'tipoUbicacion' ||
      (
        previous?.field === 'radioKm' &&
        value === 'EXACTA'
      )
        ? null
        : previous

    );

  };


  // ====================================================
  // SELECCIÓN DE FECHAS
  // ====================================================

  const onDateChange = (
    event,
    selected
  ) => {

    if (!picker) {
      return;
    }

    const { field, mode } = picker;

    if (
      event.type === 'dismissed' ||
      !selected
    ) {

      setPicker(null);

      return;

    }

    if (mode === 'date') {

      setField(field, selected);

      setPicker({
        field,
        mode: 'time',
      });

    } else {

      const value = new Date(
        form[field] || selected
      );

      value.setHours(
        selected.getHours(),
        selected.getMinutes(),
        0,
        0
      );

      setField(field, value);

      setPicker(null);

    }

  };


  // ====================================================
  // VALIDACIONES
  // ====================================================

  const reportError = problem => {

    setDirection(
      problem.step < step
        ? 'right'
        : 'left'
    );

    setStep(problem.step);

    setReturnToReview(true);

    setError(problem);

  };

  const advance = () => {

    if (disabled) {
      return;
    }

    const problem =
      validateOpportunityStep(
        form,
        step
      );

    if (problem) {

      setError(problem);

      return;

    }

    move(
      returnToReview
        ? 4
        : step + 1
    );

  };

  const validateAll = forPublish => {

    const problem =
      validateOpportunityForm(
        form,
        forPublish
      );

    if (problem) {

      reportError(problem);

      return false;

    }

    return true;

  };


  // ====================================================
  // GUARDADO Y PUBLICACIÓN
  // ====================================================

  const submit = async mode => {

    if (
      inFlight.current ||
      photoPickerBusy.current ||
      disabled ||
      !validateAll(mode === 'PUBLISH')
    ) {

      return;

    }

    inFlight.current = true;

    setProcessing(true);

    setConfirmation(null);

    let token;

    checkpoint.current.phase = null;
    setPhotoSaveError(null);

    let mutationStarted = false;

    const active = () =>

      mounted.current &&
      contextRef.current?.() &&
      esReferenciaSesionActual(token);

    try {

      token = await obtenerToken();

      if (!active()) {
        return;
      }

      let idUbicacion =

        form.ubicacionSeleccionada
          ?.idUbicacion ?? null;

      if (
        form.ubicacionSeleccionada &&
        !idUbicacion
      ) {

        const location =
          form.ubicacionSeleccionada;

        const data =
          await registrarUbicacion(token, {

            latitud: location.latitud,

            longitud: location.longitud,

            localidad: location.localidad,

            provincia: location.provincia,

            esAproximada: false,

            direccion: location.nombre,

          });

        if (!active()) {
          return;
        }

        idUbicacion =
          data.ubicacion.id_ubicacion;

      }

      const payload =
        opportunityPayload(
          form,
          idUbicacion
        );

      mutationStarted = true;


      const completed = await persistOpportunityPhotoFlow({
        mode, payload, intent: photoIntent, checkpoint: checkpoint.current, active,
        api: {
          create: data => crearOportunidad(token, data),
          update: (id, data) => actualizarOportunidad(token, id, data),
          upload: (id, file) => subirImagenOportunidad(token, id, file),
          remove: id => eliminarImagenOportunidad(token, id),
          publish: id => publicarOportunidadService(token, id),
        },
        onPhotoSaved: intent => {
          if (!active()) return;
          setOriginalPhoto(intent.kind === 'replace' ? intent.file.uri : null);
          setPhotoIntent({ kind: 'keep' });
          setPhotoRead('ready');
          setPhotoWriteUnconfirmed(false);
        },
      });
      if (!completed || !active()) return;
      showAlert('success', mode === 'EDIT' ? 'Cambios guardados' : mode === 'PUBLISH' ? 'Oportunidad publicada' : 'Borrador guardado',
        mode === 'EDIT' ? 'La oportunidad se modificó correctamente.' : mode === 'PUBLISH' ? 'La oportunidad se publicó correctamente.' : 'La oportunidad se guardó correctamente como borrador.');

      await onGuardado();

    } catch (e) {

      if (
        !active() ||
        esErrorSesionGestionado(e)
      ) {

        return;

      }

      const status =
        e?.response?.status;

      const message =
        e?.response?.data?.error;

      const createdDraft = Boolean(checkpoint.current.id && !editing);
      const phase = checkpoint.current.phase;
      if (phase === 'photo' && checkpoint.current.dataSaved) {
        setPartialSaved(true);
        setPhotoWriteUnconfirmed(true);
        setPhotoSaveError('Los datos se guardaron como borrador, pero no se pudo confirmar la fotografía. Podés reintentar sobre el mismo borrador, cambiar la foto o quitarla y guardar nuevamente. No se publicó la oportunidad.');
      } else if (phase === 'publish' && (!status || status >= 500)) {
        setUncertain('El borrador se guardó, pero no se pudo confirmar la publicación. Revisá Mis oportunidades antes de intentar otra vez.');
      } else if (mutationStarted && (!status || status >= 500)) {
        setUncertain('No se pudo confirmar el resultado de la operación. Consultá Mis oportunidades antes de volver a enviarla.');
      } else if (createdDraft || checkpoint.current.dataSaved) {
        setPartialSaved(true);
        setPhotoSaveError(typeof message === 'string' ? message : 'El borrador se conservó. Revisá los datos y reintentá.');
      } else {

        showAlert(

          'error',

          'No se pudo completar la operación',

          typeof message === 'string'
            ? message
            : 'Revisá los datos o la conexión e intentá nuevamente.'

        );

      }

    } finally {

      inFlight.current = false;

      if (mounted.current && contextRef.current?.()) {

        setProcessing(false);

      }

    }

  };


  // ====================================================
  // CONFIRMACIÓN DE PUBLICACIÓN
  // ====================================================

  const requestPublish = () => {

    if (
      !disabled &&
      validateAll(true)
    ) {

      setConfirmation('PUBLISH');

    }

  };


  // ====================================================
  // DATOS DE REVISIÓN
  // ====================================================

  const completeSteps = [1, 2, 3].filter(

    n => !validateOpportunityStep(form, n)

  );

  const category = tiposActividad.find(

    t =>

      String(t.id_tipo_actividad) ===
      String(form.idTipoActividad)

  );

  const urgencyLabel =

    URGENCIES.find(
      u => u.value === form.urgencia
    )?.label;


  // ====================================================
  // VISTA PREVIA DEL MAPA
  // ====================================================

  const mapData = React.useMemo(

    () =>

      tieneCoordenadasValidas(
        form.ubicacionSeleccionada
      )

        ? [

          {

            id_oportunidad:
              'vista-previa-local',

            titulo:
              form.titulo ||
              'Ubicación seleccionada',

            tipo_actividad:
              category?.nombre ||
              'Actividad',

            direccion:
              form.ubicacionSeleccionada.nombre,

            localidad:
              form.ubicacionSeleccionada.localidad,

            provincia:
              form.ubicacionSeleccionada.provincia,

            latitud:
              form.ubicacionSeleccionada.latitud,

            longitud:
              form.ubicacionSeleccionada.longitud,

            tipo_ubicacion:
              form.tipoUbicacion,

            radio_km:

              form.tipoUbicacion === 'RADIO' &&
              Number(form.radioKm) > 0

                ? Number(form.radioKm)

                : null,

          },

        ]

        : [],

    [
      form.ubicacionSeleccionada,
      form.titulo,
      form.tipoUbicacion,
      form.radioKm,
      category,
    ]

  );


  // ====================================================
  // FILAS COMPACTAS DE REVISIÓN
  // ====================================================

  const reviewRow = (
    label,
    value,
    icon,
    vertical = false
  ) => (

    <FormReviewRow

      label={label}

      value={value}

      icon={icon}

      vertical={vertical}

      style={styles.reviewRow}

    />

  );


  // ====================================================
  // RENDER PRINCIPAL
  // ====================================================

  return (

    <KeyboardAvoidingView

      style={styles.root}

      behavior={
        Platform.OS === 'ios'
          ? 'padding'
          : undefined
      }

    >


      {/* ENCABEZADO */}

      <FormHeader

        title={
          editing
            ? 'Editar oportunidad'
            : 'Nueva oportunidad'
        }

        variant="primary"

        compact

        onBack={exit}

        backLabel="Salir del formulario"

        backDisabled={
          processing || selectingPhoto || loading
        }

        style={styles.formHeader}

      >

        <FormStepIndicator

          steps={STEPS}

          currentStep={step}

          completedSteps={completeSteps}

          variant="inverse"

          compact

        />

      </FormHeader>


      {/* CONTENIDO DESPLAZABLE */}

      <ScrollView

        ref={scroll}

        style={styles.scroll}

        contentContainerStyle={
          styles.scrollContent
        }

        keyboardShouldPersistTaps="handled"

        keyboardDismissMode="on-drag"

        showsVerticalScrollIndicator={false}

      >

        <ScreenTransition

          transitionKey={step}

          direction={direction}

          style={styles.content}

        >


          {photoSaveError ? (
            <View style={styles.warningPanel}>
              <AppText variant="bodyMedium" color={colors.warning}>{photoSaveError}</AppText>
              <AppButton title="Revisar fotografía" variant="outline" onPress={() => move(1, true)} disabled={disabled} />
            </View>
          ) : null}

          {/* AVISO GENERAL DE OPERACIÓN INCIERTA */}

          {uncertain ? (

            <View style={styles.warningPanel}>

              <AppText
                variant="bodyMedium"
                color={colors.warning}
              >
                {uncertain}
              </AppText>

              <AppButton

                title="Actualizar y volver al listado"

                variant="outline"

                onPress={refreshAndExit}
                disabled={processing}

              />

            </View>

          ) : null}


          {/* ========================================== */}
          {/* PASO 1 — INFORMACIÓN GENERAL               */}
          {/* ========================================== */}

          {step === 1 ? (

            <>

              <StepIntro

                title="Información general"

                description="Contanos de qué se trata la actividad."

                icon="document-text-outline"

              />


              {/* TÍTULO */}

              <View onLayout={registerField('titulo')}>

                <CompactInput

                  label="Título"

                  required

                  value={form.titulo}

                  onChangeText={
                    v => setField('titulo', v)
                  }

                  placeholder="Ej. Colecta de alimentos"

                  maxLength={150}

                  showCounter

                  disabled={disabled}

                  error={fieldError('titulo')}

                />

              </View>


              {/* FOTOGRAFÍA OPCIONAL — disponible desde el primer paso */}
              <View style={styles.photoSection}>
                <AppText variant="bodyMedium" color={colors.textStrong}>Fotografía de la oportunidad (opcional)</AppText>
                <View style={styles.photoFrame}>
                  {previewPhoto ? (
                    <Image source={{ uri: previewPhoto }} style={styles.photoImage} resizeMode="cover" fadeDuration={0} accessibilityLabel="Fotografía de la oportunidad" />
                  ) : photoRead === 'loading' && photoIntent.kind === 'keep' ? (
                    <ActivityIndicator color={colors.primary} />
                  ) : (
                    <><AppIcon name="image-outline" size={36} color={colors.primary} /><AppText variant="caption" color={colors.textSecondary}>Sin fotografía seleccionada</AppText></>
                  )}
                </View>
                <AppText variant="caption" color={colors.textSecondary}>JPG o PNG · Hasta 5 MB. Si no agregás una foto, se utilizará el icono de la categoría.</AppText>
                {photoError ? <AppText variant="caption" color={colors.error}>{photoError}</AppText> : null}
                <AppButton title={selectingPhoto ? 'Abriendo galería…' : previewPhoto ? 'Cambiar fotografía' : 'Agregar fotografía'} variant="outline" iconLeft="image-outline" onPress={selectPhoto} disabled={disabled || photoRead === 'loading'} />
                {previewPhoto ? <AppButton title="Quitar fotografía" variant="destructiveOutline" iconLeft="trash-outline" onPress={removePhoto} disabled={disabled || photoRead === 'loading'} /> : null}
                {photoIntent.kind !== 'keep' && !photoWriteUnconfirmed ? <AppButton title="Deshacer cambio de fotografía" variant="ghost" onPress={() => { if (!photoPickerBusy.current && !inFlight.current) { setPhotoIntent({ kind: 'keep' }); setPhotoError(null); } }} disabled={disabled} /> : null}
                {photoRead === 'error' ? <AppButton title="Reintentar consulta de fotografía" variant="ghost" onPress={retryPhoto} disabled={disabled || photoIntent.kind !== 'keep'} /> : null}
              </View>

              {/* DESCRIPCIÓN */}

              <View
                onLayout={
                  registerField('descripcion')
                }
              >

                <CompactInput

                  label="Descripción"

                  required

                  multiline

                  value={form.descripcion}

                  onChangeText={
                    v => setField('descripcion', v)
                  }

                  placeholder="Describí la actividad"

                  disabled={disabled}

                  error={fieldError('descripcion')}

                />

              </View>


              {/* CATEGORÍAS */}

              <View
                onLayout={
                  registerField('idTipoActividad')
                }
              >

                <CategorySelector

                  categories={tiposActividad}

                  value={form.idTipoActividad}

                  onChange={
                    v => setField(
                      'idTipoActividad',
                      v
                    )
                  }

                  disabled={disabled}

                  error={
                    fieldError('idTipoActividad')
                  }

                />

              </View>


              {/* URGENCIA */}

              <View

                style={styles.field}

                onLayout={
                  registerField('urgencia')
                }

              >

                <AppText variant="bodyMedium">

                  Nivel de urgencia

                  <AppText color={colors.error}>
                    {' *'}
                  </AppText>

                </AppText>

                <CompactChoices

                  options={URGENCIES}

                  value={form.urgencia}

                  onChange={
                    v => setField('urgencia', v)
                  }

                  disabled={disabled}

                  error={fieldError('urgencia')}

                />

              </View>

            </>

          ) : null}


          {/* ========================================== */}
          {/* PASO 2 — PARTICIPACIÓN                      */}
          {/* ========================================== */}

          {step === 2 ? (

            <>

              <StepIntro

                title="Participación"

                description="Definí cuántas personas necesitás y qué deben saber."

                icon="people-outline"

              />


              {/* CUPO */}

              <View onLayout={registerField('cupo')}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.sm, minHeight: 48 }}>
                  <View style={{ flex: 1, marginRight: spacing.sm }}>
                    <AppText variant="bodyMedium">Cupos ilimitados</AppText>
                    <AppText variant="caption" color={colors.textSecondary}>Sin cantidad máxima de participantes.</AppText>
                  </View>
                  <Switch accessibilityLabel="Cupos ilimitados" value={form.cupoIlimitado === true}
                    disabled={disabled} onValueChange={value => { setField('cupoIlimitado', value); setError(previous => previous?.field === 'cupo' ? null : previous); }}
                    trackColor={{ true: colors.primary, false: colors.border }}/>
                </View>
                {!form.cupoIlimitado && <CompactInput

                  label="Cupo de voluntarios"

                  required

                  value={form.cupo}

                  onChangeText={
                    v => setField('cupo', v)
                  }

                  placeholder="Ej. 20"

                  keyboardType="numeric"

                  helperText="Cantidad máxima de voluntarios que podrán participar."

                  disabled={disabled}

                  error={fieldError('cupo')}

                />}

              </View>


              {/* REQUISITOS */}

              <CompactInput

                label="Requisitos"

                optional

                multiline

                value={form.requisitos}

                onChangeText={
                  v => setField('requisitos', v)
                }

                placeholder="Ej. Ser mayor de 18 años"

                disabled={disabled}

              />

            </>

          ) : null}


          {/* ========================================== */}
          {/* PASO 3 — FECHA Y UBICACIÓN                  */}
          {/* ========================================== */}

          {step === 3 ? (

            <>

              <StepIntro

                title="Fecha y ubicación"

                description="Organizá cuándo y dónde se realizará la actividad."

                icon="calendar-outline"

              />


              {/* FECHA DE INICIO */}

              <View
                onLayout={
                  registerField('fechaInicio')
                }
              >

                <DateField

                  label="Inicio"

                  value={form.fechaInicio}

                  onPress={() => {

                    setPicker({
                      field: 'fechaInicio',
                      mode: 'date',
                    });

                  }}

                  disabled={disabled}

                  error={fieldError('fechaInicio')}

                />

              </View>


              {/* FECHA DE FINALIZACIÓN */}

              <View
                onLayout={
                  registerField('fechaFin')
                }
              >

                <DateField

                  label="Fecha de finalización"

                  value={form.fechaFin}

                  onPress={() => {

                    setPicker({
                      field: 'fechaFin',
                      mode: 'date',
                    });

                  }}

                  disabled={disabled}

                  error={fieldError('fechaFin')}

                />
                <View style={styles.autoCloseNotice}>

  <AppIcon

    name="information-circle-outline"

    size={17}

    color={colors.textSecondary}

  />

  <AppText

    variant="caption"

    color={colors.textSecondary}

    style={styles.autoCloseNoticeText}

  >

    Al llegar esta fecha, la actividad finaliza automáticamente. Se rechazan las solicitudes pendientes y se conserva a los voluntarios aceptados para registrar su asistencia.

  </AppText>

</View>

              </View>


              {picker ? (

                <DateTimePicker

                  key={`${picker.field}-${picker.mode}`}

                  value={
                    form[picker.field] ||
                    new Date()
                  }

                  mode={picker.mode}

                  is24Hour

                  onChange={onDateChange}

                />

              ) : null}


              {/* TIPO DE UBICACIÓN */}

              <View

                style={styles.field}

                onLayout={
                  registerField('tipoUbicacion')
                }

              >

                <AppText variant="bodyMedium">
                  Tipo de ubicación
                </AppText>

                <AppText
                  variant="caption"
                  color={colors.textSecondary}
                >
                  La ubicación es necesaria para publicar.
                  Podés guardar un borrador sin completarla.
                </AppText>

                <CompactChoices

                  options={LOCATION_TYPES}

                  value={form.tipoUbicacion}

                  onChange={changeLocationType}

                  disabled={disabled}

                  error={
                    fieldError('tipoUbicacion')
                  }

                />

              </View>


              {/* RADIO */}

              {form.tipoUbicacion === 'RADIO' ? (

                <View
                  onLayout={
                    registerField('radioKm')
                  }
                >

                  <CompactInput

                    label="Radio de cobertura (km)"

                    required

                    value={form.radioKm}

                    onChangeText={
                      v => setField('radioKm', v)
                    }

                    keyboardType="decimal-pad"

                    placeholder="Ej. 5"

                    disabled={disabled}

                    error={fieldError('radioKm')}

                  />

                </View>

              ) : null}


              {/* BUSCADOR DE DIRECCIONES */}

              <View
                onLayout={
                  registerField('ubicacionSeleccionada')
                }
              >

                <CompactInput

                  label="Buscar dirección o lugar"

                  icon="search-outline"

                  value={form.busquedaUbicacion}

                  onChangeText={locationInput}

                  placeholder="Ingresá al menos 3 caracteres"

                  disabled={disabled}

                  clearable

                  error={
                    fieldError('ubicacionSeleccionada')
                  }

                />

              </View>


              {searching ? (

                <ActivityIndicator
                  color={colors.primary}
                />

              ) : null}


              {searchError ? (

                <AppButton

                  title="Reintentar búsqueda"

                  variant="outline"

                  size="small"

                  onPress={() => retrySearch()}

                  disabled={disabled}

                />

              ) : null}


              {/* RESULTADOS DE BÚSQUEDA */}

              {results.map((result, index) => (

                <AppCard

                  key={
                    String(result.placeId ?? index)
                  }

                  variant="outlined"

                  padding={8}

                  onPress={
                    () => chooseLocation(result)
                  }

                  disabled={disabled}

                  contentStyle={styles.locationRow}

                >

                  <AppIcon

                    name="location-outline"

                    size={19}

                    color={colors.primary}

                  />

                  <View style={styles.flex}>

                    <AppText variant="label">
                      {result.nombre}
                    </AppText>

                    <AppText

                      variant="caption"

                      color={colors.textSecondary}

                    >
                      {result.detalle}
                    </AppText>

                  </View>

                </AppCard>

              ))}


              {/* UBICACIÓN SELECCIONADA */}

              {form.ubicacionSeleccionada ? (

                <AppCard

                  variant="soft"

                  padding={10}

                  contentStyle={
                    styles.reviewContent
                  }

                >

                  <AppText

                    variant="bodyMedium"

                    color={colors.primaryDark}

                  >
                    Ubicación seleccionada
                  </AppText>

                  <AppText variant="body">

                    {
                      form.ubicacionSeleccionada.nombre
                    }

                  </AppText>

                  <AppText

                    variant="caption"

                    color={colors.textSecondary}

                  >

                    {
                      form.ubicacionSeleccionada.detalle
                    }

                  </AppText>


                  {mapData.length > 0 ? (

                    <>

                      <AppButton

                        title={
                          mapVisible
                            ? 'Ocultar mapa'
                            : 'Ver en mapa'
                        }

                        variant="outline"

                        size="small"

                        onPress={() => {

                          setMapVisible(v => !v);

                        }}

                      />

                      {mapVisible ? (

                        <MapaLeaflet

                          oportunidades={mapData}

                          mostrarBotonDetalle={false}

                          height={230}

                          borderRadius={12}

                        />

                      ) : null}

                    </>

                  ) : null}

                </AppCard>

              ) : null}

            </>

          ) : null}


          {/* ========================================== */}
          {/* PASO 4 — REVISIÓN                           */}
          {/* ========================================== */}

          {step === 4 ? (

            <>

              <StepIntro

                title="Revisá tu oportunidad"

                description={

                  editing

                    ? 'Elegí una sección para editarla y confirmá los cambios.'

                    : 'Verificá los datos antes de guardar o publicar.'

                }

                icon="clipboard-outline"

              />


              {/* INFORMACIÓN GENERAL */}

              <FormSection

                titulo={SECTION_TITLES[0]}

                variante="card"

                icono="document-text-outline"

                textoAccion="Editar"

                iconoAccion="create-outline"

                onAccion={() => move(1, true)}

                accionDeshabilitada={disabled}

                separadorInferior={false}

                style={styles.reviewSection}

                contentStyle={
                  styles.reviewSectionContent
                }

              >

                <View style={styles.photoFrame}>
                  {previewPhoto ? <Image source={{ uri: previewPhoto }} style={styles.photoImage} resizeMode="cover" fadeDuration={0} accessibilityLabel="Fotografía seleccionada" /> : photoRead === 'loading' && photoIntent.kind === 'keep' ? <ActivityIndicator color={colors.primary} /> : <><AppIcon name="image-outline" size={32} color={colors.primary} /><AppText variant="caption" color={colors.textSecondary}>{photoRead === 'error' && photoIntent.kind === 'keep' ? 'No se pudo consultar la fotografía' : 'Sin fotografía'}</AppText></>}
                </View>
                <AppButton title={previewPhoto ? 'Editar fotografía' : 'Agregar fotografía'} variant="ghost" iconLeft="image-outline" onPress={() => move(1, true)} disabled={disabled} />
                {
                  reviewRow(
                    'Título',
                    form.titulo,
                    'text-outline',
                    true
                  )
                }

                {
                  reviewRow(
                    'Descripción',
                    form.descripcion,
                    'document-text-outline',
                    true
                  )
                }

                {
                  reviewRow(
                    'Categoría',
                    category?.nombre,
                    'grid-outline'
                  )
                }

                {
                  reviewRow(
                    'Urgencia',
                    urgencyLabel,
                    'flash-outline'
                  )
                }

              </FormSection>


              {/* PARTICIPACIÓN */}

              <FormSection

                titulo={SECTION_TITLES[1]}

                variante="card"

                icono="people-outline"

                textoAccion="Editar"

                iconoAccion="create-outline"

                onAccion={() => move(2, true)}

                accionDeshabilitada={disabled}

                separadorInferior={false}

                style={styles.reviewSection}

                contentStyle={
                  styles.reviewSectionContent
                }

              >

                {
                  reviewRow(
                    'Cupo',
                    form.cupoIlimitado ? 'Cupos ilimitados' : form.cupo,
                    'people-outline'
                  )
                }

                {
                  reviewRow(
                    'Requisitos',
                    form.requisitos,
                    'list-outline',
                    true
                  )
                }

              </FormSection>


              {/* FECHA Y UBICACIÓN */}

              <FormSection

                titulo={SECTION_TITLES[2]}

                variante="card"

                icono="calendar-outline"

                textoAccion="Editar"

                iconoAccion="create-outline"

                onAccion={() => move(3, true)}

                accionDeshabilitada={disabled}

                separadorInferior={false}

                style={styles.reviewSection}

                contentStyle={
                  styles.reviewSectionContent
                }

              >

                {
                  reviewRow(
                    'Inicio',
                    formatDate(form.fechaInicio),
                    'calendar-outline'
                  )
                }

                {
                  reviewRow(
                    'Fecha de finalización',
                    formatDate(form.fechaFin),
                    'time-outline'
                  )
                }

                {
                  reviewRow(

                    'Tipo de ubicación',

                    form.tipoUbicacion === 'RADIO'

                      ? 'Por radio'

                      : form.tipoUbicacion === 'EXACTA'

                        ? 'Exacta'

                        : null,

                    'map-outline'

                  )
                }

                {
                  reviewRow(

                    'Ubicación',

                    form.ubicacionSeleccionada?.nombre,

                    'location-outline',

                    true

                  )
                }

                {form.tipoUbicacion === 'RADIO'

                  ? reviewRow(

                      'Radio',

                      form.radioKm
                        ? `${form.radioKm} km`
                        : null,

                      'ellipse-outline'

                    )

                  : null

                }

              </FormSection>

            </>

          ) : null}

        </ScreenTransition>

      </ScrollView>


      {/* ============================================== */}
      {/* BARRA INFERIOR FIJA                            */}
      {/* ============================================== */}

      {step === 4 ? (

        <ReviewFooter

          editing={editing}

          disabled={disabled}

          processing={processing}

          onSaveDraft={() => submit('DRAFT')}

          onPublish={requestPublish}

          onSaveChanges={() => submit('EDIT')}

        />

      ) : (

        <FormFooter

          primaryLabel={

            returnToReview

              ? 'Volver a revisión'

              : 'Continuar'

          }

          primaryIcon="arrow-forward-outline"

          onPrimary={advance}

          primaryDisabled={disabled}

          showSecondary={

            step > 1 &&
            !returnToReview

          }

          onSecondary={() => move(step - 1)}

          secondaryDisabled={disabled}

          loading={processing}

          loadingMessage="Procesando la oportunidad…"

        />

      )}


      {/* ============================================== */}
      {/* MODAL DE CONFIRMACIÓN                         */}
      {/* ============================================== */}

      <ConfirmModal

        visible={confirmation !== null}

        title={

          confirmation === 'EXIT'

            ? 'Salir del formulario'

            : 'Publicar oportunidad'

        }

        message={

          confirmation === 'EXIT'

            ? (

                uncertain

                  ? 'Revisá el listado para confirmar el resultado de la operación. ¿Deseás salir?'

                  : partialSaved || checkpoint.current.dataSaved
                    ? 'Los datos ya confirmados quedarán guardados como borrador. Si una carga tuvo un resultado incierto, revisá la fotografía al volver a editarlo. ¿Deseás salir?'
                    : 'Los cambios que no guardaste se perderán. ¿Deseás salir?'

              )

            : 'La oportunidad quedará visible para los voluntarios y ya no podrá modificarse. ¿Deseás continuar?'

        }

        confirmText={

          confirmation === 'EXIT'

            ? 'Salir'

            : 'Publicar'

        }

        cancelText="Volver"

        destructive={
          confirmation === 'EXIT'
        }

        icon={

          confirmation === 'EXIT'

            ? 'alert-circle-outline'

            : 'megaphone-outline'

        }

        onCancel={() => {

          setConfirmation(null);

        }}

        onConfirm={() => {

          const action = confirmation;

          setConfirmation(null);

          if (action === 'EXIT') {

            if (uncertain || partialSaved || checkpoint.current.dataSaved) {

              refreshAndExit();

            } else {

              onVolver();

            }

          } else if (action === 'PUBLISH') {

            submit('PUBLISH');

          }

        }}

        loading={processing}

      />

    </KeyboardAvoidingView>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({
  photoSection: { gap: 8, paddingVertical: 4 },
  photoFrame: { width: '100%', height: 164, backgroundColor: colors.primarySoft, borderRadius: 12, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', gap: 6 },
  photoImage: { width: '100%', height: '100%' },


  // CONTENEDORES

  root: {
    flex: 1,
    backgroundColor: colors.white,
  },

  formHeader: {
    flexShrink: 0,
  },

  scroll: {
    flex: 1,
    minHeight: 0,
  },

  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
    alignItems: 'center',
  },

  content: {
    width: '100%',
    maxWidth: 600,
    gap: 12,
  },

  flex: {
    flex: 1,
    minWidth: 0,
  },

  fullWidth: {
    width: '100%',
  },


  // ENCABEZADO DEL PASO

  intro: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
    marginBottom: 2,
  },

  introIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },

  introTitle: {
    fontSize: 20,
    lineHeight: 26,
  },

  introDescription: {
    fontSize: 13,
    lineHeight: 19,
  },


  // CAMPOS DE FORMULARIO

  field: {
    gap: 6,
  },

  inputWrapper: {
    gap: 5,
  },

  inputContainer: {
    minHeight: 44,
    paddingHorizontal: 12,
    borderRadius: 12,
  },

  input: {
    paddingVertical: 7,
    fontSize: 14,
  },

  multilineInput: {
    paddingVertical: 8,
    textAlignVertical: 'top',
  },


  // ERRORES

  fieldError: {
    fontSize: 12,
    lineHeight: 17,
  },

  errorBorder: {
    borderWidth: 1,
    borderColor: colors.error,
  },

  choiceError: {
    borderWidth: 1,
    borderColor: colors.error,
    padding: 4,
    borderRadius: 12,
  },

  disabled: {
    opacity: 0.55,
  },


  // CATEGORÍAS

  categoryContainer: {
    borderRadius: 12,
  },

  categories: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    paddingVertical: 3,
    paddingRight: 4,
  },

  category: {
    width: 94,
    flexGrow: 0,
    flexShrink: 0,
  },


  // OPCIONES DE URGENCIA Y UBICACIÓN

  choices: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },

  choice: {
    flex: 1,
    minWidth: 70,
    minHeight: 44,
    paddingHorizontal: 8,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },


  // FECHAS

  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 44,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },


  // UBICACIONES

  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },


  // REVISIÓN

  reviewContent: {
    gap: 6,
  },

  reviewSection: {
    padding: 12,
    gap: 6,
  },

  reviewSectionContent: {
    gap: 0,
  },

  reviewRow: {
    paddingVertical: 6,
    gap: 8,
  },


  // BARRA INFERIOR

  reviewFooter: {
    width: '100%',
    flexShrink: 0,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },

  reviewFooterContent: {
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
  },

  footerHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },

  reviewActions: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 8,
  },

  reviewActionsStacked: {
    flexDirection: 'column',
  },

  footerButton: {
    minHeight: 48,
    paddingHorizontal: 8,
    paddingVertical: 8,
  },


  // AVISOS GENERALES

  warningPanel: {
    gap: 10,
    padding: 12,
    borderRadius: 12,
    backgroundColor: colors.warningSoft,
  },

  autoCloseNotice: {

  flexDirection: 'row',

  alignItems: 'flex-start',

  gap: 7,

  marginTop: 7,

  paddingHorizontal: 2,

},

autoCloseNoticeText: {

  flex: 1,

  minWidth: 0,

  lineHeight: 17,

},

});