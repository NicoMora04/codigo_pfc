import useTabActive from '../components/navigation/TabActivityContext';
import React from 'react';

import {
  filtrarOportunidadesPublicadasVigentes,
} from '../utils/opportunityAvailability';

import * as Location from 'expo-location';

import OpportunityMapCard
  from '../components/map/OpportunityMapCard';
import OpportunitySearchBar
  from '../components/search/OpportunitySearchBar';
import SearchCategoryChips
  from '../components/search/SearchCategoryChips';
import SearchResultsHeader
  from '../components/search/SearchResultsHeader'; 
  
import OpportunityGrid
  from '../components/cards/OpportunityGrid';

import SkeletonLoader
  from '../components/feedback/SkeletonLoader';

import EmptyState
  from '../components/feedback/EmptyState';

import ErrorState
  from '../components/feedback/ErrorState';  

  import ResultsViewSelector
  from '../components/search/ResultsViewSelector';

import ScreenTransition
  from '../components/motion/ScreenTransition';

  import AnimatedEntrance
  from '../components/motion/AnimatedEntrance';
  import OpportunityFiltersSheet
  from '../components/search/OpportunityFiltersSheet';
  import BasicOpportunityFilters
  from '../components/search/BasicOpportunityFilters';
  import LocationFilter
  from '../components/search/LocationFilter';

  import ActiveFilterChips
  from '../components/search/ActiveFilterChips';

import {
  obtenerFiltrosActivos,
} from '../components/search/activeFiltersUtils';

import {
  View,
  StyleSheet,
} from 'react-native';

import useDebouncedSearch
  from '../hooks/useDebouncedSearch';

  import useOpportunityClock
  from '../hooks/useOpportunityClock';

export default function BuscarOportunidadesScreen({
  oportunidades: oportunidadesRecibidas = [],
  loading,
  conservarResultados = false,
  tiposActividad = [],
  onFiltrar,
  onBuscarUbicacion,
  onVerDetalle,
  onInscribirse,
  filtrosGuardados = {},
  estadoUbicacionGuardado,
  onGuardarEstadoUbicacion,
  showAlert,
  inscripciones=[],
  loadingInscripcion = false,
  idOportunidadInscribiendo = null,
  error = null,
  onRetry,
  modoVisualizacion = 'MAPA',

onCambiarModoVisualizacion,

memoriaVistaMapa = null,
}) {
  
 const ahora = useOpportunityClock();

const oportunidades = React.useMemo(

  () =>
    filtrarOportunidadesPublicadasVigentes(

      oportunidadesRecibidas,

      new Date(ahora)

    ),

  [oportunidadesRecibidas, ahora]

);
 

const cambiarModoVisualizacion = modo => {

  if (
    modo !== 'LISTADO' &&
    modo !== 'MAPA'
  ) {
    return;
  }

  if (modo === modoVisualizacion) {
    return;
  }

  onCambiarModoVisualizacion?.(modo);

};
  // =====================================================
  // ESTADOS DE FILTROS
  // =====================================================

  const [
  filtrosVisibles,
  setFiltrosVisibles
] = React.useState(false);
const tabActive = useTabActive();
React.useLayoutEffect(() => { if (!tabActive) setFiltrosVisibles(false); }, [tabActive]);



const [
  tituloBusqueda,
  setTituloBusqueda
] = React.useState(
  filtrosGuardados.nombre ?? ''
);


const [
  organizacionBusqueda,
  setOrganizacionBusqueda
] = React.useState(
  filtrosGuardados.organizacion ?? ''
);




  const [
    urgenciaSeleccionada,
    setUrgenciaSeleccionada
  ] = React.useState(null);


  const [
    fechaSeleccionada,
    setFechaSeleccionada
  ] = React.useState(null);


  const [
    mostrarFecha,
    setMostrarFecha
  ] = React.useState(false);
React.useLayoutEffect(() => { if (!tabActive) { setTituloBusqueda(filtrosGuardados.nombre ?? ''); setMostrarFecha(false); } }, [tabActive, filtrosGuardados.nombre]);



  // =====================================================
  // ESTADOS DE UBICACIÓN
  // =====================================================

  const [
    obteniendoUbicacion,
    setObteniendoUbicacion
  ] = React.useState(false);


  const [
    resultadosUbicacion,
    setResultadosUbicacion
  ] = React.useState([]);


  const [
    buscandoUbicacion,
    setBuscandoUbicacion
  ] = React.useState(false);


  const [
    ubicacionActual,
    setUbicacionActual
  ] = React.useState(
    estadoUbicacionGuardado?.ubicacionActual ??
    null
  );


  const [
    radioBusquedaKm,
    setRadioBusquedaKm
  ] = React.useState(
    estadoUbicacionGuardado?.radioBusquedaKm ??
    ''
  );


  const [
    direccionActual,
    setDireccionActual
  ] = React.useState(
    estadoUbicacionGuardado?.direccionActual ??
    ''
  );


  const [
    textoUbicacion,
    setTextoUbicacion
  ] = React.useState(
    estadoUbicacionGuardado?.textoUbicacion ??
    ''
  );


  const [
    ubicacionManualSeleccionada,
    setUbicacionManualSeleccionada
  ] = React.useState(
    estadoUbicacionGuardado
      ?.ubicacionManualSeleccionada ??
    null
  );


  const [
    modoUbicacion,
    setModoUbicacion
  ] = React.useState(
    estadoUbicacionGuardado
      ?.modoUbicacion ??
    null
  );


  // =====================================================
  // UBICACIÓN APLICADA
  // =====================================================

  const modoUbicacionAplicado =
    estadoUbicacionGuardado
      ?.modoUbicacion ||
    null;


  const ubicacionAplicada =
    modoUbicacionAplicado === 'GPS'

      ? estadoUbicacionGuardado
          ?.ubicacionActual

      : modoUbicacionAplicado === 'MANUAL'

        ? estadoUbicacionGuardado
            ?.ubicacionManualSeleccionada

        : null;


  // =====================================================
  // OBTENER UBICACIÓN ACTUAL
  // =====================================================

  const obtenerUbicacionActual =
    async () => {

      try {

        setObteniendoUbicacion(
          true
        );


        const {
          status
        } =
          await Location
            .requestForegroundPermissionsAsync();


        if (
          status !== 'granted'
        ) {

          showAlert(
            'error',
            'Permiso de ubicación',
            'No fue posible acceder a tu ubicación actual. Verificá el permiso de ubicación de la aplicación en la configuración del dispositivo. También podés buscar una ubicación manualmente.'
          );

          return;

        }


        const ubicacion =
          await Location
            .getCurrentPositionAsync({
              accuracy:
                Location.Accuracy.Balanced,
            });


        const coordenadas = {

          latitud:
            ubicacion.coords.latitude,

          longitud:
            ubicacion.coords.longitude,

        };


        setUbicacionManualSeleccionada(
          null
        );

        setTextoUbicacion(
          ''
        );

        setResultadosUbicacion(
          []
        );


        setUbicacionActual(
          coordenadas
        );

        setModoUbicacion(
          'GPS'
        );


        const direcciones =
          await Location
            .reverseGeocodeAsync({

              latitude:
                ubicacion.coords.latitude,

              longitude:
                ubicacion.coords.longitude,

            });


        if (
          direcciones.length > 0
        ) {

          const direccion =
            direcciones[0];


          const partes = [

            direccion.street,

            direccion.streetNumber,

            direccion.city,

            direccion.region,

          ].filter(Boolean);


          setDireccionActual(
            partes.join(', ')
          );

        }


        console.log(
          'Ubicación actual:',
          coordenadas
        );

      }
      catch (error) {

        console.log(
          'Error obteniendo ubicación:',
          error.message
        );


        showAlert(
          'error',
          'Ubicación no disponible',
          'No se pudo obtener tu ubicación actual.'
        );

      }
      finally {

        setObteniendoUbicacion(
          false
        );

      }

    };

  // ======================================================
// CONSTRUIR FILTROS DE BÚSQUEDA
// ======================================================

const construirFiltros = ({
  nombre = filtrosGuardados.nombre ?? '',
  organizacion = organizacionBusqueda,
  tipo = filtrosGuardados.tipoActividad ?? null,
  urgencia = urgenciaSeleccionada,
  fecha = fechaSeleccionada,
  ubicacion = null,
  radio = radioBusquedaKm,
} = {}) => {

  const filtros = {};

  // TÍTULO

  if (nombre.trim() !== '') {
    filtros.nombre = nombre.trim();
  }

  // ORGANIZACIÓN

  if (organizacion.trim() !== '') {
    filtros.organizacion = organizacion.trim();
  }

  // CATEGORÍA

  if (tipo != null) {
    filtros.tipoActividad = tipo;
  }

  // URGENCIA

  if (['BAJA', 'MEDIA', 'ALTA'].includes(urgencia)) {
    filtros.urgencia = urgencia;
  }

  // FECHA

  if (
    fecha instanceof Date &&
    !Number.isNaN(fecha.getTime())
  ) {

    const anio = fecha.getFullYear();

    const mes = String(
      fecha.getMonth() + 1
    ).padStart(2, '0');

    const dia = String(
      fecha.getDate()
    ).padStart(2, '0');

    filtros.fecha = `${anio}-${mes}-${dia}`;

  }

  // UBICACIÓN Y RADIO

  if (ubicacion) {

    const latitud = Number(ubicacion.latitud);

    const longitud = Number(ubicacion.longitud);

    const radioNumerico = Number(
      String(radio).replace(',', '.')
    );

    const ubicacionValida =

      ubicacion.latitud != null &&
      ubicacion.longitud != null &&

      String(ubicacion.latitud).trim() !== '' &&
      String(ubicacion.longitud).trim() !== '' &&

      Number.isFinite(latitud) &&
      Number.isFinite(longitud) &&

      latitud >= -90 &&
      latitud <= 90 &&

      longitud >= -180 &&
      longitud <= 180;

    const radioValido =

      Number.isFinite(radioNumerico) &&
      radioNumerico > 0;

    if (ubicacionValida && radioValido) {

      filtros.latitud = latitud;

      filtros.longitud = longitud;

      filtros.radioBusquedaKm = radioNumerico;

    }

  }

  return filtros;

};


  // =====================================================
  // BÚSQUEDA MANUAL
  // =====================================================

  React.useEffect(() => {

  let vigente = true;

  setBuscandoUbicacion(false);

  setResultadosUbicacion([]);


  if (

    !tabActive || !filtrosVisibles ||

    modoUbicacion !== 'MANUAL' ||

    ubicacionManualSeleccionada ||

    textoUbicacion.trim().length < 3 ||

    typeof onBuscarUbicacion !== 'function'

  ) {

    return;

  }


  const consulta = textoUbicacion.trim();


  const timeout = setTimeout(async () => {

    if (!vigente) {
      return;
    }

    setBuscandoUbicacion(true);

    try {

      const resultados =
        await onBuscarUbicacion(consulta);

      if (!vigente) {
        return;
      }

      setResultadosUbicacion(

        Array.isArray(resultados)
          ? resultados
          : []

      );

    } catch (error) {

      if (vigente) {

        setResultadosUbicacion([]);

        console.warn(
          'Error al buscar ubicación:',
          error.message
        );

      }

    } finally {

      if (vigente) {

        setBuscandoUbicacion(false);

      }

    }

  }, 600);


  return () => {

    vigente = false;

    clearTimeout(timeout);

  };

}, [
  tabActive,

  filtrosVisibles,

  modoUbicacion,

  textoUbicacion,

  ubicacionManualSeleccionada,

]);




  // ======================================================
// APLICAR FILTROS AVANZADOS
// ======================================================

const aplicarFiltros = async () => {

  if (loading || obteniendoUbicacion || buscandoUbicacion) {
    return;
  }

  const ubicacion =

    modoUbicacion === 'GPS'

      ? ubicacionActual

      : modoUbicacion === 'MANUAL'

        ? ubicacionManualSeleccionada

        : null;


  // ====================================================
  // VALIDAR UBICACIÓN SELECCIONADA
  // ====================================================

  if (modoUbicacion && !ubicacion) {

    showAlert(
      'error',
      'Ubicación incompleta',
      'Seleccioná una ubicación válida antes de aplicar los filtros.'
    );

    return;

  }


  // ====================================================
  // VALIDAR RADIO
  // ====================================================

  if (ubicacion) {

    const radio = Number(
  String(radioBusquedaKm).replace(',', '.')
);

    if (!Number.isFinite(radio) || radio <= 0) {

      showAlert(
        'error',
        'Radio inválido',
        'Ingresá un radio de búsqueda mayor a 0.'
      );

      return;

    }

  }


  // ====================================================
  // CONSTRUIR NUEVA BÚSQUEDA
  // ====================================================

  const nuevosFiltros = construirFiltros({

    nombre: tituloBusqueda,

    tipo: filtrosGuardados.tipoActividad ?? null,

    ubicacion,

  });

  // Verificar que la ubicación seleccionada haya
// generado un filtro geográfico válido.

if (
  ubicacion &&
  (
    nuevosFiltros.latitud == null ||
    nuevosFiltros.longitud == null ||
    nuevosFiltros.radioBusquedaKm == null
  )
) {

  showAlert(
    'error',
    'Ubicación inválida',
    'No se pudo validar la ubicación seleccionada. Volvé a seleccionarla e intentá nuevamente.'
  );

  return;

}


  // ====================================================
  // GUARDAR ESTADO GEOGRÁFICO
  // ====================================================

  onGuardarEstadoUbicacion?.({

    modoUbicacion: ubicacion
      ? modoUbicacion
      : null,

    ubicacionActual:
      modoUbicacion === 'GPS'
        ? ubicacionActual
        : null,

    ubicacionManualSeleccionada:
      modoUbicacion === 'MANUAL'
        ? ubicacionManualSeleccionada
        : null,

    direccionActual:
      modoUbicacion === 'GPS'
        ? direccionActual
        : '',

    textoUbicacion:
      modoUbicacion === 'MANUAL'
        ? textoUbicacion
        : '',

    radioBusquedaKm: ubicacion
      ? radioBusquedaKm
      : '',

  });


  // ====================================================
  // CERRAR PANEL Y EJECUTAR BÚSQUEDA
  // ====================================================

  setMostrarFecha(false);

  setFiltrosVisibles(false);
  cancelarBusqueda();

  await onFiltrar(nuevosFiltros);

};


  // ======================================================
// LIMPIAR TODOS LOS FILTROS APLICADOS
// ======================================================

const limpiarFiltros = async () => {

  if (loading || obteniendoUbicacion) {
    return;
  }

  // Limpiar título.
cancelarBusqueda();
  setTituloBusqueda('');

  // Limpiar formulario avanzado.

  restablecerFiltrosAvanzados();

  // Cerrar panel si estuviera abierto.

  setFiltrosVisibles(false);

  // Limpiar ubicación aplicada.

  onGuardarEstadoUbicacion?.({

    modoUbicacion: null,

    ubicacionActual: null,

    ubicacionManualSeleccionada: null,

    direccionActual: '',

    textoUbicacion: '',

    radioBusquedaKm: '',

  });

  // Ejecutar búsqueda sin filtros.

  await onFiltrar({});

};


const hayFiltrosAplicados =
  Object.keys(
    filtrosGuardados || {}
  ).length > 0;




// ======================================================
// BÚSQUEDA RÁPIDA POR TÍTULO
// ======================================================

const buscarPorTitulo = async (
  nombre = tituloBusqueda
) => {

  const nombreNormalizado = nombre.trim();

  const nombreAplicado =
    filtrosGuardados.nombre ?? '';


  // Evitar consultas idénticas.

  if (

    nombreNormalizado === nombreAplicado &&

    !error

  ) {

    return;

  }


  // Conservar los filtros previamente aplicados.

  const nuevosFiltros = {

    ...filtrosGuardados,

  };


  if (nombreNormalizado !== '') {

    nuevosFiltros.nombre =
      nombreNormalizado;

  } else {

    delete nuevosFiltros.nombre;

  }


  await onFiltrar(nuevosFiltros);

};

// ======================================================
// CONTROL DE BÚSQUEDA AUTOMÁTICA
// ======================================================

const {

  programarBusqueda,

  buscarAhora,

  cancelarBusqueda,

} = useDebouncedSearch({

  onSearch: buscarPorTitulo,

  delay: 350,

});


// ======================================================
// MODIFICAR TEXTO DE BÚSQUEDA
// ======================================================

const cambiarTituloBusqueda = texto => {

  setTituloBusqueda(texto);

  programarBusqueda(texto);

};
// ======================================================
// LIMPIAR BÚSQUEDA POR TÍTULO
// ======================================================

const limpiarBusquedaTitulo = async () => {

  setTituloBusqueda('');

  await buscarAhora('');

};

// ======================================================
// FILTROS AVANZADOS APLICADOS
// ======================================================

const filtrosActivos = obtenerFiltrosActivos(

  filtrosGuardados,

  estadoUbicacionGuardado

);


const cantidadFiltrosActivos =
  filtrosActivos.length;
// ======================================================
// BÚSQUEDA RÁPIDA POR CATEGORÍA
// ======================================================

const buscarPorCategoria = async (
  idCategoria
) => {

  if (loading) {

    return;

  }

  // Conservar los filtros ya aplicados.

  const nuevosFiltros = {

    ...filtrosGuardados,

  };

  cancelarBusqueda();

const nombreActual = tituloBusqueda.trim();

if (nombreActual) {

  nuevosFiltros.nombre = nombreActual;

} else {

  delete nuevosFiltros.nombre;

}

  // Seleccionar todas las categorías.

  if (idCategoria == null) {

    delete nuevosFiltros.tipoActividad;

  } else {

    const categoriaValida =

      tiposActividad.find(

        tipo =>

          String(tipo.id_tipo_actividad) ===
          String(idCategoria)

      );


    if (!categoriaValida) {

      return;

    }


    nuevosFiltros.tipoActividad =
      categoriaValida.id_tipo_actividad;

  }


  

  // Ejecutar la consulta existente.

  await onFiltrar(nuevosFiltros);

};

// ======================================================
// RESTAURAR FILTROS AVANZADOS APLICADOS
// ======================================================

const restaurarFiltrosAvanzados = () => {

  setOrganizacionBusqueda(
    filtrosGuardados.organizacion ?? ''
  );

  setUrgenciaSeleccionada(
    filtrosGuardados.urgencia ?? null
  );

  if (filtrosGuardados.fecha) {

    const [anio, mes, dia] =
      filtrosGuardados.fecha
        .split('-')
        .map(Number);

    setFechaSeleccionada(
      new Date(anio, mes - 1, dia)
    );

  } else {

    setFechaSeleccionada(null);

  }

  setMostrarFecha(false);

  setModoUbicacion(
    estadoUbicacionGuardado?.modoUbicacion ?? null
  );

  setUbicacionActual(
    estadoUbicacionGuardado?.ubicacionActual ?? null
  );

  setUbicacionManualSeleccionada(
    estadoUbicacionGuardado
      ?.ubicacionManualSeleccionada ?? null
  );

  setDireccionActual(
    estadoUbicacionGuardado?.direccionActual ?? ''
  );

  setTextoUbicacion(
    estadoUbicacionGuardado?.textoUbicacion ?? ''
  );

  setRadioBusquedaKm(
    String(
      estadoUbicacionGuardado?.radioBusquedaKm ?? ''
    )
  );

  setResultadosUbicacion([]);

};


// ======================================================
// ABRIR FILTROS
// ======================================================

const abrirFiltros = () => {

  if (loading || obteniendoUbicacion) {
    return;
  }

  restaurarFiltrosAvanzados();

  setFiltrosVisibles(true);

};


// ======================================================
// CERRAR FILTROS SIN APLICAR
// ======================================================

const cerrarFiltros = () => {
  if (obteniendoUbicacion) {
  return;
}

  setMostrarFecha(false);

  setFiltrosVisibles(false);

};

// ======================================================
// RESTABLECER FILTROS AVANZADOS EN EDICIÓN
// ======================================================

const restablecerFiltrosAvanzados = () => {

  setOrganizacionBusqueda('');

  setUrgenciaSeleccionada(null);

  setFechaSeleccionada(null);

  setMostrarFecha(false);

  quitarUbicacionTemporal();

};
// ======================================================
// QUITAR UBICACIÓN EN EDICIÓN
// ======================================================

const quitarUbicacionTemporal = () => {

  setModoUbicacion(null);

  setUbicacionActual(null);

  setUbicacionManualSeleccionada(null);

  setDireccionActual('');

  setTextoUbicacion('');

  setResultadosUbicacion([]);

  setRadioBusquedaKm('');

};


// ======================================================
// ELEGIR UBICACIÓN MANUAL
// ======================================================

const elegirUbicacionManual = () => {

  if (obteniendoUbicacion) {
    return;
  }

  if (modoUbicacion === 'MANUAL') {
    return;
  }

  setModoUbicacion('MANUAL');

  setUbicacionActual(null);

  setDireccionActual('');

  setUbicacionManualSeleccionada(null);

  setTextoUbicacion('');

  setResultadosUbicacion([]);

};


// ======================================================
// MODIFICAR TEXTO DE UBICACIÓN
// ======================================================

const cambiarTextoUbicacion = texto => {

  setTextoUbicacion(texto);

  setUbicacionManualSeleccionada(null);

  setResultadosUbicacion([]);

};


// ======================================================
// SELECCIONAR RESULTADO GEOGRÁFICO
// ======================================================

const seleccionarUbicacionManual = resultado => {

  const ubicacionSeleccionada = {

    latitud: resultado.latitud,

    longitud: resultado.longitud,

    direccion:
      resultado.detalle ||
      resultado.nombre,

  };

  setUbicacionManualSeleccionada(
    ubicacionSeleccionada
  );

  setModoUbicacion('MANUAL');

  setTextoUbicacion(
    ubicacionSeleccionada.direccion
  );

  setResultadosUbicacion([]);

  setUbicacionActual(null);

  setDireccionActual('');

};

// ======================================================
// ELIMINAR FILTRO AVANZADO INDIVIDUAL
// ======================================================

const eliminarFiltroActivo = async (idFiltro) => {

  if (loading || filtrosVisibles) {
    return;
  }

  // Conservar todos los filtros aplicados.

  const nuevosFiltros = {
    ...filtrosGuardados,
  };

  const nombreActual = tituloBusqueda.trim();

if (nombreActual) {

  nuevosFiltros.nombre = nombreActual;

} else {

  delete nuevosFiltros.nombre;

}


  switch (idFiltro) {

    // ==================================================
    // ORGANIZACIÓN
    // ==================================================

    case 'organizacion':

      delete nuevosFiltros.organizacion;

      setOrganizacionBusqueda('');

      break;


    // ==================================================
    // URGENCIA
    // ==================================================

    case 'urgencia':

      delete nuevosFiltros.urgencia;

      setUrgenciaSeleccionada(null);

      break;


    // ==================================================
    // FECHA
    // ==================================================

    case 'fecha':

      delete nuevosFiltros.fecha;

      setFechaSeleccionada(null);

      setMostrarFecha(false);

      break;


    // ==================================================
    // UBICACIÓN Y RADIO
    // ==================================================

    case 'ubicacion':

      delete nuevosFiltros.latitud;

      delete nuevosFiltros.longitud;

      delete nuevosFiltros.radioBusquedaKm;


      // Limpiar la ubicación temporal.

      quitarUbicacionTemporal();


      // Limpiar la ubicación aplicada.

      onGuardarEstadoUbicacion?.({

        modoUbicacion: null,

        ubicacionActual: null,

        ubicacionManualSeleccionada: null,

        direccionActual: '',

        textoUbicacion: '',

        radioBusquedaKm: '',

      });

      break;


    // ==================================================
    // FILTRO DESCONOCIDO
    // ==================================================

    default:

      return;

  }

cancelarBusqueda();
  // Ejecutar la búsqueda actualizada.

  await onFiltrar(nuevosFiltros);

};
  // =====================================================
  // RENDER
  // =====================================================

  return (

    <View style={styles.container}>


      {/* ================================================= */}
      {/* FILTROS */}
      {/* ================================================= */}

 <OpportunitySearchBar

  value={tituloBusqueda}

  onChangeText={cambiarTituloBusqueda}

  onSearch={() =>
    buscarAhora(tituloBusqueda)
  }

  onClear={limpiarBusquedaTitulo}

  onOpenFilters={abrirFiltros}

  activeFiltersCount={
    cantidadFiltrosActivos
  }

  filtersVisible={filtrosVisibles}

  loading={loading}

  placeholder="Buscar oportunidad"

/>

{/* ================================================= */}
{/* CATEGORÍAS DE ACCESO RÁPIDO */}
{/* ================================================= */}

<SearchCategoryChips

  categorias={tiposActividad}

  categoriaActiva={
    filtrosGuardados.tipoActividad ?? null
  }

  onSelectCategoria={buscarPorCategoria}

  loading={loading}

/>
{/* ================================================= */}
{/* FILTROS AVANZADOS APLICADOS */}
{/* ================================================= */}

<ActiveFilterChips

  filtros={filtrosActivos}

  onRemove={eliminarFiltroActivo}

  loading={loading}

/>

 <OpportunityFiltersSheet

  visible={filtrosVisibles}

  onClose={cerrarFiltros}

  onApply={aplicarFiltros}

  onReset={restablecerFiltrosAvanzados}

  loading={
  loading || obteniendoUbicacion
}

>
<BasicOpportunityFilters

  organizacion={organizacionBusqueda}

  onChangeOrganizacion={
    setOrganizacionBusqueda
  }

  urgencia={urgenciaSeleccionada}

  onChangeUrgencia={
    setUrgenciaSeleccionada
  }

  fecha={fechaSeleccionada}

  onChangeFecha={
    setFechaSeleccionada
  }

  mostrarFecha={mostrarFecha}

  onMostrarFecha={
    setMostrarFecha
  }

/>
       

       <LocationFilter

  modoUbicacion={modoUbicacion}

  ubicacionActual={ubicacionActual}

  ubicacionManualSeleccionada={
    ubicacionManualSeleccionada
  }

  direccionActual={direccionActual}

  textoUbicacion={textoUbicacion}

  radioBusquedaKm={radioBusquedaKm}

  resultadosUbicacion={
    resultadosUbicacion
  }

  obteniendoUbicacion={
    obteniendoUbicacion
  }

  buscandoUbicacion={
    buscandoUbicacion
  }

  onUsarGPS={
    obtenerUbicacionActual
  }

  onElegirManual={
    elegirUbicacionManual
  }

  onChangeDireccion={
    cambiarTextoUbicacion
  }

  onSeleccionarUbicacion={
    seleccionarUbicacionManual
  }

  onQuitarUbicacion={
    quitarUbicacionTemporal
  }

  onChangeRadio={
    setRadioBusquedaKm
  }

/>
      

  </OpportunityFiltersSheet>


{/* ================================================= */}
{/* RESULTADOS DE BÚSQUEDA */}
{/* ================================================= */}

<SearchResultsHeader

  cantidad={oportunidades.length}

  loading={loading}

  error={error}

  hayFiltros={hayFiltrosAplicados}

  onLimpiarFiltros={limpiarFiltros}

/>
{/* ================================================= */}
{/* SELECTOR MAPA / LISTADO */}
{/* ================================================= */}

<ResultsViewSelector

  value={modoVisualizacion}

  onChange={cambiarModoVisualizacion}

/>

{loading && !conservarResultados ? (

  /* ESTADO DE CARGA */

  <SkeletonLoader

  variant={
    modoVisualizacion === 'MAPA'
      ? 'map'
      : 'grid'
  }

  count={
    modoVisualizacion === 'MAPA'
      ? 1
      : 4
  }

  loadingLabel="Buscando oportunidades"

/>

) : error ? (

  /* ESTADO DE ERROR */

 <AnimatedEntrance

  index={0}

  duration={200}

  offset={8}

>

  <ErrorState

    title="No pudimos completar la búsqueda"

    description={error}

    onRetry={onRetry}

  />

</AnimatedEntrance>
) : oportunidades.length === 0 ? (

  /* ESTADO SIN RESULTADOS */

 <AnimatedEntrance

  index={0}

  duration={220}

  offset={8}

>

  <EmptyState

    icon={
      hayFiltrosAplicados
        ? 'search-outline'
        : 'heart-outline'
    }

    title={
      hayFiltrosAplicados
        ? 'No encontramos oportunidades'
        : 'No hay oportunidades disponibles'
    }

    description={
      hayFiltrosAplicados

        ? 'Probá con otro título o modificá los filtros para encontrar más oportunidades.'

        : 'Actualmente no hay actividades de voluntariado publicadas y vigentes. Volvé a consultar más adelante.'
    }

    actionLabel={
      hayFiltrosAplicados
        ? 'Limpiar filtros'
        : 'Actualizar oportunidades'
    }

    onAction={
      hayFiltrosAplicados
        ? limpiarFiltros
        : onRetry
    }

  />

</AnimatedEntrance>

) : (

  /* RESULTADOS DISPONIBLES */

  <ScreenTransition

    transitionKey={modoVisualizacion}

    duration={220}

    offset={8}

    direction="up"

  >

    {modoVisualizacion === 'MAPA' ? (

      <OpportunityMapCard

        oportunidades={oportunidades}

        variante="search"
        
        mostrarEncabezado={false}

          memoriaVistaMapa={memoriaVistaMapa}

        onVerDetalle={onVerDetalle}

        ubicacionUsuario={ubicacionAplicada}

        tipoUbicacionUsuario={
          modoUbicacionAplicado
        }

        style={styles.mapCard}

      />

    ) : (

      <OpportunityGrid

        oportunidades={oportunidades}

        variante="search"

        inscripciones={inscripciones}

        loadingInscripcion={loadingInscripcion}
        idOportunidadInscribiendo={
          idOportunidadInscribiendo
        }

        onInscribirse={onInscribirse}

        onVerDetalle={onVerDetalle}

        maxColumnas={
          oportunidades.length === 1
            ? 1
            : 2
        }

      />

    )}

  </ScreenTransition>

)}

    </View>

  );

}


// =====================================================
// ESTILOS
// =====================================================

const styles =
  StyleSheet.create({

    container: {
      width: '100%',
      alignSelf: 'center',
    },
    
    mapCard: {
    marginBottom: 18,
    },

  });