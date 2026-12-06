import React, {
  useState,
  useEffect,
  useRef,
} from 'react';

import {
  View,
  TextInput,
  StyleSheet,
  Keyboard,
  ActivityIndicator,
} from 'react-native';

import BottomSheet
  from '../overlays/BottomSheet';

import AnimatedPressable
  from '../motion/AnimatedPressable';

import {
  AppText,
  AppIcon,
  AppButton,
} from '../ui';

import {
  colors,
  spacing,
  radius,
  dimensions,
  animationScale,
} from '../../theme';
import { SwipeExcludedTextInput } from '../navigation/SwipeGestureExclusion';



// ======================================================
// NORMALIZAR TEXTO
// ======================================================

const normalizarTexto = valor =>

  typeof valor === 'string'
    ? valor.trim()
    : '';


// ======================================================
// OBTENER TEXTO PARA EL FILTRO DE ORGANIZACIONES
// ======================================================

const obtenerTextoUbicacion = resultado => {

  return (

    normalizarTexto(resultado?.localidad) ||

    normalizarTexto(resultado?.ciudad) ||

    normalizarTexto(resultado?.city) ||

    normalizarTexto(resultado?.nombre) ||

    normalizarTexto(resultado?.provincia) ||

    normalizarTexto(resultado?.state)

  );

};


// ======================================================
// FILTROS AVANZADOS DE ORGANIZACIONES
// MEJORAS UI/UX - ACTIVIDAD 2.1
// ======================================================

export default function OrganizationFiltersSheet({

  visible = false,

  ubicacionAplicada = '',

  onBuscarUbicacion,

  onClose,

  onApply,

}) {

  // ====================================================
  // ESTADOS
  // ====================================================

  const [ubicacion, setUbicacion] =
    useState('');

  const [focused, setFocused] =
    useState(false);

  const [
    resultadosUbicacion,
    setResultadosUbicacion,
  ] = useState([]);

  const [
    buscandoUbicacion,
    setBuscandoUbicacion,
  ] = useState(false);

  const [
    consultaRealizada,
    setConsultaRealizada,
  ] = useState(false);

  const [
    ubicacionSeleccionada,
    setUbicacionSeleccionada,
  ] = useState(null);

  const [
    busquedaHabilitada,
    setBusquedaHabilitada,
  ] = useState(false);

  const [
    errorBusqueda,
    setErrorBusqueda,
  ] = useState(null);


  // Control de solicitudes anteriores.

  const solicitudActual = useRef(0);

  const buscarUbicacionRef =
    useRef(onBuscarUbicacion);


  useEffect(() => {

    buscarUbicacionRef.current =
      onBuscarUbicacion;

  }, [onBuscarUbicacion]);


  // ====================================================
  // LIMPIAR ESTADO DE SUGERENCIAS
  // ====================================================

  const invalidarBusqueda = () => {

    solicitudActual.current += 1;

    setResultadosUbicacion([]);

    setBuscandoUbicacion(false);

    setConsultaRealizada(false);

    setErrorBusqueda(null);

  };


  // ====================================================
  // RESTAURAR FILTRO APLICADO
  // ====================================================

  useEffect(() => {

    invalidarBusqueda();

    setBusquedaHabilitada(false);

    setUbicacionSeleccionada(null);

    setFocused(false);

    if (visible) {

      setUbicacion(
        ubicacionAplicada ?? ''
      );

    }

    return () => {

      solicitudActual.current += 1;

    };

  }, [
    visible,
    ubicacionAplicada,
  ]);


  // ====================================================
  // AUTOCOMPLETADO DE UBICACIONES
  // ====================================================

  useEffect(() => {

    const consulta = ubicacion.trim();

    if (

      !visible ||

      !busquedaHabilitada ||

      ubicacionSeleccionada ||

      consulta.length < 3 ||

      typeof buscarUbicacionRef.current !== 'function'

    ) {

      return;

    }


    const idSolicitud =
      ++solicitudActual.current;

    let vigente = true;

    const solicitudVigente = () =>

      vigente &&

      solicitudActual.current === idSolicitud;


    const timeout = setTimeout(async () => {

      if (!solicitudVigente()) {

        return;

      }


      setBuscandoUbicacion(true);

      setErrorBusqueda(null);


      try {

        const resultados =
          await buscarUbicacionRef.current(
            consulta
          );


        if (!solicitudVigente()) {

          return;

        }


        const resultadosValidos =

          Array.isArray(resultados)

            ? resultados.filter(resultado =>

                obtenerTextoUbicacion(resultado) !== ''

              )

            : [];


        setResultadosUbicacion(
          resultadosValidos.slice(0, 6)
        );

        setConsultaRealizada(true);

      }

      catch (error) {

        if (!solicitudVigente()) {

          return;

        }


        setResultadosUbicacion([]);

        setConsultaRealizada(true);

        setErrorBusqueda(
          'No pudimos obtener sugerencias. Podés continuar con el texto ingresado.'
        );

      }

      finally {

        if (solicitudVigente()) {

          setBuscandoUbicacion(false);

        }

      }

    }, 600);


    return () => {

      vigente = false;

      clearTimeout(timeout);

    };

  }, [

    visible,

    ubicacion,

    ubicacionSeleccionada,

    busquedaHabilitada,

  ]);


  // ====================================================
  // MODIFICAR TEXTO
  // ====================================================

  const handleChangeText = texto => {

    invalidarBusqueda();

    setUbicacion(texto);

    setUbicacionSeleccionada(null);

    setBusquedaHabilitada(true);

  };


  // ====================================================
  // SELECCIONAR SUGERENCIA
  // ====================================================

  const handleSeleccionarUbicacion = resultado => {

    const texto =
      obtenerTextoUbicacion(resultado);

    if (!texto) {

      return;

    }


    invalidarBusqueda();

    setBusquedaHabilitada(false);

    setUbicacionSeleccionada(resultado);

    setUbicacion(texto);

    Keyboard.dismiss();

  };


  // ====================================================
  // CERRAR SIN APLICAR
  // ====================================================

  const handleClose = () => {

    invalidarBusqueda();

    setBusquedaHabilitada(false);

    Keyboard.dismiss();

    onClose?.();

  };


  // ====================================================
  // APLICAR FILTRO
  // ====================================================

  const handleApply = () => {

    if (!visible) {

      return;

    }

    invalidarBusqueda();

    setBusquedaHabilitada(false);

    Keyboard.dismiss();

    onApply?.(
      ubicacion.trim()
    );

  };


  // ====================================================
  // LIMPIAR BORRADOR
  // ====================================================

  const handleClear = () => {

    invalidarBusqueda();

    setBusquedaHabilitada(false);

    setUbicacion('');

    setUbicacionSeleccionada(null);

  };


  // ====================================================
  // RENDER
  // ====================================================

  return (

    <BottomSheet

      visible={visible}

      onClose={handleClose}

      title="Filtros avanzados"

      footer={

        <View style={styles.actions}>

          <AppButton

            title="Limpiar"

            variant="outline"

            onPress={handleClear}

            style={styles.clearButton}

          />

          <AppButton

            title="Aplicar filtros"

            variant="primary"

            onPress={handleApply}

            style={styles.applyButton}

          />

        </View>

      }

    >

      <AppText

        variant="body"

        color={colors.textSecondary}

        style={styles.description}

      >

        Encontrá organizaciones en la
        ubicación que te interesa.

      </AppText>


      {/* CAMPO DE UBICACIÓN */}

      <View style={styles.field}>

        <AppText

          variant="bodyMedium"

          color={colors.textStrong}

          style={styles.label}

        >

          Ubicación

        </AppText>


        <View

          style={[

            styles.inputContainer,

            focused &&
              styles.inputFocused,

          ]}

        >

          <AppIcon

            name="location-outline"

            size={22}

            color={colors.primary}

          />


          <SwipeExcludedTextInput

            style={styles.input}

            value={ubicacion}

            onChangeText={handleChangeText}

            placeholder="Ej. Santa Fe"

            placeholderTextColor={
              colors.textSecondary
            }

            accessibilityLabel={
              'Ubicación de la organización'
            }

            autoCorrect={false}

            returnKeyType="done"

            onFocus={() =>
              setFocused(true)
            }

            onBlur={() =>
              setFocused(false)
            }

            onSubmitEditing={() =>
              Keyboard.dismiss()
            }

          />


          {ubicacion.length > 0 && (

            <AnimatedPressable

              accessibilityRole="button"

              accessibilityLabel={
                'Limpiar ubicación'
              }

              onPress={handleClear}

              scaleTo={
                animationScale.iconPressed
              }

              style={styles.clearLocation}

            >

              <AppIcon

                name="close-circle"

                size={20}

                color={colors.textSecondary}

              />

            </AnimatedPressable>

          )}

        </View>


        <AppText

          variant="caption"

          color={colors.textSecondary}

          style={styles.helper}

        >

          Podés buscar por localidad
          o provincia.

        </AppText>


        {/* INDICADOR DE CARGA */}

        {buscandoUbicacion && (

          <View style={styles.loadingRow}>

            <ActivityIndicator

              size="small"

              color={colors.primary}

            />

            <AppText

              variant="secondary"

              color={colors.textSecondary}

              accessibilityLiveRegion="polite"

            >

              Buscando ubicaciones...

            </AppText>

          </View>

        )}


        {/* SUGERENCIAS DE UBICACIÓN */}

        {resultadosUbicacion.length > 0 && (

          <View style={styles.suggestions}>

            <AppText

              variant="label"

              color={colors.textSecondary}

              style={styles.suggestionsTitle}

            >

              UBICACIONES SUGERIDAS

            </AppText>


            {resultadosUbicacion.map(
              (resultado, index) => {

                const nombre =
                  obtenerTextoUbicacion(resultado);

                const detalle =
                  normalizarTexto(
                    resultado.detalle
                  );


                return (

                  <AnimatedPressable

                    key={
                      `${nombre}-${index}`
                    }

                    accessibilityRole="button"

                    accessibilityLabel={
                      detalle || nombre
                    }

                    onPress={() =>
                      handleSeleccionarUbicacion(
                        resultado
                      )
                    }

                    scaleTo={
                      animationScale.cardPressed
                    }

                    style={[

                      styles.suggestionRow,

                      index <
                        resultadosUbicacion.length - 1 &&

                        styles.suggestionDivider,

                    ]}

                  >

                    <View style={styles.suggestionIcon}>

                      <AppIcon

                        name="location-outline"

                        size={21}

                        color={colors.primary}

                      />

                    </View>


                    <View style={styles.suggestionText}>

                      <AppText

                        variant="bodyMedium"

                        color={colors.textStrong}

                      >

                        {nombre}

                      </AppText>


                      {!!detalle &&
                        detalle !== nombre && (

                          <AppText

                            variant="caption"

                            color={colors.textSecondary}

                          >

                            {detalle}

                          </AppText>

                        )}

                    </View>


                    <AppIcon

                      name="chevron-forward-outline"

                      size={18}

                      color={colors.textSecondary}

                    />

                  </AnimatedPressable>

                );

              }
            )}

          </View>

        )}


        {/* UBICACIÓN SELECCIONADA */}

        {ubicacionSeleccionada && (

          <View style={styles.selectedLocation}>

            <AppIcon

              name="checkmark-circle"

              size={22}

              color={colors.success}

            />

            <View style={styles.suggestionText}>

              <AppText

                variant="bodyMedium"

                color={colors.primaryDark}

              >

                Ubicación seleccionada

              </AppText>

              <AppText

                variant="caption"

                color={colors.textSecondary}

              >

                {normalizarTexto(
                  ubicacionSeleccionada.detalle
                ) || ubicacion}

              </AppText>

            </View>

          </View>

        )}


        {/* ERROR DE AUTOCOMPLETADO */}

        {!!errorBusqueda && (

          <View style={styles.feedbackRow}>

            <AppIcon

              name="information-circle-outline"

              size={20}

              color={colors.warning}

            />

            <AppText

              variant="secondary"

              color={colors.textSecondary}

              style={styles.suggestionText}

            >

              {errorBusqueda}

            </AppText>

          </View>

        )}


        {/* SIN SUGERENCIAS */}

        {consultaRealizada &&

          !buscandoUbicacion &&

          !errorBusqueda &&

          resultadosUbicacion.length === 0 &&

          !ubicacionSeleccionada && (

            <View style={styles.feedbackRow}>

              <AppIcon

                name="search-outline"

                size={20}

                color={colors.textSecondary}

              />

              <AppText

                variant="secondary"

                color={colors.textSecondary}

                style={styles.suggestionText}

              >

                No encontramos sugerencias.
                Podés aplicar el texto ingresado.

              </AppText>

            </View>

          )}

      </View>

    </BottomSheet>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  description: {

    marginBottom: spacing.lg,

  },

  field: {

    width: '100%',

  },

  label: {

    marginBottom: spacing.xs,

  },

  inputContainer: {

    flexDirection: 'row',

    alignItems: 'center',

    minHeight: dimensions.inputHeight,

    gap: spacing.xs,

    paddingLeft: spacing.sm,

    paddingRight: spacing.xxs,

    borderWidth: 1,

    borderColor: colors.border,

    borderRadius: radius.button,

    backgroundColor: colors.white,

  },

  inputFocused: {

    borderColor: colors.primary,

  },

  input: {

    flex: 1,

    minWidth: 0,

    minHeight: dimensions.inputHeight,

    fontFamily: 'Inter_400Regular',

    fontSize: 15,

    color: colors.text,

    paddingVertical: spacing.xs,

  },

  helper: {

    marginTop: spacing.xs,

  },

  clearLocation: {

    width: 48,

    minHeight: 48,

    alignItems: 'center',

    justifyContent: 'center',

  },

  loadingRow: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.sm,

    paddingVertical: spacing.md,

  },

  suggestions: {

    marginTop: spacing.md,

    borderWidth: 1,

    borderColor: colors.border,

    borderRadius: radius.lg,

    backgroundColor: colors.white,

  },

  suggestionsTitle: {

    paddingHorizontal: spacing.md,

    paddingTop: spacing.sm,

    paddingBottom: spacing.xs,

    letterSpacing: 0.5,

  },

  suggestionRow: {

    flexDirection: 'row',

    alignItems: 'center',

    minHeight: 64,

    gap: spacing.sm,

    paddingHorizontal: spacing.sm,

    paddingVertical: spacing.sm,

  },

  suggestionDivider: {

    borderBottomWidth: 1,

    borderBottomColor: colors.divider,

  },

  suggestionIcon: {

    width: 40,

    height: 40,

    borderRadius: radius.md,

    backgroundColor: colors.primarySoft,

    alignItems: 'center',

    justifyContent: 'center',

  },

  suggestionText: {

    flex: 1,

    minWidth: 0,

    gap: spacing.xxs,

  },

  selectedLocation: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.sm,

    marginTop: spacing.md,

    padding: spacing.sm,

    borderRadius: radius.md,

    backgroundColor: colors.primarySoft,

  },

  feedbackRow: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.xs,

    paddingVertical: spacing.md,

  },

  actions: {

    flexDirection: 'row',

    gap: spacing.sm,

  },

  clearButton: {

    flex: 1,

  },

  applyButton: {

    flex: 1.6,

  },

});