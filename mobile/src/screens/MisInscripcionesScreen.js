import useTabActive from '../components/navigation/TabActivityContext';
import React from 'react';
import ConfirmModal from '../components/ConfirmModal';
import CalificacionModal from '../components/CalificacionModal';
import {
  AppText,
} from '../components/ui';

import {
  View,
  StyleSheet,
} from 'react-native';

import ErrorState
  from '../components/feedback/ErrorState';

import RefreshWarning
  from '../components/feedback/RefreshWarning';

import EmptyState
  from '../components/feedback/EmptyState';

import SkeletonLoader, {

  SkeletonBlock,

} from '../components/feedback/SkeletonLoader';

import {

  filtrarInscripciones,

  puedeCancelarInscripcion,

  puedeOcultarInscripcion,

  obtenerResumenInscripciones,

} from '../utils/enrollmentUtils';

import EnrollmentHeader
  from '../components/enrollments/EnrollmentHeader';

import EnrollmentSummary
  from '../components/enrollments/EnrollmentSummary';

import EnrollmentFilters
  from '../components/enrollments/EnrollmentFilters'; 
  
import EnrollmentGrid
  from '../components/enrollments/EnrollmentGrid'; 
  
import AnimatedEntrance
  from '../components/motion/AnimatedEntrance';

import ScreenTransition
  from '../components/motion/ScreenTransition';  

import {
  colors,
  spacing,
  dimensions,
} from '../theme';


// ======================================================
// ESTADOS VACÍOS POR FILTRO
// MEJORAS UI/UX - ACTIVIDAD 1.12
// ======================================================

const ESTADOS_VACIOS_INSCRIPCIONES = Object.freeze({

  PENDIENTE: {
    icon: 'time-outline',
    title: 'No tenés inscripciones pendientes',
  },

  ACEPTADA: {
    icon: 'checkmark-circle-outline',
    title: 'No tenés inscripciones aceptadas',
  },

  RECHAZADA: {
    icon: 'close-circle-outline',
    title: 'No tenés inscripciones rechazadas',
  },

  CANCELADA: {
    icon: 'ban-outline',
    title: 'No tenés inscripciones canceladas',
  },

  ACTIVIDAD_CANCELADA: {
    icon: 'alert-circle-outline',
    title: 'No tenés actividades canceladas',
  },

  COMPLETADA: {
    icon: 'ribbon-outline',
    title: 'Todavía no completaste actividades',
  },

  AUSENTE: {
    icon: 'person-remove-outline',
    title: 'No tenés ausencias registradas',
  },

  ACTIVIDAD_FINALIZADA: {
    icon: 'calendar-outline',
    title: 'No tenés actividades finalizadas',
  },

});

export default function MisInscripcionesScreen({

  inscripciones = [],

  loading = false,

  loadingConsulta = false,

  inscripcionesCargadas = false,

  errorConsulta = null,

  onReintentar,

  onVerDetalle,

  onOcultar,

  onCancelar,

  filtroEstado,

  onCambiarFiltroEstado,

  onCalificarOrganizacion,

  loadingCalificacion = false,
  onExplorarOportunidades,
  accionInscripcion = null,

}) {

 
// ======================================================
// CONTROL DE ACCIONES DISPONIBLES
// ======================================================

const procesandoInscripcion =
  accionInscripcion !== null;

const accionesBloqueadas =

  loading ||

  procesandoInscripcion ||

  loadingCalificacion;

const [
  confirmacion,
  setConfirmacion
] = React.useState(null);

const [
  inscripcionACalificar,
  setInscripcionACalificar
] = React.useState(null);
const tabActive = useTabActive();
React.useLayoutEffect(() => { if (!tabActive) { setConfirmacion(null); setInscripcionACalificar(null); } }, [tabActive]);


// ======================================================
// ABRIR MODAL DE CALIFICACIÓN
// ======================================================

const abrirCalificacion = (inscripcion) => {

    if (accionesBloqueadas) {

      return;

    }
  setInscripcionACalificar(
    inscripcion
  );

};


// ======================================================
// CERRAR MODAL DE CALIFICACIÓN
// ======================================================

const cerrarCalificacion = () => {

  if (loadingCalificacion) {
    return;
  }

  setInscripcionACalificar(null);

};


// ======================================================
// ENVIAR CALIFICACIÓN
// ======================================================

const enviarCalificacion = async (
  puntuacion,
  comentario
) => {

  if (
    !inscripcionACalificar ||
    loadingCalificacion ||
    !onCalificarOrganizacion
  ) {
    return;
  }

  const resultado =
    await onCalificarOrganizacion(
      inscripcionACalificar.id_inscripcion,
      puntuacion,
      comentario
    );

  if (resultado === true) {

    setInscripcionACalificar(null);

  }

};

const cerrarConfirmacion = () => {
  setConfirmacion(null);
};

const confirmarAccion = () => {

  if (!confirmacion) {
    return;
  }

  const accion =
    confirmacion.onConfirm;

  setConfirmacion(null);

  accion();

};

// ======================================================
// SOLICITAR CONFIRMACIÓN DE CANCELACIÓN
// ======================================================

const solicitarCancelacion = inscripcion => {

if (
  accionesBloqueadas ||
  !puedeCancelarInscripcion(inscripcion) ||
  typeof onCancelar !== 'function'
) {

  return;

}
  const estabaAceptada =
    inscripcion.estado === 'ACEPTADA';

  const mensajeBase =
    'Si cancelás tu inscripción, no podrás volver a inscribirte en esta actividad. Esta acción no se puede deshacer.';

  const mensaje = estabaAceptada

    ? `${mensajeBase}\n\nTu cupo quedará disponible para otro voluntario.`

    : mensajeBase;

  setConfirmacion({
     icon: 'close-circle-outline',

    title: '¿Cancelar inscripción?',

    message: mensaje,

    confirmText: 'Cancelar inscripción',

    destructive: true,

    onConfirm: () =>
      onCancelar(inscripcion.id_inscripcion),

  });

};


// ======================================================
// SOLICITAR CONFIRMACIÓN DE OCULTAMIENTO
// ======================================================

const solicitarOcultamiento = inscripcion => {

 if (
  accionesBloqueadas ||
  !puedeOcultarInscripcion(inscripcion) ||
  typeof onOcultar !== 'function'
) {

  return;

}
  setConfirmacion({

     icon: 'trash-outline',

    title: '¿Quitar inscripción?',

    message:
      'Esta inscripción se quitará definitivamente de tu listado. No podrás volver a recuperarla.',

    confirmText: 'Quitar',

    destructive: true,

    onConfirm: () =>
      onOcultar(inscripcion.id_inscripcion),

  });

};

const inscripcionesFiltradas =

  filtrarInscripciones(

    inscripciones,

    filtroEstado

  );

  // ======================================================
// RESUMEN DE PARTICIPACIÓN
// MEJORAS UI/UX - ACTIVIDAD 1.12
// ======================================================

const resumenInscripciones = React.useMemo(

  () => obtenerResumenInscripciones(inscripciones),

  [inscripciones]

);

// ======================================================
// ESTADO DE CARGA INICIAL
// MEJORAS UI/UX - ACTIVIDAD 1.12
// ======================================================

// ======================================================
// CONTROL DE APARICIÓN DEL SKELETON
// MEJORAS UI/UX - ACTIVIDAD 1.12
// ======================================================

const cargaInicial =

  loadingConsulta &&

  !inscripcionesCargadas &&

  !errorConsulta;

const [
  skeletonVisible,
  setSkeletonVisible,
] = React.useState(false);


React.useEffect(() => {

  if (!cargaInicial) {

    setSkeletonVisible(false);

    return;

  }

  const temporizador = setTimeout(() => {

    setSkeletonVisible(true);

  }, 200);


  return () => {

    clearTimeout(temporizador);

  };

}, [cargaInicial]);


const mostrarSkeletonInicial =
  cargaInicial && skeletonVisible;

  // ======================================================
// DETERMINAR ESTADO VACÍO
// ======================================================

const sinInscripciones =
  inscripciones.length === 0;

const estadoVacioFiltro =

  ESTADOS_VACIOS_INSCRIPCIONES[filtroEstado] ||

  {
    icon: 'filter-outline',
    title: 'No hay inscripciones en este estado',
  };


  // ======================================================
// ESTADOS DE ERROR DE CONSULTA
// MEJORAS UI/UX - ACTIVIDAD 1.12
// ======================================================

const errorCargaInicial =

  Boolean(errorConsulta) &&

  !inscripcionesCargadas;


const errorActualizacion =

  Boolean(errorConsulta) &&

  inscripcionesCargadas;


const mostrarFiltros =

  cargaInicial ||

  inscripcionesCargadas;

// ======================================================
// CONTROL DE ANIMACIÓN INICIAL DE INSCRIPCIONES
// MEJORAS UI/UX - ACTIVIDAD 1.12
// ======================================================

const [
  animarEntradaInicial,
  setAnimarEntradaInicial,
] = React.useState(true);


React.useEffect(() => {

  if (!inscripcionesCargadas) {

    return;

  }


  if (!animarEntradaInicial) {

    return;

  }


  const temporizador = setTimeout(() => {

    setAnimarEntradaInicial(false);

  }, 550);


  return () => {

    clearTimeout(temporizador);

  };

}, [

  inscripcionesCargadas,

  animarEntradaInicial,

]); 

// ======================================================
// CAMBIAR FILTRO DE INSCRIPCIONES
// ======================================================
const cambiarFiltroInscripciones = nuevoFiltro => {

  if (nuevoFiltro === filtroEstado) {

    return;

  }


  setAnimarEntradaInicial(false);

  setAnimarCambioFiltro(
    inscripcionesCargadas
  );


  onCambiarFiltroEstado?.(nuevoFiltro);

};
// ======================================================
// CONTROL DE TRANSICIONES ENTRE FILTROS
// MEJORAS UI/UX - ACTIVIDAD 1.12
// ======================================================

const [
  animarCambioFiltro,
  setAnimarCambioFiltro,
] = React.useState(false);
  
  return (

    <View style={styles.container}>

      {/* ======================================================
            ENCABEZADO Y RESUMEN DE PARTICIPACIÓN
        ====================================================== */}

        <View style={styles.overview}>

          <EnrollmentHeader />

         {mostrarSkeletonInicial ? (

  <SkeletonLoader
    delayMs={0}

    variant="enrollmentSummary"

    loadingLabel="Cargando resumen de participación"

  />

) : inscripcionesCargadas && (

  <AnimatedEntrance

    duration={200}

    offset={6}

  >

    <EnrollmentSummary

      resumen={resumenInscripciones}

    />

  </AnimatedEntrance>

)}

        </View>

        {/* ADVERTENCIA DE ACTUALIZACIÓN */}

{errorActualizacion && (

  <AnimatedEntrance

    duration={200}

    offset={0}

  >

    <RefreshWarning

      title="No pudimos actualizar tus inscripciones"

      description="Estás viendo la última información disponible."

      onRetry={onReintentar}

      loading={loadingConsulta}

      style={styles.refreshWarning}

    />

  </AnimatedEntrance>

)}

{/* ======================================================
    ENCABEZADO DEL LISTADO DE INSCRIPCIONES
====================================================== */}

<View style={styles.listHeader}>

  <AppText

    variant="sectionTitle"

    color={colors.textStrong}

    accessibilityRole="header"

    style={styles.listTitle}

  >

    Tus actividades

  </AppText>


  {mostrarSkeletonInicial ? (

  <SkeletonBlock

    width={72}

    height={16}

  />

) : inscripcionesCargadas && (

  <AppText

    variant="secondary"

    color={colors.textSecondary}

  >

    {resumenInscripciones.total} en total

  </AppText>

)}

</View>

   {/* ======================================================
    FILTROS HORIZONTALES DE INSCRIPCIONES
====================================================== */}

{mostrarFiltros && (

 <EnrollmentFilters

  filtroEstado={filtroEstado}

  onCambiarFiltroEstado={cambiarFiltroInscripciones}

  style={styles.filtersSection}

/>

)}

<ScreenTransition

  transitionKey={filtroEstado}

  
  enabled={animarCambioFiltro}

  duration={180}

  offset={0}

>


{/* ======================================================
    CANTIDAD DE INSCRIPCIONES FILTRADAS
    MEJORAS UI/UX - ACTIVIDAD 1.14
====================================================== */}

{filtroEstado != null &&
 filtroEstado !== 'TODAS' && (

  mostrarSkeletonInicial ? (

    <View style={styles.resultsCount}>

      <SkeletonBlock

        width={110}

        height={19}

      />

    </View>

  ) : inscripcionesCargadas && (

    <AppText

      variant="secondary"

      color={colors.textSecondary}

      style={styles.resultsCount}

      accessibilityLiveRegion="polite"

    >

      {inscripcionesFiltradas.length === 1

        ? '1 inscripción'

        : `${inscripcionesFiltradas.length} inscripciones`

      }

    </AppText>

  )

)}


    {mostrarSkeletonInicial ? (

  <SkeletonLoader
    delayMs={0}

    variant="enrollmentGrid"

    count={4}

    loadingLabel="Cargando tus inscripciones"

  />

) : !inscripcionesCargadas ? (

  errorCargaInicial ? (

  <AnimatedEntrance

    duration={200}

    offset={0}

  >

    <ErrorState

      icon="cloud-offline-outline"

      title="No pudimos cargar tus inscripciones"

      description={errorConsulta}

      onRetry={onReintentar}

      loading={loadingConsulta}

    />

  </AnimatedEntrance>

) : null

) : inscripcionesFiltradas.length === 0 ? (

  sinInscripciones ? (

   <AnimatedEntrance

  enabled={!animarCambioFiltro}

  duration={180}

  offset={0}

>

  <EmptyState

    icon="heart-outline"

    title="Tu próxima experiencia empieza acá"

    description="Todavía no tenés inscripciones. Explorá las oportunidades y encontrá tu forma de ayudar."

    actionLabel="Explorar oportunidades"

    onAction={onExplorarOportunidades}

  />

</AnimatedEntrance>

  ) : (

 <EmptyState
  compact
  icon={estadoVacioFiltro.icon}
  title={estadoVacioFiltro.title}
  description="Podés consultar tus actividades seleccionando otro estado."
/>

  )

) : (

       <EnrollmentGrid

  inscripciones={inscripcionesFiltradas}

  onVerDetalle={onVerDetalle}

  onCancelar={solicitarCancelacion}

  onOcultar={solicitarOcultamiento}

  onCalificar={abrirCalificacion}

  loading={loading}

  loadingCalificacion={loadingCalificacion}
  accionInscripcion={accionInscripcion}
  animarEntrada={
  animarEntradaInicial &&
  !procesandoInscripcion
}

/>

      )}
      </ScreenTransition>

<ConfirmModal

  visible={confirmacion !== null}

  icon={confirmacion?.icon}

  title={confirmacion?.title}

  message={confirmacion?.message}

  confirmText={confirmacion?.confirmText}

  cancelText="Volver"

  destructive={confirmacion?.destructive}

  onCancel={cerrarConfirmacion}

  onConfirm={confirmarAccion}

  loading={loading}

/>

  {/* ====================================================== */}
{/* MODAL PARA CALIFICAR ORGANIZACIÓN */}
{/* ACTIVIDAD 3.2.2 */}
{/* ====================================================== */}

<CalificacionModal

  visible={
    inscripcionACalificar !== null
  }

  titulo="Calificar organización"

  nombre={

    inscripcionACalificar
      ?.organizacion_nombre ||

    'la organización'

  }

  pregunta="¿Cómo fue tu experiencia con esta organización?"

 mensajeAyuda="Tu opinión es anónima y ayudará a otros voluntarios a conocer mejor esta organización."

  onCancelar={
    cerrarCalificacion
  }

  onEnviar={
    enviarCalificacion
  }

  loading={
    loadingCalificacion
  }

/>

    </View>

  );

}




const styles =
  StyleSheet.create({

    container: {

  width: '100%',

  maxWidth: dimensions.contentMaxWidth,

  alignSelf: 'center',

},
overview: {

  width: '100%',

  gap: spacing.md,

  marginBottom: spacing.xl,

},

    
listHeader: {

  width: '100%',

  flexDirection: 'row',

  flexWrap: 'wrap',

  alignItems: 'center',

  justifyContent: 'space-between',

  gap: spacing.xs,

  marginBottom: spacing.sm,

},

listTitle: {

  flexShrink: 1,

},
filtersSection: {

  marginBottom: spacing.sm,

},

resultsCount: {

  marginBottom: spacing.sm,

},

refreshWarning: {

  marginBottom: spacing.md,

},

  });