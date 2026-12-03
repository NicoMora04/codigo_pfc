import React, {
  useState,
  useEffect,
  useRef,
} from 'react';

import {
  View,
  StyleSheet,
  Keyboard,
} from 'react-native';

import * as Location from 'expo-location';

import BottomSheet
  from '../overlays/BottomSheet';

import LocationFilter
  from '../search/LocationFilter';

import {
  AppText,
  AppIcon,
  AppButton,
} from '../ui';

import {
  colors,
  spacing,
  radius,
} from '../../theme';


// ======================================================
// FUNCIONES AUXILIARES
// ======================================================

const crearEstadoVacio = () => ({

  modoUbicacion: null,

  ubicacionActual: null,

  ubicacionManualSeleccionada: null,

  direccionActual: '',

  textoUbicacion: '',

  radioBusquedaKm: '',

});


// ======================================================
// NORMALIZAR COORDENADAS
// ======================================================

const normalizarCoordenada = (
  valor,
  minimo,
  maximo
) => {

  if (
    valor == null ||
    (
      typeof valor !== 'number' &&
      typeof valor !== 'string'
    ) ||
    String(valor).trim() === ''
  ) {
    return null;
  }

  const numero = Number(valor);

  return (
    Number.isFinite(numero) &&
    numero >= minimo &&
    numero <= maximo
  )
    ? numero
    : null;

};


const obtenerCoordenadasValidas = ubicacion => {

  const latitud = normalizarCoordenada(
    ubicacion?.latitud,
    -90,
    90
  );

  const longitud = normalizarCoordenada(
    ubicacion?.longitud,
    -180,
    180
  );

  if (
    latitud === null ||
    longitud === null
  ) {
    return null;
  }

  return {
    latitud,
    longitud,
  };

};


const obtenerRadioValido = valor => {

  const texto = String(valor ?? '')
    .trim()
    .replace(',', '.');

  if (!texto) {
    return null;
  }

  const numero = Number(texto);

  return (
    Number.isFinite(numero) &&
    numero > 0
  )
    ? numero
    : null;

};


const normalizarTexto = valor =>

  typeof valor === 'string'
    ? valor.trim()
    : '';


// ======================================================
// RESTAURAR ESTADO APLICADO
// ======================================================

const crearBorradorInicial = (
  filtrosAplicados,
  estadoAplicado
) => {

  const coordenadas =
    obtenerCoordenadasValidas(
      filtrosAplicados
    );

  const radio =
    obtenerRadioValido(
      filtrosAplicados?.radio_km
    );

  if (!coordenadas || radio === null) {

    return crearEstadoVacio();

  }


  const modoGuardado =
    estadoAplicado?.modoUbicacion;

  const ubicacionGuardada =
    modoGuardado === 'GPS'
      ? estadoAplicado?.ubicacionActual
      : estadoAplicado?.ubicacionManualSeleccionada;

  const coordenadasGuardadas =
    obtenerCoordenadasValidas(
      ubicacionGuardada
    );

  const coincideUbicacion =
    coordenadasGuardadas !== null &&
    coordenadasGuardadas.latitud ===
      coordenadas.latitud &&
    coordenadasGuardadas.longitud ===
      coordenadas.longitud;


  if (
    modoGuardado === 'GPS' &&
    coincideUbicacion
  ) {

    return {

      ...crearEstadoVacio(),

      modoUbicacion: 'GPS',

      ubicacionActual: coordenadas,

      direccionActual:
        normalizarTexto(
          estadoAplicado?.direccionActual
        ),

      radioBusquedaKm: String(radio),

    };

  }


  const direccion =
    coincideUbicacion
      ? (
          normalizarTexto(
            ubicacionGuardada?.direccion
          ) ||
          normalizarTexto(
            estadoAplicado?.textoUbicacion
          ) ||
          'Ubicación seleccionada'
        )
      : 'Ubicación seleccionada';


  return {

    ...crearEstadoVacio(),

    modoUbicacion: 'MANUAL',

    ubicacionManualSeleccionada: {

      ...coordenadas,

      direccion,

    },

    textoUbicacion: direccion,

    radioBusquedaKm: String(radio),

  };

};


// ======================================================
// PANEL DE FILTROS GEOGRÁFICOS PARA DONACIONES
// MEJORAS UI/UX - ACTIVIDAD 2.3
// ======================================================

export default function DonationFiltersSheet({

  visible = false,

  filtrosAplicados,

  estadoAplicado,

  onBuscarUbicacion,

  onClose,

  onApply,

  loading = false,

}) {

  // ====================================================
  // ESTADOS
  // ====================================================

  const [borrador, setBorrador] =
    useState(crearEstadoVacio);

  const [
    resultadosUbicacion,
    setResultadosUbicacion,
  ] = useState([]);

  const [
    obteniendoUbicacion,
    setObteniendoUbicacion,
  ] = useState(false);

  const [
    buscandoUbicacion,
    setBuscandoUbicacion,
  ] = useState(false);

  const [
    consultaRealizada,
    setConsultaRealizada,
  ] = useState(false);

  const [errorGPS, setErrorGPS] =
    useState(null);

  const [errorBusqueda, setErrorBusqueda] =
    useState(null);

  const [
    errorValidacion,
    setErrorValidacion,
  ] = useState(null);


  // ====================================================
  // CONTROL DE SOLICITUDES ASÍNCRONAS
  // ====================================================

  const solicitudGPS = useRef(0);

  const solicitudBusqueda = useRef(0);

  const gpsEnCurso = useRef(false);

  const panelActivo = useRef(false);

  const buscarUbicacionRef =
    useRef(onBuscarUbicacion);


  useEffect(() => {

    buscarUbicacionRef.current =
      onBuscarUbicacion;

  }, [onBuscarUbicacion]);


  // ====================================================
  // INVALIDAR SOLICITUDES ANTERIORES
  // ====================================================

  const invalidarSolicitudes = () => {

    solicitudGPS.current += 1;

    solicitudBusqueda.current += 1;

    gpsEnCurso.current = false;

    setObteniendoUbicacion(false);

    setBuscandoUbicacion(false);

    setResultadosUbicacion([]);

    setConsultaRealizada(false);

    setErrorGPS(null);

    setErrorBusqueda(null);

    setErrorValidacion(null);

  };


  // ====================================================
  // APERTURA Y CIERRE DEL PANEL
  // ====================================================

  useEffect(() => {

    panelActivo.current = visible;

    invalidarSolicitudes();

    if (visible) {

      setBorrador(
        crearBorradorInicial(
          filtrosAplicados,
          estadoAplicado
        )
      );

    }

    return () => {

      panelActivo.current = false;

      solicitudGPS.current += 1;

      solicitudBusqueda.current += 1;

      gpsEnCurso.current = false;

    };

    // Recuperar filtros al abrir el panel,
    // no durante la edición del borrador.

  }, [visible]);


  // ====================================================
  // OBTENER UBICACIÓN MEDIANTE GPS
  // ====================================================

  const handleUsarGPS = async () => {

    if (
      !panelActivo.current ||
      gpsEnCurso.current ||
      loading
    ) {
      return;
    }

    Keyboard.dismiss();

    invalidarSolicitudes();

    const idSolicitud =
      ++solicitudGPS.current;

    gpsEnCurso.current = true;

    const solicitudVigente = () =>

      panelActivo.current &&
      solicitudGPS.current === idSolicitud;


    setObteniendoUbicacion(true);

    setBorrador(actual => ({

      ...crearEstadoVacio(),

      modoUbicacion: 'GPS',

      radioBusquedaKm:
        actual.radioBusquedaKm || '10',

    }));


    try {

      const { status } =
        await Location
          .requestForegroundPermissionsAsync();

      if (!solicitudVigente()) {
        return;
      }

      if (status !== 'granted') {

        setErrorGPS(
          'No tenemos permiso para acceder a tu ubicación. Podés habilitarlo desde la configuración del dispositivo o elegir un lugar manualmente.'
        );

        return;

      }


      const posicion =
        await Location.getCurrentPositionAsync({

          accuracy:
            Location.Accuracy.Balanced,

        });

      if (!solicitudVigente()) {
        return;
      }


      const coordenadas =
        obtenerCoordenadasValidas({

          latitud:
            posicion.coords.latitude,

          longitud:
            posicion.coords.longitude,

        });


      if (!coordenadas) {

        throw new Error(
          'Coordenadas GPS inválidas'
        );

      }


      // Conservar la ubicación aunque falle
      // la geocodificación inversa.

      setBorrador(actual => ({

        ...actual,

        modoUbicacion: 'GPS',

        ubicacionActual: coordenadas,

        direccionActual:
          'Ubicación actual obtenida',

      }));


      // Las coordenadas ya son utilizables.
      // Resolver la dirección es opcional.

      gpsEnCurso.current = false;

      setObteniendoUbicacion(false);


      try {

        const direcciones =
          await Location.reverseGeocodeAsync({

            latitude: coordenadas.latitud,

            longitude: coordenadas.longitud,

          });

        if (!solicitudVigente()) {
          return;
        }

        const direccion =
          direcciones?.[0];

        const textoDireccion = [

          direccion?.street,

          direccion?.streetNumber,

          direccion?.city,

          direccion?.region,

        ]

          .map(normalizarTexto)

          .filter(Boolean)

          .filter((valor, indice, todos) =>
            todos.indexOf(valor) === indice
          )

          .join(', ');


        if (textoDireccion) {

          setBorrador(actual => ({

            ...actual,

            direccionActual: textoDireccion,

          }));

        }

      }

      catch {

        // La dirección descriptiva es opcional.
        // Las coordenadas siguen siendo válidas.

      }

    }

    catch (error) {

      if (!solicitudVigente()) {
        return;
      }

      setErrorGPS(
        'No pudimos obtener tu ubicación actual. Intentá nuevamente o elegí un lugar manualmente.'
      );

    }

    finally {

      if (solicitudVigente()) {

        gpsEnCurso.current = false;

        setObteniendoUbicacion(false);

      }

    }

  };


  // ====================================================
  // SELECCIONAR MODO MANUAL
  // ====================================================

  const handleElegirManual = () => {

    if (
      !panelActivo.current ||
      loading
    ) {
      return;
    }

    invalidarSolicitudes();

    setBorrador(actual => ({

      ...crearEstadoVacio(),

      modoUbicacion: 'MANUAL',

      radioBusquedaKm:
        actual.radioBusquedaKm || '10',

    }));

  };


  // ====================================================
  // MODIFICAR TEXTO DE UBICACIÓN
  // ====================================================

  const handleChangeDireccion = texto => {

    if (!panelActivo.current) {
      return;
    }

    solicitudBusqueda.current += 1;

    setResultadosUbicacion([]);

    setBuscandoUbicacion(false);

    setConsultaRealizada(false);

    setErrorBusqueda(null);

    setErrorValidacion(null);


    setBorrador(actual => ({

      ...actual,

      modoUbicacion: 'MANUAL',

      textoUbicacion: texto,

      ubicacionManualSeleccionada: null,

    }));

  };


  // ====================================================
  // AUTOCOMPLETADO DE UBICACIONES
  // ====================================================

  useEffect(() => {

    const consulta =
      borrador.textoUbicacion.trim();

    if (

      !visible ||

      borrador.modoUbicacion !== 'MANUAL' ||

      borrador.ubicacionManualSeleccionada ||

      consulta.length < 3 ||

      typeof buscarUbicacionRef.current !==
        'function'

    ) {
      return;
    }


    const idSolicitud =
      ++solicitudBusqueda.current;

    let vigente = true;

    const solicitudVigente = () =>

      vigente &&

      panelActivo.current &&

      solicitudBusqueda.current ===
        idSolicitud;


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

                obtenerCoordenadasValidas(
                  resultado
                ) !== null &&

                Boolean(
                  normalizarTexto(
                    resultado?.nombre
                  ) ||
                  normalizarTexto(
                    resultado?.detalle
                  )
                )

              ).map(resultado => ({

                ...resultado,

                nombre:
                  normalizarTexto(
                    resultado.nombre
                  ) ||
                  normalizarTexto(
                    resultado.detalle
                  ),

              }))

            : [];


        setResultadosUbicacion(
          resultadosValidos.slice(0, 6)
        );

        setConsultaRealizada(true);

      }

      catch {

        if (!solicitudVigente()) {
          return;
        }

        setResultadosUbicacion([]);

        setConsultaRealizada(true);

        setErrorBusqueda(
          'No pudimos consultar las ubicaciones. Revisá tu conexión e intentá nuevamente.'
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

    borrador.modoUbicacion,

    borrador.textoUbicacion,

    borrador.ubicacionManualSeleccionada,

  ]);


  // ====================================================
  // SELECCIONAR UNA SUGERENCIA
  // ====================================================

  const handleSeleccionarUbicacion =
    resultado => {

      if (!panelActivo.current) {
        return;
      }

      const coordenadas =
        obtenerCoordenadasValidas(
          resultado
        );

      if (!coordenadas) {

        setErrorValidacion(
          'La ubicación seleccionada no contiene coordenadas válidas.'
        );

        return;

      }


      const direccion =

        normalizarTexto(
          resultado.detalle
        ) ||

        normalizarTexto(
          resultado.nombre
        ) ||

        'Ubicación seleccionada';


      invalidarSolicitudes();

      Keyboard.dismiss();


      setBorrador(actual => ({

        ...crearEstadoVacio(),

        modoUbicacion: 'MANUAL',

        ubicacionManualSeleccionada: {

          ...coordenadas,

          direccion,

        },

        textoUbicacion: direccion,

        radioBusquedaKm:
          actual.radioBusquedaKm || '10',

      }));

    };


  // ====================================================
  // MODIFICAR RADIO
  // ====================================================

  const handleChangeRadio = valor => {

    if (!panelActivo.current) {
      return;
    }

    setErrorValidacion(null);

    setBorrador(actual => ({

      ...actual,

      radioBusquedaKm: String(valor),

    }));

  };


  // ====================================================
  // LIMPIAR BORRADOR
  // ====================================================

  const handleClear = () => {

    if (
      !panelActivo.current ||
      loading
    ) {
      return;
    }

    invalidarSolicitudes();

    Keyboard.dismiss();

    setBorrador(
      crearEstadoVacio()
    );

  };


  // ====================================================
  // CERRAR SIN APLICAR
  // ====================================================

  const handleClose = () => {

    if (!panelActivo.current) {
      return;
    }

    panelActivo.current = false;

    invalidarSolicitudes();

    Keyboard.dismiss();

    onClose?.();

  };


  // ====================================================
  // APLICAR FILTROS
  // ====================================================

  const handleApply = () => {

    if (
      !panelActivo.current ||
      loading ||
      gpsEnCurso.current ||
      typeof onApply !== 'function'
    ) {
      return;
    }


    // Sin ubicación: eliminar filtro geográfico.

    if (borrador.modoUbicacion === null) {

      panelActivo.current = false;

      invalidarSolicitudes();

      Keyboard.dismiss();

      onApply({

        filtros: {

          latitud: null,

          longitud: null,

          radio_km: null,

        },

        estadoUbicacion:
          crearEstadoVacio(),

      });

      return;

    }


    const ubicacion =

      borrador.modoUbicacion === 'GPS'

        ? borrador.ubicacionActual

        : borrador.ubicacionManualSeleccionada;


    const coordenadas =
      obtenerCoordenadasValidas(
        ubicacion
      );


    if (!coordenadas) {

      setErrorValidacion(

        borrador.modoUbicacion === 'MANUAL'

          ? 'Seleccioná una ubicación de las sugerencias disponibles.'

          : 'Primero debés obtener una ubicación válida mediante GPS.'

      );

      return;

    }


    const radio =
      obtenerRadioValido(
        borrador.radioBusquedaKm
      );


    if (radio === null) {

      setErrorValidacion(
        'Ingresá un radio de búsqueda mayor a 0 km.'
      );

      return;

    }


    const estadoNormalizado = {

      ...borrador,

      radioBusquedaKm: String(radio),

    };


    panelActivo.current = false;

    invalidarSolicitudes();

    Keyboard.dismiss();


    onApply({

      filtros: {

        ...coordenadas,

        radio_km: radio,

      },

      estadoUbicacion:
        estadoNormalizado,

    });

  };


  // ====================================================
  // INDICADORES DE INTERFAZ
  // ====================================================

  const ubicacionSeleccionada =

    borrador.modoUbicacion === 'GPS'

      ? borrador.ubicacionActual

      : borrador.modoUbicacion === 'MANUAL'

        ? borrador.ubicacionManualSeleccionada

        : null;


  const sinSugerencias =

    borrador.modoUbicacion === 'MANUAL' &&

    consultaRealizada &&

    !buscandoUbicacion &&

    !errorBusqueda &&

    !borrador.ubicacionManualSeleccionada &&

    resultadosUbicacion.length === 0;


  // ====================================================
  // RENDER
  // ====================================================

  return (

    <BottomSheet

      visible={visible}

      onClose={handleClose}

      title="Filtros de ubicación"

      footer={

        <View style={styles.actions}>

          <AppButton

            title="Limpiar"

            variant="outline"

            onPress={handleClear}

            disabled={loading}

            style={styles.clearButton}

          />

          <AppButton

            title="Aplicar filtros"

            variant="primary"

            onPress={handleApply}

            disabled={
              loading ||
              obteniendoUbicacion
            }

            style={styles.applyButton}

          />

        </View>

      }

    >

      {/* SELECTOR DE UBICACIÓN */}

      <LocationFilter

        modoUbicacion={
          borrador.modoUbicacion
        }

        ubicacionActual={
          borrador.ubicacionActual
        }

        ubicacionManualSeleccionada={
          borrador.ubicacionManualSeleccionada
        }

        direccionActual={
          borrador.direccionActual
        }

        textoUbicacion={
          borrador.textoUbicacion
        }

        radioBusquedaKm={
          borrador.radioBusquedaKm
        }

        resultadosUbicacion={
          resultadosUbicacion
        }

        obteniendoUbicacion={
          obteniendoUbicacion
        }

        buscandoUbicacion={
          buscandoUbicacion
        }

        onUsarGPS={handleUsarGPS}

        onElegirManual={handleElegirManual}

        onChangeDireccion={
          handleChangeDireccion
        }

        onSeleccionarUbicacion={
          handleSeleccionarUbicacion
        }

        onQuitarUbicacion={handleClear}

        onChangeRadio={handleChangeRadio}

        description={
          'Encontrá organizaciones cerca de vos o de un lugar específico.'
        }

        radiusDescription={
          'Elegí hasta qué distancia querés buscar organizaciones.'
        }

      />


      {/* ERROR DE GPS */}

      {!!errorGPS && (

        <View style={styles.warningBox}>

          <AppIcon

            name="alert-circle-outline"

            size={22}

            color={colors.warning}

          />

          <AppText

            variant="secondary"

            color={colors.warning}

            style={styles.feedbackText}

            accessibilityLiveRegion="polite"

          >

            {errorGPS}

          </AppText>

        </View>

      )}


      {/* ERROR DE AUTOCOMPLETADO */}

      {!!errorBusqueda && (

        <View style={styles.warningBox}>

          <AppIcon

            name="cloud-offline-outline"

            size={22}

            color={colors.warning}

          />

          <AppText

            variant="secondary"

            color={colors.warning}

            style={styles.feedbackText}

            accessibilityLiveRegion="polite"

          >

            {errorBusqueda}

          </AppText>

        </View>

      )}


      {/* AUSENCIA DE SUGERENCIAS */}

      {sinSugerencias && (

        <View style={styles.infoBox}>

          <AppIcon

            name="search-outline"

            size={22}

            color={colors.textSecondary}

          />

          <AppText

            variant="secondary"

            color={colors.textSecondary}

            style={styles.feedbackText}

          >

            No encontramos ubicaciones.
            Probá con otra dirección o localidad.

          </AppText>

        </View>

      )}


      {/* ACLARACIÓN DE DISTANCIAS */}

      {!!ubicacionSeleccionada && (

        <View style={styles.infoBox}>

          <AppIcon

            name="information-circle-outline"

            size={22}

            color={colors.primary}

          />

          <AppText

            variant="caption"

            color={colors.textSecondary}

            style={styles.feedbackText}

          >

            Las distancias geográficas son
            aproximadas y no representan
            recorridos por calles.

          </AppText>

        </View>

      )}


      {/* ERROR DE VALIDACIÓN */}

      {!!errorValidacion && (

        <View style={styles.errorBox}>

          <AppIcon

            name="alert-circle-outline"

            size={22}

            color={colors.error}

          />

          <AppText

            variant="secondary"

            color={colors.error}

            style={styles.feedbackText}

            accessibilityLiveRegion="polite"

          >

            {errorValidacion}

          </AppText>

        </View>

      )}

    </BottomSheet>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  actions: {

    flexDirection: 'row',

    alignItems: 'stretch',

    gap: spacing.sm,

  },

  clearButton: {

    flex: 1,

    minWidth: 0,

  },

  applyButton: {

    flex: 1.6,

    minWidth: 0,

  },

  infoBox: {

    flexDirection: 'row',

    alignItems: 'flex-start',

    gap: spacing.sm,

    padding: spacing.sm,

    marginTop: spacing.md,

    borderRadius: radius.md,

    backgroundColor:
      colors.surfaceSecondary,

  },

  warningBox: {

    flexDirection: 'row',

    alignItems: 'flex-start',

    gap: spacing.sm,

    padding: spacing.sm,

    marginTop: spacing.md,

    borderRadius: radius.md,

    backgroundColor:
      colors.warningSoft,

  },

  errorBox: {

    flexDirection: 'row',

    alignItems: 'flex-start',

    gap: spacing.sm,

    padding: spacing.sm,

    marginTop: spacing.md,

    borderRadius: radius.md,

    backgroundColor:
      colors.errorSoft,

  },

  feedbackText: {

    flex: 1,

    minWidth: 0,

  },

});