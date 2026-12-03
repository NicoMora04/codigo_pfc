import React from 'react';

import DonationHeader
  from '../components/donations/DonationHeader';

import MyDonationsShortcut
  from '../components/donations/MyDonationsShortcut';

import {
  spacing,
  colors,
} from '../theme';

import OpportunitySearchBar
  from '../components/search/OpportunitySearchBar';

import SearchCategoryChips
  from '../components/search/SearchCategoryChips';

import {
  AppText,
} from '../components/ui';

import DonationFiltersSheet
  from '../components/donations/DonationFiltersSheet';

import ActiveFilterChips
  from '../components/search/ActiveFilterChips';

import OrganizationGrid
  from '../components/cards/OrganizationGrid';

import SearchResultsHeader
  from '../components/search/SearchResultsHeader';

import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';

export default function OrganizacionesDonacionScreen({
  organizaciones = [],
  loading,
  tiposActividad = [],
  onFiltrar,
  filtrosGuardados = {},
  onSeleccionarOrganizacion,
  onBuscarUbicacion,
  estadoUbicacionGuardado,
  onGuardarEstadoUbicacion,
  showAlert,
  onMisDonaciones,
}) {

  const [
    nombreBusqueda,
    setNombreBusqueda
  ] = React.useState(
    filtrosGuardados.nombre ?? ''
  );


  const tipoSeleccionado =
  filtrosGuardados.id_tipo_actividad ?? null;

  // ======================================================
  // VISIBILIDAD DEL PANEL GEOGRÁFICO
  // ======================================================

  const [filtrosVisibles, setFiltrosVisibles] =
    React.useState(false);


  // ======================================================
  // CONTROL DE CONSULTAS DE BÚSQUEDA
  // ======================================================

  const consultaEnCurso =
    React.useRef(false);
  

// ======================================================
// SINCRONIZAR NOMBRE DE BÚSQUEDA
// MEJORAS UI/UX - ACTIVIDAD 2.3
// ======================================================

const nombreAplicado =
  filtrosGuardados.nombre ?? '';

React.useEffect(() => {

  setNombreBusqueda(nombreAplicado);

}, [nombreAplicado]);

  // ======================================================
  // EJECUTAR BÚSQUEDA CONSERVANDO FILTROS APLICADOS
  // MEJORAS UI/UX - ACTIVIDAD 2.3
  // ======================================================

  const ejecutarBusqueda = async (
    cambios = {},
    nuevoEstadoUbicacion
  ) => {

    if (
      loading ||
      consultaEnCurso.current ||
      typeof onFiltrar !== 'function'
    ) {

      return false;

    }

    consultaEnCurso.current = true;

    try {

      const combinados = {

        ...filtrosGuardados,

        ...cambios,

      };

      const filtros = {};


      // ==================================================
      // NOMBRE
      // ==================================================

      if (
        typeof combinados.nombre === 'string' &&
        combinados.nombre.trim() !== ''
      ) {

        filtros.nombre =
          combinados.nombre.trim();

      }


      // ==================================================
      // TIPO DE ACTIVIDAD
      // ==================================================

      if (
        combinados.id_tipo_actividad != null
      ) {

        filtros.id_tipo_actividad =
          combinados.id_tipo_actividad;

      }


      // ==================================================
      // FILTRO GEOGRÁFICO
      // ==================================================

      if (

        combinados.latitud != null &&

        combinados.longitud != null &&

        combinados.radio_km != null

      ) {

        filtros.latitud =
          combinados.latitud;

        filtros.longitud =
          combinados.longitud;

        filtros.radio_km =
          combinados.radio_km;

      }


      // ==================================================
      // CONSULTAR BACKEND
      // ==================================================

      const resultado =
        await onFiltrar(filtros);


      // Guardar información descriptiva solamente
      // cuando la consulta haya sido exitosa.

      if (

        resultado === true &&

        nuevoEstadoUbicacion !== undefined

      ) {

        onGuardarEstadoUbicacion?.(
          nuevoEstadoUbicacion
        );

      }

      return resultado === true;

    }

    finally {

      consultaEnCurso.current = false;

    }

  };


  // ======================================================
  // BUSCAR POR NOMBRE
  // ======================================================

  const handleBuscarNombre = async () => {

    if (loading) {
      return;
    }

    const nombre =
      nombreBusqueda.trim();

    setNombreBusqueda(nombre);

    await ejecutarBusqueda({

      nombre,

    });

  };


  // ======================================================
  // LIMPIAR NOMBRE
  // ======================================================

  const handleLimpiarNombre = async () => {

    if (loading) {
      return;
    }

    setNombreBusqueda('');

    await ejecutarBusqueda({

      nombre: '',

    });

  };


  // ======================================================
  // SELECCIONAR TIPO DE ACTIVIDAD
  // ======================================================

  const handleSeleccionarCategoria = async (
    idTipoActividad
  ) => {

    await ejecutarBusqueda({

      id_tipo_actividad: idTipoActividad,

    });

  };

  // ======================================================
// ESTADO GEOGRÁFICO VACÍO
// ======================================================

const crearEstadoUbicacionVacio = () => ({

  modoUbicacion: null,

  ubicacionActual: null,

  ubicacionManualSeleccionada: null,

  direccionActual: '',

  textoUbicacion: '',

  radioBusquedaKm: '',

});


// ======================================================
// ABRIR PANEL GEOGRÁFICO
// ======================================================

const handleAbrirFiltros = () => {

  if (
    loading ||
    consultaEnCurso.current
  ) {

    return;

  }

  setFiltrosVisibles(true);

};


// ======================================================
// CERRAR PANEL SIN APLICAR
// ======================================================

const handleCerrarFiltros = () => {

  setFiltrosVisibles(false);

};


// ======================================================
// APLICAR FILTROS GEOGRÁFICOS
// ======================================================

const handleAplicarUbicacion = async ({
  filtros,
  estadoUbicacion,
}) => {

  setFiltrosVisibles(false);

  await ejecutarBusqueda(

    filtros,

    estadoUbicacion

  );

};


// ======================================================
// ELIMINAR FILTRO GEOGRÁFICO
// ======================================================

const handleQuitarUbicacion = async () => {

  await ejecutarBusqueda(

    {

      latitud: null,

      longitud: null,

      radio_km: null,

    },

    crearEstadoUbicacionVacio()

  );

};


// ======================================================
// LIMPIAR TODOS LOS FILTROS
// ======================================================

const limpiarFiltros = async () => {

  if (
    loading ||
    consultaEnCurso.current
  ) {

    return;

  }

  const resultado =
    await ejecutarBusqueda(

      {

        nombre: '',

        id_tipo_actividad: null,

        latitud: null,

        longitud: null,

        radio_km: null,

      },

      crearEstadoUbicacionVacio()

    );

  if (resultado) {

    setNombreBusqueda('');

    setFiltrosVisibles(false);

  }

};

// ======================================================
// IDENTIFICAR FILTROS APLICADOS
// ======================================================

const tieneFiltroGeografico =

  filtrosGuardados.latitud != null &&

  filtrosGuardados.longitud != null &&

  filtrosGuardados.radio_km != null;


const filtrosActivos = [];


// ======================================================
// FILTRO POR NOMBRE
// ======================================================

if (nombreAplicado) {

  filtrosActivos.push({

    id: 'nombre',

    label: nombreAplicado,

    icon: 'search-outline',

  });

}


// ======================================================
// FILTRO GEOGRÁFICO
// ======================================================

if (tieneFiltroGeografico) {

  const estado =
    estadoUbicacionGuardado;

  const ubicacionGuardada =

    estado?.modoUbicacion === 'GPS'

      ? estado?.ubicacionActual

      : estado?.modoUbicacion === 'MANUAL'

        ? estado?.ubicacionManualSeleccionada

        : null;


  const coincideUbicacion =

    ubicacionGuardada?.latitud != null &&

    ubicacionGuardada?.longitud != null &&

    Number(ubicacionGuardada.latitud) ===
      Number(filtrosGuardados.latitud) &&

    Number(ubicacionGuardada.longitud) ===
      Number(filtrosGuardados.longitud);


  let direccion = 'Ubicación seleccionada';

  if (
    coincideUbicacion &&
    estado?.modoUbicacion === 'GPS'
  ) {

    direccion =
      estado.direccionActual ||
      'Mi ubicación actual';

  }

  else if (
    coincideUbicacion &&
    estado?.modoUbicacion === 'MANUAL'
  ) {

    direccion =

      estado.ubicacionManualSeleccionada
        ?.direccion ||

      estado.textoUbicacion ||

      'Ubicación seleccionada';

  }


  const radio =
    Number(filtrosGuardados.radio_km);

  const radioFormateado =
    radio.toLocaleString('es-AR', {

      maximumFractionDigits: 20,

    });


  filtrosActivos.push({

    id: 'ubicacion',

    label:
      `${direccion} · ${radioFormateado} km`,

    icon: 'location-outline',

  });

}


// ======================================================
// QUITAR FILTROS INDIVIDUALES
// ======================================================

const handleQuitarFiltro = async idFiltro => {

  if (idFiltro === 'nombre') {

    await handleLimpiarNombre();

  }

  else if (idFiltro === 'ubicacion') {

    await handleQuitarUbicacion();

  }

};


// ======================================================
// DETERMINAR SI EXISTEN FILTROS
// ======================================================

const hayFiltros =

  Boolean(nombreAplicado) ||

  tipoSeleccionado != null ||

  tieneFiltroGeografico;


  return (

    <View
      style={
        styles.container
      }
    >

      {/* ==================================================
          ENCABEZADO DEL MÓDULO DE DONACIONES
          MEJORAS UI/UX - ACTIVIDAD 2.3
      ================================================== */}

      <DonationHeader
        style={styles.donationHeader}
      />

      {/* ==================================================
          ACCESO DIRECTO A MIS DONACIONES
          MEJORAS UI/UX - ACTIVIDAD 2.3
      ================================================== */}

      <MyDonationsShortcut
        onPress={onMisDonaciones}
        style={styles.myDonationsShortcut}
      />

      {/* ==================================================
          BUSCADOR DE ORGANIZACIONES
          MEJORAS UI/UX - ACTIVIDAD 2.3
      ================================================== */}

      <View style={styles.searchSection}>

        <View style={styles.searchHeading}>

          <AppText

            variant="sectionTitle"

            color={colors.textStrong}

            accessibilityRole="header"

          >

            Encontrá una organización

          </AppText>

          <AppText

            variant="secondary"

            color={colors.textSecondary}

          >

            Elegí a quién querés ayudar.

          </AppText>

        </View>


        <OpportunitySearchBar

          value={nombreBusqueda}

          onChangeText={setNombreBusqueda}

          onSearch={handleBuscarNombre}

          onClear={handleLimpiarNombre}

          loading={loading}

          onOpenFilters={handleAbrirFiltros}

          filtersVisible={filtrosVisibles}

          activeFiltersCount={
            tieneFiltroGeografico ? 1 : 0
          }

          placeholder="Buscar por nombre"

          inputAccessibilityLabel={
            'Buscar organizaciones por nombre'
          }

          searchAccessibilityLabel={
            'Buscar organizaciones'
          }

        />


        <SearchCategoryChips

          categorias={tiposActividad}

          categoriaActiva={tipoSeleccionado}

          onSelectCategoria={
            handleSeleccionarCategoria
          }

          loading={loading}

        />

        {/* FILTROS ACTUALMENTE APLICADOS */}

        <ActiveFilterChips

          filtros={filtrosActivos}

          onRemove={handleQuitarFiltro}

          loading={loading}

        />

      </View>

      {/* ==================================================
          ENCABEZADO DE RESULTADOS
          MEJORAS UI/UX - ACTIVIDAD 2.3
      ================================================== */}

      <SearchResultsHeader

        cantidad={organizaciones.length}

        loading={loading}

        hayFiltros={hayFiltros}

        onLimpiarFiltros={limpiarFiltros}

        tipoResultado="organizaciones"

      />

    {/* ==================================================
        RESULTADOS DE ORGANIZACIONES
        MEJORAS UI/UX - ACTIVIDAD 2.3
    ================================================== */}
      {loading ? (

        <ActivityIndicator

          size="large"

          color={colors.primary}

          style={{
            marginTop: 30,
          }}

        />

      ) : organizaciones.length === 0 ? (

        <View style={styles.emptyCard}>

          <Text style={styles.emptyTitle}>

            No encontramos organizaciones

          </Text>

          <Text style={styles.emptyText}>

            Probá modificando los filtros
            o ampliando la búsqueda.

          </Text>

        </View>

      ) : (

        <OrganizationGrid

          organizaciones={organizaciones}

          variante="donacion"

          maxColumnas={2}

          onSeleccionarOrganizacion={
            onSeleccionarOrganizacion
          }

        />

      )}

    {/* ==================================================
          PANEL GEOGRÁFICO DE DONACIONES
          MEJORAS UI/UX - ACTIVIDAD 2.3
      ================================================== */}

      <DonationFiltersSheet

        visible={filtrosVisibles}

        filtrosAplicados={filtrosGuardados}

        estadoAplicado={estadoUbicacionGuardado}

        onBuscarUbicacion={onBuscarUbicacion}

        onClose={handleCerrarFiltros}

        onApply={handleAplicarUbicacion}

        loading={loading}

      />

    </View>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles =
  StyleSheet.create({

    container: {
      width: '100%',
      maxWidth: 700,
      alignSelf: 'center',
      paddingBottom: 30,
    },

    donationHeader: {
      width: '100%',
      alignSelf: 'stretch',
      marginBottom: spacing.md,
    },

    myDonationsShortcut: {
      width: '100%',
      alignSelf: 'stretch',
      marginBottom: spacing.xl,
    },

    // ======================================================
    // BUSCADOR DE ORGANIZACIONES
    // MEJORAS UI/UX - ACTIVIDAD 2.3
    // ======================================================

    searchSection: {
      width: '100%',
      alignSelf: 'stretch',
      marginBottom: spacing.sm,
    },

    searchHeading: {
      width: '100%',
      gap: spacing.xxs,
      marginBottom: spacing.md,
    },

    emptyCard: {

      backgroundColor: '#FFFFFF',

      borderRadius: 14,

      padding: 22,

      alignItems: 'center',

    },


    emptyTitle: {

      fontSize: 16,

      fontWeight: 'bold',

      color: '#1F2937',

      marginBottom: 6,

    },


    emptyText: {

      fontSize: 13,

      color: '#5F6B76',

      textAlign: 'center',

    },

  });