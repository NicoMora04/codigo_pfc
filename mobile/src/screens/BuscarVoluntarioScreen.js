import React from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import BuscarOportunidadesScreen
  from './BuscarOportunidadesScreen';

import OrganizacionesPublicasScreen
  from './OrganizacionesPublicasScreen';

import SearchHeader
  from '../components/search/SearchHeader';

import SearchModeSelector
  from '../components/search/SearchModeSelector';

import {
  dimensions,
} from '../theme';

import AnimatedEntrance
  from '../components/motion/AnimatedEntrance';

import ScreenTransition
  from '../components/motion/ScreenTransition';


// ======================================================
// PANTALLA DE BÚSQUEDA DEL VOLUNTARIO
// ======================================================

export default function BuscarVoluntarioScreen({

  modoBusqueda,

  onCambiarModo,

  // OPORTUNIDADES

  oportunidades,

  tiposActividad,

  loading,
  conservarResultados = false,

  inscripciones,

  onInscribirse,

  onFiltrarOportunidades,

  onBuscarUbicacion,

  onVerDetalleOportunidad,

  filtrosOportunidades,

  estadoUbicacionGuardado,

  onGuardarEstadoUbicacion,

  showAlert,

  loadingInscripcion,
  idOportunidadInscribiendo = null,

errorBusqueda,

onReintentarBusqueda,

modoVisualizacion,

onCambiarModoVisualizacion,

memoriaVistaMapa,

organizaciones,

loadingOrganizaciones,

errorOrganizaciones,

onReintentarOrganizaciones,

filtrosOrganizaciones,

onFiltrarOrganizaciones,

onSeleccionarOrganizacion,

}) {

  return (

    <View style={styles.container}>

      {/* ENCABEZADO GENERAL */}

      <AnimatedEntrance
  index={0}
  duration={280}
  offset={12}
>

  <SearchHeader />

</AnimatedEntrance>


      {/* SELECTOR DE MODALIDAD */}
      <View style={styles.sectionShell}>


  <SearchModeSelector

    modoBusqueda={modoBusqueda}

    onCambiarModo={onCambiarModo}

  />

<View style={styles.sectionContent}>


      {/* ============================================= */}
      {/* BÚSQUEDA DE OPORTUNIDADES */}
      {/* ============================================= */}

      <ScreenTransition

  transitionKey={modoBusqueda}

  direction="up"

  duration={220}

  offset={8}

>

      {modoBusqueda === 'OPORTUNIDADES' && (

        <BuscarOportunidadesScreen

          oportunidades={oportunidades}

          tiposActividad={tiposActividad}

          loading={loading}
          conservarResultados={conservarResultados}

          inscripciones={inscripciones}

          onInscribirse={onInscribirse}

          onFiltrar={onFiltrarOportunidades}

          onBuscarUbicacion={onBuscarUbicacion}

          onVerDetalle={onVerDetalleOportunidad}

          filtrosGuardados={filtrosOportunidades}
          loadingInscripcion={loadingInscripcion}
          idOportunidadInscribiendo={
            idOportunidadInscribiendo
          }

          error={errorBusqueda}

          onRetry={onReintentarBusqueda}

          estadoUbicacionGuardado={
            estadoUbicacionGuardado
          }

          onGuardarEstadoUbicacion={
            onGuardarEstadoUbicacion
          }

          showAlert={showAlert}

          modoVisualizacion={modoVisualizacion}

          onCambiarModoVisualizacion={
            onCambiarModoVisualizacion
          }

          memoriaVistaMapa={
            memoriaVistaMapa
          }

        />

      )}


      {/* ============================================= */}
      {/* BÚSQUEDA DE ORGANIZACIONES */}
      {/* ============================================= */}
      

      {modoBusqueda === 'ORGANIZACIONES' && (

        <OrganizacionesPublicasScreen

          organizaciones={organizaciones}

          loading={loadingOrganizaciones}

          error={errorOrganizaciones}

          onRetry={onReintentarOrganizaciones}

          tiposActividad={tiposActividad}

          filtrosGuardados={
            filtrosOrganizaciones
          }

          onFiltrar={onFiltrarOrganizaciones}

          onBuscarUbicacion={onBuscarUbicacion}

          onSeleccionarOrganizacion={
            onSeleccionarOrganizacion
          }

        />

      )}
      </ScreenTransition>
      </View>

</View>

    </View>

  );

}

const styles = StyleSheet.create({

  container: {

    width: '100%',

    maxWidth: dimensions.contentMaxWidth,

    alignSelf: 'center',

  },

  sectionShell: {

    width: '100%',

  },

  sectionContent: {

    width: '100%',

  },

});