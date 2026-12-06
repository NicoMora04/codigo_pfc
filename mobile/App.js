import React, {
  useState,
  useEffect,
  useRef,
} from 'react';

// MOD-69 a MOD-71: navegación horizontal entre pestañas principales.
import useTabMotion from './src/hooks/useTabMotion';
import RetainedTabDeck from './src/components/navigation/RetainedTabDeck';
import useRetainedTabs from './src/hooks/useRetainedTabs';
import { makeTabDeck, shareJsonRead, canRunDeferredTabRead, TAB_READ_DELAY_MS } from './src/utils/tabDeckUtils';
import { readKey, hasReusableRead } from './src/utils/navigationPerformance';
import useSwipeNavigation from './src/hooks/useSwipeNavigation';
import SwipeScreenContainer from './src/components/navigation/SwipeScreenContainer';
import { getSwipeNeighbors } from './src/utils/swipeNavigationUtils';

import AdminCommunityHeader
  from './src/components/navigation/AdminCommunityHeader';


import ConfirmModal
  from './src/components/ConfirmModal';

import AdminHomeHeader
  from './src/components/home/AdminHomeHeader';

import RegistrationSuccessModal
  from './src/components/auth/RegistrationSuccessModal';

// ======================================================
// SISTEMA DE DISEÑO - TIPOGRAFÍA
// ======================================================

import {
  useFonts,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';

import Ionicons from '@expo/vector-icons/Ionicons';
import AlertModal
  from './src/components/feedback/AlertModal';

import * as Notifications from 'expo-notifications';

import ScreenTransition
  from './src/components/motion/ScreenTransition';

import {
  registrarDispositivoPush,
  desactivarDispositivoPush
} from './src/services/notificacionesPush';

import { SafeAreaProvider,SafeAreaView, } from 'react-native-safe-area-context';

import VolunteerHomeHeader
  from './src/components/home/VolunteerHomeHeader';

import { StatusBar } from 'expo-status-bar';
import { BackHandler, Platform, useWindowDimensions } from 'react-native';
import useAndroidBackNavigation from './src/hooks/useAndroidBackNavigation';
import useSystemBars from './src/hooks/useSystemBars';
import { SystemBarContent, SystemBarInset } from './src/components/navigation/SystemBarFrame';

import {
  StyleSheet,
  View,
  ImageBackground,
  ScrollView,
  Modal,
  Text,
  TouchableOpacity,
  ActivityIndicator
} from 'react-native';

import { colors } from './src/theme/colors';

import LoginScreen
  from './src/screens/LoginScreen';



import RegisterVoluntario
  from './src/screens/RegisterVoluntario';

import RegisterOrganizacion
  from './src/screens/RegisterOrganizacion';


import MisOportunidadesScreen
  from './src/screens/MisOportunidadesScreen';

import OportunidadFormScreen
  from './src/screens/OportunidadFormScreen';

import BuscarOportunidadesScreen
  from './src/screens/BuscarOportunidadesScreen';

import DetalleOportunidadScreen
  from './src/screens/DetalleOportunidadScreen';

import BuscarVoluntarioScreen
  from './src/screens/BuscarVoluntarioScreen';

import DetalleOrganizacionPublicaScreen
  from './src/screens/DetalleOrganizacionPublicaScreen';

import {
  listarOrganizacionesInstitucionales,
  obtenerFichaInstitucionalOrganizacion
} from './src/services/organizacionInstitucionalService';

import MisInscripcionesScreen from './src/screens/MisInscripcionesScreen';

import GestionInscripcionesScreen
  from './src/screens/GestionInscripcionesScreen';

import PerfilVoluntarioOrganizacionScreen
  from './src/screens/PerfilVoluntarioOrganizacionScreen';

import VoluntarioBottomNav
  from './src/components/VoluntarioBottomNav';

import InicioVoluntarioScreen
  from './src/screens/InicioVoluntarioScreen';

import InicioOrganizacionScreen
  from './src/screens/InicioOrganizacionScreen';

import OrganizacionBottomNav
  from './src/components/OrganizacionBottomNav';

import AdminBottomNav
  from './src/components/AdminBottomNav';

import InicioAdminScreen
  from './src/screens/InicioAdminScreen';

import OrganizacionesPendientesScreen
  from './src/screens/OrganizacionesPendientesScreen';



import {
  obtenerOrganizacionesAdmin,
  aprobarOrganizacion,
  rechazarOrganizacion,
 obtenerVoluntariosAdmin,
  bloquearUsuario,
  rehabilitarUsuario,
  ocultarPerfilPublicoAdmin,
  rehabilitarPerfilPublicoAdmin,
} from './src/services/adminService';


import MiOrganizacionScreen
  from './src/screens/MiOrganizacionScreen';

import MiReputacionOrganizacionScreen
  from './src/screens/MiReputacionOrganizacionScreen';


import MiPerfilVoluntarioScreen
  from './src/screens/MiPerfilVoluntarioScreen';



import {
  inscribirseOportunidad,
  obtenerMisInscripciones,
  obtenerInscripcionesOportunidad,
  aceptarInscripcion,
  rechazarInscripcion,
  ocultarInscripcion,
  cancelarInscripcion,
  marcarResultadoParticipacion,
  obtenerPerfilVoluntarioDeInscripcion
} from './src/services/inscripcionService';

// ======================================================
// CALIFICACIONES - ACTIVIDAD 3.2
// ======================================================

import {
  calificarVoluntario,
  obtenerMiReputacionVoluntario,
  calificarOrganizacion,
  obtenerMiReputacionOrganizacion
} from './src/services/calificacionService';

import {
  guardarToken,
  obtenerToken,
  eliminarToken
} from './src/services/authStorage';


import {
  login,
  registrarUsuario,
  recuperarPassword,
  obtenerPerfilProtegido,
  obtenerMiOrganizacion,
  obtenerMiVoluntario,
  actualizarDescripcionInstitucional,
  actualizarTiposActividadInstitucional,
  actualizarUbicacionInstitucional
} from './src/services/authService';

import {
  obtenerMisOportunidades,
  obtenerOportunidadesVoluntario,
  obtenerDetalleOportunidadVoluntario,
  obtenerOportunidadPorId,
  obtenerTiposActividad,
  publicarOportunidad,
  cancelarOportunidad,
  cerrarOportunidad,
  finalizarOportunidad,
  eliminarOportunidad
} from './src/services/oportunidadService';


import {
  buscarUbicacionesPorTexto
} from './src/services/ubicacionService';

import OrganizacionesDonacionScreen
  from './src/screens/OrganizacionesDonacionScreen';

import {
  obtenerOrganizacionesDonacion,
  obtenerDetalleOrganizacionDonacion,
  obtenerCategoriasDonacion,
  registrarDonacion,
  subirImagenDonacion,
  obtenerMisDonaciones,
  obtenerDetalleDonacion,
  obtenerDonacionesRecibidas,
  obtenerDetalleDonacionRecibida,
  aceptarDonacionRecibida,
  rechazarDonacionRecibida,
  coordinarDonacionRecibida,
  marcarDonacionComoRecibida
} from './src/services/donacionService';

import RegistrarDonacionScreen
  from './src/screens/RegistrarDonacionScreen';

import DetalleOrganizacionDonacionScreen
  from './src/screens/DetalleOrganizacionDonacionScreen';

import MisDonacionesScreen
  from './src/screens/MisDonacionesScreen';


import DonacionesRecibidasScreen
  from './src/screens/DonacionesRecibidasScreen';

import DetalleDonacionRecibidaScreen
  from './src/screens/DetalleDonacionRecibidaScreen';

import * as Location
  from 'expo-location';

import {
  obtenerRecomendacionesVoluntario,
  obtenerInteresesVoluntario,
  actualizarInteresesVoluntario,
  actualizarDatosPersonalesVoluntario
} from './src/services/voluntarioService';

import VoluntariosAdminScreen
  from './src/screens/VoluntariosAdminScreen';



import EstadisticasOrganizacionScreen
  from './src/screens/EstadisticasOrganizacionScreen';

import EstadisticasAdminScreen
  from './src/screens/EstadisticasAdminScreen';

import {
  obtenerEstadisticasOrganizacion,
  obtenerEstadisticasGlobales
} from './src/services/estadisticaService';


import NotificacionesVoluntarioScreen
  from './src/screens/NotificacionesVoluntarioScreen';

import {

  obtenerMisNotificaciones,

  obtenerCantidadNoLeidas,

  marcarNotificacionLeida,

  ocultarNotificacion,


  marcarTodasNotificacionesLeidas,

  ocultarNotificacionesLeidas,

  ocultarTodasLasNotificaciones,

} from './src/services/notificacionService';

import {
  obtenerMiPerfilPublico
} from './src/services/perfilPublicoService';



// ======================================================
// REGISTRAR PUSH SIN INTERRUMPIR LA SESIÓN
// ======================================================

const intentarRegistrarPush = async (jwt) => {

  try {

    await registrarDispositivoPush(jwt);

  }
  catch (error) {

    console.warn(

      'No se pudo registrar el dispositivo para push:',

      error.response?.data?.mensaje ||
      error.message

    );

  }

};


export default function App() {

    // ======================================================
  // CARGA DE FUENTES DEL SISTEMA DE DISEÑO
  // ======================================================

  const [fontsLoaded, fontError] = useFonts({

    Inter_400Regular,

    Inter_500Medium,

    Inter_600SemiBold,

    Inter_700Bold,

    ...Ionicons.font,

  });

  const [
    currentScreen,
    setCurrentScreen
  ] = useState('A01');

  // ======================================================
// SELECCIÓN DE ROL MEDIANTE PANEL EMERGENTE
// MEJORAS UI/UX - ACTIVIDAD 5.2
// ======================================================

const [
  roleSelectionVisible,
  setRoleSelectionVisible,
] = useState(false);

// INT-M01: delegar el retroceso nativo al formulario de registro activo.
const registroBackRef = useRef(null);

  // ======================================================
// CONTEXTO DE TRANSICIONES ENTRE PANTALLAS
// SISTEMA DE NAVEGACIÓN UI/UX
// ======================================================

const [contextoTransicion, setContextoTransicion] =
  useState({
    origen: null,
    destino: currentScreen,
  });

if (contextoTransicion.destino !== currentScreen) {

  setContextoTransicion({

    origen: contextoTransicion.destino,

    destino: currentScreen,

  });

}

const regresandoADonar =

  currentScreen === 'VOLUNTARIO_DONAR' &&

  [
    'MIS_DONACIONES',
    'REGISTRAR_DONACION',
    'DETALLE_ORGANIZACION_DONACION',
  ].includes(contextoTransicion.origen);


const regresandoAlDetalleOrganizacion =

  currentScreen === 'DETALLE_ORGANIZACION_DONACION' &&

  contextoTransicion.origen === 'REGISTRAR_DONACION';

  const [
    loading,
    setLoading
  ] = useState(false);

  // ======================================================
// ESTADO DE ENVÍO DE INSCRIPCIONES
// MEJORAS UI/UX - ACTIVIDAD 1.9
// ======================================================

const [
  loadingInscripcion,
  setLoadingInscripcion,
] = useState(false);

const inscripcionEnCurso =
  React.useRef(false);

// ======================================================
// CONFIRMACIÓN PREVIA A LA INSCRIPCIÓN
// MEJORAS UI/UX - ACTIVIDAD 5.4
// ======================================================

const [
  confirmacionInscripcion,
  setConfirmacionInscripcion,
] = useState(null);

const confirmacionInscripcionRef =
  useRef(null);


// ======================================================
// INVALIDAR CONFIRMACIONES DE OTRAS PANTALLAS
// ======================================================

useEffect(() => {

  const confirmacion =
    confirmacionInscripcionRef.current;


  if (

    confirmacion &&

    confirmacion.pantalla !== currentScreen

  ) {

    confirmacionInscripcionRef.current = null;

    setConfirmacionInscripcion(null);

  }

}, [currentScreen]);
  // Identificar la oportunidad cuya inscripción
// se está procesando actualmente.

const [
  idOportunidadInscribiendo,
  setIdOportunidadInscribiendo,
] = useState(null);

  const [
    oportunidades,
    setOportunidades
  ] = useState([]);


  const [
    oportunidadesVoluntario,
    setOportunidadesVoluntario
  ] = useState([]);

  // ======================================================
// ESTADOS DE BÚSQUEDA DE OPORTUNIDADES
// MEJORAS UI/UX - ACTIVIDAD 1.6
// ======================================================

const [
  loadingBusquedaVoluntario,
  setLoadingBusquedaVoluntario
] = useState(true);

const [
  errorBusquedaVoluntario,
  setErrorBusquedaVoluntario
] = useState(null);

const solicitudBusquedaVoluntario =
  React.useRef(0);

  // ======================================================
// CONTROL DE CONSULTAS SIMULTÁNEAS
// MEJORAS UI/UX - ACTIVIDAD 1.13
// ======================================================

const solicitudInicioVoluntario =
  React.useRef(0);

const solicitudRecomendacionesVoluntario =
  React.useRef(0);

  const [
  oportunidadesInicioVoluntario,
  setOportunidadesInicioVoluntario
  ] = useState([]);

  const [
  loadingInicioVoluntario,
  setLoadingInicioVoluntario
] = useState(true);

const [
  errorInicioVoluntario,
  setErrorInicioVoluntario
] = useState(null);

  // ======================================================
  // BÚSQUEDA PÚBLICA DE ORGANIZACIONES
  // ======================================================

  const [
    modoBusquedaVoluntario,
    setModoBusquedaVoluntario
  ] = useState(
    'OPORTUNIDADES'
  );

  // ======================================================
// CONTEXTO DE VISUALIZACIÓN DE OPORTUNIDADES
// MEJORAS UI/UX - ACTIVIDAD 1.8
// ======================================================

const [
  modoVisualizacionVoluntario,
  setModoVisualizacionVoluntario,
] = useState('MAPA');


const [
  versionVistaMapaVoluntario,
  setVersionVistaMapaVoluntario,
] = useState(0);


const memoriaVistaMapaVoluntario = React.useMemo(

  () => ({
    current: null,
  }),

  [versionVistaMapaVoluntario]

);

  const [
    organizacionesPublicas,
    setOrganizacionesPublicas
  ] = useState([]);


  const [
    filtrosOrganizacionesPublicas,
    setFiltrosOrganizacionesPublicas
  ] = useState({});


  const [
    loadingOrganizacionesPublicas,
    setLoadingOrganizacionesPublicas
  ] = useState(false);

  // ======================================================
// CONTROL DE BÚSQUEDA DE ORGANIZACIONES
// MEJORAS UI/UX - ACTIVIDAD 2.1
// ======================================================

const [
  errorOrganizacionesPublicas,
  setErrorOrganizacionesPublicas,
] = useState(null);


// Identificador de la solicitud vigente.

const solicitudOrganizacionesPublicas =
  React.useRef(0);


// Identificador de los filtros correspondientes
// al último listado obtenido correctamente.

const claveResultadosOrganizaciones =
  React.useRef(null);


  const [
    organizacionPublicaSeleccionada,
    setOrganizacionPublicaSeleccionada
  ] = useState(null);


  const [
    loadingDetalleOrganizacionPublica,
    setLoadingDetalleOrganizacionPublica
  ] = useState(false);

  // ======================================================
// CONTROL DE CONSULTAS DE LA FICHA INSTITUCIONAL
// MEJORAS UI/UX - ACTIVIDAD 2.1
// ======================================================

const solicitudDetalleOrganizacionPublica =
  React.useRef(0);


const aperturaOrganizacionEnCurso =
  React.useRef(null);

  // ======================================================
// ESTADOS DEL DETALLE INSTITUCIONAL
// MEJORAS UI/UX - ACTIVIDAD 2.1
// ======================================================

const [
  idOrganizacionPublicaSolicitada,
  setIdOrganizacionPublicaSolicitada,
] = useState(null);


const [
  errorDetalleOrganizacionPublica,
  setErrorDetalleOrganizacionPublica,
] = useState(null);

  // ======================================================
// OPORTUNIDADES DEL PERFIL INSTITUCIONAL
// MEJORAS UI/UX - ACTIVIDAD 1.13
// ======================================================

const [
  oportunidadesOrganizacionPublica,
  setOportunidadesOrganizacionPublica
] = useState([]);

const [
  loadingOportunidadesOrganizacionPublica,
  setLoadingOportunidadesOrganizacionPublica
] = useState(false);

const [
  errorOportunidadesOrganizacionPublica,
  setErrorOportunidadesOrganizacionPublica
] = useState(null);

const solicitudOportunidadesOrganizacionPublica =
  React.useRef(0);

  // ======================================================
  // RECOMENDACIONES - ACTIVIDAD 3.1.2
  // ======================================================

  const [
    recomendacionesVoluntario,
    setRecomendacionesVoluntario
  ] = useState([]);


  const [
    loadingRecomendaciones,
    setLoadingRecomendaciones
  ] = useState(false);

  const [
    recomendacionesCargadas,
    setRecomendacionesCargadas
  ] = useState(false);

  const [
  errorRecomendaciones,
  setErrorRecomendaciones
] = useState(null);

const [
  obteniendoUbicacionRecomendaciones,
  setObteniendoUbicacionRecomendaciones
] = useState(false);

const solicitudUbicacionEnCurso =
  React.useRef(false);

  const [
    ubicacionRecomendaciones,
    setUbicacionRecomendaciones
  ] = useState(null);

  // ======================================================
  // INTERESES DEL VOLUNTARIO
  // ACTIVIDAD 3.1.2
  // ======================================================

  const [
    interesesVoluntario,
    setInteresesVoluntario
  ] = useState([]);

  const [
    loadingInteresesVoluntario,
    setLoadingInteresesVoluntario
  ] = useState(false);

  const [
  errorInteresesVoluntario,
  setErrorInteresesVoluntario,
] = useState(null);

const [
  interesesVoluntarioCargados,
  setInteresesVoluntarioCargados,
] = useState(false);

  const [
  inscripcionesVoluntario,
  setInscripcionesVoluntario
  ] = useState([]);

  // ======================================================
// ESTADOS DE MIS INSCRIPCIONES
// MEJORAS UI/UX - ACTIVIDAD 1.12
// ======================================================

// Consulta del listado.

const [
  loadingMisInscripciones,
  setLoadingMisInscripciones,
] = useState(true);


// Indica si ya se obtuvo una respuesta válida.

const [
  misInscripcionesCargadas,
  setMisInscripcionesCargadas,
] = useState(false);


// Error de consulta.

const [
  errorMisInscripciones,
  setErrorMisInscripciones,
] = useState(null);


// Control de consultas simultáneas.

const solicitudMisInscripciones =
  React.useRef(0);

// ======================================================
// PROCESAMIENTO INDIVIDUAL DE INSCRIPCIONES
// MEJORAS UI/UX - ACTIVIDAD 1.12
// ======================================================

const [
  accionInscripcion,
  setAccionInscripcion,
] = useState(null);


// Bloqueo inmediato de solicitudes simultáneas.

const accionInscripcionEnCurso =
  React.useRef(null);

   // ======================================================
// INSCRIPCIONES CONFIRMADAS PENDIENTES DE SINCRONIZACIÓN
// MEJORAS UI/UX - ACTIVIDAD 1.10
// ======================================================

const [
  inscripcionesRecientes,
  setInscripcionesRecientes,
] = useState([]);


  // ======================================================
// INSCRIPCIONES PARA LA VISUALIZACIÓN DE OPORTUNIDADES
// ======================================================

const inscripcionesParaOportunidades = React.useMemo(() => {

  const inscripcionesPorOportunidad = new Map();

  // Incorporar las inscripciones recientes.

  inscripcionesRecientes.forEach(inscripcion => {

    if (inscripcion?.id_oportunidad != null) {

      inscripcionesPorOportunidad.set(

        String(inscripcion.id_oportunidad),

        inscripcion

      );

    }

  });


  // Priorizar la información completa del servidor.

  inscripcionesVoluntario.forEach(inscripcion => {

    if (inscripcion?.id_oportunidad != null) {

      inscripcionesPorOportunidad.set(

        String(inscripcion.id_oportunidad),

        inscripcion

      );

    }

  });


  return Array.from(
    inscripcionesPorOportunidad.values()
  );

}, [

  inscripcionesVoluntario,

  inscripcionesRecientes,

]);

  const [
  inscripcionesOrganizacion,
  setInscripcionesOrganizacion
] = useState([]);

const [
  perfilVoluntarioOrganizacion,
  setPerfilVoluntarioOrganizacion
] = useState(null);

const [
  loadingPerfilVoluntarioOrganizacion,
  setLoadingPerfilVoluntarioOrganizacion
] = useState(false);

// ======================================================
// ESTADO DE CALIFICACIONES
// ACTIVIDAD 3.2.1
// ======================================================

const [
  loadingCalificacion,
  setLoadingCalificacion
] = useState(false);

const [
  loadingCalificacionOrganizacion,
  setLoadingCalificacionOrganizacion
] = useState(false);
const [
  oportunidadGestionando,
  setOportunidadGestionando
] = useState(null);

  const [
  estadoInscripcionDetalle,
  setEstadoInscripcionDetalle
] = useState(null);

const [
  origenDetalleVoluntario,
  setOrigenDetalleVoluntario
] = useState(null);


  const [
    tiposActividad,
    setTiposActividad
  ] = useState([]);


  const [
    oportunidadEditando,
    setOportunidadEditando
  ] = useState(null);


  const [
    oportunidadSeleccionada,
    setOportunidadSeleccionada
  ] = useState(null);


  const [
    loadingDetalle,
    setLoadingDetalle
  ] = useState(false);

  // ======================================================
// CONTROL DE CONSULTAS DEL DETALLE
// MEJORAS UI/UX - ACTIVIDAD 1.9
// ======================================================

const [
  errorDetalle,
  setErrorDetalle,
] = useState(null);

const [
  idDetalleSolicitado,
  setIdDetalleSolicitado,
] = useState(null);

const solicitudDetalleVoluntario =
  React.useRef(0);

  const [
    scrollYVoluntario,
    setScrollYVoluntario
  ] = useState(0);

  // ======================================================
// PERSISTENCIA DEL CONTEXTO DE ORGANIZACIONES
// MEJORAS UI/UX - ACTIVIDAD 2.1
// ======================================================

// Posición dentro de la búsqueda de organizaciones.

const [
  scrollYOrganizacionesPublicas,
  setScrollYOrganizacionesPublicas,
] = useState(0);


// ======================================================
// MEMORIA DE DESPLAZAMIENTO INSTITUCIONAL
// MEJORAS UI/UX - ACTIVIDAD 2.2
// ======================================================

const memoriaScrollDetalleOrganizacion =
  React.useRef(0);

// ======================================================
// NAVEGACIÓN INTERNA DE LA FICHA INSTITUCIONAL
// MEJORAS UI/UX - ACTIVIDAD 2.2
// ======================================================

const [
  pestanaDetalleOrganizacion,
  setPestanaDetalleOrganizacion,
] = useState('INFORMACION');

  const [
  scrollYInicioVoluntario,
  setScrollYInicioVoluntario
  ] = useState(0);

  const [
    scrollYInscripciones,
    setScrollYInscripciones
  ] = useState(0);

  const [
  scrollYOrganizacion,
  setScrollYOrganizacion
] = useState(0);

const [
  scrollYOrganizacionGuardado,
  setScrollYOrganizacionGuardado
] = useState(0);

const [
  scrollYDonacionesRecibidas,
  setScrollYDonacionesRecibidas
] = useState(0);



  const scrollRef =
    React.useRef(null);

  // ======================================================
// RESTAURACIÓN DE DESPLAZAMIENTO ENTRE PANTALLAS
// MEJORAS UI/UX - ACTIVIDAD 1.14
// ======================================================

const restauracionScrollVoluntario =
  React.useRef(null);

React.useLayoutEffect(() => {

  const restauracion =
    restauracionScrollVoluntario.current;

  if (!restauracion) {

    return;

  }

  // Descartar restauraciones de otras pantallas.

  if (restauracion.pantalla !== currentScreen) {

    restauracionScrollVoluntario.current = null;

    return;

  }

  const frame = requestAnimationFrame(() => {

    if (
      restauracionScrollVoluntario.current !==
      restauracion
    ) {

      return;

    }

    scrollRef.current?.scrollTo({

      y: restauracion.posicion,

      animated: false,

    });

    restauracionScrollVoluntario.current = null;

  });

  return () => {

    cancelAnimationFrame(frame);

  };

}, [
  currentScreen,
  modoBusquedaVoluntario,
]);

// ======================================================
// NAVEGACIÓN PRINCIPAL DEL VOLUNTARIO
// MEJORAS UI/UX - ACTIVIDAD 1.14
// ======================================================

const navegarPantallaPrincipalVoluntario = (

  pantalla,

  posicion = 0

) => {

  // Evitar navegar nuevamente a la pantalla activa.

  if (currentScreen === pantalla) {

    return false;

  }

  // Preparar la restauración del desplazamiento.

  restauracionScrollVoluntario.current = {

    pantalla,

    posicion: Number.isFinite(posicion)
      ? Math.max(0, posicion)
      : 0,

  };

  // Navegar inmediatamente.

  setCurrentScreen(pantalla);

  return true;

};


  const [
    filtrosVoluntario,
    setFiltrosVoluntario
  ] = useState({});


  const [
    filtroEstadoOrganizacion,
    setFiltroEstadoOrganizacion
  ] =
    useState('TODAS');

  const [
  filtroEstadoInscripciones,
  setFiltroEstadoInscripciones
] = React.useState('TODAS');

  const [
    busquedaOrganizacion,
    setBusquedaOrganizacion
  ] =
    useState('');

  const [
  notificacionesVoluntario,
  setNotificacionesVoluntario
] = useState([]);


const [
  cantidadNoLeidas,
  setCantidadNoLeidas
] = useState(0);


const [
  loadingNotificaciones,
  setLoadingNotificaciones
] = useState(false);

// ======================================================
// ESTADOS ADICIONALES DE NOTIFICACIONES
// MEJORAS UI/UX - ACTIVIDAD 2.13
// ======================================================

const [
  errorNotificaciones,
  setErrorNotificaciones,
] = useState(null);


const [
  hayMasNotificaciones,
  setHayMasNotificaciones,
] = useState(false);


const [
  cargandoMasNotificaciones,
  setCargandoMasNotificaciones,
] = useState(false);


const consultaNotificacionesRef = useRef(0);

const consultaContadorNotificacionesRef = useRef(0);

const operacionNotificacionesRef = useRef(null);

const offsetNotificacionesRef = useRef(0);

const LIMITE_NOTIFICACIONES = 30;

  const [
    estadoUbicacionVoluntario,
    setEstadoUbicacionVoluntario
  ] = useState({

    modoUbicacion: null,

    ubicacionActual: null,

    ubicacionManualSeleccionada: null,

    direccionActual: '',

    textoUbicacion: '',

    radioBusquedaKm: '',

  });

  const [
  estadoUbicacionDonacion,
  setEstadoUbicacionDonacion
] = useState({

  modoUbicacion: null,

  ubicacionActual: null,

  ubicacionManualSeleccionada: null,

  direccionActual: '',

  textoUbicacion: '',

  radioBusquedaKm:'',

});

  const [
  datosOrganizacion,
  setDatosOrganizacion
] = useState(null);

const [
  guardandoDescripcionInstitucional,
  setGuardandoDescripcionInstitucional
] = useState(false);

// ======================================================
// GUARDADO DE TIPOS DE ACTIVIDAD INSTITUCIONALES
// ACTIVIDAD 3.5.1
// ======================================================

const [
  guardandoTiposActividad,
  setGuardandoTiposActividad
] = useState(false);

const [
  guardandoUbicacionInstitucional,
  setGuardandoUbicacionInstitucional
] = useState(false);


// ======================================================
// ESTADÍSTICAS - ORGANIZACIÓN
// ACTIVIDAD 3.4.1
// ======================================================

const [
  estadisticasOrganizacion,
  setEstadisticasOrganizacion
] = useState(null);


const [
  loadingEstadisticasOrganizacion,
  setLoadingEstadisticasOrganizacion
] = useState(false);

// ======================================================
// DATOS DEL PERFIL DEL VOLUNTARIO
// ACTIVIDAD 3.2.1
// ======================================================

const [
  datosVoluntario,
  setDatosVoluntario
] = useState(null);

const [
  loadingDatosVoluntario,
  setLoadingDatosVoluntario
] = useState(false);

const [
  guardandoDatosPersonales,
  setGuardandoDatosPersonales
] = useState(false);
const [
  reputacionVoluntario,
  setReputacionVoluntario
] = useState(null);

const [
  loadingReputacionVoluntario,
  setLoadingReputacionVoluntario
] = useState(false);

const [
  errorReputacionVoluntario,
  setErrorReputacionVoluntario,
] = useState(null);

const consultaReputacionVoluntarioRef =
  useRef({
    id: 0,
    activa: false,
  });
  // MOD-71: proteger edición local de los perfiles y aperturas asíncronas.
  const perfilSwipeBloqueadoRef = useRef(false);
  const [perfilSwipeBloqueado, setPerfilSwipeBloqueado] = useState(false);
  const actualizarBloqueoPerfilSwipe = React.useCallback((bloqueado) => {
    const valor = Boolean(bloqueado);
    perfilSwipeBloqueadoRef.current = valor;
    setPerfilSwipeBloqueado(valor);
  }, []);
  const cargaTiposParaSwipeRef = useRef(0);
  const versionSesionRef = useRef(0);
  const [lecturasConfirmadas, setLecturasConfirmadas] = useState({});
  const confirmarLectura = (nombre, version, consulta = null) => {
    if (version !== versionSesionRef.current) return;
    const clave = readKey(version, consulta);
    setLecturasConfirmadas(prev => prev[nombre] === clave ? prev : { ...prev, [nombre]: clave });
  };
  const lecturaDisponible = (nombre, consulta = null) => hasReusableRead(lecturasConfirmadas[nombre], versionSesionRef.current, consulta);
  const [consultaBusquedaActiva, setConsultaBusquedaActiva] = useState(null);
  const [consultaDonacionActiva, setConsultaDonacionActiva] = useState(null);
  const [consultaDonacionesRecibidasActiva, setConsultaDonacionesRecibidasActiva] = useState(null);
  const [loadingConsultaOportunidadesOrg, setLoadingConsultaOportunidadesOrg] = useState(false);
  const solicitudOportunidadesOrgRef = useRef(0);
  const solicitudDonacionesRecibidasRef = useRef(0);
  const solicitudEstadisticasOrgRef = useRef(0);
  const solicitudPerfilPublicoOrgRef = useRef(0);
  const solicitudDatosOrgRef = useRef(0);
  const transicionSesionRef = useRef(false);
  const inicioSesionEnCursoRef = useRef(false);
  const sesionAdminActivaRef = useRef(false);
  const versionContextoAdminRender = versionSesionRef.current;
  const pantallaAdminRef = useRef(currentScreen);
  const navegacionEpochRef = useRef(0);
  const origenFormularioOportunidadRef = useRef(null);
  const scrollInicioOrganizacionRef = useRef(0);
  const capturarOrigenFormularioOportunidad = origen => ({
    origen, session: versionSesionRef.current, epoch: navegacionEpochRef.current,
    posicion: origen === 'ORGANIZACION_INICIO' ? scrollInicioOrganizacionRef.current : scrollYOrganizacion,
  });
  const confirmarOrigenFormularioOportunidad = contexto => {
    if (transicionSesionRef.current || contexto.session !== versionSesionRef.current ||
        contexto.epoch !== navegacionEpochRef.current || contexto.origen !== pantallaAdminRef.current ||
        !['ORGANIZACION_INICIO','ORGANIZACION_HOME'].includes(contexto.origen)) return false;
    origenFormularioOportunidadRef.current = contexto;
    return true;
  };
  React.useLayoutEffect(() => {
    if (pantallaAdminRef.current !== currentScreen) navegacionEpochRef.current += 1;
    pantallaAdminRef.current = currentScreen;
  }, [currentScreen]);

  const contextoAdminVigente = () =>
    sesionAdminActivaRef.current &&
    !transicionSesionRef.current &&
    versionContextoAdminRender === versionSesionRef.current;
const [
  loadingDatosOrganizacion,
  setLoadingDatosOrganizacion
] = useState(false);

const [
  reputacionOrganizacion,
  setReputacionOrganizacion
] = useState(null);

const [
  loadingReputacionOrganizacion,
  setLoadingReputacionOrganizacion
] = useState(false);

// ======================================================
// PERFIL PÚBLICO DE ORGANIZACIÓN - ACTIVIDAD 3.6.1
// ======================================================

const [
  perfilPublicoOrganizacion,
  setPerfilPublicoOrganizacion
] = useState(null);

const [
  loadingPerfilPublicoOrganizacion,
  setLoadingPerfilPublicoOrganizacion
] = useState(false);

const [
  organizacionesDonacion,
  setOrganizacionesDonacion
] = useState([]);


const [
  filtrosDonacion,
  setFiltrosDonacion
] = useState({});


const [
  loadingDonacion,
  setLoadingDonacion
] = useState(false);

// ======================================================
// CONTROL DE ESTADOS DEL LISTADO DE DONACIONES
// MEJORAS UI/UX - ACTIVIDAD 2.3
// ======================================================

const [
  errorOrganizacionesDonacion,
  setErrorOrganizacionesDonacion,
] = useState(null);

const [
  organizacionesDonacionCargadas,
  setOrganizacionesDonacionCargadas,
] = useState(false);

const solicitudOrganizacionesDonacion =
  React.useRef(0);


const [
  organizacionDonacionSeleccionada,
  setOrganizacionDonacionSeleccionada
] = useState(null);

const [
  loadingDetalleDonacion,
  setLoadingDetalleDonacion
] = useState(false);

// ======================================================
// CONTROL DE APERTURA DEL DETALLE DE DONACIONES
// MEJORAS UI/UX - ACTIVIDAD 2.3
// ======================================================

const [
  errorDetalleOrganizacionDonacion,
  setErrorDetalleOrganizacionDonacion,
] = useState(null);


const [
  idOrganizacionDonacionSolicitada,
  setIdOrganizacionDonacionSolicitada,
] = useState(null);


const solicitudDetalleOrganizacionDonacion =
  React.useRef(0);


const aperturaDonacionEnCurso =
  React.useRef(null);

  // ======================================================
// ACCESO DIRECTO AL FORMULARIO DE DONACIÓN
// MEJORAS UI/UX - ACTIVIDAD 2.3
// ======================================================

const [
  preparandoDonacion,
  setPreparandoDonacion,
] = useState(false);

const [
  idOrganizacionDonando,
  setIdOrganizacionDonando,
] = useState(null);

const preparacionDonacionEnCurso =
  React.useRef(null);

const origenFormularioDonacion =
  React.useRef('DETALLE_ORGANIZACION_DONACION');

const [
  scrollYDonacion,
  setScrollYDonacion
] = useState(0);

  // ======================================================
  // MODAL DE CIERRE DE SESIÓN
  // ======================================================

  const [
    logoutVisible,
    setLogoutVisible
  ] = useState(false);


  const [
  categoriasDonacion,
  setCategoriasDonacion
] = useState([]);


const [
  loadingCategoriasDonacion,
  setLoadingCategoriasDonacion
] = useState(false);

const [
  loadingRegistroDonacion,
  setLoadingRegistroDonacion
] = useState(false);

// ======================================================
// CONTROL DE REGISTROS SIMULTÁNEOS DE DONACIONES
// MEJORAS UI/UX - ACTIVIDAD 2.4
// ======================================================

const registroDonacionEnCurso =
  React.useRef(false);

// ======================================================
// DONACIONES RECIBIDAS - ORGANIZACIÓN
// ======================================================

const [
  donacionesRecibidas,
  setDonacionesRecibidas
] = useState([]);


const [
  estadoFiltroDonacionesRecibidas,
  setEstadoFiltroDonacionesRecibidas
] = useState('TODAS');


const [
  donacionRecibidaSeleccionada,
  setDonacionRecibidaSeleccionada
] = useState(null);


const [
  loadingDonacionesRecibidas,
  setLoadingDonacionesRecibidas
] = useState(false);


const [
  loadingDetalleDonacionRecibida,
  setLoadingDetalleDonacionRecibida
] = useState(false);


const [
  loadingAccionDonacion,
  setLoadingAccionDonacion
] = useState(false);

const [
  donacionesVoluntario,
  setDonacionesVoluntario
] = useState([]);


const [
  filtroEstadoDonaciones,
  setFiltroEstadoDonaciones
] = useState(null);


const [
  loadingMisDonaciones,
  setLoadingMisDonaciones
] = useState(false);

// ======================================================
// CONTROL DE CONSULTAS DE MIS DONACIONES
// MEJORAS UI/UX - ACTIVIDADES 2.6 Y 2.7
// ======================================================

const [
  errorMisDonaciones,
  setErrorMisDonaciones,
] = useState(null);


const [
  misDonacionesCargadas,
  setMisDonacionesCargadas,
] = useState(false);


const solicitudMisDonaciones =
  React.useRef(0);


const ultimoFiltroDonacionesCargado =
  React.useRef(undefined);


// Posición propia del nuevo listado.

const scrollMisDonacionesRef =
  React.useRef(null);

const [
  donacionSeleccionada,
  setDonacionSeleccionada
] = useState(null);


const [
  loadingDetalleDonacionPropia,
  setLoadingDetalleDonacionPropia
] = useState(false);

// ======================================================
// DETALLE EXPANDIBLE DE DONACIONES
// MEJORAS UI/UX - ACTIVIDADES 2.6 Y 2.7
// ======================================================

const [
  detalleDonacionExpandido,
  setDetalleDonacionExpandido,
] = useState(null);


const [
  errorDetalleDonacionPropia,
  setErrorDetalleDonacionPropia,
] = useState(null);


const solicitudDetalleDonacionPropia =
  React.useRef(0);


const donacionExpandidaRef =
  React.useRef(null);


const consultaDetalleDonacionEnCurso =
  React.useRef(false);

const [
  scrollYMisDonaciones,
  setScrollYMisDonaciones
] = useState(0);

// ======================================================
// ADMINISTRACIÓN
// ======================================================

const [
  organizacionesPendientes,
  setOrganizacionesPendientes
] = useState([]);

// ======================================================
// CONTROL DE SOLICITUDES DE ORGANIZACIONES
// MEJORAS UI/UX - ACTIVIDAD 4.12
// MOD-60.1
// ======================================================

const solicitudOrganizacionesAdminRef =
  useRef(0);

// ======================================================
// FILTRO INICIAL DE ORGANIZACIONES ADMINISTRATIVAS
// ======================================================

const [

  filtroInicialOrganizacionesAdmin,

  setFiltroInicialOrganizacionesAdmin,

] = useState('TODAS');
const [busquedaOrganizacionesAdmin, setBusquedaOrganizacionesAdmin] = useState('');
const [filtroVoluntariosAdmin, setFiltroVoluntariosAdmin] = useState('TODOS');
const [busquedaVoluntariosAdmin, setBusquedaVoluntariosAdmin] = useState('');
const [subvistaComunidadAdmin, setSubvistaComunidadAdmin] = useState('ADMIN_ORGANIZACIONES');
const scrollComunidadAdminRef = useRef({ ADMIN_ORGANIZACIONES: 0, ADMIN_VOLUNTARIOS: 0 });
React.useLayoutEffect(() => {
  if (currentScreen === 'ADMIN_ORGANIZACIONES' || currentScreen === 'ADMIN_VOLUNTARIOS') {
    setSubvistaComunidadAdmin(currentScreen);
  }
}, [currentScreen]);

const [
  voluntariosAdmin,
  setVoluntariosAdmin
] = useState([]);

const [
  loadingVoluntariosAdmin,
  setLoadingVoluntariosAdmin
] = useState(false);

// ======================================================
// ERROR DE CARGA DE VOLUNTARIOS
// MEJORAS UI/UX - ACTIVIDAD 4.7
// ======================================================

const [

  errorVoluntariosAdmin,

  setErrorVoluntariosAdmin,

] = useState(null);


// Identificador de la última consulta realizada.

const solicitudVoluntariosAdminRef =
  useRef(0);

const [
  loadingAdmin,
  setLoadingAdmin
] = useState(false);


const [
  loadingAccionAdmin,
  setLoadingAccionAdmin
] = useState(false);

// ======================================================
// CONTROL DE RESOLUCIÓN DE SOLICITUDES
// MEJORAS UI/UX - ACTIVIDADES 4.5 Y 4.6
// ======================================================

const verificacionAdminEnCurso =
  useRef(false);

  // ======================================================
// CONTROL DE OPERACIONES SOBRE CUENTAS
// MEJORAS UI/UX - ACTIVIDAD 4.8
// ======================================================

const gestionCuentaAdminEnCurso =
  useRef(false);
// ======================================================
// CONTROL DE MODERACIÓN DE PERFILES PÚBLICOS
// MEJORAS UI/UX - ACTIVIDAD 4.10
// ======================================================

const moderacionPerfilAdminEnCurso =
  useRef(false);


// ======================================================
// ESTADÍSTICAS GLOBALES - ADMIN
// ACTIVIDAD 3.4.2
// ======================================================

const [
  estadisticasAdmin,
  setEstadisticasAdmin
] = useState(null);


const [
  loadingEstadisticasAdmin,
  setLoadingEstadisticasAdmin
] = useState(false);

// ======================================================
// DASHBOARD ADMIN - ESTADO DE ERROR
// MEJORAS UI/UX - ACTIVIDAD 4.1
// ======================================================

const [

  errorEstadisticasAdmin,

  setErrorEstadisticasAdmin,

] = useState(null);

// ======================================================
// CONTROL DE SOLICITUDES DE ESTADÍSTICAS ADMINISTRATIVAS
// MEJORAS UI/UX - ACTIVIDAD 4.11
// ======================================================

const solicitudEstadisticasAdminRef =
  useRef(0);

const solicitudPerfilAdminRef = useRef(0);
const lecturasAdminEnCursoRef = useRef({
  organizaciones: null,
  voluntarios: null,
  estadisticas: null,
});

  // ======================================================
// LIMPIAR CONTEXTO ADMINISTRATIVO DE LA SESIÓN
// MEJORAS UI/UX - ACTIVIDAD 4.12
// MOD-59
// ======================================================

const limpiarContextoAdmin = () => {

    // Invalidar solicitudes pendientes.

  solicitudPerfilAdminRef.current += 1;

  solicitudOrganizacionesAdminRef.current += 1;

  solicitudVoluntariosAdminRef.current += 1;

  solicitudEstadisticasAdminRef.current += 1;


  lecturasAdminEnCursoRef.current = {
    organizaciones: null, voluntarios: null, estadisticas: null,
  };

  // Limpiar listado de organizaciones.

  setOrganizacionesPendientes([]);

  setLoadingAdmin(false);

  setFiltroInicialOrganizacionesAdmin('TODAS');
  setBusquedaOrganizacionesAdmin('');
  setFiltroVoluntariosAdmin('TODOS');
  setBusquedaVoluntariosAdmin('');
  setSubvistaComunidadAdmin('ADMIN_ORGANIZACIONES');
  scrollComunidadAdminRef.current = { ADMIN_ORGANIZACIONES: 0, ADMIN_VOLUNTARIOS: 0 };
  origenFormularioOportunidadRef.current = null;
  scrollInicioOrganizacionRef.current = 0;


  // Limpiar listado de voluntarios.

  setVoluntariosAdmin([]);

  setLoadingVoluntariosAdmin(false);

  setErrorVoluntariosAdmin(null);


  // Limpiar estadísticas administrativas.

  setEstadisticasAdmin(null);

  setLoadingEstadisticasAdmin(false);

  setErrorEstadisticasAdmin(null);


  // Restablecer controles de operaciones administrativas.

  verificacionAdminEnCurso.current = false;

  gestionCuentaAdminEnCurso.current = false;

  moderacionPerfilAdminEnCurso.current = false;

  setLoadingAccionAdmin(false);

};

// MOD-60.3: una sola transición administrativa de expiración.
// El token se verifica antes de adquirir el bloqueo; login y logout
// respetan el mismo bloqueo hasta terminar la operación de almacenamiento.
const finalizarSesionAdmin = async (versionSesion, tokenEsperado, mensaje) => {
  const vigente = () =>
    versionSesion === versionSesionRef.current &&
    sesionAdminActivaRef.current &&
    !transicionSesionRef.current;

  if (!vigente()) return false;

  const tokenActual = await obtenerToken();
  if (!vigente() || tokenActual !== tokenEsperado) return false;

  transicionSesionRef.current = true;
  sesionAdminActivaRef.current = false;
  versionSesionRef.current += 1;
  limpiarContextoAdmin();

  try {
    if (tokenActual) await eliminarToken();
    setCurrentScreen('A01');
    showAlert('error', 'Sesión finalizada', mensaje);
    return true;
  } catch (error) {
    setCurrentScreen('A01');
    showAlert('error', 'Sesión finalizada',
      'No se pudo limpiar el token almacenado. Iniciá sesión nuevamente.');
    return false;
  } finally {
    transicionSesionRef.current = false;
  }
};

// MOD-60.2: impedir que una lectura iniciada antes de una mutación
// confirmada vuelva a mostrar el estado anterior.
const invalidarLecturasAdmin = () => {
  setLecturasConfirmadas(prev => ({ ...prev, cargarOrganizacionesPendientes: null, cargarVoluntariosAdmin: null }));
  const pendientes = { ...lecturasAdminEnCursoRef.current };
  lecturasAdminEnCursoRef.current = {
    organizaciones: null, voluntarios: null, estadisticas: null,
  };
  solicitudOrganizacionesAdminRef.current += 1;
  solicitudVoluntariosAdminRef.current += 1;
  solicitudEstadisticasAdminRef.current += 1;
  solicitudPerfilAdminRef.current += 1;
  setLoadingAdmin(false);
  setLoadingVoluntariosAdmin(false);
  setLoadingEstadisticasAdmin(false);
  setEstadisticasAdmin(null);
  setErrorEstadisticasAdmin(null);
  return pendientes;
};

const sincronizarLecturasAdmin = pendientes => {
  if (!contextoAdminVigente()) return;
  // Recuperar lecturas desplazadas por una mutación confirmada.
  if (pendientes.organizaciones !== null) void cargarOrganizacionesPendientes();
  if (pendientes.voluntarios !== null) void cargarVoluntariosAdmin();
  if (pendientes.estadisticas !== null ||
      ['ADMIN_HOME', 'ADMIN_ESTADISTICAS'].includes(pantallaAdminRef.current)) {
    void cargarEstadisticasAdmin();
  }
};

  // ======================================================
  // VERIFICAR SESIÓN GUARDADA
  // ======================================================

  useEffect(() => {

    const verificarSesionGuardada =
      async () => {

        const token =
          await obtenerToken();


        if (!token || inicioSesionEnCursoRef.current || transicionSesionRef.current) {

          return;

        }


        const versionSesion = versionSesionRef.current;

        try {

          const data =
            await obtenerPerfilProtegido(
              token
            );


          if (versionSesion !== versionSesionRef.current ||
              inicioSesionEnCursoRef.current || transicionSesionRef.current) return;

          const tokenActual = await obtenerToken();
          if (versionSesion !== versionSesionRef.current ||
              tokenActual !== token || inicioSesionEnCursoRef.current ||
              transicionSesionRef.current) return;

          const rol =
            data.usuario.rol;


          if (
            rol === 'VOLUNTARIO'
          ) {

            setCurrentScreen(
              'VOLUNTARIO_INICIO'
            );


            await cargarTiposActividad();

            await cargarInteresesVoluntario();
            await cargarDatosVoluntario();

            await cargarOportunidadesInicioVoluntario();

            await cargarRecomendacionesVoluntario();

            await cargarOportunidadesVoluntario();

            await cargarMisInscripciones();
            await intentarRegistrarPush(
              token
            );

          }
          else if (
            rol === 'ORGANIZACION'
          ) {

            setCurrentScreen(
              'ORGANIZACION_INICIO'
            );


            await cargarOportunidades();
            await intentarRegistrarPush(
              token
            );
          }
          else if (
            rol === 'ADMIN'
          ) {

            sesionAdminActivaRef.current = true;
            setCurrentScreen(
              'ADMIN_HOME'
            );

          }
          else {

            transicionSesionRef.current = true;
            try {
              await eliminarToken();
              setCurrentScreen('A01');
            } finally {
              transicionSesionRef.current = false;
            }

          }

        }
        catch (error) {

          if (versionSesion !== versionSesionRef.current ||
              inicioSesionEnCursoRef.current || transicionSesionRef.current) return;

          if (
            error.response
              ?.status === 401
          ) {

            transicionSesionRef.current = true;
            try {
              await eliminarToken();
              setCurrentScreen('A01');
            } finally {
              transicionSesionRef.current = false;
            }

          }

        }

      };


    verificarSesionGuardada();

  }, []);

// ======================================================
// CONFIRMACIÓN DE REGISTRO EXITOSO
// MEJORAS UI/UX - ACTIVIDAD 5.5
// ======================================================

const [
  registroExitosoRol,
  setRegistroExitosoRol,
] = useState(null);


const cerrarConfirmacionRegistro = () => {

  setRegistroExitosoRol(null);

};
  // ======================================================
  // MODAL DE ALERTA FLOTANTE
  // ======================================================

  const [
    modalVisible,
    setModalVisible
  ] = useState(false);


  const [
    modalType,
    setModalType
  ] = useState('success');


  const [
    modalTitle,
    setModalTitle
  ] = useState('');


  const [
    modalMessage,
    setModalMessage
  ] = useState('');


  const showAlert = (
    type,
    title,
    message
  ) => {

    setModalType(
      type
    );

    setModalTitle(
      title
    );

    setModalMessage(
      message
    );

    setModalVisible(
      true
    );

  };


  // ======================================================
  // 1. INICIAR SESIÓN
  // ======================================================

  const handleLogin =
    async (
      email,
      password
    ) => {

      if (
        !email ||
        !password
      ) {

        showAlert(

          'error',

          'Campos Incompletos',

          'Por favor ingresa tu correo electrónico y contraseña.'

        );


        return;

      }


      const emailRegex =
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


      if (
        !emailRegex.test(
          email
        )
      ) {

        showAlert(

          'error',

          'Correo Inválido',

          'Ingresá un correo electrónico válido.'

        );


        return;

      }


      if (transicionSesionRef.current || inicioSesionEnCursoRef.current) return;
      inicioSesionEnCursoRef.current = true;
      sesionAdminActivaRef.current = false;
      versionSesionRef.current += 1;
      limpiarContextoAdmin();

      setLoading(
        true
      );


      try {

        const data =
          await login(
            email,
            password
          );


        await guardarToken(
          data.token
        );


        const rol =
          data.user.rol;


        if (
          rol === 'VOLUNTARIO'
        ) {

          setCurrentScreen(
            'VOLUNTARIO_INICIO'
          );


          await cargarTiposActividad();

          await cargarInteresesVoluntario();
          await cargarDatosVoluntario();

          await cargarOportunidadesInicioVoluntario();

          await cargarRecomendacionesVoluntario();

          await cargarOportunidadesVoluntario();

          await cargarMisInscripciones();
          await intentarRegistrarPush(
            data.token
          );

        }
        else if (
          rol === 'ORGANIZACION'
        ) {

          setCurrentScreen(
            'ORGANIZACION_INICIO'
          );


          await cargarOportunidades();
          await intentarRegistrarPush(
              data.token
            )

        }
        else if (
          rol === 'ADMIN'
        ) {

          sesionAdminActivaRef.current = true;
          setCurrentScreen(
            'ADMIN_HOME'
          );

        }
        else {

          await eliminarToken();


          showAlert(

            'error',

            'Rol inválido',

            'El usuario no posee un rol válido dentro del sistema.'

          );


          return;

        }


        showAlert(

          'success',

          '¡Bienvenido/a!',

          `Inicio de sesión exitoso.\nRol: ${data.user.rol}`

        );

      }
 catch (error) {

  const respuesta = error.response?.data;

  // ====================================================
  // CUENTA BLOQUEADA
  // MEJORAS UI/UX - ACTIVIDAD 4.8
  // ====================================================

  if (

    error.response?.status === 403 &&

    respuesta?.codigo === 'CUENTA_BLOQUEADA'

  ) {

    const motivo = respuesta.motivo_bloqueo?.trim();

    showAlert(

      'warning',

      'Cuenta bloqueada',

      'Tu cuenta fue bloqueada por la administración de la plataforma.' +

      (motivo ? `\n\nMotivo: ${motivo}` : '') +

      '\n\nContactá con la administración para obtener más información.'

    );

    return;

  }


  // ====================================================
  // OTROS ERRORES DE INICIO DE SESIÓN
  // ====================================================

  const errorMsg =

    respuesta?.error ||

    'No se pudo conectar con el servidor backend';


  showAlert(

    'error',

    'Error de Acceso',

    errorMsg

  );

}
      finally {

        inicioSesionEnCursoRef.current = false;

        setLoading(
          false
        );

      }

    };


  // ======================================================
  // 2. REGISTRO VOLUNTARIO
  // ======================================================

  const handleRegisterVoluntario =
    async (
      data
    ) => {

      if (
        !data.nombre ||
        !data.apellido ||
        !data.email ||
        !data.password
      ) {

        showAlert(

          'error',

          'Campos Incompletos',

          'Nombre, Apellido, Correo y Contraseña son obligatorios.'

        );


        return;

      }


      setLoading(
        true
      );


      try {

        await registrarUsuario(
          data
        );


        setLoading(
          false
        );

setRegistroExitosoRol('VOLUNTARIO');

        setCurrentScreen(
          'A01'
        );

      }
      catch (error) {

        setLoading(
          false
        );


        const errorMsg =

          error.response
            ?.data
            ?.error ||

          'No se pudo crear la cuenta de voluntario';


        showAlert(

          'error',

          'Error de Registro',

          errorMsg

        );

      }

    };


  // ======================================================
  // 3. REGISTRO ORGANIZACIÓN
  // ======================================================

  const handleRegisterOrganizacion =
    async (
      data
    ) => {

      const camposFaltantes =
        [];


      if (
        !data.razon_social
      ) {

        camposFaltantes.push(
          'Razón Social'
        );

      }


      if (
        !data.cuit
      ) {

        camposFaltantes.push(
          'CUIT'
        );

      }


      if (
        !data.email
      ) {

        camposFaltantes.push(
          'Correo'
        );

      }


      if (
        !data.password
      ) {

        camposFaltantes.push(
          'Contraseña'
        );

      }


      if (
        camposFaltantes.length >
        0
      ) {

        showAlert(

          'error',

          'Campos Incompletos',

          `Faltan los siguientes campos: ${camposFaltantes.join(', ')}.`

        );


        return;

      }


      if (
        data.cuit.length !==
        11
      ) {

        showAlert(

          'error',

          'CUIT Inválido',

          'El CUIT debe contener exactamente 11 dígitos numéricos.'

        );


        return;

      }


      setLoading(
        true
      );


      try {

        await registrarUsuario(
          data
        );


        setLoading(
          false
        );


       setRegistroExitosoRol('ORGANIZACION');


        setCurrentScreen(
          'A01'
        );

      }
      catch (error) {

        setLoading(
          false
        );


        const errorMsg =

          error.response
            ?.data
            ?.details ||

          error.response
            ?.data
            ?.error ||

          'No se pudo registrar la organización';


        showAlert(

          'error',

          'Error de Registro',

          errorMsg

        );

      }

    };


 // ======================================================
// RECUPERAR CONTRASEÑA
// MEJORAS UI/UX - ACTIVIDAD 5.7
// ======================================================

const handleForgotPassword = async (email) => {

  try {

   const data = await recuperarPassword(

    email.trim()

);


const vigencia = data?.vigencia_minutos;


return {

    ok: true,

    vigenciaMinutos:

        Number.isSafeInteger(vigencia) &&
        vigencia > 0

            ? vigencia

            : null,

};

  }

  catch (error) {

    const status =
      error.response?.status;


    let mensaje;


    if (status === 429) {

      mensaje =
        'Realizaste demasiadas solicitudes. Esperá unos minutos antes de volver a intentarlo.';

    }

    else if (
      error.code === 'ECONNABORTED' ||
      error.code === 'ETIMEDOUT'
    ) {

      mensaje =
        'No pudimos confirmar la solicitud. Revisá tu correo antes de volver a intentarlo.';

    }

    else if (!error.response) {

      mensaje =
        'No pudimos conectar con el servidor. Verificá tu conexión e intentá nuevamente.';

    }

    else if (status === 400) {

      mensaje =
        'Revisá el correo electrónico ingresado e intentá nuevamente.';

    }

    else {

      mensaje =
        'No pudimos procesar la solicitud. Intentá nuevamente más tarde.';

    }


    return {

      ok: false,

      error: mensaje,

    };

  }

};

  // ======================================================
  // OPORTUNIDADES ORGANIZACIÓN
  // ======================================================

  const cargarOportunidades =
    async () => {

      const versionLectura = versionSesionRef.current;
      const solicitud = ++solicitudOportunidadesOrgRef.current;
      const vigente = () => versionLectura === versionSesionRef.current && solicitud === solicitudOportunidadesOrgRef.current && !transicionSesionRef.current;
      setLoadingConsultaOportunidadesOrg(true);


      try {

        const token =
          await obtenerToken();
        if (!vigente()) return;


        if (!token) {

          await eliminarToken();
          if (!vigente()) return;

          setOportunidades(
            []
          );


          setCurrentScreen(
            'A01'
          );


          showAlert(

            'error',

            'Sesión finalizada',

            'Tu sesión no es válida. Iniciá sesión nuevamente.'

          );


          return;

        }


        const data =
          await obtenerMisOportunidades(
            token
          );


        if (!vigente()) return;
        if (!Array.isArray(data?.oportunidades)) throw new Error('Respuesta de oportunidades inválida');
        setOportunidades(previous => shareJsonRead(previous, data.oportunidades));
        confirmarLectura('cargarOportunidades', versionLectura);

      }
      catch (error) {
      if (!vigente()) return;

      if (
        error.response
          ?.status === 401
      ) {

        await eliminarToken();
        if (!vigente()) return;

        setOportunidades(
          []
        );

        setTiposActividad(
          []
        );

        setOportunidadEditando(
          null
        );

        setCurrentScreen(
          'A01'
        );

        showAlert(
          'error',
          'Sesión finalizada',
          'Tu sesión venció. Iniciá sesión nuevamente.'
        );

        return;

      }


      // Organización pendiente o rechazada:
      // navegar no debe mostrar un error.
      if (
        error.response
          ?.status === 403
      ) {

        setOportunidades([]);
        confirmarLectura('cargarOportunidades', versionLectura);
        return;

      }


      const errorMsg =

        error.response
          ?.data
          ?.error ||

        'No se pudieron cargar las oportunidades';


      showAlert(
        'error',
        'Error',
        errorMsg
      );

    }
      finally {

        if (vigente()) setLoadingConsultaOportunidadesOrg(false);

      }

    };

  // ======================================================
// INSCRIPCIONES DE UNA OPORTUNIDAD - ORGANIZACIÓN
// ======================================================

const abrirGestionInscripciones =
  async (oportunidad) => {

    setScrollYOrganizacionGuardado(
    scrollYOrganizacion
    );

    setLoading(true);

    try {

      const token =
        await obtenerToken();

      if (!token) {

        await eliminarToken();

        setInscripcionesOrganizacion([]);
        setOportunidadGestionando(null);

        setCurrentScreen('A01');

        showAlert(
          'error',
          'Sesión finalizada',
          'Tu sesión no es válida. Iniciá sesión nuevamente.'
        );

        return;
      }

      const data =
        await obtenerInscripcionesOportunidad(
          token,
          oportunidad.id_oportunidad
        );

      setOportunidadGestionando(
        oportunidad
      );

      setInscripcionesOrganizacion(
        data.inscripciones || []
      );

      setCurrentScreen(
        'GESTION_INSCRIPCIONES'
      );

      return true;

    }
    catch (error) {

      if (
        error.response?.status === 401
      ) {

        await eliminarToken();

        setInscripcionesOrganizacion([]);
        setOportunidadGestionando(null);

        setCurrentScreen('A01');

        showAlert(
          'error',
          'Sesión finalizada',
          'Tu sesión venció. Iniciá sesión nuevamente.'
        );

        return false;
      }

      showAlert(
        'error',
        'Error',
        error.response?.data?.error ||
        'No se pudieron cargar las inscripciones.'
      );

    }
    finally {

      setLoading(false);

    }

  };

  // ======================================================
// CONSULTAR PERFIL DE VOLUNTARIO DESDE UNA INSCRIPCIÓN
// MEJORA 10 - ACTIVIDAD 3.2
// ======================================================

const cargarPerfilVoluntarioOrganizacion = async (
  idInscripcion
) => {

  // ====================================================
  // 1. PREPARAR LA PANTALLA
  // ====================================================

  setPerfilVoluntarioOrganizacion(null);

  setLoadingPerfilVoluntarioOrganizacion(true);

  setCurrentScreen(
    'PERFIL_VOLUNTARIO_ORGANIZACION'
  );


  setTimeout(() => {

    scrollRef.current?.scrollTo({
      y: 0,
      animated: false
    });

  }, 0);


  try {

    // ==================================================
    // 2. RECUPERAR TOKEN
    // ==================================================

    const token =
      await obtenerToken();


    if (!token) {

      await eliminarToken();

      setPerfilVoluntarioOrganizacion(null);

      setInscripcionesOrganizacion([]);

      setOportunidadGestionando(null);

      setCurrentScreen('A01');

      showAlert(
        'error',
        'Sesión finalizada',
        'Tu sesión no es válida. Iniciá sesión nuevamente.'
      );

      return false;

    }


    // ==================================================
    // 3. CONSULTAR PERFIL AUTORIZADO
    // ==================================================

    const data =
      await obtenerPerfilVoluntarioDeInscripcion(
        token,
        idInscripcion
      );


    // ==================================================
    // 4. VALIDAR RESPUESTA
    // ==================================================

    if (!data?.perfil) {

      throw new Error(
        'El servidor no devolvió los datos del perfil.'
      );

    }


    // ==================================================
    // 5. GUARDAR INFORMACIÓN
    // ==================================================

    setPerfilVoluntarioOrganizacion(
      data.perfil
    );


    return true;

  }
  catch (error) {

    // ==================================================
    // 6. CONTROLAR SESIÓN VENCIDA
    // ==================================================

    if (
      error.response?.status === 401
    ) {

      await eliminarToken();

      setPerfilVoluntarioOrganizacion(null);

      setInscripcionesOrganizacion([]);

      setOportunidadGestionando(null);

      setCurrentScreen('A01');

      showAlert(
        'error',
        'Sesión finalizada',
        'Tu sesión venció. Iniciá sesión nuevamente.'
      );

      return false;

    }


    // ==================================================
    // 7. MANEJAR OTROS ERRORES
    // ==================================================

    setPerfilVoluntarioOrganizacion(null);

    setCurrentScreen(
      'GESTION_INSCRIPCIONES'
    );


    showAlert(
      'error',
      'No se pudo consultar el perfil',

      error.response?.data?.mensaje ||
      error.response?.data?.error ||
      error.message ||
      'Ocurrió un error al consultar el perfil del voluntario.'
    );


    return false;

  }
  finally {

    setLoadingPerfilVoluntarioOrganizacion(false);

  }

};

  // ======================================================
// ACEPTAR INSCRIPCIÓN - ORGANIZACIÓN
// ======================================================

const handleAceptarInscripcion =
  async (idInscripcion) => {

    if (!oportunidadGestionando) {
      return;
    }

    setLoading(true);

    try {

      const token =
        await obtenerToken();

      if (!token) {

        await eliminarToken();

        setInscripcionesOrganizacion([]);
        setOportunidadGestionando(null);

        setCurrentScreen('A01');

        showAlert(
          'error',
          'Sesión finalizada',
          'Tu sesión no es válida. Iniciá sesión nuevamente.'
        );

        return;
      }

      await aceptarInscripcion(
        token,
        idInscripcion
      );

      const data =
        await obtenerInscripcionesOportunidad(
          token,
          oportunidadGestionando.id_oportunidad
        );

      setInscripcionesOrganizacion(
        data.inscripciones || []
      );
      await cargarOportunidades();

      showAlert(
        'success',
        'Inscripción aceptada',
        'El voluntario fue aceptado correctamente.'
      );

    }
    catch (error) {

      if (error.response?.status === 401) {

        await eliminarToken();

        setInscripcionesOrganizacion([]);
        setOportunidadGestionando(null);

        setCurrentScreen('A01');

        showAlert(
          'error',
          'Sesión finalizada',
          'Tu sesión venció. Iniciá sesión nuevamente.'
        );

        return;
      }

      showAlert(
        'error',
        'No se pudo aceptar',
        error.response?.data?.error ||
        error.response?.data?.mensaje ||
        'Ocurrió un error al aceptar la inscripción.'
      );

    }
    finally {

      setLoading(false);

    }

  };


// ======================================================
// RECHAZAR INSCRIPCIÓN - ORGANIZACIÓN
// ======================================================

const handleRechazarInscripcion =
  async (idInscripcion) => {

    if (!oportunidadGestionando) {
      return;
    }

    setLoading(true);

    try {

      const token =
        await obtenerToken();

      if (!token) {

        await eliminarToken();

        setInscripcionesOrganizacion([]);
        setOportunidadGestionando(null);

        setCurrentScreen('A01');

        showAlert(
          'error',
          'Sesión finalizada',
          'Tu sesión no es válida. Iniciá sesión nuevamente.'
        );

        return;
      }

      await rechazarInscripcion(
        token,
        idInscripcion
      );

      const data =
        await obtenerInscripcionesOportunidad(
          token,
          oportunidadGestionando.id_oportunidad
        );

      setInscripcionesOrganizacion(
        data.inscripciones || []
      );

      showAlert(
        'success',
        'Inscripción rechazada',
        'La inscripción fue rechazada correctamente.'
      );

    }
    catch (error) {

      if (error.response?.status === 401) {

        await eliminarToken();

        setInscripcionesOrganizacion([]);
        setOportunidadGestionando(null);

        setCurrentScreen('A01');

        showAlert(
          'error',
          'Sesión finalizada',
          'Tu sesión venció. Iniciá sesión nuevamente.'
        );

        return;
      }

      showAlert(
        'error',
        'No se pudo rechazar',
        error.response?.data?.error ||
        error.response?.data?.mensaje ||
        'Ocurrió un error al rechazar la inscripción.'
      );

    }
    finally {

      setLoading(false);

    }

  };

  // ======================================================
// MARCAR RESULTADO DE PARTICIPACIÓN - ORGANIZACIÓN
// ======================================================

const handleMarcarResultadoParticipacion = async (
  idInscripcion,
  estado
) => {

  setLoading(true);

  try {

    const token =
      await obtenerToken();

    if (!token) {

      await eliminarToken();

      setCurrentScreen(
        'A01'
      );

      showAlert(
        'error',
        'Sesión finalizada',
        'Tu sesión no es válida. Iniciá sesión nuevamente.'
      );

      return;
    }


    await marcarResultadoParticipacion(
      token,
      idInscripcion,
      estado
    );


    if (
      oportunidadGestionando
        ?.id_oportunidad
    ) {

      const data =
        await obtenerInscripcionesOportunidad(
          token,
          oportunidadGestionando.id_oportunidad
        );

      setInscripcionesOrganizacion(
        data.inscripciones || []
      );

    }


    showAlert(
      'success',
      'Participación actualizada',
      estado === 'COMPLETADA'
        ? 'El voluntario fue marcado como participante de la actividad.'
        : 'El voluntario fue marcado como ausente.'
    );

  }
  catch (error) {

    if (
      error.response?.status === 401
    ) {

      await eliminarToken();

      setCurrentScreen(
        'A01'
      );

      showAlert(
        'error',
        'Sesión finalizada',
        'Tu sesión venció. Iniciá sesión nuevamente.'
      );

      return;
    }


    showAlert(
      'error',
      'No se pudo actualizar',
      error.response?.data?.error ||
      'No se pudo actualizar el resultado de participación.'
    );

  }
  finally {

    setLoading(false);

  }

};

// ======================================================
// CALIFICAR VOLUNTARIO POR ORGANIZACIÓN
// ACTIVIDAD 3.2.1
// ======================================================

const handleCalificarVoluntario = async (
  idInscripcion,
  puntuacion,
  comentario
) => {

  setLoadingCalificacion(true);

  try {

    // ==================================================
    // 1. OBTENER TOKEN
    // ==================================================

    const token =
      await obtenerToken();

    if (!token) {

      await eliminarToken();

      setCurrentScreen('A01');

      showAlert(
        'error',
        'Sesión finalizada',
        'Tu sesión no es válida. Iniciá sesión nuevamente.'
      );

      return false;

    }


    // ==================================================
    // 2. ENVIAR CALIFICACIÓN AL BACKEND
    // ==================================================

    await calificarVoluntario(
      token,
      idInscripcion,
      puntuacion,
      comentario
    );


    // ==================================================
    // 3. ACTUALIZAR ESTADO LOCAL DE LA INSCRIPCIÓN
    // ==================================================

    setInscripcionesOrganizacion(
      (inscripcionesActuales) =>

        inscripcionesActuales.map(
          (inscripcion) => {

            if (
              inscripcion.id_inscripcion ===
              idInscripcion
            ) {

              return {
                ...inscripcion,

                calificada_por_organizacion: true
              };

            }

            return inscripcion;

          }
        )
    );


    // ==================================================
    // 4. CONFIRMAR OPERACIÓN
    // ==================================================

    return true;

  }
  catch (error) {

    // ==================================================
    // 5. MANEJAR SESIÓN VENCIDA
    // ==================================================

    if (
      error.response?.status === 401
    ) {

      await eliminarToken();

      setCurrentScreen('A01');

      showAlert(
        'error',
        'Sesión finalizada',
        'Tu sesión venció. Iniciá sesión nuevamente.'
      );

      return false;

    }


    // ==================================================
    // 6. MOSTRAR ERROR DEL BACKEND
    // ==================================================

    showAlert(
      'error',
      'No se pudo calificar',
      error.response?.data?.mensaje ||
      error.response?.data?.error ||
      'Ocurrió un error al registrar la calificación.'
    );

    return false;

  }
  finally {

    setLoadingCalificacion(false);

  }

};

// ======================================================
// CALIFICAR ORGANIZACIÓN COMO VOLUNTARIO
// ACTIVIDAD 3.2.2
// ======================================================

const handleCalificarOrganizacion = async (
  idInscripcion,
  puntuacion,
  comentario
) => {

  setLoadingCalificacionOrganizacion(true);

  try {

    // ==================================================
    // 1. OBTENER TOKEN DEL VOLUNTARIO
    // ==================================================

    const token = await obtenerToken();

    if (!token) {

      await eliminarToken();

      setInscripcionesVoluntario([]);

      setCurrentScreen('A01');

      showAlert(
        'error',
        'Sesión finalizada',
        'Tu sesión no es válida. Iniciá sesión nuevamente.'
      );

      return false;

    }


    // ==================================================
    // 2. REGISTRAR CALIFICACIÓN EN EL BACKEND
    // ==================================================

    await calificarOrganizacion(
      token,
      idInscripcion,
      puntuacion,
      comentario
    );


    // ==================================================
    // 3. ACTUALIZAR ESTADO LOCAL DE LA INSCRIPCIÓN
    // ==================================================

    setInscripcionesVoluntario(
      (actuales) =>
        actuales.map(
          (inscripcion) =>

            inscripcion.id_inscripcion === idInscripcion

              ? {
                  ...inscripcion,
                  calificada_por_voluntario: true
                }

              : inscripcion

        )
    );


    // ======================================================
// 4. CONFIRMAR OPERACIÓN
// MEJORAS UI/UX - ACTIVIDAD 1.12
// ======================================================

showAlert(
  'success',
  '¡Gracias por tu opinión!',
  'Tu calificación ayudará a otros voluntarios a conocer mejor esta organización.'
);

return true;

  }
  catch (error) {

    // ==================================================
    // 5. MANEJAR SESIÓN VENCIDA
    // ==================================================

    if (
      error.response?.status === 401
    ) {

      await eliminarToken();

      setInscripcionesVoluntario([]);

      setCurrentScreen('A01');

      showAlert(
        'error',
        'Sesión finalizada',
        'Tu sesión venció. Iniciá sesión nuevamente.'
      );

      return false;

    }


    // ==================================================
    // 6. MOSTRAR ERRORES DEL BACKEND
    // ==================================================

    const status = error.response?.status;

const mensajeBackend =
  error.response?.data?.mensaje ||
  error.response?.data?.error;

let titulo =
  'No pudimos enviar tu calificación';

let mensaje =
  'Ocurrió un inconveniente. Intentá nuevamente.';


// ERROR DE CONEXIÓN

if (!error.response) {

  mensaje =
    'No pudimos confirmar el envío de tu calificación. Verificá tu conexión y consultá el estado de la inscripción antes de volver a intentarlo.';

}


// RESTRICCIONES DE CALIFICACIÓN

else if (status === 400 || status === 409) {

  mensaje =
    typeof mensajeBackend === 'string' &&
    mensajeBackend.trim() !== ''
      ? mensajeBackend
      : 'No es posible calificar esta actividad en este momento.';

}


// ACCESO NO PERMITIDO

else if (status === 403) {

  mensaje =
    'No tenés permisos para realizar esta calificación.';

}


// INSCRIPCIÓN NO DISPONIBLE

else if (status === 404) {

  mensaje =
    'No encontramos la inscripción que querés calificar.';

}


// ERROR DEL SERVIDOR

else if (status >= 500) {

  titulo =
    'Servicio temporalmente no disponible';

  mensaje =
    'No pudimos confirmar el envío de tu calificación. Consultá tus inscripciones antes de volver a intentarlo.';

}


showAlert(
  'error',
  titulo,
  mensaje
);

    return false;

  }
  finally {

    setLoadingCalificacionOrganizacion(false);

  }

};

// ======================================================
// CARGAR ESTADÍSTICAS DE LA ORGANIZACIÓN
// ACTIVIDAD 3.4.1
// ======================================================

const cargarEstadisticasOrganizacion =
  async () => {

    const versionLectura = versionSesionRef.current;
    const solicitud = ++solicitudEstadisticasOrgRef.current;
    const vigente = () => versionLectura === versionSesionRef.current && solicitud === solicitudEstadisticasOrgRef.current && !transicionSesionRef.current;
    setLoadingEstadisticasOrganizacion(
      true
    );


    try {

      const token =
        await obtenerToken();
      if (!vigente()) return false;


      if (!token) {

        await eliminarToken();
        if (!vigente()) return false;

        setEstadisticasOrganizacion(
          null
        );

        setCurrentScreen(
          'A01'
        );


        showAlert(
          'error',
          'Sesión finalizada',
          'Tu sesión no es válida. Iniciá sesión nuevamente.'
        );


        return false;

      }


      const data =
        await obtenerEstadisticasOrganizacion(
          token
        );


      if (!vigente()) return false;
      setEstadisticasOrganizacion(previous => shareJsonRead(previous, data?.estadisticas || null));
      confirmarLectura('cargarEstadisticasOrganizacion', versionLectura);


      return true;

    }
    catch (error) {
      if (!vigente()) return false;

      if (
        error.response?.status === 401
      ) {

        await eliminarToken();
        if (!vigente()) return false;

        setEstadisticasOrganizacion(
          null
        );

        setCurrentScreen(
          'A01'
        );


        showAlert(
          'error',
          'Sesión finalizada',
          'Tu sesión venció. Iniciá sesión nuevamente.'
        );


        return false;

      }


      if (
        error.response?.status === 403
      ) {
        setEstadisticasOrganizacion(null);
        setLecturasConfirmadas(prev => ({...prev, cargarEstadisticasOrganizacion: null}));

        showAlert(
          'error',
          'Acceso no permitido',
          error.response?.data?.error ||
          'No tenés permisos para consultar estas estadísticas.'
        );


        return false;

      }


      showAlert(
        'error',
        'Error',
        error.response?.data?.error ||
        'No se pudieron cargar las estadísticas de la organización.'
      );


      return false;

    }
    finally {

      if (vigente()) setLoadingEstadisticasOrganizacion(false);

    }

  };


// ======================================================
// CARGAR ORGANIZACIONES PARA ADMINISTRACIÓN
// MEJORAS UI/UX - ACTIVIDAD 4.12
// MOD-60.1
// ======================================================

const cargarOrganizacionesPendientes = async () => {

  if (!contextoAdminVigente()) return false;

  // ====================================================
  // IDENTIFICAR SOLICITUD Y SESIÓN
  // ====================================================

  const idSolicitud =
    ++solicitudOrganizacionesAdminRef.current;

  const versionSesion =
    versionSesionRef.current;


  const consultaVigente = () =>

    idSolicitud ===
      solicitudOrganizacionesAdminRef.current &&

    versionSesion ===
      versionSesionRef.current;


  lecturasAdminEnCursoRef.current.organizaciones = idSolicitud;
  setLoadingAdmin(true);

  let token = null;


  try {

    // ==================================================
    // RECUPERAR TOKEN
    // ==================================================

    token = await obtenerToken();

    if (!consultaVigente()) {
      return false;
    }


    if (!token) {
      await finalizarSesionAdmin(versionSesion, token, 'Tu sesión no es válida. Iniciá sesión nuevamente.');
      return false;
    }


    // ==================================================
    // CONSULTAR ORGANIZACIONES
    // ==================================================

    const data =
      await obtenerOrganizacionesAdmin(token);


    // ==================================================
    // COMPROBAR VIGENCIA DE LA CONSULTA
    // ==================================================

    if (!consultaVigente()) {
      return false;
    }

    const tokenActual =
      await obtenerToken();

    if (
      !consultaVigente() ||
      tokenActual !== token
    ) {
      return false;
    }


    // ==================================================
    // VALIDAR RESPUESTA
    // ==================================================

    const organizaciones =
      data?.organizaciones;


    if (!Array.isArray(organizaciones)) {

      setOrganizacionesPendientes([]);

      showAlert(
        'error',
        'Error',
        'La respuesta de organizaciones no es válida.'
      );

      return false;

    }


    // ==================================================
    // ACTUALIZAR LISTADO
    // ==================================================

    setOrganizacionesPendientes(previous => shareJsonRead(previous, organizaciones));
    confirmarLectura('cargarOrganizacionesPendientes', versionSesion);

    return true;

  }


  catch (error) {

    // ==================================================
    // DESCARTAR RESPUESTAS OBSOLETAS
    // ==================================================

    if (!consultaVigente()) {
      return false;
    }


    if (token) {

      const tokenActual =
        await obtenerToken();

      if (
        !consultaVigente() ||
        tokenActual !== token
      ) {
        return false;
      }

    }


    const status =
      error.response?.status;


    // ==================================================
    // SESIÓN VENCIDA
    // ==================================================

    if (status === 401) {
      await finalizarSesionAdmin(versionSesion, token, 'Tu sesión venció. Iniciá sesión nuevamente.');
      return false;
    }


    // ==================================================
    // ACCESO NO AUTORIZADO
    // ==================================================

    if (status === 403) {

      setOrganizacionesPendientes([]);

      showAlert(
        'error',
        'Acceso no autorizado',
        'Tu cuenta no tiene permisos de administrador.'
      );

      return false;

    }


    // ==================================================
    // ERROR DE CONEXIÓN O DEL SERVIDOR
    // ==================================================

    showAlert(
      'error',
      'Error',
      error.response?.data?.error ||
      'No se pudieron obtener las organizaciones.'
    );

    return false;

  }


  finally {

    if (lecturasAdminEnCursoRef.current.organizaciones === idSolicitud) {
      lecturasAdminEnCursoRef.current.organizaciones = null;
    }
    if (consultaVigente()) {

      setLoadingAdmin(false);

    }

  }

};

// ======================================================
// CARGAR VOLUNTARIOS PARA ADMINISTRACIÓN
// MEJORAS UI/UX - ACTIVIDAD 4.7
// ======================================================

const cargarVoluntariosAdmin = async () => {

  if (!contextoAdminVigente()) return false;

  const idSolicitud =
    ++solicitudVoluntariosAdminRef.current;

  const versionSesion =
    versionSesionRef.current;


  const consultaVigente = () =>

    idSolicitud ===
      solicitudVoluntariosAdminRef.current &&

    versionSesion ===
      versionSesionRef.current;


  lecturasAdminEnCursoRef.current.voluntarios = idSolicitud;
  setLoadingVoluntariosAdmin(true);

  setErrorVoluntariosAdmin(null);


  let token = null;


  try {

    // ==================================================
    // RECUPERAR SESIÓN
    // ==================================================

    token = await obtenerToken();


    if (!consultaVigente()) {

      return false;

    }


    if (!token) {
      await finalizarSesionAdmin(versionSesion, token, 'Tu sesión no es válida. Iniciá sesión nuevamente.');
      return false;
    }


    // ==================================================
    // CONSULTAR VOLUNTARIOS
    // ==================================================

    const data = await obtenerVoluntariosAdmin(

      token

    );


    // ==================================================
    // VERIFICAR SESIÓN Y CONSULTA
    // ==================================================

    const tokenActual =
      await obtenerToken();


    if (

      !consultaVigente() ||

      tokenActual !== token

    ) {

      return false;

    }


    // ==================================================
    // VALIDAR RESPUESTA
    // ==================================================

    const voluntarios =
      data?.voluntarios;


    if (!Array.isArray(voluntarios)) {

      setVoluntariosAdmin([]);

      setErrorVoluntariosAdmin(

        'La respuesta del servidor no contiene un listado válido de voluntarios.'

      );

      return false;

    }


    // ==================================================
    // ACTUALIZAR LISTADO
    // ==================================================

    setVoluntariosAdmin(previous => shareJsonRead(previous, voluntarios));
    confirmarLectura('cargarVoluntariosAdmin', versionSesion);

    setErrorVoluntariosAdmin(null);


    return true;

  }


  catch (error) {

    // ==================================================
    // DESCARTAR CONSULTAS ANTERIORES
    // ==================================================

    if (!consultaVigente()) {

      return false;

    }


    if (token) {

      const tokenActual =
        await obtenerToken();


      if (

        !consultaVigente() ||

        tokenActual !== token

      ) {

        return false;

      }

    }


    const status =
      error.response?.status;


    // ==================================================
    // SESIÓN VENCIDA
    // ==================================================

    if (status === 401) {
      await finalizarSesionAdmin(versionSesion, token, 'Tu sesión venció. Iniciá sesión nuevamente.');
      return false;
    }


    // ==================================================
    // ACCESO NO AUTORIZADO
    // ==================================================

    if (status === 403) {

      setVoluntariosAdmin([]);

      setErrorVoluntariosAdmin(

        'Tu cuenta no tiene permisos para consultar los voluntarios.'

      );

      return false;

    }


    // ==================================================
    // ERROR DE CONSULTA
    // ==================================================

    const mensajeBackend =

      error.response?.data?.error ||

      error.response?.data?.mensaje;


    setVoluntariosAdmin([]);

    setErrorVoluntariosAdmin(

      typeof mensajeBackend === 'string' &&
      mensajeBackend.trim()

        ? mensajeBackend

        : 'No se pudieron obtener los voluntarios. Verificá tu conexión e intentá nuevamente.'

    );


    return false;

  }


  finally {

    if (lecturasAdminEnCursoRef.current.voluntarios === idSolicitud) {
      lecturasAdminEnCursoRef.current.voluntarios = null;
    }
    if (consultaVigente()) {

      setLoadingVoluntariosAdmin(false);

    }

  }

};



// ======================================================
// CARGAR ESTADÍSTICAS GLOBALES - ADMIN
// MEJORAS UI/UX - ACTIVIDAD 4.11
// ======================================================
// ======================================================
// CONSULTAR PERFIL DESDE RANKINGS
// MEJORAS UI/UX - ACTIVIDAD 4.11
// ======================================================

const consultarPerfilDesdeRanking = async (
  tipo,
  id
) => {

  if (!contextoAdminVigente() || pantallaAdminRef.current !== 'ADMIN_ESTADISTICAS') return null;
  const idSolicitud = ++solicitudPerfilAdminRef.current;

  if (
    !id ||
    !['ORGANIZACIONES', 'VOLUNTARIOS'].includes(tipo)
  ) {

    throw new Error(
      'No se pudo identificar el perfil seleccionado.'
    );

  }

  const versionSesion =
    versionSesionRef.current;

  const sesionVigente = () =>
    versionSesion === versionSesionRef.current &&
    idSolicitud === solicitudPerfilAdminRef.current &&
    pantallaAdminRef.current === 'ADMIN_ESTADISTICAS';

  let token = null;

  try {

    // ==================================================
    // RECUPERAR SESIÓN
    // ==================================================

    token = await obtenerToken();

    if (!sesionVigente()) {
      return null;
    }

    if (!token) {
      await finalizarSesionAdmin(versionSesion, token, 'Tu sesión no es válida. Iniciá sesión nuevamente.');
      return null;
    }


    // ==================================================
    // CONSULTAR INFORMACIÓN ADMINISTRATIVA
    // ==================================================

    const esOrganizacion =
      tipo === 'ORGANIZACIONES';

    const data = esOrganizacion

      ? await obtenerOrganizacionesAdmin(token)

      : await obtenerVoluntariosAdmin(token);


    // ==================================================
    // VALIDAR SESIÓN VIGENTE
    // ==================================================

    const tokenActual = await obtenerToken();

    if (
      !sesionVigente() ||
      tokenActual !== token
    ) {

      return null;

    }


    // ==================================================
    // IDENTIFICAR LISTADO
    // ==================================================

    const integrantes = esOrganizacion

      ? data?.organizaciones

      : data?.voluntarios;

    if (!Array.isArray(integrantes)) {

      throw new Error(
        'No se recibió información válida del servidor.'
      );

    }


    // ==================================================
    // LOCALIZAR PERFIL
    // ==================================================

    const perfil = integrantes.find(item => {

      const idIntegrante = esOrganizacion

        ? item.id_organizacion

        : item.id_usuario;

      return String(idIntegrante) === String(id);

    });


    if (!perfil) {

      throw new Error(
        'El perfil seleccionado ya no se encuentra disponible.'
      );

    }

    return perfil;

  }

  catch (error) {

    if (!sesionVigente()) {
      return null;
    }

    if (token) {

      const tokenActual = await obtenerToken();

      if (
        !sesionVigente() ||
        tokenActual !== token
      ) {
        return null;
      }

    }

    const status =
      error.response?.status;


    // ==================================================
    // SESIÓN VENCIDA
    // ==================================================

    if (status === 401) {
      await finalizarSesionAdmin(versionSesion, token, 'Tu sesión venció. Iniciá sesión nuevamente.');
      return null;
    }


    // ==================================================
    // ACCESO DENEGADO
    // ==================================================

    if (status === 403) {

      throw new Error(
        'No tenés permisos para consultar este perfil.'
      );

    }


    // ==================================================
    // OTROS ERRORES
    // ==================================================

    throw new Error(

      error.response?.data?.error ||

      error.response?.data?.mensaje ||

      error.message ||

      'No se pudo consultar el perfil seleccionado.'

    );

  }

};

const cargarEstadisticasAdmin = async () => {

  if (!contextoAdminVigente()) return false;

  // ====================================================
  // IDENTIFICAR LA SOLICITUD Y LA SESIÓN
  // ====================================================

  const idSolicitud =
    ++solicitudEstadisticasAdminRef.current;

  const versionSesion =
    versionSesionRef.current;

  const solicitudVigente = () =>

    solicitudEstadisticasAdminRef.current ===
      idSolicitud &&

    versionSesionRef.current ===
      versionSesion;


  lecturasAdminEnCursoRef.current.estadisticas = idSolicitud;
  setLoadingEstadisticasAdmin(true);

  setErrorEstadisticasAdmin(null);


  let token = null;

  try {

    // ==================================================
    // RECUPERAR TOKEN
    // ==================================================

    token = await obtenerToken();

    if (!solicitudVigente()) {
      return false;
    }


    if (!token) {
      await finalizarSesionAdmin(versionSesion, token, 'Tu sesión no es válida. Iniciá sesión nuevamente.');
      return false;
    }


    // ==================================================
    // CONSULTAR ESTADÍSTICAS
    // ==================================================

    const data =
      await obtenerEstadisticasGlobales(token);

    if (!solicitudVigente()) {
      return false;
    }


    // ==================================================
    // VALIDAR TOKEN Y RESPUESTA
    // ==================================================

    const tokenActual =
      await obtenerToken();

    if (
      !solicitudVigente() ||
      tokenActual !== token
    ) {
      return false;
    }


    if (

      !data?.estadisticas ||

      typeof data.estadisticas !== 'object' ||

      Array.isArray(data.estadisticas)

    ) {

      setErrorEstadisticasAdmin(

        'No se recibió información estadística válida.'

      );

      return false;

    }


    // ==================================================
    // ACTUALIZAR INFORMACIÓN
    // ==================================================

    setEstadisticasAdmin(previous => shareJsonRead(previous, data.estadisticas));

    setErrorEstadisticasAdmin(null);

    return true;

  }

  catch (error) {

    if (!solicitudVigente()) {
      return false;
    }


    if (token) {
      const tokenActual = await obtenerToken();
      if (!solicitudVigente() || tokenActual !== token) return false;
    }

    const status =
      error.response?.status;


    // ==================================================
    // SESIÓN VENCIDA
    // ==================================================

    if (status === 401) {
      await finalizarSesionAdmin(versionSesion, token, 'Tu sesión venció. Iniciá sesión nuevamente.');
      return false;
    }


    // ==================================================
    // ACCESO DENEGADO
    // ==================================================

    if (status === 403) {

      setEstadisticasAdmin(null);

      setErrorEstadisticasAdmin(

        'Tu cuenta no tiene permisos para consultar estas estadísticas.'

      );

      showAlert(

        'error',

        'Acceso no autorizado',

        'Tu cuenta no tiene permisos de administrador.'

      );

      return false;

    }


    // ==================================================
    // ERROR DE CONEXIÓN O DEL SERVIDOR
    //
    // Se conserva la última respuesta válida para evitar
    // eliminar información durante una actualización.
    // ==================================================

    const mensajeBackend =
      error.response?.data?.error;

    const mensaje =

      typeof mensajeBackend === 'string' &&

      mensajeBackend.trim() !== ''

        ? mensajeBackend

        : 'No fue posible obtener las estadísticas de la plataforma.';


    setErrorEstadisticasAdmin(mensaje);

    return false;

  }

  finally {

    if (lecturasAdminEnCursoRef.current.estadisticas === idSolicitud) {
      lecturasAdminEnCursoRef.current.estadisticas = null;
    }
    if (solicitudVigente()) {

      setLoadingEstadisticasAdmin(false);

    }

  }

};

// ======================================================
// CARGA AUTOMÁTICA DE ESTADÍSTICAS ADMINISTRATIVAS
// MEJORAS UI/UX - ACTIVIDAD 4.11
// ======================================================

useEffect(() => {

  if (

    currentScreen === 'ADMIN_HOME' ||

    currentScreen === 'ADMIN_ESTADISTICAS'

  ) {

    if (Platform.OS === 'android' && retainedTabs.warm && estadisticasAdmin != null) {
      const session = versionSesionRef.current;
      const revision = solicitudEstadisticasAdminRef.current;
      const timer = setTimeout(() => {
        if (pantallaAdminRef.current === currentScreen && versionSesionRef.current === session &&
            solicitudEstadisticasAdminRef.current === revision && !transicionSesionRef.current) {
          void cargarEstadisticasAdmin();
        }
      }, TAB_READ_DELAY_MS);
      return () => clearTimeout(timer);
    }
    cargarEstadisticasAdmin();

  }

}, [currentScreen]);

useEffect(() => {
  if (currentScreen !== 'ADMIN_ESTADISTICAS') {
    solicitudPerfilAdminRef.current += 1;
  }
}, [currentScreen]);

// ======================================================
// ADMIN - GESTIONAR ESTADO DE CUENTA
// MEJORAS UI/UX - ACTIVIDAD 4.8
// ======================================================

const gestionarEstadoCuentaAdmin = async (

  idUsuario,

  accion,

  motivo = ''

) => {

  if (!contextoAdminVigente()) return { ok: false };

  // ====================================================
  // 1. VALIDACIONES PREVIAS
  // ====================================================

 if (
  gestionCuentaAdminEnCurso.current ||
  verificacionAdminEnCurso.current ||
  moderacionPerfilAdminEnCurso.current
) {

  return {
    ok: false,
    error: 'Ya hay una operación administrativa en curso.',
  };

}


  if (!idUsuario) {

    return {
      ok: false,
      error: 'No se pudo identificar la cuenta.',
    };

  }


  if (!['BLOQUEAR', 'REHABILITAR'].includes(accion)) {

    return {
      ok: false,
      error: 'La acción solicitada no es válida.',
    };

  }


  const esBloqueo = accion === 'BLOQUEAR';


  const motivoNormalizado =

    typeof motivo === 'string'

      ? motivo.trim()

      : '';


  if (esBloqueo && !motivoNormalizado) {

    return {
      ok: false,
      error: 'Ingresá un motivo para bloquear la cuenta.',
    };

  }


  // ====================================================
  // 2. PREPARAR OPERACIÓN
  // ====================================================

  gestionCuentaAdminEnCurso.current = true;

  setLoadingAccionAdmin(true);


  const versionSesion =
    versionSesionRef.current;


  const sesionVigente = () =>

    versionSesion === versionSesionRef.current;


  let token = null;


  try {

    // ==================================================
    // 3. RECUPERAR SESIÓN
    // ==================================================

    token = await obtenerToken();


    if (!sesionVigente()) {

      return { ok: false };

    }


    if (!token) {
      await finalizarSesionAdmin(versionSesion, token, 'Tu sesión no es válida. Iniciá sesión nuevamente.');
      return { ok: false };
    }


    // ==================================================
    // 4. EJECUTAR ACCIÓN
    // ==================================================

    const data = esBloqueo

      ? await bloquearUsuario(

          token,

          idUsuario,

          motivoNormalizado

        )

      : await rehabilitarUsuario(

          token,

          idUsuario

        );


    // ==================================================
    // 5. COMPROBAR SESIÓN
    // ==================================================

    const tokenActual =
      await obtenerToken();


    if (

      !sesionVigente() ||

      tokenActual !== token

    ) {

      return { ok: false };

    }


    // ==================================================
    // 6. VALIDAR RESPUESTA DEL SERVIDOR
    // ==================================================

    const estadoEsperado = esBloqueo

      ? 'BLOQUEADA'

      : 'ACTIVA';


    const usuarioActualizado = data?.usuario;


    if (

      !usuarioActualizado ||

      String(usuarioActualizado.id_usuario) !==
        String(idUsuario) ||

      usuarioActualizado.estado_cuenta !== estadoEsperado

    ) {

      return {

        ok: false,

        error:
          'El servidor no confirmó el nuevo estado de la cuenta. Actualizá el listado antes de volver a intentarlo.',

      };

    }


    // ==================================================
    // 7. ACTUALIZAR LISTADOS LOCALES
    // ==================================================

    const lecturasPendientes = invalidarLecturasAdmin();

    const actualizarCuenta = actuales =>

      actuales.map(item => {

        if (

          String(item.id_usuario) !==
            String(idUsuario)

        ) {

          return item;

        }


        return {

          ...item,

          estado_cuenta:
            usuarioActualizado.estado_cuenta,

          motivo_bloqueo:

            esBloqueo

              ? usuarioActualizado.motivo_bloqueo ??
                  motivoNormalizado

              : null,

        };

      });


    // Actualizar listado administrativo de voluntarios.

    setVoluntariosAdmin(actualizarCuenta);


    // Actualizar listado institucional.

    setOrganizacionesPendientes(actualizarCuenta);


    // ==================================================
    // 8. DEVOLVER RESULTADO
    // ==================================================

    sincronizarLecturasAdmin(lecturasPendientes);

    return {

      ok: true,

      versionSesion,

      accion,

      idUsuario,

      estadoCuenta: estadoEsperado,

      motivoBloqueo:

        esBloqueo

          ? usuarioActualizado.motivo_bloqueo ??
              motivoNormalizado

          : null,

      titulo: esBloqueo

        ? 'Cuenta bloqueada'

        : 'Cuenta rehabilitada',

      mensaje: esBloqueo

        ? 'La cuenta fue bloqueada correctamente.'

        : 'La cuenta fue rehabilitada correctamente.',

    };

  }


  catch (error) {

    // ==================================================
    // 9. COMPROBAR SESIÓN VIGENTE
    // ==================================================

    if (!sesionVigente()) {

      return { ok: false };

    }


    if (token) {

      const tokenActual =
        await obtenerToken();

      if (

        !sesionVigente() ||

        tokenActual !== token

      ) {

        return { ok: false };

      }

    }


    const status =
      error.response?.status;


    // ==================================================
    // 10. SESIÓN VENCIDA
    // ==================================================

    if (status === 401) {
      await finalizarSesionAdmin(versionSesion, token, 'Tu sesión venció. Iniciá sesión nuevamente.');
      return { ok: false };
    }


    // ==================================================
    // 11. OTROS ERRORES
    // ==================================================

    const mensajeBackend =

      error.response?.data?.error ||

      error.response?.data?.mensaje;


    return {

      ok: false,

      error:

        mensajeBackend ||

        (

          !error.response || status >= 500

            ? 'No pudimos confirmar el estado de la cuenta. Actualizá el listado antes de volver a intentarlo.'

            : 'No se pudo modificar el estado de la cuenta.'

        ),

    };

  }


  finally {

  if (sesionVigente()) {

      gestionCuentaAdminEnCurso.current = false;

      setLoadingAccionAdmin(false);

    }

  }

};

// ======================================================
// ADMIN - MODERACIÓN DE PERFILES PÚBLICOS
// MEJORAS UI/UX - ACTIVIDAD 4.10
// ======================================================

const gestionarPerfilPublicoAdmin = async (
  organizacion,
  accion,
  motivo = ''
) => {

  if (!contextoAdminVigente()) return { ok: false };

  // ====================================================
  // 1. VALIDACIONES PREVIAS
  // ====================================================

  if (
    moderacionPerfilAdminEnCurso.current ||
    gestionCuentaAdminEnCurso.current ||
    verificacionAdminEnCurso.current
  ) {

    return {
      ok: false,
      error: 'Ya hay una operación administrativa en curso.',
    };

  }

  const idPerfilPublico =
    organizacion?.id_perfil_publico;

  if (!idPerfilPublico) {

    return {
      ok: false,
      error: 'La organización no posee un perfil público.',
    };

  }

  if (
    !['OCULTAR_PERFIL', 'REHABILITAR_PERFIL'].includes(accion)
  ) {

    return {
      ok: false,
      error: 'La acción solicitada no es válida.',
    };

  }

  const esOcultamiento =
    accion === 'OCULTAR_PERFIL';

  const estadoActual =
    organizacion.estado_publicacion;

  if (
    esOcultamiento &&
    !['PUBLICADO', 'NO_PUBLICADO'].includes(estadoActual)
  ) {

    return {
      ok: false,
      error: 'El perfil no se encuentra en un estado que permita ocultarlo.',
    };

  }

  if (
    !esOcultamiento &&
    estadoActual !== 'OCULTO'
  ) {

    return {
      ok: false,
      error: 'Solo pueden rehabilitarse perfiles ocultos.',
    };

  }

  const motivoNormalizado =
    typeof motivo === 'string'
      ? motivo.trim()
      : '';

  if (esOcultamiento && !motivoNormalizado) {

    return {
      ok: false,
      error: 'Ingresá el motivo del ocultamiento.',
    };

  }

  // ====================================================
  // 2. PREPARAR OPERACIÓN
  // ====================================================

  moderacionPerfilAdminEnCurso.current = true;

  setLoadingAccionAdmin(true);

  const versionSesion =
    versionSesionRef.current;

  const sesionVigente = () =>
    versionSesion === versionSesionRef.current;

  let token = null;

  try {

    // ==================================================
    // 3. RECUPERAR SESIÓN
    // ==================================================

    token = await obtenerToken();

    if (!sesionVigente()) {

      return { ok: false };

    }

    if (!token) {
      await finalizarSesionAdmin(versionSesion, token, 'Tu sesión no es válida. Iniciá sesión nuevamente.');
      return { ok: false };
    }

    // ==================================================
    // 4. EJECUTAR ACCIÓN
    // ==================================================

    const data = esOcultamiento

      ? await ocultarPerfilPublicoAdmin(
          token,
          idPerfilPublico,
          motivoNormalizado
        )

      : await rehabilitarPerfilPublicoAdmin(
          token,
          idPerfilPublico
        );

    // ==================================================
    // 5. COMPROBAR SESIÓN
    // ==================================================

    const tokenActual =
      await obtenerToken();

    if (
      !sesionVigente() ||
      tokenActual !== token
    ) {

      return { ok: false };

    }

    // ==================================================
    // 6. VALIDAR RESPUESTA
    // ==================================================

    const perfilActualizado =
      data?.perfil;

    const estadosEsperados = esOcultamiento

      ? ['OCULTO']

      : ['PUBLICADO', 'NO_PUBLICADO'];

    if (
      !perfilActualizado ||

      String(perfilActualizado.id_perfil_publico) !==
        String(idPerfilPublico) ||

      !estadosEsperados.includes(
        perfilActualizado.estado_publicacion
      )
    ) {

      return {
        ok: false,
        error:
          'El servidor no confirmó el nuevo estado del perfil. Actualizá el listado antes de volver a intentarlo.',
      };

    }

    const nuevoEstado =
      perfilActualizado.estado_publicacion;

    // ==================================================
    // 7. ACTUALIZIZAR LISTADO ADMINISTRATIVO
    // ==================================================

    const lecturasPendientes = invalidarLecturasAdmin();

    setOrganizacionesPendientes(actuales =>

      actuales.map(org => {

        if (
          String(org.id_perfil_publico) !==
          String(idPerfilPublico)
        ) {

          return org;

        }

        return {

          ...org,

          estado_publicacion:
            nuevoEstado,

          estado_publicacion_anterior:
            perfilActualizado.estado_publicacion_anterior,

          motivo_ocultamiento:
            perfilActualizado.motivo_ocultamiento,

          ocultado_en:
            perfilActualizado.ocultado_en,

          perfil_publicado:
            nuevoEstado === 'PUBLICADO',

          perfil_oculto:
            nuevoEstado === 'OCULTO',

        };

      })

    );

    // ==================================================
    // 8. DEVOLVER RESULTADO AL DETALLE
    // ==================================================

    sincronizarLecturasAdmin(lecturasPendientes);

    return {

      ok: true,

      versionSesion,

      accion,

      idPerfilPublico,

      estadoPublicacion: nuevoEstado,

      titulo: esOcultamiento
        ? 'Perfil ocultado'
        : 'Perfil rehabilitado',

      mensaje: esOcultamiento

        ? 'El perfil público fue ocultado correctamente.'

        : nuevoEstado === 'PUBLICADO'

          ? 'El perfil recuperó su estado de publicación.'

          : 'El perfil fue rehabilitado y permanece sin publicar.',

    };

  }

  catch (error) {

    if (!sesionVigente()) {

      return { ok: false };

    }

    if (token) {

      const tokenActual =
        await obtenerToken();

      if (
        !sesionVigente() ||
        tokenActual !== token
      ) {

        return { ok: false };

      }

    }

    const status =
      error.response?.status;

    if (status === 401) {
      await finalizarSesionAdmin(versionSesion, token, 'Tu sesión venció. Iniciá sesión nuevamente.');
      return { ok: false };
    }

    return {

      ok: false,

      error:
        error.response?.data?.error ||

        error.response?.data?.mensaje ||

        (
          !error.response || status >= 500

            ? 'No pudimos confirmar el estado del perfil. Actualizá el listado antes de volver a intentarlo.'

            : 'No se pudo modificar el estado del perfil público.'
        ),

    };

  }

  finally {

  if (sesionVigente()) {

    moderacionPerfilAdminEnCurso.current = false;

    setLoadingAccionAdmin(false);

  }

}

};


  // ======================================================
// RESOLVER SOLICITUD DE ORGANIZACIÓN
// MEJORAS UI/UX - ACTIVIDADES 4.5 Y 4.6
// ======================================================

const resolverSolicitudOrganizacionAdmin =
  async (
    organizacion,
    accion
  ) => {

  if (!contextoAdminVigente()) return { ok: false };

    if (
  verificacionAdminEnCurso.current ||
  gestionCuentaAdminEnCurso.current ||
  moderacionPerfilAdminEnCurso.current
) {

  return {
    ok: false,
    error: 'Ya hay una solicitud en procesamiento.',
  };

}

    const idOrganizacion =
      organizacion?.id_organizacion;

    if (!idOrganizacion) {

      return {
        ok: false,
        error: 'No se pudo identificar la organización.',
      };

    }

    if (
      !['APROBAR', 'RECHAZAR'].includes(accion)
    ) {

      return {
        ok: false,
        error: 'La acción solicitada no es válida.',
      };

    }

    if (
      organizacion.estado_verificacion !== 'PENDIENTE'
    ) {

      return {
        ok: false,
        error: 'La organización ya no está pendiente de verificación.',
      };

    }

    verificacionAdminEnCurso.current = true;

    setLoadingAccionAdmin(true);


    // ======================================================
    // CONTROL DE SESIÓN
    // MOD-60.2
    // ======================================================

    const versionSesion =
      versionSesionRef.current;

    const sesionVigente = () =>
      versionSesion === versionSesionRef.current;

    let token = null;


    try {

      // ==================================================
      // 1. VALIDAR SESIÓN
      // ==================================================

      token = await obtenerToken();

      if (!sesionVigente()) return { ok: false };

      if (!token) {
        await finalizarSesionAdmin(versionSesion, token, 'Tu sesión no es válida. Iniciá sesión nuevamente.');
        return { ok: false };
      }

      // ==================================================
      // 2. EJECUTAR ACCIÓN
      // ==================================================

      const esRechazo =
        accion === 'RECHAZAR';

      const data = esRechazo

        ? await rechazarOrganizacion(
            token,
            idOrganizacion
          )

        : await aprobarOrganizacion(
            token,
            idOrganizacion
          );

      // ======================================================
      // COMPROBAR VIGENCIA DE LA SESIÓN
      // MOD-60.2
      // ======================================================

      if (!sesionVigente()) {
        return { ok: false };
      }

      const tokenActual =
        await obtenerToken();

      if (
        !sesionVigente() ||
        tokenActual !== token
      ) {
        return { ok: false };
      }

      // ==================================================
      // 3. VALIDAR RESPUESTA
      // ==================================================

      if (
        esRechazo &&
        data?.registro_eliminado !== true
      ) {

        throw new Error(
          'El servidor no confirmó la eliminación del registro.'
        );

      }

      if (
        !esRechazo &&
        (data?.organizacion?.estado_verificacion !== 'VERIFICADA' ||
          String(data?.organizacion?.id_organizacion) !== String(idOrganizacion))
      ) {

        throw new Error(
          'El servidor no confirmó la verificación de la organización.'
        );

      }

      // ==================================================
      // 4. ACTUALIZIZACIÓN LOCAL DEL LISTADO
      // ==================================================

    const lecturasPendientes = invalidarLecturasAdmin();

      setOrganizacionesPendientes(actuales => {

        if (esRechazo) {

          return actuales.filter(org =>

            String(org.id_organizacion) !==
            String(idOrganizacion)

          );

        }

        return actuales.map(org => {

          if (
            String(org.id_organizacion) !==
            String(idOrganizacion)
          ) {

            return org;

          }

          return {

            ...org,

            ...data.organizacion,

            estado_verificacion: 'VERIFICADA',

          };

        });

      });

      // ==================================================
      // 5. DEVOLVER RESULTADO AL DETALLE
      // ==================================================

      sincronizarLecturasAdmin(lecturasPendientes);

      return {

        ok: true,

        versionSesion,

        accion,

        titulo: esRechazo
          ? 'Solicitud rechazada'
          : 'Organización aprobada',

        mensaje: esRechazo

          ? 'El registro y la cuenta asociada fueron eliminados correctamente.'

          : 'La organización fue verificada correctamente.',

      };

    }

    catch (error) {
      if (!sesionVigente()) return { ok: false };
      if (token) {
        const tokenActual = await obtenerToken();
        if (!sesionVigente() || tokenActual !== token) return { ok: false };
      }

      const status =
        error.response?.status;

      if (status === 401) {
        await finalizarSesionAdmin(versionSesion, token, 'Tu sesión venció. Iniciá sesión nuevamente.');
        return { ok: false };
      }

      if (status === 403) {

        return {

          ok: false,

          error:
            'Tu cuenta no tiene permisos para realizar esta operación.',

        };

      }

      const mensajeBackend =
        error.response?.data?.error ||
        error.response?.data?.mensaje;

      return {

        ok: false,

        error:

          mensajeBackend ||

          (
            !error.response

              ? 'No pudimos confirmar la operación. Verificá tu conexión y actualizá el listado antes de volver a intentarlo.'

              : 'No se pudo resolver la solicitud.'

          ),

      };

    }

    finally {
      if (sesionVigente()) {
        verificacionAdminEnCurso.current = false;
        setLoadingAccionAdmin(false);
      }
    }

  };

  // ======================================================
// FINALIZAR RESOLUCIÓN DE SOLICITUD ADMINISTRATIVA
// ======================================================

const finalizarSolicitudOrganizacionAdmin =
  async (resultado) => {

    if (!resultado?.ok || !contextoAdminVigente() ||
        resultado.versionSesion !== versionSesionRef.current) {
      return;
    }

    showAlert(
      'success',
      resultado.titulo,
      resultado.mensaje
    );

    await Promise.all([

      cargarOrganizacionesPendientes(),

      cargarEstadisticasAdmin(),

    ]);

  };


  // ======================================================
  // 5. CERRAR SESIÓN
  // ======================================================

  const handleLogout =
    () => {

      setLogoutVisible(
        true
      );

    };


  const confirmarLogout =
    async () => {

      if (transicionSesionRef.current) return;
      transicionSesionRef.current = true;
      sesionAdminActivaRef.current = false;

      try {

      // ==================================================
// INVALIDAR SOLICITUDES DE LA SESIÓN ANTERIOR
// ==================================================

versionSesionRef.current += 1;
limpiarContextoAdmin();
confirmacionInscripcionRef.current = null;

setConfirmacionInscripcion(null);


consultaReputacionVoluntarioRef.current = {

  id:
    consultaReputacionVoluntarioRef.current.id + 1,

  activa: false,

};

       // ==================================================
    // DESACTIVAR NOTIFICACIONES PUSH
    // ACTIVIDAD 3.3.1
    // ==================================================

    const jwt = await obtenerToken();

    if (jwt) {

      try {

        await desactivarDispositivoPush(
          jwt
        );

      }
      catch (error) {

        console.warn(

          'No se pudo desactivar el dispositivo push:',

          error.response?.data?.mensaje ||
          error.message

        );

        showAlert(
          'error',
          'Advertencia de notificaciones',
          'No se pudo desactivar el dispositivo. Podrías seguir recibiendo notificaciones de esta cuenta hasta que se regularice el registro.'
        );

      }

    }

    setErrorInteresesVoluntario(null);

setInteresesVoluntarioCargados(false);
    // Invalidar las consultas pendientes de inscripciones.

solicitudMisInscripciones.current += 1;
// Invalidar consultas de oportunidades y recomendaciones.

solicitudInicioVoluntario.current += 1;

solicitudRecomendacionesVoluntario.current += 1;
solicitudOportunidadesOrganizacionPublica.current += 1;
// Invalidar operaciones de inscripciones pendientes.

accionInscripcionEnCurso.current = null;

setAccionInscripcion(null);

    // ==================================================
    // ELIMINAR JWT
    // ==================================================
      await eliminarToken();

      // Limpiar notificaciones de la sesión anterior
        setNotificacionesVoluntario([]);

        setCantidadNoLeidas(0);

        setLoadingNotificaciones(false);

        setErrorNotificaciones(null);

setHayMasNotificaciones(false);

setCargandoMasNotificaciones(false);

offsetNotificacionesRef.current = 0;

consultaNotificacionesRef.current += 1;

consultaContadorNotificacionesRef.current += 1;

operacionNotificacionesRef.current = null;

      setOportunidades(
        []
      );

      setInscripcionesVoluntario([]);

        setInscripcionesOrganizacion([]);

        setOportunidadGestionando(null);

        setFiltroEstadoInscripciones('TODAS');

        setDatosOrganizacion(null);

      setOportunidadesVoluntario(
        []
      );
      // Invalidar las búsquedas pendientes.

    solicitudBusquedaVoluntario.current += 1;

    setLoadingBusquedaVoluntario(true);

    setErrorBusquedaVoluntario(null);

      setOportunidadesInicioVoluntario(
        []
      );

      setRecomendacionesVoluntario(
        []
      );

      setRecomendacionesCargadas(
        false
      );

      setLoadingRecomendaciones(
        false
      );

      setUbicacionRecomendaciones(
        null
      );

      setTiposActividad(
        []
      );

      setInteresesVoluntario(
        []
      );

      setLoadingInteresesVoluntario(
        false
      );


      setOportunidadEditando(
        null
      );


      setOportunidadSeleccionada(
        null
      );

      setPerfilVoluntarioOrganizacion(null);

      setLoadingPerfilVoluntarioOrganizacion(false);

      setLoadingDetalle(
        false
      );

      setDatosVoluntario(null);

    setLoadingDatosVoluntario(false);

    setReputacionVoluntario(null);
    setLoadingCalificacionOrganizacion(false);

setLoadingReputacionVoluntario(false);

setReputacionOrganizacion(null);

setLoadingReputacionOrganizacion(false);
setErrorReputacionVoluntario(null);

      setFiltrosVoluntario(
        {}


      );


      setEstadoUbicacionVoluntario({

        modoUbicacion:
          null,

        ubicacionActual:
          null,

        ubicacionManualSeleccionada:
          null,

        direccionActual:
          '',

        textoUbicacion:
          '',

        radioBusquedaKm:
          '',

      });

  setBusquedaOrganizacion('');

// Restablecer filtro de estado.
setFiltroEstadoOrganizacion('TODAS');

      // ======================================================
        // LIMPIAR BÚSQUEDA DE ORGANIZACIONES AL CERRAR SESIÓN
        // MEJORA UX - ACTIVIDAD 3.3.2
        // ======================================================

        // Limpiar filtros de búsqueda:
        // nombre, tipo de actividad y ubicación.
        setFiltrosDonacion({});

        // Limpiar resultados de la sesión anterior.
        setOrganizacionesDonacion([]);

        // Limpiar organización seleccionada.
        setOrganizacionDonacionSeleccionada(null);

        // Restablecer estado de carga.
        setLoadingDonacion(false);

        // Restablecer filtros y datos de ubicación.
        setEstadoUbicacionDonacion({

          modoUbicacion: null,

          ubicacionActual: null,

          ubicacionManualSeleccionada: null,

          direccionActual: '',

          textoUbicacion: '',

          radioBusquedaKm: '',

        });

        // Restablecer posición de desplazamiento.
        setScrollYDonacion(0);


      setScrollYVoluntario(
        0
      );

      setScrollYInicioVoluntario(
        0
      );

      setScrollYInscripciones(
        0
      );

      setDonacionesVoluntario(
        []
      );

      setFiltroEstadoDonaciones(
        null
      );

      setDonacionSeleccionada(
        null
      );

      setLoadingMisDonaciones(
        false
      );

      setLoadingDetalleDonacionPropia(
        false
      );

      setScrollYMisDonaciones(
        0
      );

      setDonacionesRecibidas(
          []
        );

        setEstadoFiltroDonacionesRecibidas(
          'TODAS'
        );

        setDonacionRecibidaSeleccionada(
          null
        );

        setLoadingDonacionesRecibidas(
          false
        );

        setLoadingDetalleDonacionRecibida(
          false
        );

        setLoadingAccionDonacion(
          false
        );

        setScrollYDonacionesRecibidas(
          0
        );


      setLogoutVisible(
        false
      );


      setCurrentScreen(
        'A01'
      );

      } catch (error) {
        setLogoutVisible(false);
        setCurrentScreen('A01');
        showAlert('error', 'Cierre de sesión',
          'No se pudo completar la limpieza de la sesión. Iniciá sesión nuevamente.');
      } finally {
        transicionSesionRef.current = false;
      }

    };


  // ======================================================
  // TIPOS DE ACTIVIDAD
  // ======================================================

  const cargarTiposActividad =
    async () => {

      cargaTiposParaSwipeRef.current += 1;
      try {

        const token =
          await obtenerToken();


        if (!token) {

          await eliminarToken();


          setOportunidades(
            []
          );


          setTiposActividad(
            []
          );


          setOportunidadEditando(
            null
          );


          setCurrentScreen(
            'A01'
          );


          showAlert(

            'error',

            'Sesión finalizada',

            'Tu sesión no es válida. Iniciá sesión nuevamente.'

          );


          return false;

        }


        const data =
          await obtenerTiposActividad(
            token
          );


        const tipos =
          data?.tiposActividad;


        if (
          !Array.isArray(
            tipos
          )
        ) {

          showAlert(

            'error',

            'Error',

            'La respuesta de tipos de actividad no es válida.'

          );


          return false;

        }


        setTiposActividad(
          tipos
        );


        return true;

      }
      catch (error) {

        if (
          error.response
            ?.status === 401
        ) {

          await eliminarToken();


          setOportunidades(
            []
          );


          setTiposActividad(
            []
          );


          setOportunidadEditando(
            null
          );


          setCurrentScreen(
            'A01'
          );


          showAlert(

            'error',

            'Sesión finalizada',

            'Tu sesión venció. Iniciá sesión nuevamente.'

          );


          return false;

        }


        showAlert(

          'error',

          'Error',

          error.response
            ?.data
            ?.error ||

          'No se pudieron cargar los tipos de actividad.'

        );


        return false;

      } finally {
        cargaTiposParaSwipeRef.current = Math.max(0, cargaTiposParaSwipeRef.current - 1);
      }

    };


  // ======================================================
  // OPORTUNIDADES INICIO VOLUNTARIO
  // ======================================================

// ======================================================
// OPORTUNIDADES INICIO VOLUNTARIO
// MEJORAS UI/UX - ACTIVIDAD 1.13
// ======================================================

const cargarOportunidadesInicioVoluntario =
  async () => {

    const idSolicitud =
      ++solicitudInicioVoluntario.current;

    const solicitudVigente = () =>
      idSolicitud === solicitudInicioVoluntario.current;

    const versionLectura = versionSesionRef.current;
    setLoadingInicioVoluntario(true);

    setErrorInicioVoluntario(null);

    let token = null;

    try {

      token = await obtenerToken();

      if (!solicitudVigente()) {
        return false;
      }

      // VALIDAR SESIÓN

      if (!token) {

        await eliminarToken();

        if (!solicitudVigente()) {
          return false;
        }

        setOportunidadesInicioVoluntario([]);

        setCurrentScreen('A01');

        showAlert(
          'error',
          'Sesión finalizada',
          'Tu sesión no es válida. Iniciá sesión nuevamente.'
        );

        return false;

      }

      // CONSULTAR OPORTUNIDADES SIN FILTROS

      const data =
        await obtenerOportunidadesVoluntario(
          token,
          {}
        );

      if (!solicitudVigente()) {
        return false;
      }

      const tokenActual = await obtenerToken();

      if (
        !solicitudVigente() ||
        tokenActual !== token
      ) {
        return false;
      }

      // VALIDAR RESPUESTA

      if (!Array.isArray(data?.oportunidades)) {

        throw new Error(
          'La respuesta de oportunidades no es válida.'
        );

      }

      setOportunidadesInicioVoluntario(previous => shareJsonRead(previous, data.oportunidades));
      confirmarLectura('cargarOportunidadesInicioVoluntario', versionLectura, null);

      return true;

    }

    catch (error) {

      if (!solicitudVigente()) {
        return false;
      }

      if (token) {

        const tokenActual = await obtenerToken();

        if (
          !solicitudVigente() ||
          tokenActual !== token
        ) {
          return false;
        }

      }

      // SESIÓN VENCIDA

      if (error.response?.status === 401) {

        await eliminarToken();

        if (!solicitudVigente()) {
          return false;
        }

        setOportunidadesInicioVoluntario([]);

        setCurrentScreen('A01');

        showAlert(
          'error',
          'Sesión finalizada',
          'Tu sesión venció. Iniciá sesión nuevamente.'
        );

        return false;

      }

      console.warn(
        'ERROR AL CARGAR OPORTUNIDADES DEL INICIO:',
        error.response?.status || error.message
      );

      setErrorInicioVoluntario(
        'No pudimos cargar las oportunidades. Verificá tu conexión e intentá nuevamente.'
      );

      return false;

    }

    finally {

      if (solicitudVigente()) {

        setLoadingInicioVoluntario(false);

      }

    }

  };
  // ======================================================
  // CARGAR RECOMENDACIONES DEL VOLUNTARIO
  // ACTIVIDAD 3.1.2
  // ======================================================

// ======================================================
// CARGAR RECOMENDACIONES DEL VOLUNTARIO
// MEJORAS UI/UX - ACTIVIDAD 1.13
// ======================================================

const cargarRecomendacionesVoluntario =
  async (ubicacion = null) => {

    const idSolicitud =
      ++solicitudRecomendacionesVoluntario.current;

    const solicitudVigente = () =>
      idSolicitud ===
        solicitudRecomendacionesVoluntario.current;

    const versionLectura = versionSesionRef.current;
    setLoadingRecomendaciones(true);

    setErrorRecomendaciones(null);

    let token = null;

    try {

      token = await obtenerToken();

      if (!solicitudVigente()) {
        return false;
      }

      // VALIDAR SESIÓN

      if (!token) {

        await eliminarToken();

        if (!solicitudVigente()) {
          return false;
        }

        setRecomendacionesVoluntario([]);

        setCurrentScreen('A01');

        showAlert(
          'error',
          'Sesión finalizada',
          'Tu sesión no es válida. Iniciá sesión nuevamente.'
        );

        return false;

      }

      // CONSULTAR RECOMENDACIONES

      const data =
        await obtenerRecomendacionesVoluntario(
          token,
          ubicacion
        );

      if (!solicitudVigente()) {
        return false;
      }

      const tokenActual = await obtenerToken();

      if (
        !solicitudVigente() ||
        tokenActual !== token
      ) {
        return false;
      }

      // VALIDAR RESPUESTA

      if (!Array.isArray(data?.recomendaciones)) {

        throw new Error(
          'La respuesta de recomendaciones no es válida.'
        );

      }

      setRecomendacionesVoluntario(previous => shareJsonRead(previous, data.recomendaciones));
      confirmarLectura('cargarRecomendacionesVoluntario', versionLectura, ubicacion);

      return true;

    }

    catch (error) {

      if (!solicitudVigente()) {
        return false;
      }

      if (token) {

        const tokenActual = await obtenerToken();

        if (
          !solicitudVigente() ||
          tokenActual !== token
        ) {
          return false;
        }

      }

      // SESIÓN VENCIDA

      if (error.response?.status === 401) {

        await eliminarToken();

        if (!solicitudVigente()) {
          return false;
        }

        setRecomendacionesVoluntario([]);

        setCurrentScreen('A01');

        showAlert(
          'error',
          'Sesión finalizada',
          'Tu sesión venció. Iniciá sesión nuevamente.'
        );

        return false;

      }

      console.warn(
        'ERROR AL CARGAR RECOMENDACIONES:',
        error.response?.status || error.message
      );

      setErrorRecomendaciones(
        'No pudimos obtener tus recomendaciones. Intentá nuevamente.'
      );

      return false;

    }

    finally {

      if (solicitudVigente()) {

        setRecomendacionesCargadas(true);

        setLoadingRecomendaciones(false);

      }

    }

  };
    // ======================================================
// CARGAR INTERESES DEL VOLUNTARIO
// ACTIVIDAD 3.1.2
// MEJORAS UI/UX - ACTIVIDAD 2.10
// ======================================================

const cargarInteresesVoluntario = async () => {

  const versionSesion = versionSesionRef.current;
  const sesionVigente = () => versionSesion === versionSesionRef.current;
  let token = null;
  setLoadingInteresesVoluntario(true);
  setErrorInteresesVoluntario(null);

  try {

    token = await obtenerToken();

    if (!sesionVigente()) {
      return false;
    }

    if (!token) {

      setInteresesVoluntario([]);

      setCurrentScreen('A01');

      showAlert(
        'error',
        'Sesión finalizada',
        'Tu sesión no es válida. Iniciá sesión nuevamente.'
      );

      return false;

    }


    // ==================================================
    // 2. CONSULTAR INTERESES
    // ==================================================

    const data =
      await obtenerInteresesVoluntario(token);


    // ==================================================
    // 3. VALIDAR RESPUESTA
    // ==================================================

    const tokenActual = await obtenerToken();
    if (!sesionVigente() || tokenActual !== token) return false;

    if (!Array.isArray(data?.intereses)) {

      throw new Error(
        'La respuesta de intereses no es válida.'
      );

    }


    // ==================================================
    // 4. ACTUALIZAR ESTADO LOCAL
    // ==================================================

    setInteresesVoluntario(
      data.intereses
    );
    setInteresesVoluntarioCargados(true);

    return true;

  }

  catch (error) {
    if (!sesionVigente()) return false;
    if (token) {
      const tokenActual = await obtenerToken();
      if (!sesionVigente() || tokenActual !== token) return false;
    }

    // ==================================================
    // 5. SESIÓN VENCIDA
    // ==================================================

    if (error.response?.status === 401) {

      await eliminarToken();
      if (!sesionVigente()) return false;

      setInteresesVoluntario([]);

      setCurrentScreen('A01');

      showAlert(
        'error',
        'Sesión finalizada',
        'Tu sesión venció. Iniciá sesión nuevamente.'
      );

      return false;

    }


    // ==================================================
    // 6. OTROS ERRORES
    // ==================================================

    console.warn(
      'ERROR AL CARGAR INTERESES:',
      error.response?.status || error.message
    );

// Conservamos los últimos intereses disponibles.

setErrorInteresesVoluntario(
  'No pudimos cargar tus intereses. Verificá tu conexión e intentá nuevamente.'
);

return false;

  }

  finally {

    if (sesionVigente()) setLoadingInteresesVoluntario(false);

  }

};

 // ======================================================
// ACTUALIZAR INTERESES DEL VOLUNTARIO
// ACTIVIDAD 3.1.2
// MEJORAS UI/UX - ACTIVIDAD 2.10
// ======================================================

const guardarInteresesVoluntario = async (
  idsIntereses
) => {

  if (
    loadingInteresesVoluntario ||
    !Array.isArray(idsIntereses)
  ) {

    return false;

  }

  setLoadingInteresesVoluntario(true);

  try {

    // ==================================================
    // 1. VALIDAR SESIÓN
    // ==================================================

    const token = await obtenerToken();

    if (!token) {

      await eliminarToken();

      setInteresesVoluntario([]);

      setCurrentScreen('A01');

      showAlert(
        'error',
        'Sesión finalizada',
        'Tu sesión no es válida. Iniciá sesión nuevamente.'
      );

      return false;

    }


    // ==================================================
    // 2. ACTUALIZAR PREFERENCIAS
    // ==================================================

    const data =
      await actualizarInteresesVoluntario(
        token,
        idsIntereses
      );


    // ==================================================
    // 3. VALIDAR RESPUESTA
    // ==================================================

    if (!Array.isArray(data?.intereses)) {

      throw new Error(
        'La respuesta de actualización no es válida.'
      );

    }


    // ==================================================
    // 4. ACTUALIZAR ESTADO LOCAL
    // ==================================================

    setInteresesVoluntario(
      data.intereses
    );
    setInteresesVoluntarioCargados(true);

setErrorInteresesVoluntario(null);


    // ==================================================
    // 5. RECALCULAR RECOMENDACIONES
    // ==================================================

    await cargarRecomendacionesVoluntario(
      ubicacionRecomendaciones
    );


    // ==================================================
    // 6. CONFIRMAR SESIÓN VIGENTE
    // ==================================================

    const tokenActual =
      await obtenerToken();

    if (tokenActual !== token) {

      return false;

    }


    // ==================================================
    // 7. CONFIRMAR ACTUALIZACIÓN
    // ==================================================

    showAlert(
      'success',
      'Intereses actualizados',
      'Tus preferencias se guardaron correctamente.'
    );

    return true;

  }

  catch (error) {

    // ==================================================
    // 8. SESIÓN VENCIDA
    // ==================================================

    if (error.response?.status === 401) {

      await eliminarToken();

      setInteresesVoluntario([]);

      setCurrentScreen('A01');

      showAlert(
        'error',
        'Sesión finalizada',
        'Tu sesión venció. Iniciá sesión nuevamente.'
      );

      return false;

    }


    // ==================================================
    // 9. TRATAMIENTO DE ERRORES
    // ==================================================

    console.warn(
      'ERROR AL ACTUALIZAR INTERESES:',
      error.response?.status || error.message
    );

    showAlert(
      'error',
      'No se pudieron confirmar los intereses',
      error.response?.data?.mensaje ||
      error.response?.data?.error ||
      'Verificá tu conexión e intentá nuevamente.'
    );

    return false;

  }

  finally {

    setLoadingInteresesVoluntario(false);

  }

};
  // ======================================================
  // USAR UBICACIÓN PARA RECOMENDACIONES
  // ======================================================

  const usarUbicacionRecomendaciones =
  async () => {

    if (solicitudUbicacionEnCurso.current) {
      return;
    }

    solicitudUbicacionEnCurso.current = true;

    setObteniendoUbicacionRecomendaciones(true);

    try {

      // 1. SOLICITAR PERMISO

      const permiso =
        await Location
          .requestForegroundPermissionsAsync();

      if (permiso.status !== 'granted') {

       showAlert(
      'warning',
      'Permiso de ubicación',
      'No fue posible acceder a tu ubicación actual. Verificá los permisos de la aplicación. Podés seguir recibiendo recomendaciones según tus intereses e historial.'
    );

        return;

      }

      // 2. VERIFICAR SERVICIOS DE UBICACIÓN

      const serviciosActivos =
        await Location
          .hasServicesEnabledAsync();

      if (!serviciosActivos) {

        showAlert(
        'warning',
        'Ubicación desactivada',
        'Activá la ubicación desde la configuración del celular e intentá nuevamente.'
      );

        return;

      }

      // 3. OBTENER COORDENADAS

      const posicion =
        await Location.getCurrentPositionAsync({

          accuracy:
            Location.Accuracy.Balanced

        });

      const ubicacion = {

        latitud:
          posicion.coords.latitude,

        longitud:
          posicion.coords.longitude,

        radioKm: 25,

      };

      // 4. ACTUALIZAR UBICACIÓN

      setUbicacionRecomendaciones(
        ubicacion
      );

      // 5. CONSULTAR NUEVAS RECOMENDACIONES

      await cargarRecomendacionesVoluntario(
        ubicacion
      );

    }

    catch (error) {

      console.warn(
        'ERROR AL OBTENER UBICACIÓN:',
        error.message
      );

      showAlert(
        'warning',
        'Ubicación no disponible',
        'No se pudo obtener tu ubicación actual. Verificá que esté activada en tu celular e intentá nuevamente.'
      );

    }

    finally {

      solicitudUbicacionEnCurso.current = false;

      setObteniendoUbicacionRecomendaciones(false);

    }

  };
  // ======================================================
// OPORTUNIDADES VOLUNTARIO
// ======================================================

const cargarOportunidadesVoluntario =
  async (filtros = {}) => {

    const idSolicitud =
      ++solicitudBusquedaVoluntario.current;

    const versionLectura = versionSesionRef.current;
    setConsultaBusquedaActiva(readKey(versionLectura, filtros));
    setLoadingBusquedaVoluntario(true);

    setErrorBusquedaVoluntario(null);

    try {

      const token = await obtenerToken();

      if (
        idSolicitud !==
        solicitudBusquedaVoluntario.current
      ) {
        return false;
      }

      // ==================================================
      // VALIDAR SESIÓN
      // ==================================================

      if (!token) {

        await eliminarToken();

        setOportunidadesVoluntario([]);

        setCurrentScreen('A01');

        showAlert(
          'error',
          'Sesión finalizada',
          'Tu sesión no es válida. Iniciá sesión nuevamente.'
        );

        return false;

      }

      // ==================================================
      // CONSULTAR OPORTUNIDADES
      // ==================================================

      const data =
        await obtenerOportunidadesVoluntario(
          token,
          filtros
        );

      // Ignorar respuestas de consultas anteriores.

      if (
        idSolicitud !==
        solicitudBusquedaVoluntario.current
      ) {
        return false;
      }

      // ==================================================
      // VALIDAR RESPUESTA
      // ==================================================

      if (!Array.isArray(data?.oportunidades)) {

        throw new Error(
          'La respuesta de oportunidades no es válida.'
        );

      }

      // ==================================================
      // GUARDAR RESULTADOS
      // ==================================================

      setOportunidadesVoluntario(previous => shareJsonRead(previous, data.oportunidades));
      confirmarLectura('cargarOportunidadesVoluntario', versionLectura, filtros);

      return true;

    }

    catch (error) {

      if (
        idSolicitud !==
        solicitudBusquedaVoluntario.current
      ) {
        return false;
      }

      // ==================================================
      // SESIÓN VENCIDA
      // ==================================================

      if (error.response?.status === 401) {

        await eliminarToken();

        setOportunidadesVoluntario([]);

        setCurrentScreen('A01');

        showAlert(
          'error',
          'Sesión finalizada',
          'Tu sesión venció. Iniciá sesión nuevamente.'
        );

        return false;

      }

      // ==================================================
      // ERROR DE BÚSQUEDA
      // ==================================================

      console.warn(
        'ERROR AL BUSCAR OPORTUNIDADES:',
        error.response?.status || error.message
      );

      setErrorBusquedaVoluntario(
        'No pudimos cargar las oportunidades. Verificá tu conexión e intentá nuevamente.'
      );

      return false;

    }

    finally {

      if (
        idSolicitud ===
        solicitudBusquedaVoluntario.current
      ) {

        setLoadingBusquedaVoluntario(false);

      }

    }

  };

    // ======================================================
// BÚSQUEDA RÁPIDA POR CATEGORÍA
// MEJORAS UI/UX - ACTIVIDAD 1.1
// ======================================================

const buscarOportunidadesPorCategoria = async (
  idTipoActividad
) => {

  // Validar que la categoría exista en el catálogo.

  const categoria = tiposActividad.find(

    (tipo) =>

      String(tipo.id_tipo_actividad) ===
      String(idTipoActividad)

  );

  if (!categoria) {

    showAlert(
      'error',
      'Categoría no disponible',
      'No se pudo identificar el tipo de actividad seleccionado.'
    );

    return;

  }

  // Construir una nueva búsqueda temática.

  const nuevosFiltros = {

    tipoActividad: categoria.id_tipo_actividad,

  };

  // Guardar el filtro seleccionado.

  setFiltrosVoluntario(nuevosFiltros);
  setVersionVistaMapaVoluntario(
  version => version + 1
);

  // Restablecer los filtros geográficos anteriores.

  setEstadoUbicacionVoluntario({

    modoUbicacion: null,

    ubicacionActual: null,

    ubicacionManualSeleccionada: null,

    direccionActual: '',

    textoUbicacion: '',

    radioBusquedaKm: '',

  });

  // Abrir la modalidad de oportunidades.

  setModoBusquedaVoluntario(
    'OPORTUNIDADES'
  );

  // Preparar el desplazamiento de la nueva búsqueda.

  setScrollYVoluntario(0);

  // Evitar mostrar temporalmente resultados anteriores.

  setOportunidadesVoluntario([]);



  // Navegar hacia la búsqueda.

  setCurrentScreen(
    'VOLUNTARIO_HOME'
  );

  requestAnimationFrame(() => {

    scrollRef.current?.scrollTo({

      y: 0,

      animated: false,

    });

  });

  // Recuperar las oportunidades correspondientes.

  await cargarOportunidadesVoluntario(
    nuevosFiltros
  );

};
// ======================================================
// LIMPIAR CONTEXTO DE VISUALIZACIÓN AL FINALIZAR SESIÓN
// ======================================================
useEffect(() => {

  if (currentScreen === 'A01') {
    setLecturasConfirmadas({});
    setConsultaBusquedaActiva(null);
    setConsultaDonacionActiva(null);
    setConsultaDonacionesRecibidasActiva(null);
    solicitudOportunidadesOrgRef.current += 1;
    solicitudDonacionesRecibidasRef.current += 1;
    solicitudEstadisticasOrgRef.current += 1;
    solicitudPerfilPublicoOrgRef.current += 1;
    solicitudDatosOrgRef.current += 1;
    setLoadingDatosOrganizacion(false);
    setLoadingPerfilPublicoOrganizacion(false);
    setOportunidades([]);
    setDonacionesRecibidas([]);
    setEstadoFiltroDonacionesRecibidas('TODAS');
    setDatosOrganizacion(null);
    setPerfilPublicoOrganizacion(null);
    setLoadingConsultaOportunidadesOrg(false);
    setLoadingDonacionesRecibidas(false);
    setEstadisticasOrganizacion(null);
    setLoadingEstadisticasOrganizacion(false);

// ======================================================
// INVALIDAR SESIÓN Y LIMPIAR CONTEXTO ADMINISTRATIVO
// MEJORAS UI/UX - ACTIVIDAD 4.12
// ======================================================

sesionAdminActivaRef.current = false;
versionSesionRef.current += 1;

limpiarContextoAdmin();
setLoadingInteresesVoluntario(false);

    // ======================================================
// LIMPIAR BÚSQUEDA DE ORGANIZACIONES
// MEJORAS UI/UX - ACTIVIDAD 2.1
// ======================================================
// ======================================================
// LIMPIAR CONTEXTO DE MIS DONACIONES
// ======================================================
setErrorNotificaciones(null);

setHayMasNotificaciones(false);

setCargandoMasNotificaciones(false);

offsetNotificacionesRef.current = 0;

consultaNotificacionesRef.current += 1;

consultaContadorNotificacionesRef.current += 1;

operacionNotificacionesRef.current = null;
solicitudMisDonaciones.current += 1;

ultimoFiltroDonacionesCargado.current =
  undefined;

setDonacionesVoluntario([]);

setErrorMisDonaciones(null);

setMisDonacionesCargadas(false);

setLoadingMisDonaciones(false);

setFiltroEstadoDonaciones(null);

setScrollYMisDonaciones(0);

setPestanaDetalleOrganizacion(
  'INFORMACION'
);
invalidarAperturaOrganizacionPublica();


setScrollYOrganizacionesPublicas(0);

memoriaScrollDetalleOrganizacion.current = 0;
solicitudOrganizacionesPublicas.current += 1;

claveResultadosOrganizaciones.current = null;

setOrganizacionesPublicas([]);

setFiltrosOrganizacionesPublicas({});

setLoadingOrganizacionesPublicas(false);

setErrorOrganizacionesPublicas(null);

setModoBusquedaVoluntario('OPORTUNIDADES');
// ======================================================
// LIMPIAR CONSULTAS DE ORGANIZACIONES PARA DONACIÓN
// MEJORAS UI/UX - ACTIVIDAD 2.3
// ======================================================

solicitudOrganizacionesDonacion.current += 1;

setOrganizacionesDonacion([]);

setOrganizacionesDonacionCargadas(false);

setErrorOrganizacionesDonacion(null);

setLoadingDonacion(false);

setFiltrosDonacion({});

setScrollYDonacion(0);

invalidarAperturaOrganizacionDonacion();
// Limpiar preparación de donaciones.

invalidarPreparacionDonacion();

origenFormularioDonacion.current =
  'DETALLE_ORGANIZACION_DONACION';

setCategoriasDonacion([]);

setEstadoUbicacionDonacion({

  modoUbicacion: null,

  ubicacionActual: null,

  ubicacionManualSeleccionada: null,

  direccionActual: '',

  textoUbicacion: '',

  radioBusquedaKm: '',

});

    // ======================================================
// INVALIDAR CONSULTAS DEL VOLUNTARIO AL FINALIZAR SESIÓN
// ======================================================

solicitudInicioVoluntario.current += 1;

solicitudRecomendacionesVoluntario.current += 1;

solicitudBusquedaVoluntario.current += 1;
// ======================================================
// LIMPIAR CONTEXTO DEL PERFIL INSTITUCIONAL
// ======================================================

solicitudOportunidadesOrganizacionPublica.current += 1;

setOportunidadesOrganizacionPublica([]);

setLoadingOportunidadesOrganizacionPublica(false);

setErrorOportunidadesOrganizacionPublica(null);

setOrganizacionPublicaSeleccionada(null);

// Limpiar resultados de la sesión anterior.

setOportunidadesInicioVoluntario([]);

setOportunidadesVoluntario([]);

setRecomendacionesVoluntario([]);

// Restablecer estados de carga y error.

setLoadingInicioVoluntario(true);

setErrorInicioVoluntario(null);

setLoadingBusquedaVoluntario(true);

setErrorBusquedaVoluntario(null);

setLoadingRecomendaciones(false);

setRecomendacionesCargadas(false);

setErrorRecomendaciones(null);

setUbicacionRecomendaciones(null);

    setModoVisualizacionVoluntario('MAPA');

    setVersionVistaMapaVoluntario(
      version => version + 1
    );

    limpiarConsultaDetalleVoluntario();
    accionInscripcionEnCurso.current = null;

    setAccionInscripcion(null);


    // ==================================================
    // LIMPIAR CONTEXTO DE INSCRIPCIONES
    // ==================================================

    solicitudMisInscripciones.current += 1;

    setInscripcionesVoluntario([]);

    setInscripcionesRecientes([]);

    setLoadingMisInscripciones(true);

    setMisInscripcionesCargadas(false);

    setErrorMisInscripciones(null);

    setFiltroEstadoInscripciones('TODAS');

  }

}, [currentScreen]);

    // ======================================================
    // ORGANIZACIONES PÚBLICAS
    // ======================================================

    // ======================================================
// ORGANIZACIONES PÚBLICAS
// MEJORAS UI/UX - ACTIVIDAD 2.1
// ======================================================

const cargarOrganizacionesPublicas =
  async (filtros = {}) => {

    // ==================================================
    // IDENTIFICAR SOLICITUD
    // ==================================================

    const idSolicitud =
  ++solicitudOrganizacionesPublicas.current;


const versionSesion =
  versionSesionRef.current;


const solicitudVigente = () =>

  idSolicitud ===
    solicitudOrganizacionesPublicas.current &&

  versionSesion ===
    versionSesionRef.current;

    // ==================================================
    // IDENTIFICAR FILTROS DE LA CONSULTA
    // ==================================================

    const claveFiltros = JSON.stringify({

      nombre:
        filtros.nombre?.trim() || '',

      ubicacion:
        filtros.ubicacion?.trim() || '',

      idTipoActividad:
        filtros.idTipoActividad == null
          ? null
          : String(filtros.idTipoActividad),

    });


    const mismosFiltros =

      claveResultadosOrganizaciones.current ===
        claveFiltros;


    // ==================================================
    // PREPARAR BÚSQUEDA
    // ==================================================

    setLoadingOrganizacionesPublicas(true);

    setErrorOrganizacionesPublicas(null);


    // Si cambiaron los filtros, no mostrar resultados
    // pertenecientes a una búsqueda anterior.

    if (!mismosFiltros) {

      setOrganizacionesPublicas([]);

      claveResultadosOrganizaciones.current = null;

    }


let token = null;


try {

  // ================================================
  // RECUPERAR SESIÓN
  // ================================================

  token = await obtenerToken();


  if (!solicitudVigente()) {

    return false;

  }


  if (!token) {

    setOrganizacionesPublicas([]);

    claveResultadosOrganizaciones.current = null;

    setCurrentScreen('A01');


    showAlert(

      'error',

      'Sesión finalizada',

      'Tu sesión no es válida. Iniciá sesión nuevamente.'

    );


    return false;

  }


  // ================================================
  // CONSULTAR ORGANIZACIONES INSTITUCIONALES
  // ================================================

  const organizaciones =
    await listarOrganizacionesInstitucionales(

      token,

      filtros

    );


  if (!solicitudVigente()) {

    return false;

  }


  // ================================================
  // COMPROBAR SESIÓN VIGENTE
  // ================================================

  const tokenActual =
    await obtenerToken();


  if (

    !solicitudVigente() ||

    tokenActual !== token

  ) {

    return false;

  }

      // ================================================
      // VALIDAR RESPUESTA
      // ================================================

      if (!Array.isArray(organizaciones)) {

        throw new Error(
          'La respuesta de organizaciones no es válida.'
        );

      }


      // ================================================
      // GUARDAR RESULTADOS
      // ================================================

      claveResultadosOrganizaciones.current =
        claveFiltros;

      setOrganizacionesPublicas(previous => shareJsonRead(previous, organizaciones));

      return true;

    }

   catch (error) {

  if (!solicitudVigente()) {

    return false;

  }


  if (token) {

    const tokenActual =
      await obtenerToken();


    if (

      !solicitudVigente() ||

      tokenActual !== token

    ) {

      return false;

    }

  }


  // ================================================
  // SESIÓN VENCIDA
  // ================================================

  if (error.response?.status === 401) {

    await eliminarToken();


    if (!solicitudVigente()) {

      return false;

    }


    setOrganizacionesPublicas([]);

    claveResultadosOrganizaciones.current = null;

    setCurrentScreen('A01');


    showAlert(

      'error',

      'Sesión finalizada',

      'Tu sesión venció. Iniciá sesión nuevamente.'

    );


    return false;

  }


  // ================================================
  // ACCESO NO AUTORIZADO
  // ================================================

  if (error.response?.status === 403) {

    setOrganizacionesPublicas([]);

    claveResultadosOrganizaciones.current = null;


    setErrorOrganizacionesPublicas(

      'Tu cuenta no tiene permisos para consultar las organizaciones.'

    );


    return false;

  }


  console.warn(

        'ERROR AL BUSCAR ORGANIZACIONES:',

        error.response?.status ||
          error.message

      );


      // ================================================
      // ERROR CONTEXTUAL
      // ================================================

      setErrorOrganizacionesPublicas(

        'No pudimos cargar las organizaciones. Verificá tu conexión e intentá nuevamente.'

      );

      return false;

    }

    finally {

      if (solicitudVigente()) {

        setLoadingOrganizacionesPublicas(false);

      }

    }

  };

   // ======================================================
// CARGAR OPORTUNIDADES DEL PERFIL INSTITUCIONAL
// MEJORAS UI/UX - ACTIVIDAD 1.13
// ======================================================

const cargarOportunidadesOrganizacionPublica =
  async (idOrganizacion) => {

    if (!idOrganizacion) {
      return false;
    }

    const idSolicitud =
      ++solicitudOportunidadesOrganizacionPublica.current;

    const solicitudVigente = () =>
      idSolicitud ===
        solicitudOportunidadesOrganizacionPublica.current;

    setLoadingOportunidadesOrganizacionPublica(true);

    setErrorOportunidadesOrganizacionPublica(null);

    let token = null;

    try {

      // RECUPERAR SESIÓN

      token = await obtenerToken();

      if (!solicitudVigente()) {
        return false;
      }

      if (!token) {

        setCurrentScreen('A01');

        showAlert(
          'error',
          'Sesión finalizada',
          'Tu sesión no es válida. Iniciá sesión nuevamente.'
        );

        return false;

      }

      // CONSULTAR OPORTUNIDADES AUTENTICADAS

      const data =
        await obtenerOportunidadesVoluntario(
          token,
          {
            idOrganizacion,
          }
        );

      if (!solicitudVigente()) {
        return false;
      }

      const tokenActual = await obtenerToken();

      if (
        !solicitudVigente() ||
        tokenActual !== token
      ) {
        return false;
      }

      // VALIDAR RESPUESTA

      if (!Array.isArray(data?.oportunidades)) {

        throw new Error(
          'La respuesta de oportunidades no es válida.'
        );

      }

      // GUARDAR RESULTADOS

      setOportunidadesOrganizacionPublica(
        data.oportunidades
      );

      return true;

    }

    catch (error) {

      if (!solicitudVigente()) {
        return false;
      }

      if (token) {

        const tokenActual = await obtenerToken();

        if (
          !solicitudVigente() ||
          tokenActual !== token
        ) {
          return false;
        }

      }

      if (error.response?.status === 401) {

        await eliminarToken();

        if (!solicitudVigente()) {
          return false;
        }

        setOportunidadesOrganizacionPublica([]);

        setCurrentScreen('A01');

        showAlert(
          'error',
          'Sesión finalizada',
          'Tu sesión venció. Iniciá sesión nuevamente.'
        );

        return false;

      }

      console.warn(
        'ERROR AL CARGAR OPORTUNIDADES DE LA ORGANIZACIÓN:',
        error.response?.status || error.message
      );

      setErrorOportunidadesOrganizacionPublica(
        'No pudimos cargar las oportunidades de esta organización. Intentá nuevamente.'
      );

      return false;

    }

    finally {

      if (solicitudVigente()) {

        setLoadingOportunidadesOrganizacionPublica(false);

      }

    }

  };

  // ======================================================
// INVALIDAR APERTURA DE FICHA INSTITUCIONAL
// ======================================================

const invalidarAperturaOrganizacionPublica = () => {

  // Invalidar la consulta institucional.

  solicitudDetalleOrganizacionPublica.current += 1;

  aperturaOrganizacionEnCurso.current = null;

  setLoadingDetalleOrganizacionPublica(false);

  setErrorDetalleOrganizacionPublica(null);


  // Invalidar las oportunidades pendientes de la ficha.

  solicitudOportunidadesOrganizacionPublica.current += 1;

  setLoadingOportunidadesOrganizacionPublica(false);

};

// ======================================================
// PROTEGER APERTURAS INSTITUCIONALES PENDIENTES
// ======================================================

useEffect(() => {

  const enBusquedaOrganizaciones =

    currentScreen === 'VOLUNTARIO_HOME' &&

    modoBusquedaVoluntario === 'ORGANIZACIONES';


  const enFichaInstitucional =

    currentScreen ===
      'ORGANIZACION_PUBLICA_DETALLE';


  if (

    !enBusquedaOrganizaciones &&

    !enFichaInstitucional &&

    aperturaOrganizacionEnCurso.current !== null

  ) {

    invalidarAperturaOrganizacionPublica();

  }

}, [

  currentScreen,

  modoBusquedaVoluntario,

]);

// ======================================================
// DETALLE INSTITUCIONAL DE ORGANIZACIÓN
// MEJORAS UI/UX - ACTIVIDAD 2.1
// ======================================================

const cargarDetalleOrganizacionPublica =
  async (idOrganizacion) => {

    // ==================================================
    // VALIDAR SOLICITUD
    // ==================================================

    if (!idOrganizacion) {

      return false;

    }


    if (aperturaOrganizacionEnCurso.current !== null) {

      return false;

    }


    // ==================================================
    // IDENTIFICAR SOLICITUD
    // ==================================================

    const idSolicitud =
      ++solicitudDetalleOrganizacionPublica.current;


    aperturaOrganizacionEnCurso.current =
      idSolicitud;


    const versionSesion =
  versionSesionRef.current;


const solicitudVigente = () =>

  idSolicitud ===
    solicitudDetalleOrganizacionPublica.current &&

  versionSesion ===
    versionSesionRef.current;


    // ==================================================
    // PREPARAR ESTADO DEL DETALLE
    // ==================================================

    setIdOrganizacionPublicaSolicitada(
      idOrganizacion
    );

    setOrganizacionPublicaSeleccionada(null);

    setErrorDetalleOrganizacionPublica(null);

    setLoadingDetalleOrganizacionPublica(true);

    memoriaScrollDetalleOrganizacion.current = 0;
    setPestanaDetalleOrganizacion(
  'INFORMACION'
);


    // ==================================================
    // LIMPIAR OPORTUNIDADES ANTERIORES
    // ==================================================

    solicitudOportunidadesOrganizacionPublica.current += 1;

    setOportunidadesOrganizacionPublica([]);

    setErrorOportunidadesOrganizacionPublica(null);

    setLoadingOportunidadesOrganizacionPublica(true);


    // ======================================================
// NAVEGACIÓN INMEDIATA
// ======================================================

if (
  currentScreen !==
    'ORGANIZACION_PUBLICA_DETALLE'
) {

  setCurrentScreen(
    'ORGANIZACION_PUBLICA_DETALLE'
  );

}

    // ==================================================
    // CONSULTAR INFORMACIÓN INSTITUCIONAL
    // ==================================================

  let token = null;


try {

  // ================================================
  // RECUPERAR SESIÓN
  // ================================================

  token = await obtenerToken();


  if (!solicitudVigente()) {

    return false;

  }


  if (!token) {

    setOrganizacionPublicaSeleccionada(null);

    setLoadingOportunidadesOrganizacionPublica(false);

    setCurrentScreen('A01');


    showAlert(

      'error',

      'Sesión finalizada',

      'Tu sesión no es válida. Iniciá sesión nuevamente.'

    );


    return false;

  }


  // ================================================
  // CONSULTAR FICHA INSTITUCIONAL AUTENTICADA
  // ================================================

  const organizacion =
    await obtenerFichaInstitucionalOrganizacion(

      token,

      idOrganizacion

    );


  if (!solicitudVigente()) {

    return false;

  }


  // ================================================
  // VERIFICAR SESIÓN VIGENTE
  // ================================================

  const tokenActual =
    await obtenerToken();


  if (

    !solicitudVigente() ||

    tokenActual !== token

  ) {

    return false;

  }


      // ================================================
      // VALIDAR RESPUESTA
      // ================================================

      if (

        !organizacion?.id_organizacion ||

        String(organizacion.id_organizacion) !==
          String(idOrganizacion)

      ) {

        throw new Error(

          'La información institucional recibida no es válida.'

        );

      }


      // ================================================
      // MOSTRAR FICHA INSTITUCIONAL
      // ================================================

      setOrganizacionPublicaSeleccionada(
        organizacion
      );

      setLoadingDetalleOrganizacionPublica(false);


      // Liberar la apertura de la ficha.

      aperturaOrganizacionEnCurso.current = null;


      // ================================================
      // CONSULTAR OPORTUNIDADES INDEPENDIENTEMENTE
      // ================================================

      await cargarOportunidadesOrganizacionPublica(
        idOrganizacion
      );


      return solicitudVigente();

    }

   catch (error) {

  if (!solicitudVigente()) {

    return false;

  }


  if (token) {

    const tokenActual =
      await obtenerToken();


    if (

      !solicitudVigente() ||

      tokenActual !== token

    ) {

      return false;

    }

  }


  setLoadingOportunidadesOrganizacionPublica(false);


  const status =
    error.response?.status;


  // ================================================
  // SESIÓN VENCIDA
  // ================================================

  if (status === 401) {

    await eliminarToken();


    if (!solicitudVigente()) {

      return false;

    }


    setOrganizacionPublicaSeleccionada(null);

    setOportunidadesOrganizacionPublica([]);

    setCurrentScreen('A01');


    showAlert(

      'error',

      'Sesión finalizada',

      'Tu sesión venció. Iniciá sesión nuevamente.'

    );


    return false;

  }


      // ================================================
      // ORGANIZACIÓN NO DISPONIBLE
      // ================================================

      if (
        status === 404 ||
        status === 410 ||
        status === 403
      ) {

        setErrorDetalleOrganizacionPublica({

          titulo:
            'Organización no disponible',

          mensaje:
            'Esta organización ya no se encuentra disponible para consultar.',

          reintentable: false,

        });

        return false;

      }


      // ================================================
      // ERROR DE CONSULTA
      // ================================================

      console.warn(

        'ERROR AL CARGAR FICHA INSTITUCIONAL:',

        status || error.message

      );


      setErrorDetalleOrganizacionPublica({

        titulo:
          'No pudimos cargar la organización',

        mensaje:
          'Verificá tu conexión e intentá nuevamente.',

        reintentable: true,

      });


      return false;

    }

    finally {

      if (solicitudVigente()) {

        aperturaOrganizacionEnCurso.current = null;

        setLoadingDetalleOrganizacionPublica(false);

      }

    }

  };


  // ======================================================
// DETALLE VOLUNTARIO
// ======================================================

const cargarDetalleOportunidadVoluntario =
  async (idOportunidad) => {

    if (!idOportunidad) {

      return false;

    }


    // ==================================================
    // IDENTIFICAR LA SOLICITUD
    // ==================================================

    const idSolicitud =
      ++solicitudDetalleVoluntario.current;


    // ==================================================
    // PREPARAR EL DETALLE
    // ==================================================

    setIdDetalleSolicitado(idOportunidad);

    setOportunidadSeleccionada(null);

    setErrorDetalle(null);

    setLoadingDetalle(true);

    setCurrentScreen('OPORTUNIDAD_DETALLE');


    try {

      // ================================================
      // RECUPERAR TOKEN
      // ================================================

      const token =
        await obtenerToken();

      if (
        idSolicitud !==
        solicitudDetalleVoluntario.current
      ) {

        return false;

      }


      if (!token) {

        await eliminarToken();

        setOportunidadSeleccionada(null);

        setCurrentScreen('A01');

        showAlert(

          'error',

          'Sesión finalizada',

          'Tu sesión no es válida. Iniciá sesión nuevamente.'

        );

        return false;

      }


      // ================================================
      // CONSULTAR OPORTUNIDAD
      // ================================================

      const data =
        await obtenerDetalleOportunidadVoluntario(

          token,

          idOportunidad

        );


      // Ignorar respuestas de consultas invalidadas.

      if (
        idSolicitud !==
        solicitudDetalleVoluntario.current
      ) {

        return false;

      }


      // ================================================
      // VALIDAR RESPUESTA
      // ================================================

      if (!data?.oportunidad?.id_oportunidad) {

        setErrorDetalle({

          titulo: 'Información no disponible',

          mensaje:
            'No pudimos obtener los datos de esta oportunidad.',

          reintentable: true,

        });

        return false;

      }


      // ================================================
      // GUARDAR INFORMACIÓN
      // ================================================

      setOportunidadSeleccionada(
        data.oportunidad
      );

      return true;

    }

    catch (error) {

      if (
        idSolicitud !==
        solicitudDetalleVoluntario.current
      ) {

        return false;

      }


      const status =
        error.response?.status;


      // ================================================
      // SESIÓN VENCIDA
      // ================================================

      if (status === 401) {

        await eliminarToken();

        setOportunidadSeleccionada(null);

        setCurrentScreen('A01');

        showAlert(

          'error',

          'Sesión finalizada',

          'Tu sesión venció. Iniciá sesión nuevamente.'

        );

        return false;

      }


      // ================================================
      // OPORTUNIDAD NO DISPONIBLE
      // ================================================

      if (status === 404 || status === 410) {

        setErrorDetalle({

          titulo: 'Oportunidad no disponible',

          mensaje:
            'Esta oportunidad ya no se encuentra disponible.',

          reintentable: false,

        });

        return false;

      }


      // ================================================
      // ACCESO NO PERMITIDO
      // ================================================

      if (status === 403) {

        setErrorDetalle({

          titulo: 'Acceso no permitido',

          mensaje:
            'No podés consultar esta oportunidad.',

          reintentable: false,

        });

        return false;

      }


      // ================================================
      // OTROS ERRORES
      // ================================================

      setErrorDetalle({

        titulo: 'No pudimos cargar la oportunidad',

        mensaje:

          error.response?.data?.error ||

          error.response?.data?.mensaje ||

          'Verificá tu conexión e intentá nuevamente.',

        reintentable: true,

      });

      return false;

    }

    finally {

      if (
        idSolicitud ===
        solicitudDetalleVoluntario.current
      ) {

        setLoadingDetalle(false);

      }

    }

  };

  // ======================================================
// INVALIDAR CONSULTAS DEL DETALLE
// ======================================================

const limpiarConsultaDetalleVoluntario = () => {

  solicitudDetalleVoluntario.current += 1;

  setLoadingDetalle(false);

  setErrorDetalle(null);

  setIdDetalleSolicitado(null);

  setOportunidadSeleccionada(null);

};


    // ======================================================
// ELIMINAR LÓGICAMENTE OPORTUNIDAD - ORGANIZACIÓN
// ======================================================

const handleEliminarOportunidad = async (
  idOportunidad
) => {

  setLoading(true);

  try {

    const token =
      await obtenerToken();

    if (!token) {

      await eliminarToken();

      setOportunidades([]);

      setCurrentScreen(
        'A01'
      );

      showAlert(
        'error',
        'Sesión finalizada',
        'Tu sesión no es válida. Iniciá sesión nuevamente.'
      );

      return;
    }


    await eliminarOportunidad(
      token,
      idOportunidad
    );


    showAlert(
      'success',
      'Oportunidad eliminada',
      'La oportunidad fue quitada de tu listado correctamente.'
    );


    await cargarOportunidades();

  }
  catch (error) {

    if (
      error.response?.status === 401
    ) {

      await eliminarToken();

      setOportunidades([]);

      setCurrentScreen(
        'A01'
      );

      showAlert(
        'error',
        'Sesión finalizada',
        'Tu sesión venció. Iniciá sesión nuevamente.'
      );

      return;
    }


    showAlert(
      'error',
      'No se pudo eliminar',
      error.response?.data?.error ||
      'Ocurrió un error al eliminar la oportunidad.'
    );

  }
  finally {

    setLoading(false);

  }

};


  // ======================================================
  // BUSCAR UBICACIONES
  // ======================================================

  const buscarUbicaciones =
    async (
      texto
    ) => {

      try {

        const token =
          await obtenerToken();


        if (!token) {

          await eliminarToken();


          setCurrentScreen(
            'A01'
          );


          showAlert(

            'error',

            'Sesión finalizada',

            'Tu sesión no es válida. Iniciá sesión nuevamente.'

          );


          return [];

        }


        const data =
          await buscarUbicacionesPorTexto(
            token,
            texto
          );


        const resultados =
          data?.resultados;


        if (
          !Array.isArray(
            resultados
          )
        ) {

          showAlert(

            'error',

            'Error',

            'La respuesta de búsqueda de ubicaciones no es válida.'

          );


          return [];

        }


        return resultados;

      }
      catch (error) {

        if (
          error.response
            ?.status === 401
        ) {

          await eliminarToken();


          setCurrentScreen(
            'A01'
          );


          showAlert(

            'error',

            'Sesión finalizada',

            'Tu sesión venció. Iniciá sesión nuevamente.'

          );


          return [];

        }


        showAlert(

          'error',

          'Error',

          error.response
            ?.data
            ?.error ||

          'No se pudieron buscar ubicaciones.'

        );


        return [];

      }

    };


    // ======================================================
// INSCRIPCIÓN DE VOLUNTARIO
// ======================================================
// ======================================================
// SOLICITAR CONFIRMACIÓN DE INSCRIPCIÓN
// MEJORAS UI/UX - ACTIVIDAD 5.4
// ======================================================

const handleInscribirse = (
  idOportunidad
) => {

  if (

    idOportunidad == null ||

    confirmacionInscripcionRef.current !== null ||

    inscripcionEnCurso.current ||

    accionInscripcionEnCurso.current !== null ||

    loadingCalificacionOrganizacion ||

    logoutVisible ||

    modalVisible

  ) {

    return false;

  }


  // Identificar la oportunidad desde cualquiera
  // de los contextos disponibles.

  const oportunidadesDisponibles = [

    oportunidadSeleccionada,

    ...oportunidadesVoluntario,

    ...oportunidadesOrganizacionPublica,

    ...oportunidadesInicioVoluntario,

    ...recomendacionesVoluntario,

  ];


  const oportunidad =
    oportunidadesDisponibles.find(item =>

      item?.id_oportunidad != null &&

      String(item.id_oportunidad) ===
        String(idOportunidad)

    );


  const titulo =

    typeof oportunidad?.titulo === 'string' &&
    oportunidad.titulo.trim()

      ? oportunidad.titulo.trim()

      : null;


  const confirmacion = {

    idOportunidad,

    titulo,

    pantalla: currentScreen,

    versionSesion: versionSesionRef.current,

  };


  confirmacionInscripcionRef.current =
    confirmacion;

  setConfirmacionInscripcion(
    confirmacion
  );


  return true;

};
// ======================================================
// CANCELAR CONFIRMACIÓN DE INSCRIPCIÓN
// ======================================================

const cancelarConfirmacionInscripcion = () => {

  if (inscripcionEnCurso.current) {

    return false;

  }


  confirmacionInscripcionRef.current = null;

  setConfirmacionInscripcion(null);


  return true;

};
// ======================================================
// CONFIRMAR SOLICITUD DE INSCRIPCIÓN
// ======================================================

const confirmarSolicitudInscripcion = async () => {

  const confirmacion =
    confirmacionInscripcionRef.current;


  if (

    !confirmacion ||

    inscripcionEnCurso.current

  ) {

    return false;

  }


  // Comprobar que la confirmación todavía
  // corresponda a la sesión y pantalla originales.

  if (

    confirmacion.versionSesion !==
      versionSesionRef.current ||

    confirmacion.pantalla !== currentScreen ||

    logoutVisible ||

    modalVisible

  ) {

    cancelarConfirmacionInscripcion();

    return false;

  }


  // Consumir la confirmación inmediatamente
  // para impedir solicitudes duplicadas.

  confirmacionInscripcionRef.current = null;

  setConfirmacionInscripcion(null);


  // Ejecutar el procedimiento existente.

  return await ejecutarInscripcion(
    confirmacion.idOportunidad
  );

};

const ejecutarInscripcion =
  async (
    idOportunidad
  ) => {

     // ======================================================
// EVITAR OPERACIONES SIMULTÁNEAS DE PARTICIPACIÓN
// MEJORAS UI/UX - ACTIVIDAD 1.13
// ======================================================

if (

  idOportunidad == null ||

  inscripcionEnCurso.current ||

  accionInscripcionEnCurso.current !== null ||

  loadingCalificacionOrganizacion

) {

  return false;

}

   inscripcionEnCurso.current = true;

setIdOportunidadInscribiendo(idOportunidad);

setLoadingInscripcion(true);


// Guardar el contexto del detalle al iniciar la operación.

const versionDetalleAlInscribirse =
  solicitudDetalleVoluntario.current;

const inscripcionDesdeDetalle =

  currentScreen === 'OPORTUNIDAD_DETALLE' &&

  String(oportunidadSeleccionada?.id_oportunidad) ===
    String(idOportunidad);


    try {


      const token =
        await obtenerToken();


      if (!token) {

        await eliminarToken();


        setCurrentScreen(
          'A01'
        );


        showAlert(

          'error',

          'Sesión finalizada',

          'Tu sesión no es válida. Iniciá sesión nuevamente.'

        );


        return false;

      }


      const data =
          await inscribirseOportunidad(
            token,
            idOportunidad
          );

          // ======================================================
// REGISTRAR LOCALMENTE LA INSCRIPCIÓN CONFIRMADA
// ======================================================

const tokenVigente = await obtenerToken();

if (tokenVigente !== token) {

  return false;

}


const nuevaInscripcion = data?.inscripcion;


if (

  nuevaInscripcion?.id_inscripcion != null &&

  nuevaInscripcion?.id_oportunidad != null &&

  String(nuevaInscripcion.id_oportunidad) ===
    String(idOportunidad) &&

  typeof nuevaInscripcion.estado === 'string' &&

  nuevaInscripcion.estado.trim() !== ''

) {

  setInscripcionesRecientes(actuales => [

    ...actuales.filter(inscripcion =>

      String(inscripcion.id_oportunidad) !==
        String(idOportunidad)

    ),

    nuevaInscripcion,

  ]);

}

      if (

        inscripcionDesdeDetalle &&

        versionDetalleAlInscribirse ===
          solicitudDetalleVoluntario.current

      ) {

        setEstadoInscripcionDetalle(

          data?.inscripcion?.estado ||
          'PENDIENTE'

        );

      }


     // ======================================================
// ACTUALIZAR EL LISTADO DE INSCRIPCIONES
// ======================================================

const inscripcionesActualizadas =
  await cargarMisInscripciones({

    silencioso: true,

  });


// Comprobar que la sesión original siga vigente.

const tokenActual = await obtenerToken();

if (tokenActual !== token) {

  return false;

}


// ======================================================
// CONFIRMAR EL RESULTADO DE LA INSCRIPCIÓN
// ======================================================

if (!inscripcionesActualizadas) {

  showAlert(

    'success',

    'Inscripción realizada',

    'Tu solicitud fue registrada correctamente. No pudimos actualizar el listado en este momento. Podés volver a consultarlo desde Mis inscripciones.'

  );

  return true;

}


showAlert(

  'success',

  'Inscripción realizada',

  'Te inscribiste correctamente a la oportunidad. Podés cancelar tu inscripción hasta 3 días antes del inicio de la actividad.'

);

return true;

    }
    catch (error) {

      if (
        error.response
          ?.status === 401
      ) {

        await eliminarToken();


        setCurrentScreen(
          'A01'
        );


        showAlert(

          'error',

          'Sesión finalizada',

          'Tu sesión venció. Iniciá sesión nuevamente.'

        );


        return false;

      }


      // ======================================================
// TRATAMIENTO DE ERRORES DE INSCRIPCIÓN
// MEJORAS UI/UX - ACTIVIDAD 1.10
// ======================================================

const status = error.response?.status;

const mensajeBackend =
  error.response?.data?.mensaje ||
  error.response?.data?.error;

let titulo =
  'No pudimos completar tu inscripción';

let mensaje =
  'Ocurrió un inconveniente. Intentá nuevamente.';


// ======================================================
// OPORTUNIDAD NO DISPONIBLE
// ======================================================

if (status === 404 || status === 410) {

  titulo = 'Oportunidad no disponible';

  mensaje =
    'Esta oportunidad ya no se encuentra disponible.';

}


// ======================================================
// RESTRICCIONES DE INSCRIPCIÓN
// ======================================================

else if (status === 400 || status === 409) {

  if (status === 409) {

    const tokenAntes =
      await obtenerToken();

    if (!tokenAntes) {

      return false;

    }

    await cargarMisInscripciones({

      silencioso: true,

    });

    const tokenDespues =
      await obtenerToken();

    if (tokenAntes !== tokenDespues) {

      return false;

    }

  }

  titulo = 'Inscripción no disponible';

  mensaje =
    typeof mensajeBackend === 'string' &&
    mensajeBackend.trim() !== ''
      ? mensajeBackend
      : 'Esta oportunidad no admite tu inscripción en este momento.';

}


// ======================================================
// ACCESO NO PERMITIDO
// ======================================================

else if (status === 403) {

  titulo = 'Acceso no permitido';

  mensaje =
    'Tu cuenta no tiene permisos para realizar esta inscripción.';

}


// ======================================================
// ERROR DE CONEXIÓN
// ======================================================

else if (!error.response) {

  titulo = 'No pudimos confirmar la inscripción';

  mensaje =
    'Verificá tu conexión y consultá Mis inscripciones antes de volver a intentarlo.';

}


// ======================================================
// ERROR DEL SERVIDOR
// ======================================================

else if (status >= 500) {

  titulo = 'Servicio temporalmente no disponible';

  mensaje =
    'No pudimos confirmar el resultado de tu solicitud. Consultá Mis inscripciones antes de volver a intentarlo.';

}


showAlert(
  'error',
  titulo,
  mensaje
);

return false;

    }
    finally {

      inscripcionEnCurso.current = false;

  setIdOportunidadInscribiendo(null);

  setLoadingInscripcion(false);

    }

  };


 // ======================================================
// MIS INSCRIPCIONES
// MEJORAS UI/UX - ACTIVIDAD 1.12
// ======================================================

const cargarMisInscripciones = async ({
  silencioso = false,
} = {}) => {

  // ====================================================
  // 1. IDENTIFICAR LA CONSULTA
  // ====================================================

  const idSolicitud =
    ++solicitudMisInscripciones.current;

  const solicitudVigente = () =>
    idSolicitud === solicitudMisInscripciones.current;

  setLoadingMisInscripciones(true);



  let token = null;


  try {

    // ==================================================
    // 2. RECUPERAR TOKEN
    // ==================================================

    token = await obtenerToken();

    if (!solicitudVigente()) {

      return false;

    }


    if (!token) {

      await eliminarToken();

      if (!solicitudVigente()) {

        return false;

      }

      setInscripcionesVoluntario([]);

      setInscripcionesRecientes([]);

      setMisInscripcionesCargadas(false);

      setCurrentScreen('A01');

      showAlert(
        'error',
        'Sesión finalizada',
        'Tu sesión no es válida. Iniciá sesión nuevamente.'
      );

      return false;

    }


    // ==================================================
    // 3. CONSULTAR INSCRIPCIONES
    // ==================================================

    const data =
      await obtenerMisInscripciones(token);


    // Ignorar respuestas de consultas anteriores.

    if (!solicitudVigente()) {

      return false;

    }


    // Comprobar que la sesión siga siendo la misma.

    const tokenActual = await obtenerToken();

    if (
      !solicitudVigente() ||
      tokenActual !== token
    ) {

      return false;

    }


    // ==================================================
    // 4. VALIDAR RESPUESTA
    // ==================================================

    if (!Array.isArray(data)) {

      throw new Error(
        'La respuesta de inscripciones no es válida.'
      );

    }


    // ==================================================
    // 5. GUARDAR INSCRIPCIONES
    // ==================================================

   setInscripcionesVoluntario(previous => shareJsonRead(previous, data));

setMisInscripcionesCargadas(true);

setErrorMisInscripciones(null);

    // ==================================================
    // 6. SINCRONIZAR INSCRIPCIONES RECIENTES
    // ==================================================

    const idsSincronizados = new Set(

      data

        .filter(inscripcion =>
          inscripcion?.id_inscripcion != null
        )

        .map(inscripcion =>
          String(inscripcion.id_inscripcion)
        )

    );


    setInscripcionesRecientes(actuales =>

      actuales.filter(inscripcion =>

        !idsSincronizados.has(
          String(inscripcion.id_inscripcion)
        )

      )

    );


    return true;

  }

  catch (error) {

    // ==================================================
    // 7. IGNORAR CONSULTAS INVALIDADAS
    // ==================================================

    if (!solicitudVigente()) {

      return false;

    }

    if (token) {

      const tokenActual = await obtenerToken();

      if (
        !solicitudVigente() ||
        tokenActual !== token
      ) {

        return false;

      }

    }


    const status = error.response?.status;


    // ==================================================
    // 8. SESIÓN VENCIDA
    // ==================================================

    if (status === 401) {

      await eliminarToken();

      if (!solicitudVigente()) {

        return false;

      }

      setInscripcionesVoluntario([]);

      setInscripcionesRecientes([]);

      setMisInscripcionesCargadas(false);

      setCurrentScreen('A01');

      showAlert(
        'error',
        'Sesión finalizada',
        'Tu sesión venció. Iniciá sesión nuevamente.'
      );

      return false;

    }


    // ==================================================
    // 9. PERSONALIZAR EL ERROR DE CONSULTA
    // ==================================================

    let mensaje =
      'No pudimos cargar tus inscripciones. Intentá nuevamente.';


    if (!error.response) {

      mensaje =
        'No pudimos actualizar tus inscripciones. Verificá tu conexión e intentá nuevamente.';

    }

    else if (status === 403) {

      mensaje =
        'Tu cuenta no tiene permisos para consultar estas inscripciones.';

    }

    else if (status >= 500) {

      mensaje =
        'El servicio no está disponible en este momento. Intentá nuevamente más tarde.';

    }


    console.warn(
      'ERROR AL CARGAR MIS INSCRIPCIONES:',
      status || error.message
    );


    // Conservar los datos previamente obtenidos.

    setErrorMisInscripciones(mensaje);




    return false;

  }

  finally {

    // Solamente la última consulta puede finalizar
    // el estado de carga.

    if (solicitudVigente()) {

      setLoadingMisInscripciones(false);

    }

  }

};

// ======================================================
// SINCRONIZAR OPORTUNIDADES DESPUÉS DE UNA INSCRIPCIÓN
// MEJORAS UI/UX - ACTIVIDAD 1.13
// ======================================================

const sincronizarOportunidadesTrasInscripcion = async (
  accion,
  token
) => {

  // Verificar que la operación siga vigente.

  if (!(await accionInscripcionVigente(accion, token))) {

    return false;

  }

  // Actualizar Inicio sin filtros.

  const inicioActualizado =
    await cargarOportunidadesInicioVoluntario();

  if (!(await accionInscripcionVigente(accion, token))) {

    return false;

  }

  // Actualizar Buscar conservando los filtros.

  const busquedaActualizada =
    await cargarOportunidadesVoluntario(
      filtrosVoluntario
    );

  if (!(await accionInscripcionVigente(accion, token))) {

    return false;

  }

  // Actualizar recomendaciones conservando su ubicación.

  const recomendacionesActualizadas =
    await cargarRecomendacionesVoluntario(
      ubicacionRecomendaciones
    );

  if (!(await accionInscripcionVigente(accion, token))) {

    return false;

  }

  // Informar si todas las consultas fueron exitosas.

  return (

    inicioActualizado &&

    busquedaActualizada &&

    recomendacionesActualizadas

  );

};

// ======================================================
// ACTUALIZAR INSCRIPCIÓN CANCELADA LOCALMENTE
// MEJORAS UI/UX - ACTIVIDAD 1.12
// ======================================================

const actualizarInscripcionCanceladaLocalmente = (
  idInscripcion
) => {

  const id = String(idInscripcion);


  const actualizarListado = actuales =>

    actuales.map(inscripcion =>

      String(inscripcion.id_inscripcion) === id

        ? {

            ...inscripcion,

            estado: 'CANCELADA',

          }

        : inscripcion

    );


  // Actualizar el listado principal.

  setInscripcionesVoluntario(
    actualizarListado
  );


  // Actualizar posibles inscripciones temporales.

  setInscripcionesRecientes(
    actualizarListado
  );

};

// ======================================================
// QUITAR INSCRIPCIÓN DEL LISTADO LOCAL
// MEJORAS UI/UX - ACTIVIDAD 1.12
// ======================================================

const quitarInscripcionLocalmente = (
  idInscripcion
) => {

  const id = String(idInscripcion);


  const filtrarListado = actuales =>

    actuales.filter(inscripcion =>

      String(inscripcion.id_inscripcion) !== id

    );


  setInscripcionesVoluntario(
    filtrarListado
  );


  setInscripcionesRecientes(
    filtrarListado
  );

};

// ======================================================
// QUITAR OPORTUNIDAD DE LAS INTERFACES DEL VOLUNTARIO
// MEJORAS UI/UX - ACTIVIDAD 1.13
// ======================================================

const quitarOportunidadLocalmente = (
  idOportunidad
) => {

  if (idOportunidad == null) {

    return;

  }

  const id = String(idOportunidad);

  const filtrarOportunidades = actuales =>

    actuales.filter(oportunidad =>

      String(oportunidad.id_oportunidad) !== id

    );

  // Quitar de Buscar: listado y mapa.

  setOportunidadesVoluntario(
    filtrarOportunidades
  );

  // Quitar del mapa de Inicio.

  setOportunidadesInicioVoluntario(
    filtrarOportunidades
  );

  // Quitar de las recomendaciones.

  setRecomendacionesVoluntario(
    filtrarOportunidades
  );
  // Invalidar consultas anteriores del perfil institucional.

solicitudOportunidadesOrganizacionPublica.current += 1;

setLoadingOportunidadesOrganizacionPublica(false);

// Quitar también del perfil institucional móvil.

setOportunidadesOrganizacionPublica(
  filtrarOportunidades
);

};

// ======================================================
// INICIAR PROCESAMIENTO DE UNA INSCRIPCIÓN
// ======================================================

const iniciarAccionInscripcion = (
  idInscripcion,
  tipo
) => {

  if (

    idInscripcion == null ||

    accionInscripcionEnCurso.current !== null ||

    loadingCalificacionOrganizacion ||

    inscripcionEnCurso.current

  ) {

    return null;

  }


  const accion = {

    idInscripcion: String(idInscripcion),

    tipo,

  };


  accionInscripcionEnCurso.current = accion;

  setAccionInscripcion(accion);


  return accion;

};


// ======================================================
// FINALIZAR PROCESAMIENTO DE UNA INSCRIPCIÓN
// ======================================================

const finalizarAccionInscripcion = accion => {

  if (
    accionInscripcionEnCurso.current !== accion
  ) {

    return;

  }


  accionInscripcionEnCurso.current = null;

  setAccionInscripcion(null);

};

// ======================================================
// VERIFICAR VIGENCIA DE LA OPERACIÓN
// ======================================================

const accionInscripcionVigente = async (
  accion,
  tokenOriginal
) => {

  if (
    accionInscripcionEnCurso.current !== accion
  ) {

    return false;

  }


  const tokenActual = await obtenerToken();


  return (

    accionInscripcionEnCurso.current === accion &&

    Boolean(tokenOriginal) &&

    tokenActual === tokenOriginal

  );

};


// ======================================================
// QUITAR INSCRIPCIÓN - VOLUNTARIO
// MEJORAS UI/UX - ACTIVIDAD 1.12
// ======================================================

const handleOcultarInscripcion = async (
  idInscripcion
) => {

  // ====================================================
  // 1. INICIAR PROCESAMIENTO
  // ====================================================

  const accion = iniciarAccionInscripcion(
    idInscripcion,
    'QUITAR'
  );


  if (!accion) {

    return false;

  }


  let token = null;


  try {

    // ==================================================
    // 2. RECUPERAR TOKEN
    // ==================================================

    token = await obtenerToken();


    if (
      accionInscripcionEnCurso.current !== accion
    ) {

      return false;

    }


    if (!token) {

      await eliminarToken();

      setInscripcionesVoluntario([]);

      setInscripcionesRecientes([]);

      setCurrentScreen('A01');

      showAlert(

        'error',

        'Sesión finalizada',

        'Tu sesión no es válida. Iniciá sesión nuevamente.'

      );


      return false;

    }


    // ==================================================
    // 3. EJECUTAR OCULTAMIENTO
    // ==================================================

    const data =
  await ocultarInscripcion(
    token,
    idInscripcion
  );


    if (
      !(await accionInscripcionVigente(accion, token))
    ) {

      return false;

    }


  // ==================================================
// 4. INVALIDAR CONSULTAS ANTERIORES
// MEJORAS UI/UX - ACTIVIDAD 1.13
// ==================================================

solicitudMisInscripciones.current += 1;

solicitudBusquedaVoluntario.current += 1;

solicitudInicioVoluntario.current += 1;

solicitudRecomendacionesVoluntario.current += 1;

// Finalizar los estados de carga invalidados.

setLoadingBusquedaVoluntario(false);

setLoadingInicioVoluntario(false);

setLoadingRecomendaciones(false);

    // ==================================================
// 5. QUITAR INSCRIPCIÓN Y OPORTUNIDAD LOCALMENTE
// MEJORAS UI/UX - ACTIVIDAD 1.13
// ==================================================

// Recuperar la inscripción local como respaldo.

const inscripcionLocal =
  inscripcionesParaOportunidades.find(

    inscripcion =>

      String(inscripcion.id_inscripcion) ===
        String(idInscripcion)

  );

// Obtener el identificador de la oportunidad.

const idOportunidad =

  data?.inscripcion?.id_oportunidad ??

  inscripcionLocal?.id_oportunidad ??

  null;

// Quitar la inscripción del listado personal.

quitarInscripcionLocalmente(
  idInscripcion
);

// Quitar la oportunidad de las interfaces.

quitarOportunidadLocalmente(
  idOportunidad
);


   // ==================================================
// 6. SINCRONIZAR INSCRIPCIONES Y OPORTUNIDADES
// MEJORAS UI/UX - ACTIVIDAD 1.13
// ==================================================

const inscripcionesActualizadas =
  await cargarMisInscripciones({

    silencioso: true,

  });

if (!(await accionInscripcionVigente(accion, token))) {

  return false;

}

const oportunidadesActualizadas =
  await sincronizarOportunidadesTrasInscripcion(
    accion,
    token
  );

if (!(await accionInscripcionVigente(accion, token))) {

  return false;

}

const actualizado =

  inscripcionesActualizadas &&

  oportunidadesActualizadas;

    // ==================================================
    // 7. CONFIRMAR RESULTADO
    // ==================================================

    showAlert(

  'success',

  'Inscripción quitada',

  actualizado

    ? 'La actividad dejó de aparecer en tus inscripciones y oportunidades.'

    : 'La inscripción fue quitada correctamente. Algunos datos no pudieron actualizarse en este momento.'

);


    return true;

  }


  catch (error) {

    // ==================================================
    // 8. IGNORAR OPERACIONES INVALIDADAS
    // ==================================================

    if (
      accionInscripcionEnCurso.current !== accion
    ) {

      return false;

    }


    if (

      token &&

      !(await accionInscripcionVigente(accion, token))

    ) {

      return false;

    }


    const status = error.response?.status;


    // ==================================================
    // 9. SESIÓN VENCIDA
    // ==================================================

    if (status === 401) {

      await eliminarToken();

      setInscripcionesVoluntario([]);

      setInscripcionesRecientes([]);

      setCurrentScreen('A01');

      showAlert(

        'error',

        'Sesión finalizada',

        'Tu sesión venció. Iniciá sesión nuevamente.'

      );


      return false;

    }


    // ==================================================
    // 10. TRATAMIENTO DE ERRORES
    // ==================================================

    const mensajeBackend =

      error.response?.data?.mensaje ||

      error.response?.data?.error;


    let mensaje =
      'No fue posible quitar esta inscripción de tu listado.';


    if (!error.response || status >= 500) {

      mensaje =
        'No pudimos confirmar la operación. Verificá tu conexión y consultá tus inscripciones antes de volver a intentarlo.';

    }

    else if (

      typeof mensajeBackend === 'string' &&

      mensajeBackend.trim() !== ''

    ) {

      mensaje = mensajeBackend;

    }


    showAlert(

      'error',

      'No pudimos quitar la inscripción',

      mensaje

    );


    return false;

  }


  finally {

    finalizarAccionInscripcion(accion);

  }

};

 // ======================================================
// CANCELAR INSCRIPCIÓN - VOLUNTARIO
// MEJORAS UI/UX - ACTIVIDAD 1.12
// ======================================================

const handleCancelarInscripcion = async (
  idInscripcion
) => {


  // ====================================================
  // 1. INICIAR PROCESAMIENTO
  // ====================================================

  const accion = iniciarAccionInscripcion(
    idInscripcion,
    'CANCELAR'
  );


  if (!accion) {

    return false;

  }


  let token = null;


  try {

    // ==================================================
    // 2. RECUPERAR TOKEN
    // ==================================================

    token = await obtenerToken();


    if (
      accionInscripcionEnCurso.current !== accion
    ) {

      return false;

    }


    if (!token) {

      await eliminarToken();

      setInscripcionesVoluntario([]);

      setInscripcionesRecientes([]);

      setCurrentScreen('A01');

      showAlert(

        'error',

        'Sesión finalizada',

        'Tu sesión no es válida. Iniciá sesión nuevamente.'

      );

      return false;

    }


    // ==================================================
    // 3. EJECUTAR CANCELACIÓN
    // ==================================================

    await cancelarInscripcion(
      token,
      idInscripcion
    );


    // Verificar que la sesión siga vigente.

    if (
      !(await accionInscripcionVigente(accion, token))
    ) {

      return false;

    }


    // ==================================================
// 4. INVALIDAR CONSULTAS ANTERIORES
// MEJORAS UI/UX - ACTIVIDAD 1.13
// ==================================================

solicitudMisInscripciones.current += 1;

solicitudBusquedaVoluntario.current += 1;

solicitudInicioVoluntario.current += 1;

solicitudRecomendacionesVoluntario.current += 1;

// Finalizar estados de carga invalidados.

setLoadingBusquedaVoluntario(false);

setLoadingInicioVoluntario(false);

setLoadingRecomendaciones(false);
    // ==================================================
    // 5. ACTUALIZAR INFORMACIÓN LOCAL
    // ==================================================

    actualizarInscripcionCanceladaLocalmente(
      idInscripcion
    );


    // ==================================================
// 6. SINCRONIZAR INSCRIPCIONES Y OPORTUNIDADES
// MEJORAS UI/UX - ACTIVIDAD 1.13
// ==================================================

const inscripcionesActualizadas =
  await cargarMisInscripciones({

    silencioso: true,

  });

if (!(await accionInscripcionVigente(accion, token))) {

  return false;

}

// Actualizar oportunidades, cupos y recomendaciones.

const oportunidadesActualizadas =
  await sincronizarOportunidadesTrasInscripcion(
    accion,
    token
  );

if (!(await accionInscripcionVigente(accion, token))) {

  return false;

}

// Determinar si la sincronización fue completa.

const actualizado =

  inscripcionesActualizadas &&

  oportunidadesActualizadas;

    if (
      !(await accionInscripcionVigente(accion, token))
    ) {

      return false;

    }


    // ==================================================
    // 7. CONFIRMAR RESULTADO
    // ==================================================

  showAlert(

  'success',

  'Inscripción cancelada',

  actualizado

    ? 'Tu inscripción fue cancelada correctamente.'

    : 'Tu inscripción fue cancelada correctamente. Algunos datos no pudieron actualizarse en este momento.'

);


    return true;

  }


  catch (error) {

    // ==================================================
    // 8. IGNORAR OPERACIONES INVALIDADAS
    // ==================================================

    if (
      accionInscripcionEnCurso.current !== accion
    ) {

      return false;

    }


    if (

      token &&

      !(await accionInscripcionVigente(accion, token))

    ) {

      return false;

    }


    const status = error.response?.status;


    // ==================================================
    // 9. SESIÓN VENCIDA
    // ==================================================

    if (status === 401) {

      await eliminarToken();

      setInscripcionesVoluntario([]);

      setInscripcionesRecientes([]);

      setCurrentScreen('A01');

      showAlert(

        'error',

        'Sesión finalizada',

        'Tu sesión venció. Iniciá sesión nuevamente.'

      );


      return false;

    }


    // ==================================================
    // 10. TRATAMIENTO DE ERRORES
    // ==================================================

    const mensajeBackend =

      error.response?.data?.mensaje ||

      error.response?.data?.error;


    let mensaje =
      'No fue posible cancelar tu inscripción en este momento.';


    if (!error.response || status >= 500) {

      mensaje =
        'No pudimos confirmar la cancelación. Verificá tu conexión y consultá tus inscripciones antes de volver a intentarlo.';

    }

    else if (

      typeof mensajeBackend === 'string' &&

      mensajeBackend.trim() !== ''

    ) {

      mensaje = mensajeBackend;

    }


    showAlert(

      'error',

      'No pudimos cancelar tu inscripción',

      mensaje

    );


    return false;

  }


  finally {

    finalizarAccionInscripcion(accion);

  }

};

  // ======================================================
// CARGAR DATOS DEL PERFIL DEL VOLUNTARIO
// ACTIVIDAD 3.2.1
// ======================================================

const cargarDatosVoluntario = async () => {

  setLoadingDatosVoluntario(true);

  try {

    // ==================================================
    // 1. OBTENER TOKEN
    // ==================================================

    const token =
      await obtenerToken();

    if (!token) {

      await eliminarToken();

      setDatosVoluntario(null);

      setCurrentScreen('A01');

      showAlert(
        'error',
        'Sesión finalizada',
        'Tu sesión no es válida. Iniciá sesión nuevamente.'
      );

      return false;

    }


    // ==================================================
    // 2. CONSULTAR PERFIL
    // ==================================================

    const data =
      await obtenerMiVoluntario(token);


    // ==================================================
    // 3. ALMACENAR DATOS
    // ==================================================

    setDatosVoluntario(
      data.voluntario
    );

    return true;

  }
  catch (error) {

    // ==================================================
    // 4. MANEJAR SESIÓN VENCIDA
    // ==================================================

    if (
      error.response?.status === 401
    ) {

      await eliminarToken();

      setDatosVoluntario(null);

      setCurrentScreen('A01');

      showAlert(
        'error',
        'Sesión finalizada',
        'Tu sesión venció. Iniciá sesión nuevamente.'
      );

      return false;

    }


    /// ==================================================
// 5. MANEJAR OTROS ERRORES
// ==================================================

showAlert(
  'error',
  'No se pudo actualizar el perfil',
  error.response?.data?.mensaje ||
  error.response?.data?.error ||
  'Verificá tu conexión e intentá nuevamente.'
);

return false;

  }
  finally {

    setLoadingDatosVoluntario(false);

  }

};

// ======================================================
// ACTUALIZAR DATOS PERSONALES DEL VOLUNTARIO
// ACTIVIDAD 3.5.1
// ======================================================

const guardarDatosPersonalesVoluntario = async (
  datos
) => {

  if (guardandoDatosPersonales) {
    return false;
  }

  setGuardandoDatosPersonales(true);

  try {

    // ==================================================
    // 1. OBTENER TOKEN
    // ==================================================

    const token = await obtenerToken();

    if (!token) {

      await eliminarToken();

      setDatosVoluntario(null);

      setCurrentScreen('A01');

      showAlert(
        'error',
        'Sesión finalizada',
        'Tu sesión no es válida. Iniciá sesión nuevamente.'
      );

      return false;

    }

    // ==================================================
    // 2. ACTUALIZAR DATOS EN EL BACKEND
    // ==================================================

    const respuesta =
      await actualizarDatosPersonalesVoluntario(
        token,
        datos
      );

    // ==================================================
    // 3. ACTUALIZAR EL ESTADO LOCAL
    // ==================================================

    setDatosVoluntario((actual) => ({

      ...actual,

      ...respuesta.voluntario

    }));

    // ==================================================
    // 4. MOSTRAR CONFIRMACIÓN
    // ==================================================

  showAlert(
  'success',
  'Teléfono actualizado',
  'Tu número de teléfono se actualizó correctamente.'
);

    return true;

  }
  catch (error) {

    // ==================================================
    // 5. MANEJAR SESIÓN VENCIDA
    // ==================================================

    if (error.response?.status === 401) {

      await eliminarToken();

      setDatosVoluntario(null);

      setCurrentScreen('A01');

      showAlert(
        'error',
        'Sesión finalizada',
        'Tu sesión venció. Iniciá sesión nuevamente.'
      );

      return false;

    }

    // ==================================================
    // 6. MANEJAR OTROS ERRORES
    // ==================================================

  showAlert(
  'error',
  'No se pudo actualizar el teléfono',
  error.response?.data?.error ||
  error.response?.data?.mensaje ||
  'Ocurrió un error al actualizar tu número de teléfono.'
);

    return false;

  }
  finally {

    setGuardandoDatosPersonales(false);

  }

};

// ======================================================
// CARGAR REPUTACIÓN DEL VOLUNTARIO
// ACTIVIDAD 3.2.1
// ======================================================

const cargarReputacionVoluntario = async () => {

  // ==================================================
  // 1. EVITAR CONSULTAS SIMULTÁNEAS
  // ==================================================

  if (consultaReputacionVoluntarioRef.current.activa) {

    return false;

  }


  // ==================================================
  // 2. IDENTIFICAR SOLICITUD Y SESIÓN
  // ==================================================

  const idConsulta =
    consultaReputacionVoluntarioRef.current.id + 1;

  const versionSesion =
    versionSesionRef.current;


  consultaReputacionVoluntarioRef.current = {

    id: idConsulta,

    activa: true,

  };


  const consultaVigente = () => (

    versionSesionRef.current === versionSesion &&

    consultaReputacionVoluntarioRef.current.id ===
      idConsulta

  );


  setLoadingReputacionVoluntario(true);

  setErrorReputacionVoluntario(null);


  let token = null;


  try {

    // ==================================================
    // 3. OBTENER TOKEN
    // ==================================================

    token = await obtenerToken();


    if (!consultaVigente()) {

      return false;

    }


    if (!token) {

      setDatosVoluntario(null);

      setReputacionVoluntario(null);

      setCurrentScreen('A01');

      showAlert(
        'error',
        'Sesión finalizada',
        'Tu sesión no es válida. Iniciá sesión nuevamente.'
      );

      return false;

    }


    // ==================================================
    // 4. CONSULTAR REPUTACIÓN
    // ==================================================

    const data =
      await obtenerMiReputacionVoluntario(token);


    const tokenActual =
      await obtenerToken();


    if (
      !consultaVigente() ||
      tokenActual !== token
    ) {

      return false;

    }


    // ==================================================
    // 5. VALIDAR RESPUESTA
    // ==================================================

    if (
      !data?.resumen ||
      !Array.isArray(data.calificaciones)
    ) {

      throw new Error(
        'La respuesta de reputación no es válida'
      );

    }


    // ==================================================
    // 6. ACTUALIZAR ESTADO
    // ==================================================

    setReputacionVoluntario(data);

    setErrorReputacionVoluntario(null);

    return true;

  }

  catch (error) {

    if (!consultaVigente()) {

      return false;

    }


    const tokenActual =
      await obtenerToken().catch(() => null);


    if (
      !consultaVigente() ||
      tokenActual !== token
    ) {

      return false;

    }


    // ==================================================
    // 7. MANEJAR SESIÓN VENCIDA
    // ==================================================

    if (error.response?.status === 401) {

      await eliminarToken();


      if (!consultaVigente()) {

        return false;

      }


      setDatosVoluntario(null);

      setReputacionVoluntario(null);

      setCurrentScreen('A01');


      showAlert(
        'error',
        'Sesión finalizada',
        'Tu sesión venció. Iniciá sesión nuevamente.'
      );


      return false;

    }


    // ==================================================
    // 8. CONSERVAR INFORMACIÓN ANTERIOR
    // ==================================================

    setErrorReputacionVoluntario(
      'No se pudieron consultar tus valoraciones. ' +
      'Verificá tu conexión e intentá nuevamente.'
    );


    return false;

  }

  finally {

    // ==================================================
    // 9. FINALIZAR ÚNICAMENTE LA CONSULTA VIGENTE
    // ==================================================

    if (consultaVigente()) {

      consultaReputacionVoluntarioRef.current = {

        id: idConsulta,

        activa: false,

      };


      setLoadingReputacionVoluntario(false);

    }

  }

};
// ======================================================
// GUARDAR TIPOS DE ACTIVIDAD INSTITUCIONALES
// ACTIVIDAD 3.5.1
// ======================================================

const guardarTiposActividadInstitucional =
  async (idsTiposActividad) => {

    setGuardandoTiposActividad(true);

    try {

      // ================================================
      // 1. VALIDAR SELECCIÓN
      // ================================================

      if (
        !Array.isArray(idsTiposActividad) ||
        idsTiposActividad.length === 0
      ) {

        throw new Error(
          'Debés seleccionar al menos un tipo de actividad.'
        );

      }


      // ================================================
      // 2. OBTENER TOKEN
      // ================================================

      const token =
        await obtenerToken();

      if (!token) {

        throw new Error(
          'La sesión no está disponible. Iniciá sesión nuevamente.'
        );

      }


      // ================================================
      // 3. ACTUALIZAR EN EL BACKEND
      // ================================================

      const resultado =
        await actualizarTiposActividadInstitucional(
          token,
          idsTiposActividad
        );


      // ================================================
      // 4. VALIDAR RESPUESTA
      // ================================================

      if (
        !Array.isArray(
          resultado?.tiposActividad
        )
      ) {

        throw new Error(
          'No se recibió la información actualizada.'
        );

      }


      // ================================================
      // 5. ACTUALIZAR ESTADO LOCAL
      // ================================================

      // Una respuesta iniciada antes de guardar no debe revertir esta edición.
      solicitudDatosOrgRef.current += 1;
      setLoadingDatosOrganizacion(false);
      setDatosOrganizacion(
        datosActuales => ({

          ...datosActuales,

          tipos_actividad:
            resultado.tiposActividad

        })
      );


      // ================================================
      // 6. MOSTRAR CONFIRMACIÓN
      // ================================================

      showAlert(
        'success',
        'Cambios guardados',
        'Los tipos de actividad se actualizaron correctamente.'
      );


      return true;

    }
    catch (error) {

      console.log(
        'ERROR AL ACTUALIZAR TIPOS DE ACTIVIDAD:',
        error
      );


      showAlert(
        'error',
        'Error',
        error.response?.data?.error ||
        error.message ||
        'No se pudieron actualizar los tipos de actividad.'
      );


      return false;

    }
    finally {

      setGuardandoTiposActividad(false);

    }

  };

// ======================================================
// GUARDAR DESCRIPCIÓN INSTITUCIONAL
// ACTIVIDAD 3.5.1
// ======================================================

const guardarDescripcionInstitucional =
  async (descripcion) => {

    setGuardandoDescripcionInstitucional(
      true
    );

    try {

      // ================================================
      // 1. OBTENER TOKEN
      // ================================================

      const token =
        await obtenerToken();

      if (!token) {

        throw new Error(
          'La sesión no está disponible. Iniciá sesión nuevamente.'
        );

      }


      // ================================================
      // 2. ACTUALIZAR EN EL BACKEND
      // ================================================

      const resultado =
        await actualizarDescripcionInstitucional(
          token,
          descripcion
        );


      // ================================================
      // 3. VALIDAR RESPUESTA
      // ================================================

      if (!resultado?.organizacion) {

        throw new Error(
          'No se recibió la información actualizada.'
        );

      }


      // ================================================
      // 4. ACTUALIZAR ESTADO LOCAL
      // ================================================

      // Una respuesta iniciada antes de guardar no debe revertir esta edición.
      solicitudDatosOrgRef.current += 1;
      setLoadingDatosOrganizacion(false);
      setDatosOrganizacion(
        datosActuales => ({

          ...datosActuales,

          descripcion_institucional:
            resultado.organizacion.descripcion_institucional

        })
      );


      // ================================================
      // 5. MOSTRAR CONFIRMACIÓN
      // ================================================

      showAlert(
        'success',
        'Cambios guardados',
        'La descripción institucional se actualizó correctamente.'
      );


      return true;

    }
    catch (error) {

      console.log(
        'ERROR AL ACTUALIZAR DESCRIPCIÓN INSTITUCIONAL:',
        error
      );


      showAlert(
        'error',
        'Error',
        error.response?.data?.error ||
        error.message ||
        'No se pudo actualizar la descripción institucional.'
      );


      return false;

    }
    finally {

      setGuardandoDescripcionInstitucional(
        false
      );

    }

  };

  // ======================================================
// GUARDAR UBICACIÓN INSTITUCIONAL
// ACTIVIDAD 3.5.1
// ======================================================

const guardarUbicacionInstitucional =
  async (ubicacion) => {

    if (guardandoUbicacionInstitucional) {
      return false;
    }

    setGuardandoUbicacionInstitucional(true);

    try {

      // ================================================
      // 1. VALIDAR UBICACIÓN SELECCIONADA
      // ================================================

      if (
        !ubicacion ||
        typeof ubicacion !== 'object' ||
        Array.isArray(ubicacion)
      ) {

        throw new Error(
          'Debés seleccionar una ubicación válida.'
        );

      }


      const latitud =
        Number(ubicacion.latitud);

      const longitud =
        Number(ubicacion.longitud);


      if (
        !Number.isFinite(latitud) ||
        !Number.isFinite(longitud) ||
        latitud < -90 ||
        latitud > 90 ||
        longitud < -180 ||
        longitud > 180
      ) {

        throw new Error(
          'La ubicación seleccionada no tiene coordenadas válidas.'
        );

      }


      if (
        typeof ubicacion.direccion !== 'string' ||
        !ubicacion.direccion.trim() ||
        typeof ubicacion.localidad !== 'string' ||
        !ubicacion.localidad.trim() ||
        typeof ubicacion.provincia !== 'string' ||
        !ubicacion.provincia.trim()
      ) {

        throw new Error(
          'La ubicación seleccionada debe incluir dirección, localidad y provincia.'
        );

      }


      // ================================================
      // 2. OBTENER TOKEN DE AUTENTICACIÓN
      // ================================================

      const token =
        await obtenerToken();

      if (!token) {

        throw new Error(
          'La sesión no está disponible. Iniciá sesión nuevamente.'
        );

      }


      // ================================================
      // 3. PREPARAR DATOS DE LA UBICACIÓN
      // ================================================

      const nuevaUbicacion = {

        direccion:
          ubicacion.direccion.trim(),

        localidad:
          ubicacion.localidad.trim(),

        provincia:
          ubicacion.provincia.trim(),

        latitud,

        longitud

      };


      // ================================================
      // 4. ACTUALIZAR EN EL BACKEND
      // ================================================

      const resultado =
        await actualizarUbicacionInstitucional(
          token,
          nuevaUbicacion
        );


      // ================================================
      // 5. VALIDAR RESPUESTA
      // ================================================

      if (!resultado?.ubicacion) {

        throw new Error(
          'No se recibió la ubicación actualizada.'
        );

      }


      // ================================================
      // 6. ACTUALIZAR INFORMACIÓN LOCAL
      // ================================================

      // Una respuesta iniciada antes de guardar no debe revertir esta edición.
      solicitudDatosOrgRef.current += 1;
      setLoadingDatosOrganizacion(false);
      setDatosOrganizacion(
        datosActuales => ({

          ...datosActuales,

          ubicacion_institucional: {
            ...resultado.ubicacion
          }

        })
      );


      // ================================================
      // 7. MOSTRAR CONFIRMACIÓN
      // ================================================

      showAlert(
        'success',
        'Cambios guardados',
        'La ubicación institucional se actualizó correctamente.'
      );


      return true;

    }
    catch (error) {

      console.log(
        'ERROR AL ACTUALIZAR UBICACIÓN INSTITUCIONAL:',
        error
      );


      showAlert(
        'error',
        'Error',
        error.response?.data?.error ||
        error.message ||
        'No se pudo actualizar la ubicación institucional.'
      );


      return false;

    }
    finally {

      setGuardandoUbicacionInstitucional(false);

    }

  };


// ======================================================
// CARGAR DATOS DE LA ORGANIZACIÓN - ORGANIZACIÓN
// ======================================================

  const cargarDatosOrganizacion =
  async () => {

    const versionLectura = versionSesionRef.current;
    const solicitud = ++solicitudDatosOrgRef.current;
    const vigente = () => versionLectura === versionSesionRef.current && solicitud === solicitudDatosOrgRef.current && !transicionSesionRef.current;
    setLoadingDatosOrganizacion(
      true
    );


    try {

      const token =
        await obtenerToken();
      if (!vigente()) return false;


      if (!token) {

        return false;

      }


      const data =
        await obtenerMiOrganizacion(
          token
        );


      if (!vigente()) return false;
      setDatosOrganizacion(data.organizacion);


      return true;

    }
    catch (error) {
      if (!vigente()) return false;

      showAlert(

        'error',

        'Error',

        error.response
          ?.data
          ?.error ||

        'No se pudo cargar la información de la organización.'

      );


      return false;

    }
    finally {

      if (vigente()) setLoadingDatosOrganizacion(false);

    }

  };

// ======================================================
// CARGAR PERFIL PÚBLICO DE LA ORGANIZACIÓN
// ACTIVIDAD 3.6.1
// ======================================================

const cargarPerfilPublicoOrganizacion =
  async () => {

    const versionLectura = versionSesionRef.current;
    const solicitud = ++solicitudPerfilPublicoOrgRef.current;
    const vigente = () => versionLectura === versionSesionRef.current && solicitud === solicitudPerfilPublicoOrgRef.current && !transicionSesionRef.current;
    setLoadingPerfilPublicoOrganizacion(
      true
    );

    try {

      const token =
        await obtenerToken();
      if (!vigente()) return false;

      if (!token) {

        await eliminarToken();
        if (!vigente()) return false;

        setPerfilPublicoOrganizacion(
          null
        );

        setCurrentScreen(
          'A01'
        );

        return false;
      }


      const data =
        await obtenerMiPerfilPublico(
          token
        );


      if (!vigente()) return false;
      setPerfilPublicoOrganizacion(data.perfil || null);
      confirmarLectura('cargarPerfilPublicoOrganizacion', versionLectura);


      return true;

    }
    catch (error) {
      if (!vigente()) return false;
      setLecturasConfirmadas(prev => ({...prev, cargarPerfilPublicoOrganizacion: null}));

      if (
        error.response?.status === 401
      ) {

        await eliminarToken();
        if (!vigente()) return false;

        setDatosOrganizacion(
          null
        );

        setPerfilPublicoOrganizacion(
          null
        );

        setCurrentScreen(
          'A01'
        );

        showAlert(
          'error',
          'Sesión finalizada',
          'Tu sesión venció. Iniciá sesión nuevamente.'
        );

        return false;
      }


      setPerfilPublicoOrganizacion(
        null
      );


      showAlert(
        'error',
        'No se pudo cargar el perfil público',
        error.response?.data?.error ||
        'Ocurrió un error al consultar el perfil público.'
      );


      return false;

    }
    finally {

      if (vigente()) setLoadingPerfilPublicoOrganizacion(false);

    }

  };

// ======================================================
// CARGAR REPUTACIÓN DE LA ORGANIZACIÓN
// ACTIVIDAD 3.2.2
// ======================================================

const cargarReputacionOrganizacion = async () => {

  setLoadingReputacionOrganizacion(true);

  setReputacionOrganizacion(null);

  try {

    // ==================================================
    // 1. OBTENER TOKEN DE AUTENTICACIÓN
    // ==================================================

    const token =
      await obtenerToken();


    if (!token) {

      await eliminarToken();

      setDatosOrganizacion(null);

      setReputacionOrganizacion(null);

      setCurrentScreen('A01');

      showAlert(
        'error',
        'Sesión finalizada',
        'Tu sesión no es válida. Iniciá sesión nuevamente.'
      );

      return false;

    }


    // ==================================================
    // 2. CONSULTAR REPUTACIÓN EN EL BACKEND
    // ==================================================

    const data =
      await obtenerMiReputacionOrganizacion(
        token
      );


    // ==================================================
    // 3. ALMACENAR RESULTADOS
    // ==================================================

    setReputacionOrganizacion(data);

    return true;

  }
  catch (error) {

    // ==================================================
    // 4. MANEJAR SESIÓN VENCIDA
    // ==================================================

    if (
      error.response?.status === 401
    ) {

      await eliminarToken();

      setDatosOrganizacion(null);

      setReputacionOrganizacion(null);

      setCurrentScreen('A01');

      showAlert(
        'error',
        'Sesión finalizada',
        'Tu sesión venció. Iniciá sesión nuevamente.'
      );

      return false;

    }


    // ==================================================
    // 5. MANEJAR OTROS ERRORES
    // ==================================================

    setReputacionOrganizacion(null);

    setCurrentScreen('ORGANIZACION_PERFIL');

    showAlert(
      'error',
      'No se pudo cargar la reputación',
      error.response?.data?.mensaje ||
      error.response?.data?.error ||
      'Ocurrió un error al consultar las valoraciones.'
    );

    return false;

  }
  finally {

    setLoadingReputacionOrganizacion(false);

  }

};

 // ======================================================
// CARGAR ORGANIZACIONES PARA DONACIÓN
// MEJORAS UI/UX - ACTIVIDAD 2.3
// ======================================================

const cargarOrganizacionesDonacion =
  async (filtros = {}) => {

    // ==================================================
    // 1. IDENTIFICAR LA CONSULTA
    // ==================================================

    const idSolicitud =
      ++solicitudOrganizacionesDonacion.current;

    const solicitudVigente = () =>

      idSolicitud ===
        solicitudOrganizacionesDonacion.current;

    // ==================================================
    // 2. PREPARAR ESTADO DE CARGA
    // ==================================================

    const versionLectura = versionSesionRef.current;
    setConsultaDonacionActiva(readKey(versionLectura, filtros));
    setLoadingDonacion(true);

    setErrorOrganizacionesDonacion(null);

    let token = null;

    try {

      // ================================================
      // 3. VALIDAR SESIÓN
      // ================================================

      token = await obtenerToken();

      if (!solicitudVigente()) {

        return false;

      }

      if (!token) {

        setCurrentScreen('A01');

        showAlert(

          'error',

          'Sesión finalizada',

          'Tu sesión venció. Iniciá sesión nuevamente.'

        );

        return false;

      }

      // ================================================
      // 4. CONSULTAR ORGANIZACIONES
      // ================================================

      const data =
        await obtenerOrganizacionesDonacion(

          token,

          filtros

        );

      if (!solicitudVigente()) {

        return false;

      }

      // Comprobar que la sesión siga vigente.

      const tokenActual =
        await obtenerToken();

      if (

        !solicitudVigente() ||

        tokenActual !== token

      ) {

        return false;

      }

      // ================================================
      // 5. VALIDAR RESPUESTA
      // ================================================

      if (
        !Array.isArray(data?.organizaciones)
      ) {

        throw new Error(

          'La respuesta de organizaciones no es válida.'

        );

      }

      // ================================================
      // 6. GUARDAR RESULTADOS Y FILTROS
      // ================================================

      setOrganizacionesDonacion(previous => shareJsonRead(previous, data.organizaciones));

      setFiltrosDonacion(filtros);

      setOrganizacionesDonacionCargadas(true);
      confirmarLectura('cargarOrganizacionesDonacion', versionLectura, filtros);

      setErrorOrganizacionesDonacion(null);

      return true;

    }

    catch (error) {

      // ================================================
      // 7. IGNORAR CONSULTAS DESACTUALIZADAS
      // ================================================

      if (!solicitudVigente()) {

        return false;

      }

      if (token) {

        const tokenActual =
          await obtenerToken();

        if (

          !solicitudVigente() ||

          tokenActual !== token

        ) {

          return false;

        }

      }

      const status =
        error.response?.status;

      // ================================================
      // 8. SESIÓN VENCIDA
      // ================================================

      if (status === 401) {

        await eliminarToken();

        if (!solicitudVigente()) {

          return false;

        }

        setOrganizacionesDonacion([]);

        setOrganizacionesDonacionCargadas(false);

        setCurrentScreen('A01');

        showAlert(

          'error',

          'Sesión finalizada',

          'Tu sesión venció. Iniciá sesión nuevamente.'

        );

        return false;

      }

      // ================================================
      // 9. DIAGNÓSTICO
      // ================================================

      console.warn(

        '[Listado organizaciones donación]',

        {

          status: status ?? null,

          code: error.code ?? null,

          mensaje: error.message,

        }

      );

      // ================================================
      // 10. CONSTRUIR MENSAJE DE ERROR
      // ================================================

      let mensaje =
        'No pudimos consultar las organizaciones. Intentá nuevamente.';

      if (!error.response) {

        mensaje =
          'Verificá tu conexión e intentá nuevamente.';

      }

      else if (status === 403) {

        mensaje =
          'Tu cuenta no tiene permisos para consultar estas organizaciones.';

      }

      else if (status >= 500) {

        mensaje =
          'El servicio no está disponible en este momento. Intentá nuevamente más tarde.';

      }

      setErrorOrganizacionesDonacion(mensaje);

      // Conservar los resultados y filtros
      // de la última consulta exitosa.

      return false;

    }

    finally {

      // ================================================
      // 11. FINALIZAR CONSULTA VIGENTE
      // ================================================

      if (solicitudVigente()) {

        setLoadingDonacion(false);

      }

    }

  };

  // ======================================================
// CARGAR DONACIONES RECIBIDAS - ORGANIZACIÓN
// ======================================================

const cargarDonacionesRecibidas =
  async (
    estado =
      estadoFiltroDonacionesRecibidas
  ) => {

    const versionLectura = versionSesionRef.current;
    const solicitud = ++solicitudDonacionesRecibidasRef.current;
    const vigente = () => versionLectura === versionSesionRef.current && solicitud === solicitudDonacionesRecibidasRef.current && !transicionSesionRef.current;
    setConsultaDonacionesRecibidasActiva(readKey(versionLectura, estado));
    try {

      setLoadingDonacionesRecibidas(
        true
      );


      const token =
        await obtenerToken();
      if (!vigente()) return;


      if (!token) {

        return;

      }


      const data =
        await obtenerDonacionesRecibidas(
          token,
          estado
        );


      if (!vigente()) return;
      if (!Array.isArray(data?.donaciones)) throw new Error('Respuesta de donaciones inválida');
      setDonacionesRecibidas(previous => shareJsonRead(previous, data.donaciones));
      confirmarLectura('cargarDonacionesRecibidas', versionLectura, estado);


      setEstadoFiltroDonacionesRecibidas(
        estado
      );

    }
    catch (error) {
      if (!vigente()) return;

      console.error(
        'ERROR AL CARGAR DONACIONES RECIBIDAS:',
        error
      );


      if (
        error.response
          ?.status === 401
      ) {

        await eliminarToken();
        if (!vigente()) return;

        setCurrentScreen(
          'A01'
        );


        showAlert(
          'error',
          'Sesión finalizada',
          'Tu sesión venció. Iniciá sesión nuevamente.'
        );

        return;

      }


      if (error.response?.status === 403) {
        setDonacionesRecibidas([]);
        setLecturasConfirmadas(prev => ({ ...prev, cargarDonacionesRecibidas: null }));
      }
      showAlert(
        'error',
        'No se pudieron cargar las donaciones',
        error.response
          ?.data
          ?.error ||
          'Ocurrió un error al consultar las donaciones recibidas.'
      );

    }
    finally {

      if (vigente()) setLoadingDonacionesRecibidas(false);

    }

  };
  // ======================================================
// CARGAR DETALLE DE DONACIÓN RECIBIDA
// ======================================================

const cargarDetalleDonacionRecibida =
  async (
    idDonacion
  ) => {

    try {

      setLoadingDetalleDonacionRecibida(
        true
      );


      const token =
        await obtenerToken();


      if (!token) {

        return;

      }


      const data =
        await obtenerDetalleDonacionRecibida(
          token,
          idDonacion
        );


      setDonacionRecibidaSeleccionada(
        data.donacion
      );


      setCurrentScreen(
        'ORGANIZACION_DONACION_DETALLE'
      );
      return true

    }
    catch (error) {

      console.error(
        'ERROR AL CARGAR DETALLE DE DONACIÓN RECIBIDA:',
        error
      );


      if (
        error.response
          ?.status === 401
      ) {

        await eliminarToken();

        setCurrentScreen(
          'A01'
        );


        showAlert(
          'error',
          'Sesión finalizada',
          'Tu sesión venció. Iniciá sesión nuevamente.'
        );

        return false;

      }


      showAlert(
        'error',
        'No se pudo cargar la donación',
        error.response
          ?.data
          ?.error ||
          'Ocurrió un error al consultar el detalle de la donación.'
      );

    }
    finally {

      setLoadingDetalleDonacionRecibida(
        false
      );

    }

  };

  // ======================================================
// ACEPTAR DONACIÓN RECIBIDA
// ======================================================

const handleAceptarDonacionRecibida =
  async (
    donacion
  ) => {

    try {

      setLoadingAccionDonacion(
        true
      );


      const token =
        await obtenerToken();


      if (!token) {

        await eliminarToken();

        setCurrentScreen(
          'A01'
        );

        return;

      }


      const data =
        await aceptarDonacionRecibida(
          token,
          donacion.id_donacion
        );


      setDonacionRecibidaSeleccionada(
  (actual) => ({
    ...actual,
    ...data.donacion
  })
);


      await cargarDonacionesRecibidas(
        estadoFiltroDonacionesRecibidas
      );


      showAlert(
        'success',
        'Donación aceptada',
        'La donación fue aceptada correctamente. El siguiente paso es coordinar la entrega con el voluntario desde esta misma pantalla.'
      );

    }
    catch (error) {

      console.error(
        'ERROR AL ACEPTAR DONACIÓN RECIBIDA:',
        error
      );


      if (
        error.response
          ?.status === 401
      ) {

        await eliminarToken();

        setCurrentScreen(
          'A01'
        );


        showAlert(
          'error',
          'Sesión finalizada',
          'Tu sesión venció. Iniciá sesión nuevamente.'
        );

        return;

      }


      showAlert(
        'error',
        'No se pudo aceptar la donación',
        error.response
          ?.data
          ?.error ||
          'Ocurrió un error al aceptar la donación.'
      );

    }
    finally {

      setLoadingAccionDonacion(
        false
      );

    }

  };

  // ======================================================
// RECHAZAR DONACIÓN RECIBIDA
// ======================================================

const handleRechazarDonacionRecibida =
  async (
    donacion,
    observacion
  ) => {

    try {

      setLoadingAccionDonacion(
        true
      );


      const token =
        await obtenerToken();


      if (!token) {

        await eliminarToken();

        setCurrentScreen(
          'A01'
        );

        return;

      }


      const data =
        await rechazarDonacionRecibida(
          token,
          donacion.id_donacion,
          observacion
        );


     setDonacionRecibidaSeleccionada(
        (actual) => ({
          ...actual,
          ...data.donacion
        })
      );


      await cargarDonacionesRecibidas(
        estadoFiltroDonacionesRecibidas
      );


      showAlert(
        'success',
        'Donación rechazada',
        'La donación fue rechazada correctamente.'
      );

    }
    catch (error) {

      console.error(
        'ERROR AL RECHAZAR DONACIÓN RECIBIDA:',
        error
      );


      if (
        error.response
          ?.status === 401
      ) {

        await eliminarToken();

        setCurrentScreen(
          'A01'
        );


        showAlert(
          'error',
          'Sesión finalizada',
          'Tu sesión venció. Iniciá sesión nuevamente.'
        );

        return;

      }


      showAlert(
        'error',
        'No se pudo rechazar la donación',
        error.response
          ?.data
          ?.error ||
          'Ocurrió un error al rechazar la donación.'
      );

    }
    finally {

      setLoadingAccionDonacion(
        false
      );

    }

  };

 // ======================================================
// COORDINAR DONACIÓN RECIBIDA
// ======================================================

const handleCoordinarDonacionRecibida =
  async (
    donacion,
    detalleCoordinacion,
    telefonoContacto
  ) => {

    try {

      setLoadingAccionDonacion(
        true
      );


      const token =
        await obtenerToken();


      if (!token) {

        await eliminarToken();

        setCurrentScreen(
          'A01'
        );

        return;

      }


      const data =
        await coordinarDonacionRecibida(
          token,
          donacion.id_donacion,
          detalleCoordinacion,
          telefonoContacto
        );


      setDonacionRecibidaSeleccionada(
        (actual) => ({
          ...actual,
          ...data.donacion
        })
      );


      await cargarDonacionesRecibidas(
        estadoFiltroDonacionesRecibidas
      );


      showAlert(
        'success',
        'Entrega coordinada',
        'La coordinación de la donación fue registrada correctamente.'
      );

    }
    catch (error) {

      const status =
        error.response?.status;


      if (
        !status ||
        status >= 500
      ) {

        console.error(
          'ERROR AL COORDINAR DONACIÓN RECIBIDA:',
          error
        );

      }


      if (
        error.response
          ?.status === 401
      ) {

        await eliminarToken();

        setCurrentScreen(
          'A01'
        );


        showAlert(
          'error',
          'Sesión finalizada',
          'Tu sesión venció. Iniciá sesión nuevamente.'
        );

        return;

      }


      showAlert(
        'error',
        'No se pudo coordinar la donación',
        error.response
          ?.data
          ?.error ||
          'Ocurrió un error al coordinar la entrega.'
      );

    }
    finally {

      setLoadingAccionDonacion(
        false
      );

    }

  };

  // ======================================================
// MARCAR DONACIÓN COMO RECIBIDA
// ======================================================

const handleMarcarDonacionRecibida =
  async (
    donacion
  ) => {

    try {

      setLoadingAccionDonacion(
        true
      );


      const token =
        await obtenerToken();


      if (!token) {

        await eliminarToken();

        setCurrentScreen(
          'A01'
        );

        return;

      }


      const data =
        await marcarDonacionComoRecibida(
          token,
          donacion.id_donacion
        );


      setDonacionRecibidaSeleccionada(
          (actual) => ({
            ...actual,
            ...data.donacion
          })
        );


      await cargarDonacionesRecibidas(
        estadoFiltroDonacionesRecibidas
      );


      showAlert(
        'success',
        'Donación recibida',
        'La recepción de la donación fue registrada correctamente.'
      );

    }
    catch (error) {

      console.error(
        'ERROR AL MARCAR DONACIÓN COMO RECIBIDA:',
        error
      );


      if (
        error.response
          ?.status === 401
      ) {

        await eliminarToken();

        setCurrentScreen(
          'A01'
        );


        showAlert(
          'error',
          'Sesión finalizada',
          'Tu sesión venció. Iniciá sesión nuevamente.'
        );

        return;

      }


      showAlert(
        'error',
        'No se pudo registrar la recepción',
        error.response
          ?.data
          ?.error ||
          'Ocurrió un error al marcar la donación como recibida.'
      );

    }
    finally {

      setLoadingAccionDonacion(
        false
      );

    }

  };


  // ======================================================
// INVALIDAR APERTURA DE ORGANIZACIÓN PARA DONACIONES
// ======================================================

const invalidarAperturaOrganizacionDonacion = () => {

  solicitudDetalleOrganizacionDonacion.current += 1;

  aperturaDonacionEnCurso.current = null;

  setLoadingDetalleDonacion(false);

  setErrorDetalleOrganizacionDonacion(null);

  setIdOrganizacionDonacionSolicitada(null);

  setOrganizacionDonacionSeleccionada(null);

};

// ======================================================
// INVALIDAR PREPARACIÓN DE DONACIONES
// ======================================================

const invalidarPreparacionDonacion = () => {

  preparacionDonacionEnCurso.current = null;

  setPreparandoDonacion(false);

  setIdOrganizacionDonando(null);

  setLoadingCategoriasDonacion(false);

};

 // ======================================================
// CARGAR DETALLE DE ORGANIZACIÓN PARA DONACIONES
// MEJORAS UI/UX - ACTIVIDAD 2.3
// ======================================================

const cargarDetalleOrganizacionDonacion =
  async (idOrganizacion) => {

    // ==================================================
    // 1. VALIDAR APERTURA
    // ==================================================

  if (

  !idOrganizacion ||

  aperturaDonacionEnCurso.current !== null ||

  preparacionDonacionEnCurso.current !== null

) {

  return false;

}

    const idSolicitud =
      ++solicitudDetalleOrganizacionDonacion.current;


    aperturaDonacionEnCurso.current =
      idSolicitud;


    const solicitudVigente = () =>

      solicitudDetalleOrganizacionDonacion.current ===
        idSolicitud;


    // ==================================================
    // 2. PREPARAR ESTADOS
    // ==================================================

    setIdOrganizacionDonacionSolicitada(
      idOrganizacion
    );

    setOrganizacionDonacionSeleccionada(null);

    setErrorDetalleOrganizacionDonacion(null);

    setLoadingDetalleDonacion(true);


    // ==================================================
    // 3. NAVEGACIÓN INMEDIATA
    // ==================================================

    setCurrentScreen(
      'DETALLE_ORGANIZACION_DONACION'
    );


    // ==================================================
    // 4. CONSULTAR BACKEND
    // ==================================================

    try {

      const token =
        await obtenerToken();


      if (!solicitudVigente()) {

        return false;

      }


      if (!token) {

        invalidarAperturaOrganizacionDonacion();

        setCurrentScreen('A01');

        showAlert(

          'error',

          'Sesión finalizada',

          'Tu sesión venció. Iniciá sesión nuevamente.'

        );

        return false;

      }

      const data =
        await obtenerDetalleOrganizacionDonacion(

          token,

          idOrganizacion

        );


      // Ignorar respuestas desactualizadas.

      if (!solicitudVigente()) {

        return false;

      }


      const organizacion =
        data?.organizacion;


      if (

        !organizacion ||

        String(organizacion.id_organizacion) !==
          String(idOrganizacion)

      ) {

        setErrorDetalleOrganizacionDonacion({

          titulo:
            'Información no disponible',

          mensaje:
            'No pudimos obtener correctamente los datos de la organización. Intentá nuevamente.',

          reintentable: true,

        });

        return false;

      }


      // ==================================================
      // 5. GUARDAR RESPUESTA VÁLIDA
      // ==================================================

      setOrganizacionDonacionSeleccionada(
        organizacion
      );

      return true;

    }

    catch (error) {

      // La pantalla pudo haber sido abandonada
      // mientras se ejecutaba la consulta.

      if (!solicitudVigente()) {

        return false;

      }


      console.warn(
        '[Detalle organización donación]',
        {
          status: error.response?.status ?? null,
          code: error.code ?? null,
          mensaje: error.message,
        }
      );


      const status =
        error.response?.status;


      // ==================================================
      // 6. SESIÓN VENCIDA
      // ==================================================

      if (status === 401) {

        await eliminarToken();

        if (!solicitudVigente()) {

          return false;

        }

        invalidarAperturaOrganizacionDonacion();

        setCurrentScreen('A01');

        showAlert(

          'error',

          'Sesión finalizada',

          'Tu sesión venció. Iniciá sesión nuevamente.'

        );

        return false;

      }


      // ==================================================
      // 7. ORGANIZACIÓN NO DISPONIBLE
      // ==================================================

      if (

        status === 404 ||

        status === 410

      ) {

        setErrorDetalleOrganizacionDonacion({

          titulo:
            'Organización no disponible',

          mensaje:
            'Esta organización ya no se encuentra disponible para recibir donaciones.',

          reintentable: false,

        });

        return false;

      }


      // ==================================================
      // 8. ACCESO NO PERMITIDO
      // ==================================================

      if (status === 403) {

        setErrorDetalleOrganizacionDonacion({

          titulo:
            'Acceso no disponible',

          mensaje:
            'No tenés permiso para consultar esta organización.',

          reintentable: false,

        });

        return false;

      }


      // ==================================================
      // 9. IDENTIFICADOR INVÁLIDO
      // ==================================================

      if (status === 400) {

        setErrorDetalleOrganizacionDonacion({

          titulo:
            'Organización no válida',

          mensaje:
            'No se pudo identificar correctamente la organización seleccionada.',

          reintentable: false,

        });

        return false;

      }


      // ==================================================
      // 10. ERROR RECUPERABLE
      // ==================================================

      setErrorDetalleOrganizacionDonacion({

        titulo:
          'No pudimos cargar la organización',

        mensaje:

          !error.response

            ? 'Revisá tu conexión a Internet e intentá nuevamente.'

            : 'Ocurrió un problema al consultar la organización. Intentá nuevamente en unos momentos.',

        reintentable: true,

      });


      return false;

    }

    finally {

      // Una solicitud anterior no debe modificar
      // los estados de una apertura posterior.

      if (solicitudVigente()) {

        aperturaDonacionEnCurso.current = null;

        setLoadingDetalleDonacion(false);

      }

    }

  };

  // ======================================================
// INVALIDAR CONSULTAS AL ABANDONAR EL DETALLE
// MEJORAS UI/UX - ACTIVIDAD 2.3
// ======================================================

React.useEffect(() => {

  const permaneceEnDetalle =

    currentScreen ===
      'DETALLE_ORGANIZACION_DONACION';


  if (

    !permaneceEnDetalle &&

    aperturaDonacionEnCurso.current !== null

  ) {

    solicitudDetalleOrganizacionDonacion.current += 1;

    aperturaDonacionEnCurso.current = null;

    setLoadingDetalleDonacion(false);

    setErrorDetalleOrganizacionDonacion(null);

    setIdOrganizacionDonacionSolicitada(null);

  }

}, [currentScreen]);


  // ======================================================
// PREPARAR FORMULARIO DE DONACIÓN
// MEJORAS UI/UX - ACTIVIDAD 2.3
// ======================================================

const prepararFormularioDonacion = async (

  organizacion,

  origen = 'DETALLE_ORGANIZACION_DONACION'

) => {

  // ====================================================
  // 1. VALIDAR SOLICITUD
  // ====================================================

  const idOrganizacion =
    organizacion?.id_organizacion;

  const origenValido =

    origen === 'VOLUNTARIO_DONAR' ||

    origen === 'DETALLE_ORGANIZACION_DONACION';


  if (

    !idOrganizacion ||

    !origenValido ||

    currentScreen !== origen ||

    preparacionDonacionEnCurso.current !== null ||

    aperturaDonacionEnCurso.current !== null ||

    loadingDonacion ||

    loadingDetalleDonacion ||

    loadingCategoriasDonacion ||

    loadingRegistroDonacion

  ) {

    return false;

  }


  // ====================================================
  // 2. IDENTIFICAR OPERACIÓN
  // ====================================================

  const operacion = {

    idOrganizacion: String(idOrganizacion),

    origen,

  };

  preparacionDonacionEnCurso.current =
    operacion;

  const operacionVigente = () =>

    preparacionDonacionEnCurso.current ===
      operacion;


  setPreparandoDonacion(true);

  setIdOrganizacionDonando(idOrganizacion);

  setLoadingCategoriasDonacion(true);


  let token = null;


  try {

    // ==================================================
    // 3. RECUPERAR SESIÓN
    // ==================================================

    token = await obtenerToken();

    if (!operacionVigente()) {

      return false;

    }

    if (!token) {

      setCurrentScreen('A01');

      showAlert(

        'error',

        'Sesión finalizada',

        'Tu sesión venció. Iniciá sesión nuevamente.'

      );

      return false;

    }


    // ==================================================
    // 4. CONSULTAR ORGANIZACIÓN ACTUALIZADA
    // ==================================================

    const dataOrganizacion =

      await obtenerDetalleOrganizacionDonacion(

        token,

        idOrganizacion

      );


    if (!operacionVigente()) {

      return false;

    }


    const organizacionActualizada =
      dataOrganizacion?.organizacion;


    // ==================================================
    // 5. VALIDAR ORGANIZACIÓN
    // ==================================================

    if (

      !organizacionActualizada ||

      String(
        organizacionActualizada.id_organizacion
      ) !== String(idOrganizacion)

    ) {

      showAlert(

        'error',

        'Organización no disponible',

        'No pudimos obtener los datos de la organización seleccionada.'

      );

      return false;

    }


    if (

      organizacionActualizada.estado_verificacion !==
        'VERIFICADA'

    ) {

      showAlert(

        'warning',

        'Organización no disponible',

        'Esta organización no se encuentra habilitada para recibir donaciones.'

      );

      return false;

    }


    // ==================================================
    // 6. CONSULTAR CATEGORÍAS
    // ==================================================

    const dataCategorias =
      await obtenerCategoriasDonacion(token);


    if (!operacionVigente()) {

      return false;

    }


    const categorias =

      Array.isArray(dataCategorias?.categorias)

        ? dataCategorias.categorias

        : [];


    if (categorias.length === 0) {

      showAlert(

        'warning',

        'Categorías no disponibles',

        'Por el momento no hay categorías de donación disponibles. Intentá nuevamente más tarde.'

      );

      return false;

    }


    // ==================================================
    // 7. VERIFICAR VIGENCIA DE LA SESIÓN
    // ==================================================

    const tokenActual =
      await obtenerToken();


    if (

      !operacionVigente() ||

      tokenActual !== token

    ) {

      return false;

    }


    // ==================================================
    // 8. PREPARAR FORMULARIO
    // ==================================================

    setOrganizacionDonacionSeleccionada(
      organizacionActualizada
    );

    setCategoriasDonacion(categorias);

    setErrorDetalleOrganizacionDonacion(null);

    origenFormularioDonacion.current =
      origen;



    // ==================================================
    // 10. ABRIR FORMULARIO
    // ==================================================

    setCurrentScreen(
      'REGISTRAR_DONACION'
    );


    return true;

  }

  catch (error) {

    // ==================================================
    // 11. IGNORAR OPERACIONES INVALIDADAS
    // ==================================================

    if (!operacionVigente()) {

      return false;

    }


    if (token) {

      const tokenActual =
        await obtenerToken();

      if (

        !operacionVigente() ||

        tokenActual !== token

      ) {

        return false;

      }

    }


    const status =
      error.response?.status;


    console.warn(

      '[Preparación de donación]',

      {

        status: status ?? null,

        code: error.code ?? null,

        mensaje: error.message,

      }

    );


    // ==================================================
    // 12. SESIÓN VENCIDA
    // ==================================================

    if (status === 401) {

      await eliminarToken();

      if (!operacionVigente()) {

        return false;

      }

      setCurrentScreen('A01');

      showAlert(

        'error',

        'Sesión finalizada',

        'Tu sesión venció. Iniciá sesión nuevamente.'

      );

      return false;

    }


    // ==================================================
    // 13. ORGANIZACIÓN NO DISPONIBLE
    // ==================================================

    if (

      status === 404 ||

      status === 410 ||

      status === 403

    ) {

      showAlert(

        'warning',

        'Donación no disponible',

        'No es posible iniciar una donación para esta organización en este momento.'

      );

      return false;

    }


    // ==================================================
    // 14. ERROR RECUPERABLE
    // ==================================================

    showAlert(

      'error',

      'No pudimos preparar tu donación',

      !error.response

        ? 'Verificá tu conexión a Internet e intentá nuevamente.'

        : 'Ocurrió un inconveniente al preparar el formulario. Intentá nuevamente.'

    );


    return false;

  }

  finally {

    // ==================================================
    // 15. FINALIZAR OPERACIÓN VIGENTE
    // ==================================================

    if (operacionVigente()) {

      invalidarPreparacionDonacion();

    }

  }

};

// ======================================================
// PROTEGER PREPARACIÓN DE DONACIONES
// ======================================================

React.useLayoutEffect(() => {

  const operacion =
    preparacionDonacionEnCurso.current;

  if (

    operacion &&

    currentScreen !== operacion.origen

  ) {

    invalidarPreparacionDonacion();

  }

}, [currentScreen]);

// ======================================================
// REGRESAR DESDE EL FORMULARIO DE DONACIÓN
// MEJORAS UI/UX - ACTIVIDAD 2.3
// ======================================================

const volverDesdeFormularioDonacion = () => {

  const origen =
    origenFormularioDonacion.current;


  // ====================================================
  // REGRESAR AL LISTADO
  // ====================================================

  if (origen === 'VOLUNTARIO_DONAR') {

    invalidarAperturaOrganizacionDonacion();

    restauracionScrollVoluntario.current = {

      pantalla: 'VOLUNTARIO_DONAR',

      posicion: scrollYDonacion,

    };

    setCurrentScreen(
      'VOLUNTARIO_DONAR'
    );

    return;

  }


  // ====================================================
  // REGRESAR A LA FICHA INSTITUCIONAL
  // ====================================================

  setCurrentScreen(
    'DETALLE_ORGANIZACION_DONACION'
  );

};

  // ======================================================
// REGISTRAR DONACIÓN
// MEJORAS UI/UX - ACTIVIDAD 2.4
// ======================================================

const handleRegistrarDonacion = async (
  datos,
  idempotencyKey,
  imagenSeleccionada,
  opciones = {}
) => {

  // ====================================================
  // 1. EVITAR SOLICITUDES SIMULTÁNEAS
  // ====================================================

  if (registroDonacionEnCurso.current) {

    return {
      estado: 'INCIERTO',
      mensaje: 'Ya existe una operación en curso.',
    };

  }

  registroDonacionEnCurso.current = true;

  setLoadingRegistroDonacion(true);


  // Si la donación ya fue registrada, reutilizarla.

  let donacionRegistrada =
    opciones.donacionRegistrada || null;

  let envioDonacionIniciado = false;


  try {

    // ==================================================
    // 2. RECUPERAR SESIÓN
    // ==================================================

    const token = await obtenerToken();

    if (
      !token ||
      (
        opciones.tokenEsperado &&
        token !== opciones.tokenEsperado
      )
    ) {

      return {
        estado: 'SESION_INVALIDA',
        donacion: donacionRegistrada,
        mensaje:
          'Tu sesión no está disponible. Iniciá sesión nuevamente.',
      };

    }


    // ==================================================
    // 3. REGISTRAR DONACIÓN
    // ==================================================

    if (!donacionRegistrada?.id_donacion) {

      if (
        !organizacionDonacionSeleccionada
          ?.id_organizacion ||
        String(datos?.id_organizacion) !==
          String(
            organizacionDonacionSeleccionada
              .id_organizacion
          )
      ) {

        return {
          estado: 'RECHAZADO',
          mensaje:
            'No se pudo identificar la organización destinataria.',
        };

      }

      if (!idempotencyKey) {

        return {
          estado: 'RECHAZADO',
          mensaje:
            'No se pudo identificar la operación de registro.',
        };

      }


      opciones.onCambiarFase?.(
        'ENVIANDO_DONACION'
      );

      envioDonacionIniciado = true;


      const respuesta = await registrarDonacion(
        token,
        datos,
        idempotencyKey
      );


      donacionRegistrada =
        respuesta?.donacion ||
        respuesta;


      // No confirmar una donación sin identificador.

      if (!donacionRegistrada?.id_donacion) {

        return {
          estado: 'INCIERTO',
          mensaje:
            'El servidor respondió, pero no pudimos identificar la donación registrada.',
        };

      }

    }


    // ==================================================
    // 4. ADJUNTAR IMAGEN OPCIONAL
    // ==================================================

    if (imagenSeleccionada?.uri) {

      opciones.onCambiarFase?.(
        'SUBIENDO_IMAGEN'
      );

      try {

        const tokenActual = await obtenerToken();

        if (tokenActual !== token) {

          return {
            estado: 'SESION_INVALIDA',
            donacion: donacionRegistrada,
            mensaje:
              'Tu donación fue registrada, pero la sesión cambió antes de adjuntar la imagen.',
          };

        }

        await subirImagenDonacion(
          token,
          donacionRegistrada.id_donacion,
          imagenSeleccionada
        );

      }

      catch (errorImagen) {

        console.warn(
          'ERROR AL ADJUNTAR IMAGEN:',
          errorImagen.response?.status ||
          errorImagen.message
        );

        if (errorImagen.response?.status === 401) {

          return {
            estado: 'SESION_INVALIDA',
            donacion: donacionRegistrada,
            mensaje:
              'Tu donación fue registrada, pero tu sesión venció durante la carga de la imagen.',
          };

        }

        return {
          estado: 'IMAGEN_PENDIENTE',
          donacion: donacionRegistrada,
          mensaje:
            'Tu donación fue registrada correctamente, pero no pudimos confirmar la carga de la imagen.',
        };

      }

    }


    // ==================================================
    // 5. REGISTRO COMPLETADO
    // ==================================================

    return {
      estado: 'COMPLETADO',
      donacion: donacionRegistrada,
    };

  }

  catch (error) {

    const status =
      error.response?.status;

    const mensajeBackend =
      error.response?.data?.mensaje ||
      error.response?.data?.error;

    console.warn(
      'ERROR AL REGISTRAR DONACIÓN:',
      status || error.message
    );


    // ==================================================
    // 6. CONTROLAR SESIÓN INVÁLIDA
    // ==================================================

    if (status === 401) {

      return {
        estado: 'SESION_INVALIDA',
        donacion: donacionRegistrada,
        mensaje:
          'Tu sesión venció. Iniciá sesión nuevamente.',
      };

    }


    // ==================================================
    // 7. CONTROLAR RECHAZOS DEL SERVIDOR
    // ==================================================

    if (
      [400, 403, 404, 422].includes(status) &&
      !opciones.esReintento
    ) {

      return {
        estado: 'RECHAZADO',
        mensaje:
          typeof mensajeBackend === 'string'
            ? mensajeBackend
            : 'No fue posible registrar la donación. Revisá los datos ingresados.',
      };

    }


    // ==================================================
    // 8. CONTROLAR RESULTADOS INCIERTOS
    // ==================================================

    return {
      estado: envioDonacionIniciado ||
        opciones.esReintento
          ? 'INCIERTO'
          : 'RECHAZADO',

      mensaje:
        'No pudimos confirmar el registro. Verificá tu conexión e intentá nuevamente.',
    };

  }

  finally {

    registroDonacionEnCurso.current = false;

    setLoadingRegistroDonacion(false);

  }

};

// ======================================================
// MIS DONACIONES - VOLUNTARIO
// ======================================================
const cargarMisDonaciones = async (
  estado = null
) => {

  const idSolicitud =
    ++solicitudMisDonaciones.current;


  const solicitudVigente = () =>

    idSolicitud ===
      solicitudMisDonaciones.current;


  const mismoFiltro =

    ultimoFiltroDonacionesCargado.current ===
      estado;


  setLoadingMisDonaciones(true);

  setErrorMisDonaciones(null);


  // Evitar mostrar donaciones de otro filtro.

  if (!mismoFiltro) {

    setDonacionesVoluntario([]);

    setMisDonacionesCargadas(false);

    ultimoFiltroDonacionesCargado.current =
      undefined;

  }


  let token = null;


  try {

    token = await obtenerToken();


    if (!solicitudVigente()) {

      return false;

    }


    // ================================================
    // VALIDAR SESIÓN
    // ================================================

    if (!token) {

      setDonacionesVoluntario([]);

      setMisDonacionesCargadas(false);

      setCurrentScreen('A01');

      showAlert(

        'error',

        'Sesión finalizada',

        'Tu sesión no es válida. Iniciá sesión nuevamente.'

      );

      return false;

    }


    // ================================================
    // CONSULTAR DONACIONES
    // ================================================

    const data = await obtenerMisDonaciones(

      token,

      estado

    );


    if (!solicitudVigente()) {

      return false;

    }


    const tokenActual = await obtenerToken();


    if (

      !solicitudVigente() ||

      tokenActual !== token

    ) {

      return false;

    }


    // ================================================
    // VALIDAR RESPUESTA
    // ================================================

    if (!Array.isArray(data?.donaciones)) {

      throw new Error(

        'La respuesta de donaciones no es válida.'

      );

    }


    // ================================================
    // GUARDAR RESULTADOS
    // ================================================

    ultimoFiltroDonacionesCargado.current =
      estado;


    setDonacionesVoluntario(

      data.donaciones

    );


    setMisDonacionesCargadas(true);

    return true;

  }

  catch (error) {

    if (!solicitudVigente()) {

      return false;

    }


    if (token) {

      const tokenActual = await obtenerToken();


      if (

        !solicitudVigente() ||

        tokenActual !== token

      ) {

        return false;

      }

    }


    // ================================================
    // SESIÓN VENCIDA
    // ================================================

    if (error.response?.status === 401) {

      await eliminarToken();


      if (!solicitudVigente()) {

        return false;

      }


      setDonacionesVoluntario([]);

      setMisDonacionesCargadas(false);

      setCurrentScreen('A01');


      showAlert(

        'error',

        'Sesión finalizada',

        'Tu sesión venció. Iniciá sesión nuevamente.'

      );

      return false;

    }


    // ================================================
    // ERROR CONTEXTUAL DEL LISTADO
    // ================================================

    console.warn(

      'ERROR AL CARGAR MIS DONACIONES:',

      error.response?.status ||
        error.message

    );


    setErrorMisDonaciones(

      'No pudimos cargar tus donaciones. Verificá tu conexión e intentá nuevamente.'

    );


    return false;

  }

  finally {

    if (solicitudVigente()) {

      setLoadingMisDonaciones(false);

    }

  }

};


  // ======================================================
// CONSULTAR DETALLE DE DONACIÓN EXPANDIDA
// ======================================================

const consultarDetalleDonacionExpandida = async (
  idDonacion
) => {

  if (

    consultaDetalleDonacionEnCurso.current ||

    String(
      donacionExpandidaRef.current?.idDonacion
    ) !== String(idDonacion)

  ) {

    return false;

  }


  consultaDetalleDonacionEnCurso.current =
    true;


  const idSolicitud =
    ++solicitudDetalleDonacionPropia.current;


  const solicitudVigente = () =>

    idSolicitud ===
      solicitudDetalleDonacionPropia.current &&

    String(
      donacionExpandidaRef.current?.idDonacion
    ) === String(idDonacion);


  setLoadingDetalleDonacionPropia(true);

  setErrorDetalleDonacionPropia(null);


  let token = null;


  try {

    token = await obtenerToken();


    if (!solicitudVigente()) {

      return false;

    }


    // VALIDAR SESIÓN

    if (!token) {

      cerrarDetalleDonacionExpandida();

      setCurrentScreen('A01');

      showAlert(

        'error',

        'Sesión finalizada',

        'Tu sesión no es válida. Iniciá sesión nuevamente.'

      );

      return false;

    }


    // CONSULTAR DETALLE

    const data =
      await obtenerDetalleDonacion(

        token,

        idDonacion

      );


    if (!solicitudVigente()) {

      return false;

    }


    const tokenActual =
      await obtenerToken();


    if (

      !solicitudVigente() ||

      tokenActual !== token

    ) {

      return false;

    }


    // VALIDAR RESPUESTA

    const detalle =
      data?.donacion;


    if (

      !detalle?.id_donacion ||

      String(detalle.id_donacion) !==
        String(idDonacion)

    ) {

      throw new Error(

        'El detalle recibido no corresponde a la donación solicitada.'

      );

    }


    // GUARDAR INFORMACIÓN ACTUALIZADA

    setDonacionSeleccionada(detalle);


    return true;

  }

  catch (error) {

    if (!solicitudVigente()) {

      return false;

    }


    if (token) {

      const tokenActual =
        await obtenerToken();


      if (

        !solicitudVigente() ||

        tokenActual !== token

      ) {

        return false;

      }

    }


    const status =
      error.response?.status;


    // SESIÓN VENCIDA

    if (status === 401) {

      await eliminarToken();


      if (!solicitudVigente()) {

        return false;

      }


      cerrarDetalleDonacionExpandida();

      setCurrentScreen('A01');

      showAlert(

        'error',

        'Sesión finalizada',

        'Tu sesión venció. Iniciá sesión nuevamente.'

      );

      return false;

    }


    // DONACIÓN NO DISPONIBLE

    if (

      status === 404 ||

      status === 410 ||

      status === 403

    ) {

      setErrorDetalleDonacionPropia({

        titulo: 'Donación no disponible',

        mensaje:

          'Esta donación ya no se encuentra disponible para consultar.',

        reintentable: false,

      });

      return false;

    }


    // ERROR RECUPERABLE

    console.warn(

      'ERROR AL CONSULTAR DONACIÓN EXPANDIDA:',

      status || error.message

    );


    setErrorDetalleDonacionPropia({

      titulo:

        'No pudimos cargar el detalle',

      mensaje:

        'Verificá tu conexión e intentá nuevamente.',

      reintentable: true,

    });


    return false;

  }

  finally {

    if (solicitudVigente()) {

      consultaDetalleDonacionEnCurso.current =
        false;

      setLoadingDetalleDonacionPropia(false);

    }

  }

};

// ======================================================
// ABRIR DONACIÓN MEDIANTE EXPANSIÓN
// ======================================================

const abrirDetalleDonacionExpandida = (

  idDonacion,

  preview,

  origin

) => {

  if (

    currentScreen !== 'MIS_DONACIONES' ||

    !idDonacion ||

    !preview ||

    String(preview.id_donacion) !==
      String(idDonacion) ||

    donacionExpandidaRef.current != null

  ) {

    return false;

  }


  const seleccion = {

    idDonacion,

    preview,

    origin: origin || null,

  };


  // Bloqueo inmediato frente a pulsaciones repetidas.

  donacionExpandidaRef.current =
    seleccion;


  setDonacionSeleccionada(null);

  setErrorDetalleDonacionPropia(null);

  setLoadingDetalleDonacionPropia(true);


  // Abrir inmediatamente el detalle.

  setDetalleDonacionExpandido(
    seleccion
  );


  // Consultar el servidor mientras
  // se ejecuta la animación.

  void consultarDetalleDonacionExpandida(

    idDonacion

  );


  return true;

};

// ======================================================
// CERRAR DETALLE EXPANDIDO
// ======================================================

const cerrarDetalleDonacionExpandida = () => {

  // Invalidar respuestas pendientes.

  solicitudDetalleDonacionPropia.current += 1;


  consultaDetalleDonacionEnCurso.current =
    false;


  donacionExpandidaRef.current =
    null;


  setDetalleDonacionExpandido(null);

  setDonacionSeleccionada(null);

  setErrorDetalleDonacionPropia(null);

  setLoadingDetalleDonacionPropia(false);

};

// ======================================================
// REINTENTAR CONSULTA DEL DETALLE
// ======================================================

const reintentarDetalleDonacionExpandida = () => {

  const seleccion =
    donacionExpandidaRef.current;

  if (!seleccion?.idDonacion) {

    return false;

  }

  return consultarDetalleDonacionExpandida(
    seleccion.idDonacion
  );

};
// ======================================================
// PROTEGER CONTEXTO DEL DETALLE EXPANDIDO
// ======================================================

useEffect(() => {

  if (

    currentScreen !== 'MIS_DONACIONES' &&

    donacionExpandidaRef.current != null

  ) {

    cerrarDetalleDonacionExpandida();

  }

}, [currentScreen]);

  // ======================================================
// OBTENER CANTIDAD DE NOTIFICACIONES NO LEÍDAS
// ======================================================

const cargarCantidadNoLeidas = async () => {

  const idConsulta =
    ++consultaContadorNotificacionesRef.current;

  const versionSesion =
    versionSesionRef.current;


  try {

    const token = await obtenerToken();

    if (!token) {

      return false;

    }


    const data =
      await obtenerCantidadNoLeidas(token);


    const tokenActual =
      await obtenerToken();


    if (

      idConsulta !==
        consultaContadorNotificacionesRef.current ||

      versionSesion !== versionSesionRef.current ||

      token !== tokenActual

    ) {

      return false;

    }


    const cantidad = Number(data?.cantidad);


    if (

      !Number.isInteger(cantidad) ||

      cantidad < 0

    ) {

      throw new Error(
        'El contador de notificaciones no es válido.'
      );

    }


    setCantidadNoLeidas(cantidad);

    return true;

  }

  catch (error) {

    console.warn(
      'No se pudo consultar el contador de notificaciones:',
      error.message
    );

    return false;

  }

};

// ======================================================
// CARGAR HISTORIAL DE NOTIFICACIONES
// ======================================================

const cargarNotificacionesVoluntario = async (

  cargarMas = false

) => {

  const agregar = cargarMas === true;


  if (

    agregar &&

    (

      cargandoMasNotificaciones ||

      loadingNotificaciones ||

      !hayMasNotificaciones ||

      operacionNotificacionesRef.current

    )

  ) {

    return false;

  }


  const idConsulta =
    ++consultaNotificacionesRef.current;

  const versionSesion =
    versionSesionRef.current;


  const consultaVigente = () => (

    idConsulta === consultaNotificacionesRef.current &&

    versionSesion === versionSesionRef.current

  );


  if (agregar) {

    setCargandoMasNotificaciones(true);

  } else {

    setLoadingNotificaciones(true);

    setCargandoMasNotificaciones(false);

  }


  setErrorNotificaciones(null);


  let token = null;


  try {

    token = await obtenerToken();


    if (!consultaVigente()) {

      return false;

    }


    if (!token) {

      throw new Error(
        'Tu sesión no está disponible.'
      );

    }


    const limite = agregar

      ? LIMITE_NOTIFICACIONES

      : Math.max(
          LIMITE_NOTIFICACIONES,
          offsetNotificacionesRef.current
        );


    const offset = agregar

      ? offsetNotificacionesRef.current

      : 0;


    // Consultar en páginas de hasta 100 elementos,
    // respetando el límite admitido por el backend.

    const recibidas = [];

    let quedanMas = true;


    while (

      recibidas.length < limite &&

      quedanMas

    ) {

      const cantidadSolicitada = Math.min(

        100,

        limite - recibidas.length

      );


      const data =
        await obtenerMisNotificaciones(token, {

          limite: cantidadSolicitada,

          offset: offset + recibidas.length,

        });


      if (!consultaVigente()) {

        return false;

      }


      if (!Array.isArray(data?.notificaciones)) {

        throw new Error(
          'La respuesta de notificaciones no es válida.'
        );

      }


      recibidas.push(...data.notificaciones);


      quedanMas =

        data.notificaciones.length === cantidadSolicitada;

    }


    const tokenActual = await obtenerToken();


    if (

      !consultaVigente() ||

      tokenActual !== token

    ) {

      return false;

    }


    setNotificacionesVoluntario(anteriores => {

      const combinadas = agregar

        ? [...anteriores, ...recibidas]

        : recibidas;


      const unicas = new Map();


      combinadas.forEach(item => {

        if (item?.id_notificacion) {

          unicas.set(
            item.id_notificacion,
            item
          );

        }

      });


      return Array.from(unicas.values());

    });


    offsetNotificacionesRef.current =

      offset + recibidas.length;


    setHayMasNotificaciones(quedanMas);


    await cargarCantidadNoLeidas();


    return consultaVigente();

  }

  catch (error) {

    if (!consultaVigente()) {

      return false;

    }


    const tokenActual = await obtenerToken();


    if (

      !consultaVigente() ||

      (token && tokenActual !== token)

    ) {

      return false;

    }


    if (error.response?.status === 401) {

      await eliminarToken();

      if (!consultaVigente()) {
        return false;
      }

      setNotificacionesVoluntario([]);

      setCantidadNoLeidas(0);

      setHayMasNotificaciones(false);

      offsetNotificacionesRef.current = 0;

      setCurrentScreen('A01');

      return false;

    }


    setErrorNotificaciones(

      'No pudimos cargar las notificaciones. ' +

      'Verificá tu conexión e intentá nuevamente.'

    );


    return false;

  }

  finally {

    if (consultaVigente()) {

      setLoadingNotificaciones(false);

      setCargandoMasNotificaciones(false);

    }

  }

};
// ======================================================
// MARCAR NOTIFICACIÓN COMO LEÍDA
// ======================================================

// ======================================================
// OPERACIONES SOBRE NOTIFICACIONES
// MEJORAS UI/UX - ACTIVIDAD 2.13
// ======================================================

const ejecutarOperacionNotificaciones = async (

  operacion,

  notificacion = null

) => {

  if (operacionNotificacionesRef.current) {

    return false;

  }


  const identificador = Symbol('notificacion');

  const versionSesion =
    versionSesionRef.current;


  operacionNotificacionesRef.current =
    identificador;


  const operacionVigente = () => (

    versionSesion === versionSesionRef.current &&

    operacionNotificacionesRef.current === identificador

  );


  let token = null;


  try {

    token = await obtenerToken();


    if (!operacionVigente()) {

      return false;

    }


    if (!token) {

      throw new Error(
        'Tu sesión no está disponible.'
      );

    }


    const id = notificacion?.id_notificacion;


    // ==================================================
    // EJECUTAR OPERACIÓN
    // ==================================================

    let resultado;


    switch (operacion) {

      case 'MARK_READ':

        if (!id) {
          throw new Error('Notificación no identificada.');
        }

        resultado = await marcarNotificacionLeida(
          token,
          id
        );

        break;


      case 'HIDE':

        if (!id) {
          throw new Error('Notificación no identificada.');
        }

        resultado = await ocultarNotificacion(
          token,
          id
        );

        break;


      case 'RESTORE':

        if (!id) {
          throw new Error('Notificación no identificada.');
        }

        resultado = await restaurarNotificacion(
          token,
          id
        );

        break;


      case 'MARK_ALL_READ':

        resultado = await marcarTodasNotificacionesLeidas(
          token
        );

        break;


      case 'HIDE_READ':

        resultado = await ocultarNotificacionesLeidas(
          token
        );

        break;


      case 'HIDE_ALL':

        resultado = await ocultarTodasLasNotificaciones(
          token
        );

        break;


      default:

        throw new Error(
          'Operación de notificación desconocida.'
        );

    }


    // ==================================================
    // VALIDAR SESIÓN Y RESPUESTA
    // ==================================================

    const tokenActual =
      await obtenerToken();


    if (

      !operacionVigente() ||

      tokenActual !== token

    ) {

      return false;

    }


const individual =

  operacion === 'MARK_READ' ||

  operacion === 'HIDE';

    if (individual) {

      if (

        resultado?.notificacion?.id_notificacion !== id

      ) {

        throw new Error(
          'La respuesta no corresponde a la notificación solicitada.'
        );

      }

    } else {

      if (

        !Number.isInteger(resultado?.cantidad) ||

        resultado.cantidad < 0

      ) {

        throw new Error(
          'La respuesta de actualización no es válida.'
        );

      }

    }


    // Invalidar consultas anteriores a la modificación.

    consultaNotificacionesRef.current += 1;

    consultaContadorNotificacionesRef.current += 1;

    setLoadingNotificaciones(false);

    setCargandoMasNotificaciones(false);


    // ==================================================
    // ACTUALIZACIÓN LOCAL
    // ==================================================

    if (operacion === 'MARK_READ') {

      const actualizada =
        resultado.notificacion;


      setNotificacionesVoluntario(anteriores =>

        anteriores.map(item =>

          item.id_notificacion === id

            ? {

                ...item,

                leida_en: actualizada.leida_en,

              }

            : item

        )

      );

    }


    if (operacion === 'HIDE') {

      setNotificacionesVoluntario(anteriores =>

        anteriores.filter(item =>

          item.id_notificacion !== id

        )

      );

    }


    if (operacion === 'MARK_ALL_READ') {

      const fecha = new Date().toISOString();


      setNotificacionesVoluntario(anteriores =>

        anteriores.map(item => ({

          ...item,

          leida_en: item.leida_en || fecha,

        }))

      );

    }


    if (operacion === 'HIDE_READ') {

      setNotificacionesVoluntario(anteriores =>

        anteriores.filter(item => !item.leida_en)

      );

    }


    if (operacion === 'HIDE_ALL') {

      setNotificacionesVoluntario([]);

    }


    // ==================================================
    // SINCRONIZAR CON EL SERVIDOR
    // ==================================================

    // Al restaurar, recuperamos desde el servidor la
    // posición cronológica original de la notificación.
    // También reajustamos la paginación después de ocultar.

    await cargarNotificacionesVoluntario(false);


    return operacionVigente();

  }

  catch (error) {

    if (!operacionVigente()) {

      return false;

    }


    const tokenActual =
      await obtenerToken();


    if (

      !operacionVigente() ||

      (token && token !== tokenActual)

    ) {

      return false;

    }


    if (error.response?.status === 401) {

      await eliminarToken();

      if (!operacionVigente()) {
        return false;
      }

      setNotificacionesVoluntario([]);

      setCantidadNoLeidas(0);

      setHayMasNotificaciones(false);

      offsetNotificacionesRef.current = 0;

      setCurrentScreen('A01');

      return false;

    }


    const mensajesError = {

  MARK_READ:
    'No se pudo marcar la notificación como leída.',

  HIDE:
    'No se pudo eliminar la notificación.',

  RESTORE:
    'No se pudo recuperar la notificación.',

  MARK_ALL_READ:
    'No se pudieron marcar todas las notificaciones como leídas.',

  HIDE_READ:
    'No se pudieron eliminar las notificaciones leídas.',

  HIDE_ALL:
    'No se pudieron eliminar todas las notificaciones.',

};


showAlert(

  'error',

  'Notificaciones',

  mensajesError[operacion] ||
    'No se pudo completar la operación.'

);


    return false;

  }

  finally {

    if (operacionVigente()) {

      operacionNotificacionesRef.current = null;

    }

  }

};


// ======================================================
// CONTROLADORES INDIVIDUALES
// ======================================================

const handleMarcarNotificacionLeida = notificacion => (

  ejecutarOperacionNotificaciones(
    'MARK_READ',
    notificacion
  )

);


const handleOcultarNotificacion = notificacion => (

  ejecutarOperacionNotificaciones(
    'HIDE',
    notificacion
  )

);





// ======================================================
// CONTROLADORES MASIVOS
// ======================================================

const handleMarcarTodasNotificacionesLeidas = () => (

  ejecutarOperacionNotificaciones(
    'MARK_ALL_READ'
  )

);


const handleOcultarNotificacionesLeidas = () => (

  ejecutarOperacionNotificaciones(
    'HIDE_READ'
  )

);


const handleOcultarTodasLasNotificaciones = () => (

  ejecutarOperacionNotificaciones(
    'HIDE_ALL'
  )

);

// ======================================================
// ACTUALIZAR CONTADOR DE NOTIFICACIONES
// VOLUNTARIOS Y ORGANIZACIONES
// ACTIVIDAD 3.3.2
// ======================================================

useEffect(() => {

  if (
    currentScreen === 'VOLUNTARIO_INICIO' ||
    currentScreen === 'ORGANIZACION_INICIO'
  ) {

    cargarCantidadNoLeidas();

  }

}, [currentScreen]);


// ======================================================
// ACTUALIZAR NOTIFICACIONES AL RECIBIR PUSH
// ACTIVIDAD 3.3.1
// ======================================================

useEffect(() => {

  const suscripcion =
    Notifications.addNotificationReceivedListener(
          async () => {

      // Actualizar contador de ambos roles.

      if (
        currentScreen === 'VOLUNTARIO_INICIO' ||
        currentScreen === 'ORGANIZACION_INICIO'
      ) {

        await cargarCantidadNoLeidas();

      }

      // Actualizar historial de ambos roles.

      if (
        currentScreen === 'VOLUNTARIO_NOTIFICACIONES' ||
        currentScreen === 'ORGANIZACION_NOTIFICACIONES'
      ) {

        await cargarNotificacionesVoluntario();

      }

    }
    );

  return () => {

    suscripcion.remove();

  };

}, [currentScreen]);

// ======================================================
// NAVEGACIÓN DE COMUNIDAD ADMINISTRATIVA
// MEJORAS UI/UX - ACTIVIDAD 4.2
// ======================================================

const navegarComunidadAdmin = async (

  destino = 'ADMIN_ORGANIZACIONES',

  filtroInicial = null

) => {
  if (!contextoAdminVigente()) return false;

  if (

    destino !== 'ADMIN_ORGANIZACIONES' &&

    destino !== 'ADMIN_VOLUNTARIOS'

  ) {

    return false;

  }


  if (destino === 'ADMIN_ORGANIZACIONES' && filtroInicial !== null) {
    setFiltroInicialOrganizacionesAdmin(filtroInicial);
    setBusquedaOrganizacionesAdmin('');
    scrollComunidadAdminRef.current[destino] = 0;
  }
  const posicion = scrollComunidadAdminRef.current[destino] || 0;
  if (pantallaAdminRef.current === destino) {
    if (filtroInicial !== null) scrollRef.current?.scrollTo({ y: posicion, animated: false });
  } else {
    restauracionScrollVoluntario.current = { pantalla: destino, posicion };
  }
  setCurrentScreen(destino);

  if (destino === 'ADMIN_ORGANIZACIONES') {

    return await cargarOrganizacionesPendientes();

  }


  return await cargarVoluntariosAdmin();

};

// ======================================================
// PANTALLAS CON ENCABEZADO VERDE
// SISTEMA DE DISEÑO UI/UX
// ======================================================

const pantallasConEncabezadoVerde = [

  'REGISTRAR_DONACION',

  'VOLUNTARIO_NOTIFICACIONES',

  'ORGANIZACION_NOTIFICACIONES',

];
const pantallaNotificacionesActiva =

  currentScreen === 'VOLUNTARIO_NOTIFICACIONES' ||

  currentScreen === 'ORGANIZACION_NOTIFICACIONES';

const encabezadoVerdeActivo =

  pantallasConEncabezadoVerde.includes(
    currentScreen
  );

  // ======================================================
  // RENDER PRINCIPAL
  // ======================================================
  // ======================================================
// CONTROL DE CARGA DEL SISTEMA TIPOGRÁFICO
// ======================================================

useEffect(() => {

  if (fontError) {

    console.warn(
      'No se pudieron cargar las fuentes:',
      fontError
    );

  }

}, [fontError]);

// MOD-65: reutilizar exactamente los callbacks visuales de regreso.
const volverNativo_A05 = () => volverSeleccionRol();
const volverNativo_A06 = () => volverSeleccionRol();

const volverNativo_ORGANIZACION_REPUTACION = () => {
  restauracionScrollVoluntario.current = { pantalla: 'ORGANIZACION_PERFIL', posicion: 0 };
  setCurrentScreen('ORGANIZACION_PERFIL');
};

const volverNativo_ORGANIZACION_DONACION_DETALLE = () => {
  restauracionScrollVoluntario.current = { pantalla: 'ORGANIZACION_DONACIONES', posicion: scrollYDonacionesRecibidas };
  setCurrentScreen('ORGANIZACION_DONACIONES');
};

const volverNativo_GESTION_INSCRIPCIONES = () => {
  setInscripcionesOrganizacion([]);
  setOportunidadGestionando(null);
  restauracionScrollVoluntario.current = { pantalla: 'ORGANIZACION_HOME', posicion: scrollYOrganizacionGuardado };
  setCurrentScreen('ORGANIZACION_HOME');
};

const volverNativo_PERFIL_VOLUNTARIO_ORGANIZACION = () => {
  setPerfilVoluntarioOrganizacion(null);
  restauracionScrollVoluntario.current = { pantalla: 'GESTION_INSCRIPCIONES', posicion: 0 };
  setCurrentScreen('GESTION_INSCRIPCIONES');
};

const volverNativo_OPORTUNIDAD_FORM = () => {
  const contexto = origenFormularioOportunidadRef.current;
  if (transicionSesionRef.current || pantallaAdminRef.current !== 'OPORTUNIDAD_FORM') return;
  if (contexto && contexto.session !== versionSesionRef.current) {
    origenFormularioOportunidadRef.current = null;
    return;
  }
  const vigente = !!contexto;
  const destino = vigente ? contexto.origen : 'ORGANIZACION_HOME';
  origenFormularioOportunidadRef.current = null;
  setOportunidadEditando(null);
  restauracionScrollVoluntario.current = { pantalla: destino, posicion: vigente ? contexto.posicion : 0 };
  setCurrentScreen(destino);
};

const volverNativo_ORGANIZACION_NOTIFICACIONES = async () => {

      setCurrentScreen(
        'ORGANIZACION_INICIO'
      );

      await cargarCantidadNoLeidas();

      scrollRef.current?.scrollTo({
        y: 0,
        animated: false
      });

    };

const volverNativo_VOLUNTARIO_NOTIFICACIONES = () => {

  setScrollYInicioVoluntario(0);

  navegarPantallaPrincipalVoluntario(
    'VOLUNTARIO_INICIO',
    0
  );

};

const volverNativo_MIS_DONACIONES = () => {

      navegarPantallaPrincipalVoluntario(

        'VOLUNTARIO_DONAR',

        scrollYDonacion

      );

    };

const volverNativo_REGISTRAR_DONACION = () => {

        if (!loadingRegistroDonacion) {

          volverDesdeFormularioDonacion();

        }

      };

const volverNativo_DETALLE_ORGANIZACION_DONACION = () => {

          // Invalidar solicitudes pendientes y
          // limpiar la ficha seleccionada.

          invalidarAperturaOrganizacionDonacion();


          // Recuperar la posición anterior del listado.

          restauracionScrollVoluntario.current = {

            pantalla: 'VOLUNTARIO_DONAR',

            posicion: scrollYDonacion,

          };


          // Los filtros aplicados se conservan.

          setCurrentScreen(
            'VOLUNTARIO_DONAR'
          );

        };

const volverNativo_ORGANIZACION_PUBLICA_DETALLE = () => {

                // Invalidar cualquier consulta pendiente.

                invalidarAperturaOrganizacionPublica();


                // Restaurar el contexto de búsqueda.

                setModoBusquedaVoluntario(
                  'ORGANIZACIONES'
                );


                restauracionScrollVoluntario.current = {

                  pantalla: 'VOLUNTARIO_HOME',

                  posicion: scrollYOrganizacionesPublicas,

                };


                setCurrentScreen(
                  'VOLUNTARIO_HOME'
                );

              };

const volverNativo_OPORTUNIDAD_DETALLE = async () => {

                 limpiarConsultaDetalleVoluntario();

                // ======================================================
                // VOLVER AL CENTRO DE NOTIFICACIONES
                // ======================================================

                if (
                  origenDetalleVoluntario ===
                  'NOTIFICACIONES'
                ) {

                  setCurrentScreen(
                    'VOLUNTARIO_NOTIFICACIONES'
                  );

                  await cargarNotificacionesVoluntario();

                  scrollRef.current?.scrollTo({
                    y: 0,
                    animated: false
                  });

                  return;

                }

                if (
                  origenDetalleVoluntario ===
                  'INICIO'
                ) {

                  restauracionScrollVoluntario.current = { pantalla: 'VOLUNTARIO_INICIO', posicion: scrollYInicioVoluntario };
                  setCurrentScreen('VOLUNTARIO_INICIO');


                  await cargarOportunidadesInicioVoluntario();
                  await cargarRecomendacionesVoluntario(
                    ubicacionRecomendaciones
                  );


                  return;

                }
                if (
                    origenDetalleVoluntario ===
                    'MIS_INSCRIPCIONES'
                  ) {

                    restauracionScrollVoluntario.current = { pantalla: 'MIS_INSCRIPCIONES', posicion: scrollYInscripciones };
                  setCurrentScreen('MIS_INSCRIPCIONES');


                    return;

                  }
                if (
                  origenDetalleVoluntario ===
                    'ORGANIZACION_PUBLICA'
                ) {

                  setModoBusquedaVoluntario(
                    'ORGANIZACIONES'
                  );

                  setCurrentScreen(
                    'ORGANIZACION_PUBLICA_DETALLE'
                  );

                  return;

                }


                restauracionScrollVoluntario.current = { pantalla: 'VOLUNTARIO_HOME', posicion: scrollYVoluntario };
                  setCurrentScreen('VOLUNTARIO_HOME');


                await cargarOportunidadesVoluntario(
                  filtrosVoluntario
                );


              };

const callbacksRetroceso = {
  A05: volverNativo_A05,
  A06: volverNativo_A06,
  ORGANIZACION_REPUTACION: volverNativo_ORGANIZACION_REPUTACION,
  ORGANIZACION_DONACION_DETALLE: volverNativo_ORGANIZACION_DONACION_DETALLE,
  GESTION_INSCRIPCIONES: volverNativo_GESTION_INSCRIPCIONES,
  PERFIL_VOLUNTARIO_ORGANIZACION: volverNativo_PERFIL_VOLUNTARIO_ORGANIZACION,
  OPORTUNIDAD_FORM: volverNativo_OPORTUNIDAD_FORM,
  ORGANIZACION_NOTIFICACIONES: volverNativo_ORGANIZACION_NOTIFICACIONES,
  VOLUNTARIO_NOTIFICACIONES: volverNativo_VOLUNTARIO_NOTIFICACIONES,
  MIS_DONACIONES: volverNativo_MIS_DONACIONES,
  REGISTRAR_DONACION: volverNativo_REGISTRAR_DONACION,
  DETALLE_ORGANIZACION_DONACION: volverNativo_DETALLE_ORGANIZACION_DONACION,
  ORGANIZACION_PUBLICA_DETALLE: volverNativo_ORGANIZACION_PUBLICA_DETALLE,
  OPORTUNIDAD_DETALLE: volverNativo_OPORTUNIDAD_DETALLE,
};
const destinosRetroceso = {
  "VOLUNTARIO_HOME": "VOLUNTARIO_INICIO",
  "VOLUNTARIO_DONAR": "VOLUNTARIO_INICIO",
  "MIS_INSCRIPCIONES": "VOLUNTARIO_INICIO",
  "VOLUNTARIO_PERFIL": "VOLUNTARIO_INICIO",
  "ORGANIZACION_HOME": "ORGANIZACION_INICIO",
  "ORGANIZACION_DONACIONES": "ORGANIZACION_INICIO",
  "ORGANIZACION_ESTADISTICAS": "ORGANIZACION_INICIO",
  "ORGANIZACION_PERFIL": "ORGANIZACION_INICIO",
  "ADMIN_ORGANIZACIONES": "ADMIN_HOME",
  "ADMIN_VOLUNTARIOS": "ADMIN_HOME",
  "ADMIN_ESTADISTICAS": "ADMIN_HOME"
};
// ======================================================
// MOD-71: ACCIONES COMPARTIDAS ENTRE BARRA INFERIOR Y SWIPE
// Las funciones son las mismas que antes estaban en las props onPress.
// ======================================================
// MOD-77: cache exclusivamente de las pestañas de la sesión activa.
const retainedTabs = useRetainedTabs(currentScreen, versionSesionRef.current,
  Platform.OS === 'android' && !transicionSesionRef.current);
const { width: windowWidth } = useWindowDimensions();
const [viewportWidth, setViewportWidth] = useState(0);
// Reiniciar la presentación nativa al volver desde el perfil editable.
const [revisionPista, setRevisionPista] = useState(0);
const deck = makeTabDeck(retainedTabs, viewportWidth || windowWidth);
const onViewportLayout = React.useCallback(event => {
  const width = event.nativeEvent.layout.width;
  if (Number.isFinite(width) && width > 0) setViewportWidth(old => old === width ? old : width);
}, []);
const navigationReadTicket = useRef(0);
// Sólo se posponen lecturas iniciadas por el cambio de pestaña. Las cargas
// manuales, cambios de filtros, mutaciones y verificaciones de sesión no esperan.
const esperarLecturaPestana = async (destino, revisiones = []) => {
  const ticket = { screen: destino, session: versionSesionRef.current, id: ++navigationReadTicket.current };
  if (Platform.OS !== 'android' || !retainedTabs.pages.includes(destino)) return true;
  const epoch = navegacionEpochRef.current + (pantallaAdminRef.current === destino ? 0 : 1);
  const snapshots = revisiones.map(ref => ref.current);
  await new Promise(resolve => setTimeout(resolve, TAB_READ_DELAY_MS));
  return ticket.id === navigationReadTicket.current && epoch === navegacionEpochRef.current &&
    revisiones.every((ref, index) => ref.current === snapshots[index]) &&
    canRunDeferredTabRead(ticket, pantallaAdminRef.current, versionSesionRef.current, transicionSesionRef.current);
};
// Los filtros deben conservar su semántica inmediata. Sólo las lecturas sin
// cambio de filtro se difieren en una revisita, y nunca se difieren mutaciones.
const prepararScrollPestana = destino => {
  if (pantallaAdminRef.current === destino) {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  } else {
    restauracionScrollVoluntario.current = { pantalla: destino, posicion: 0 };
  }
};
const accionesPestanasSwipe = {
  VOLUNTARIO_INICIO: async () => {

            const navegacionRealizada =
              navegarPantallaPrincipalVoluntario(

                'VOLUNTARIO_INICIO',

                scrollYInicioVoluntario

              );

            if (!navegacionRealizada) {

              return;

            }

            // Actualizar ambas secciones independientemente.

                if (!(await esperarLecturaPestana('VOLUNTARIO_INICIO', [solicitudInicioVoluntario, solicitudRecomendacionesVoluntario, solicitudUbicacionEnCurso]))) return;

            await Promise.all([

              cargarOportunidadesInicioVoluntario(),

              cargarRecomendacionesVoluntario(
                ubicacionRecomendaciones
              ),

            ]);

          },
  VOLUNTARIO_HOME: async () => {

            const esOrganizaciones =

              modoBusquedaVoluntario ===
                'ORGANIZACIONES';


            const posicion =

              esOrganizaciones

                ? scrollYOrganizacionesPublicas

                : scrollYVoluntario;


            const navegacionRealizada =

              navegarPantallaPrincipalVoluntario(

                'VOLUNTARIO_HOME',

                posicion

              );


            if (!navegacionRealizada) {

              return;

            }


            // Actualizar únicamente la modalidad visible.

            if (esOrganizaciones) {

              await cargarOrganizacionesPublicas(

                filtrosOrganizacionesPublicas

              );

            } else {

              await cargarOportunidadesVoluntario(

                filtrosVoluntario

              );

            }

          },
  VOLUNTARIO_DONAR: async () => {

                prepararScrollPestana('VOLUNTARIO_DONAR');



                setCurrentScreen(
                  'VOLUNTARIO_DONAR'
                );



                await cargarOrganizacionesDonacion(
                  filtrosDonacion
                );

              },
  MIS_INSCRIPCIONES: async () => {

                const navegacionRealizada =
                  navegarPantallaPrincipalVoluntario(

                    'MIS_INSCRIPCIONES',

                    scrollYInscripciones

                  );

                if (!navegacionRealizada) {

                  return;

                }

                if (!(await esperarLecturaPestana('MIS_INSCRIPCIONES', [solicitudMisInscripciones, accionInscripcionEnCurso]))) return;

                await cargarMisInscripciones();

              },
  VOLUNTARIO_PERFIL: async () => {
    const versionNavegacion = versionSesionRef.current;


              // Mostrar pantalla de perfil

              setCurrentScreen(
                'VOLUNTARIO_PERFIL'
              );


              // Posicionar pantalla al inicio

              setTimeout(() => {
                      if (versionNavegacion !== versionSesionRef.current ||
                          pantallaAdminRef.current !== 'VOLUNTARIO_PERFIL') return;


                scrollRef.current?.scrollTo({
                  y: 0,
                  animated: false
                });

              }, 0);


              // Recuperar datos del voluntario
              await Promise.all([

                cargarDatosVoluntario(),

                cargarReputacionVoluntario(),

              ]);

            },
  ORGANIZACION_INICIO: async () => {

                  setCurrentScreen(
                    'ORGANIZACION_INICIO'
                  );

                if (!(await esperarLecturaPestana('ORGANIZACION_INICIO', [solicitudOportunidadesOrgRef]))) return;


                  await cargarOportunidades();

                },
  ORGANIZACION_HOME: async () => {

                  setCurrentScreen(
                    'ORGANIZACION_HOME'
                  );

                if (!(await esperarLecturaPestana('ORGANIZACION_HOME', [solicitudOportunidadesOrgRef]))) return;


                  await cargarOportunidades();

                },
  ORGANIZACION_DONACIONES: async () => {



                  setScrollYDonacionesRecibidas(
                    0
                  );

                prepararScrollPestana('ORGANIZACION_DONACIONES');


                  setCurrentScreen(
                    'ORGANIZACION_DONACIONES'
                  );



                  await cargarDonacionesRecibidas(
                    'TODAS'
                  );

                },
  ORGANIZACION_PERFIL: async () => {
    const versionNavegacion = versionSesionRef.current;


                  setCurrentScreen(
                    'ORGANIZACION_PERFIL'
                  );


                  await Promise.all([
                    cargarDatosOrganizacion(),
                    cargarPerfilPublicoOrganizacion()
                  ]);


                  setTimeout(() => {
                      if (versionNavegacion !== versionSesionRef.current ||
                          pantallaAdminRef.current !== 'ORGANIZACION_PERFIL') return;


                    scrollRef.current?.scrollTo({
                      y: 0,
                      animated: false
                    });

                  }, 0);

                },
  ORGANIZACION_ESTADISTICAS: async () => {

                prepararScrollPestana('ORGANIZACION_ESTADISTICAS');



                setCurrentScreen(
                  'ORGANIZACION_ESTADISTICAS'
                );

                if (!(await esperarLecturaPestana('ORGANIZACION_ESTADISTICAS', [solicitudEstadisticasOrgRef]))) return;


                await cargarEstadisticasOrganizacion();

              },
  ADMIN_HOME: () => {

                prepararScrollPestana('ADMIN_HOME');



      setCurrentScreen(
        'ADMIN_HOME'
      );

    },
  ADMIN_ORGANIZACIONES: () => navegarComunidadAdmin(subvistaComunidadAdmin),
  ADMIN_VOLUNTARIOS: () => navegarComunidadAdmin('ADMIN_VOLUNTARIOS'),
  ADMIN_ESTADISTICAS: () => {

  if (
    currentScreen === 'ADMIN_ESTADISTICAS'
  ) {
    return;
  }

  setCurrentScreen(
    'ADMIN_ESTADISTICAS'
  );

}
};

// ======================================================
// ABRIR SELECCIÓN DE ROL
// MEJORAS UI/UX - ACTIVIDAD 5.2
// ======================================================

const abrirSeleccionRol = () => {

  setRoleSelectionVisible(true);

};


// ======================================================
// CERRAR SELECCIÓN DE ROL
// ======================================================

const cerrarSeleccionRol = () => {

  setRoleSelectionVisible(false);

};


// ======================================================
// NAVEGAR AL FORMULARIO DE REGISTRO
// ======================================================

const navegarRegistroPorRol = screen => {

  if (
    screen !== 'A05' &&
    screen !== 'A06'
  ) {

    return;

  }

  setRoleSelectionVisible(false);

  setCurrentScreen(screen);

};


// ======================================================
// REGRESAR A LA SELECCIÓN DE ROL
// ======================================================

const volverSeleccionRol = () => {

  setCurrentScreen('A01');

  setRoleSelectionVisible(true);

};



const esPerfilPrincipalSwipe = currentScreen === 'VOLUNTARIO_PERFIL' || currentScreen === 'ORGANIZACION_PERFIL';
const edicionBloqueaSwipe = esPerfilPrincipalSwipe && perfilSwipeBloqueado;
const puedeNavegarSwipe = () => {
  if (!getSwipeNeighbors(currentScreen).available || Platform.OS !== 'android') return false;
  if (transicionSesionRef.current || inicioSesionEnCursoRef.current ||
      pantallaAdminRef.current !== currentScreen) return false;
  if (currentScreen.startsWith('ADMIN_') && !contextoAdminVigente()) return false;
  if (esPerfilPrincipalSwipe && perfilSwipeBloqueadoRef.current) return false;
  return !(modalVisible || logoutVisible || roleSelectionVisible || registroExitosoRol !== null || confirmacionInscripcionRef.current !== null || loading || loadingInscripcion ||
    inscripcionEnCurso.current || accionInscripcionEnCurso.current ||
    loadingCalificacion || loadingCalificacionOrganizacion ||
    loadingRegistroDonacion || registroDonacionEnCurso.current ||
    loadingAccionDonacion || loadingDetalleDonacionRecibida ||
    loadingAccionAdmin || verificacionAdminEnCurso.current ||
    gestionCuentaAdminEnCurso.current || moderacionPerfilAdminEnCurso.current ||
    guardandoDatosPersonales || guardandoDescripcionInstitucional ||
    guardandoTiposActividad || guardandoUbicacionInstitucional ||
    solicitudUbicacionEnCurso.current || cargaTiposParaSwipeRef.current > 0 ||
    aperturaOrganizacionEnCurso.current !== null ||
    aperturaDonacionEnCurso.current !== null || preparacionDonacionEnCurso.current !== null);
};
const swipe = useSwipeNavigation({
  screen: currentScreen,
  sessionVersion: versionSesionRef,
  enabled: Platform.OS === 'android' && getSwipeNeighbors(currentScreen).available && !edicionBloqueaSwipe,
  canNavigate: puedeNavegarSwipe,
  onNavigate: destino => accionesPestanasSwipe[destino]?.(),
  deck,
  resetKey: revisionPista,
});

useAndroidBackNavigation({
  screen: currentScreen,
  sessionVersion: versionSesionRef,
  onBack: () => {
    if (logoutVisible) { setLogoutVisible(false); return true; }
    if (modalVisible) { setModalVisible(false); return true; }
    if (registroExitosoRol !== null) { cerrarConfirmacionRegistro(); return true; }
    if (confirmacionInscripcionRef.current !== null) { cancelarConfirmacionInscripcion(); return true; }
    if (roleSelectionVisible) { cerrarSeleccionRol(); return true; }
    if (loading || loadingInscripcion || inscripcionEnCurso.current || loadingRegistroDonacion || loadingAccionDonacion || loadingAccionAdmin || registroDonacionEnCurso.current || verificacionAdminEnCurso.current || gestionCuentaAdminEnCurso.current || moderacionPerfilAdminEnCurso.current) return true;
    if (currentScreen === 'MIS_DONACIONES' && detalleDonacionExpandido) { cerrarDetalleDonacionExpandida(); return true; }
    if (currentScreen === 'A05' || currentScreen === 'A06') {
      registroBackRef.current?.();
      return true;
    }
    const volver = callbacksRetroceso[currentScreen];
    if (volver) {
      if (['OPORTUNIDAD_FORM','REGISTRAR_DONACION'].includes(currentScreen)) return { confirm: 'Descartar los cambios del formulario y volver?', action: volver };
      return { action: volver };
    }
    const destino = destinosRetroceso[currentScreen];
    if (destino) return { action: () => {
      if (destino === 'VOLUNTARIO_INICIO') navegarPantallaPrincipalVoluntario(destino, scrollYInicioVoluntario);
      else if (currentScreen === 'ORGANIZACION_PERFIL' && destino === 'ORGANIZACION_INICIO') {
        // Salto no adyacente: no reutilizar la pista nativa del perfil que se desmonta.
        setRevisionPista(revision => revision + 1);
        restauracionScrollVoluntario.current = { pantalla: destino, posicion: 0 };
        setCurrentScreen(destino);
      } else { setCurrentScreen(destino); requestAnimationFrame(() => scrollRef.current?.scrollTo({y:0, animated:false})); }
    }};
    if (['A01','VOLUNTARIO_INICIO','ORGANIZACION_INICIO','ADMIN_HOME'].includes(currentScreen)) return { confirm: '¿Querés salir de la aplicación?', action: () => BackHandler.exitApp() };
    return true; // Nunca regresar a una pantalla protegida mediante historial genérico.
  },
});
// INT-M02: mantener el contraste de las barras en las pantallas claras de acceso.
const pantallaAuthActiva = ['A01', 'A05', 'A06'].includes(currentScreen);
const fondoSuperiorAuth = '#CFE5DF';
const fondoInferiorAuth = currentScreen === 'A01' ? '#CFE5DF' : colors.white;
useSystemBars(pantallaAuthActiva ? 'dark' : 'light');
const regresoPestanaVisitada = useTabMotion(currentScreen, versionSesionRef.current, getSwipeNeighbors(currentScreen).available);

// El contenido original se renderiza con el identificador y ref de cada panel.
// No se duplican los estados de negocio, endpoints ni las barras inferiores.
const renderizarPantalla = (currentScreen, panelScrollRef) => {
  const pantallaNotificacionesActiva = currentScreen === 'VOLUNTARIO_NOTIFICACIONES' || currentScreen === 'ORGANIZACION_NOTIFICACIONES';
  return (
      <ImageBackground

        source={
  null
}

        style={
          styles.backgroundImage
        }

        imageStyle={{
          opacity: 0.22
        }}

      >

        {/* ================================================== */}
{/* ENCABEZADO FIJO DEL INICIO DEL VOLUNTARIO */}
{/* ================================================== */}

{currentScreen === 'VOLUNTARIO_INICIO' && (

  <View style={styles.stickyVolunteerHeader}>

    <VolunteerHomeHeader

      mostrarBarra={true}

      mostrarSaludo={false}

      cantidadNoLeidas={cantidadNoLeidas}

      onNotificaciones={async () => {

        const navegacionRealizada =
          navegarPantallaPrincipalVoluntario(
            'VOLUNTARIO_NOTIFICACIONES',
            0
          );

        if (!navegacionRealizada) {

          return;

        }

        await cargarNotificacionesVoluntario(false);

      }}

    />

  </View>

)}

{/* ================================================== */}
{/* ENCABEZADO FIJO DEL INICIO ADMINISTRATIVO */}
{/* ================================================== */}

{currentScreen === 'ADMIN_HOME' && (

  <View style={styles.stickyAdminHeader}>

    <AdminHomeHeader

      onLogout={handleLogout}

    />

  </View>

)}
{/* ================================================== */}
{/* ENCABEZADO FIJO - COMUNIDAD ADMINISTRATIVA */}
{/* ================================================== */}

{(

  currentScreen === 'ADMIN_ORGANIZACIONES' ||

  currentScreen === 'ADMIN_VOLUNTARIOS'

) && (

  <View style={{ width: '100%' }}>
  <AdminCommunityHeader

    activeTab={

      currentScreen === 'ADMIN_VOLUNTARIOS'

        ? 'VOLUNTARIOS'

        : 'ORGANIZACIONES'

    }

    onOrganizaciones={() =>

      navegarComunidadAdmin(
        'ADMIN_ORGANIZACIONES'
      )

    }

    onVoluntarios={() =>

      navegarComunidadAdmin(
        'ADMIN_VOLUNTARIOS'
      )

    }



  />
  </View>

)}
        {(

          currentScreen !== 'OPORTUNIDAD_DETALLE' &&

          currentScreen !== 'ORGANIZACION_PUBLICA_DETALLE' &&

          currentScreen !== 'DETALLE_ORGANIZACION_DONACION'&&

       currentScreen !== 'REGISTRAR_DONACION' &&
       currentScreen !== 'A06' &&

currentScreen !== 'MIS_DONACIONES' &&
  currentScreen !== 'ADMIN_ESTADISTICAS' &&

!pantallaNotificacionesActiva

        ) && (

          <ScrollView

          ref={
            panelScrollRef
          }

          removeClippedSubviews={getSwipeNeighbors(currentScreen).available ? false : undefined}
          nestedScrollEnabled={
            true
          }

keyboardShouldPersistTaps={
    (
        currentScreen === 'A01' ||
        currentScreen === 'A05'
    )
        ? 'handled'
        : 'never'
}

keyboardDismissMode={
    (
        currentScreen === 'A01' ||
        currentScreen === 'A05'
    )
        ? 'on-drag'
        : 'none'
}

showsVerticalScrollIndicator={
    currentScreen !== 'A01' &&
    currentScreen !== 'A05'
}

overScrollMode={
    (
        currentScreen === 'A01' ||
        currentScreen === 'A05'
    )
        ? 'never'
        : 'auto'
}

bounces={
    currentScreen !== 'A01' &&
    currentScreen !== 'A05'
}

  contentContainerStyle={[

    styles.scrollContainer,

(
    currentScreen === 'A01' ||
    currentScreen === 'A05'
) &&
    styles.scrollContainerLogin,
          // ======================================================
// COMUNIDAD ADMINISTRATIVA
// MEJORAS UI/UX - ACTIVIDAD 4.3
// ======================================================

(
  currentScreen === 'ADMIN_ORGANIZACIONES' ||

  currentScreen === 'ADMIN_VOLUNTARIOS'

) && styles.scrollContainerAdminComunidad,

          (
            currentScreen === 'VOLUNTARIO_INICIO' &&
  styles.scrollContainerInicioSticky,
            currentScreen ===
              'VOLUNTARIO_HOME' ||

            currentScreen ===
              'ORGANIZACION_HOME' ||

            currentScreen ===
              'ADMIN_HOME' ||

            currentScreen ===
  'ADMIN_ORGANIZACIONES'

          ) &&
            styles.scrollContainerOrganizacion,

          // ==========================================
          // MIS INSCRIPCIONES - ACTIVIDAD 1.12
          // ==========================================

          currentScreen === 'MIS_INSCRIPCIONES' &&
            styles.scrollContainerInscripciones,

            currentScreen === 'VOLUNTARIO_DONAR' &&
           styles.scrollContainerDonaciones,
            currentScreen === 'ADMIN_HOME' &&
            styles.scrollContainerAdminDashboard,


        ]}
          onScroll={(
            event
          ) => {
            if (pantallaAdminRef.current !== currentScreen) return;

            const y =
              event
                .nativeEvent
                .contentOffset
                .y;


            if (currentScreen === 'ADMIN_ORGANIZACIONES' || currentScreen === 'ADMIN_VOLUNTARIOS') {
              scrollComunidadAdminRef.current[currentScreen] = y;
            } else if (currentScreen === 'ORGANIZACION_INICIO') {
              scrollInicioOrganizacionRef.current = y;
            } else if (
              currentScreen ===
                'VOLUNTARIO_INICIO'
            ) {

              setScrollYInicioVoluntario(
                y
              );

            }
            else if (currentScreen === 'VOLUNTARIO_HOME') {

            if (modoBusquedaVoluntario === 'ORGANIZACIONES') {

              setScrollYOrganizacionesPublicas(y);

            } else {

              setScrollYVoluntario(y);

            }

          }
            else if (
              currentScreen ===
                'MIS_INSCRIPCIONES'
            ) {

              setScrollYInscripciones(
                y
              );

            }
            else if (
              currentScreen ===
                'ORGANIZACION_HOME'
            ) {

              setScrollYOrganizacion(
                y
              );

            }else if (
                currentScreen ===
                  'VOLUNTARIO_DONAR'
              ) {

                setScrollYDonacion(
                  y
                );

              }
              else if (
                currentScreen ===
                  'MIS_DONACIONES'
              ) {

                setScrollYMisDonaciones(
                  y
                );

              } else if (
                currentScreen ===
                  'ORGANIZACION_DONACIONES'
              ) {

                setScrollYDonacionesRecibidas(
                  y
                );

              }

          }}

          scrollEventThrottle={
            16
          }

        >


          {/* ==================================================
              A01
          ================================================== */}

          {currentScreen ===
            'A01' && (

           <LoginScreen

              onLogin={
                handleLogin
              }

              onNavigateRegister={
                navegarRegistroPorRol
              }

              onSendResetLink={handleForgotPassword}

              roleSelectionVisible={
                roleSelectionVisible
              }

              onOpenRoleSelection={
                abrirSeleccionRol
              }

              onCloseRoleSelection={
                cerrarSeleccionRol
              }

              loading={
                loading
              }

            />

          )}



          {/* ==================================================
              A05
          ================================================== */}

          {currentScreen ===
            'A05' && (

            <RegisterVoluntario

              nativeBackRef={registroBackRef}

              onRegister={
                handleRegisterVoluntario
              }

              onBack={
  volverSeleccionRol
}

              loading={
                loading
              }

              showAlert={
                showAlert
              }

            />

          )}


{/* ==================================================
    MI PERFIL - VOLUNTARIO
    ACTIVIDAD 3.2.1
================================================== */}

{currentScreen === 'VOLUNTARIO_PERFIL' && (

  <MiPerfilVoluntarioScreen
              onSwipeBlockedChange={actualizarBloqueoPerfilSwipe}


  voluntario={
    datosVoluntario
  }

  loading={
    loadingDatosVoluntario
  }

  onReintentar={
  cargarDatosVoluntario
}

  onLogout={
    handleLogout
  }

  tiposActividad={
    tiposActividad
  }

  intereses={
    interesesVoluntario
  }

  loadingIntereses={
    loadingInteresesVoluntario
  }
  errorIntereses={
  errorInteresesVoluntario
}

interesesCargados={
  interesesVoluntarioCargados
}

onReintentarIntereses={
  cargarInteresesVoluntario
}

  onGuardarIntereses={
    guardarInteresesVoluntario
  }
  onGuardarDatosPersonales={
  guardarDatosPersonalesVoluntario
}

guardandoDatosPersonales={
  guardandoDatosPersonales
}

reputacion={
  reputacionVoluntario
}

loadingReputacion={
  loadingReputacionVoluntario
}

errorReputacion={
  errorReputacionVoluntario
}

onCargarReputacion={
  cargarReputacionVoluntario
}

/>
)}








          {/* ==================================================
                INICIO VOLUNTARIO
            ================================================== */}

            {currentScreen ===
            'VOLUNTARIO_INICIO' && (

            <ScreenTransition

              transitionKey="VOLUNTARIO_INICIO"

              duration={200}

              offset={0}

            >

              <InicioVoluntarioScreen

                oportunidades={
                  oportunidadesInicioVoluntario
                }

                loading={
                  loadingInicioVoluntario
                }
                conservarOportunidades={lecturaDisponible('cargarOportunidadesInicioVoluntario')}
                tiposActividad={
                  tiposActividad
                }

                voluntario={
                  datosVoluntario}

                onBuscarCategoria={
                  buscarOportunidadesPorCategoria
                }

                recomendaciones={
                  recomendacionesVoluntario
                }

                loadingRecomendaciones={
                  loadingRecomendaciones
                }
                conservarRecomendaciones={lecturaDisponible('cargarRecomendacionesVoluntario', ubicacionRecomendaciones)}

                recomendacionesCargadas={
                  recomendacionesCargadas
                }

                ubicacionRecomendaciones={
                  ubicacionRecomendaciones
                }

                onUsarUbicacion={
                  usarUbicacionRecomendaciones
                }

                errorOportunidades={
                    errorInicioVoluntario
                  }

                  onReintentarOportunidades={() =>
                    cargarOportunidadesInicioVoluntario()
                  }

                  errorRecomendaciones={
                    errorRecomendaciones
                  }

                  onReintentarRecomendaciones={() =>
                    cargarRecomendacionesVoluntario(
                      ubicacionRecomendaciones
                    )
                  }

                  obteniendoUbicacionRecomendaciones={
                    obteniendoUbicacionRecomendaciones
                  }

                cantidadNoLeidas={
                cantidadNoLeidas
                }

               onNotificaciones={async () => {

              const navegacionRealizada =
                navegarPantallaPrincipalVoluntario(
                  'VOLUNTARIO_NOTIFICACIONES',
                  0
                );

              if (!navegacionRealizada) {
                return;
              }

              await cargarNotificacionesVoluntario(false);

            }}

               onBuscar={async () => {

                  // Abrir directamente la búsqueda de oportunidades.

                  setModoBusquedaVoluntario('OPORTUNIDADES');

                  // Restablecer la posición de desplazamiento.

                  setScrollYVoluntario(0);

                  // Navegar hacia la parte superior de Buscar.

                  const navegacionRealizada =
                    navegarPantallaPrincipalVoluntario(

                      'VOLUNTARIO_HOME',

                      0

                    );

                  if (!navegacionRealizada) {

                    return;

                  }

                  // Actualizar las oportunidades.

                  await cargarOportunidadesVoluntario(
                    filtrosVoluntario
                  );

                }}


                onMisInscripciones={async () => {

                  setCurrentScreen(
                    'MIS_INSCRIPCIONES'
                  );


                  await cargarMisInscripciones();


                  setTimeout(
                    () => {

                      scrollRef.current
                        ?.scrollTo({

                          y:
                            scrollYInscripciones,

                          animated:
                            false

                        });

                    },
                    0.1
                  );

                }}


                onVerDetalle={async (
                  idOportunidad
                ) => {

                  const inscripcionExistente =
                    inscripcionesParaOportunidades.find(
                      (inscripcion) =>

                        String(
                          inscripcion.id_oportunidad
                        ) ===
                        String(
                          idOportunidad
                        )
                    );


                  setOrigenDetalleVoluntario(
                    'INICIO'
                  );


                  setEstadoInscripcionDetalle(

                    inscripcionExistente

                      ? inscripcionExistente.estado

                      : null

                  );


                  await cargarDetalleOportunidadVoluntario(
                    idOportunidad
                  );

                }}

              />

             </ScreenTransition>
            )}

          {currentScreen ===
            'VOLUNTARIO_HOME' && (

            <ScreenTransition

              transitionKey="VOLUNTARIO_HOME"

              duration={200}

              offset={0}

            >

              <BuscarVoluntarioScreen


              modoBusqueda={
                modoBusquedaVoluntario
              }

              modoVisualizacion={
                modoVisualizacionVoluntario
              }

              onCambiarModoVisualizacion={
                setModoVisualizacionVoluntario
              }

              memoriaVistaMapa={
                memoriaVistaMapaVoluntario
              }

            onCambiarModo={async (modo) => {

            // Evitar seleccionar nuevamente la modalidad activa.

            if (modo === modoBusquedaVoluntario) {

              return;

            }

            // Cancelar una apertura pendiente al abandonar
              // la búsqueda de organizaciones.

              if (modo !== 'ORGANIZACIONES') {

                invalidarAperturaOrganizacionPublica();

              }


            // Recuperar la posición de la modalidad de destino.

            const posicion =

              modo === 'ORGANIZACIONES'

                ? scrollYOrganizacionesPublicas

                : scrollYVoluntario;


            // Preparar la restauración del desplazamiento.

            restauracionScrollVoluntario.current = {

              pantalla: 'VOLUNTARIO_HOME',

              posicion: Math.max(0, posicion || 0),

            };


            // Cambiar de modalidad.

            setModoBusquedaVoluntario(modo);


            // Actualizar el directorio de organizaciones.

            if (modo === 'ORGANIZACIONES') {

              await cargarOrganizacionesPublicas(

                filtrosOrganizacionesPublicas

              );

            }

          }}


              // ==================================================
              // OPORTUNIDADES
              // ==================================================

              oportunidades={
                oportunidadesVoluntario
              }

              tiposActividad={
                tiposActividad
              }

              loading={loadingBusquedaVoluntario}
              conservarResultados={lecturaDisponible('cargarOportunidadesVoluntario', filtrosVoluntario) && consultaBusquedaActiva === readKey(versionSesionRef.current, filtrosVoluntario)}

              loadingInscripcion={
                loadingInscripcion
              }
              idOportunidadInscribiendo={
                idOportunidadInscribiendo
              }

              errorBusqueda={errorBusquedaVoluntario}

              onReintentarBusqueda={() =>
                cargarOportunidadesVoluntario(
                  filtrosVoluntario
                )
              }

              inscripciones={inscripcionesParaOportunidades}

              onInscribirse={
                handleInscribirse
              }

            onFiltrarOportunidades={async (
  filtros
) => {

  // Comprobar si cambió el contexto geográfico.

  const cambioGeografico = [

    'latitud',

    'longitud',

    'radioBusquedaKm',

  ].some(clave =>

    (filtrosVoluntario?.[clave] ?? null) !==

    (filtros?.[clave] ?? null)

  );


  // Reiniciar la memoria del mapa únicamente
  // si cambian los filtros geográficos.

  if (cambioGeografico) {

    setVersionVistaMapaVoluntario(

      version => version + 1

    );

  }


  setFiltrosVoluntario(filtros);


  return cargarOportunidadesVoluntario(
    filtros
  );

}}

              onBuscarUbicacion={
                buscarUbicaciones
              }


              onVerDetalleOportunidad={async (
                idOportunidad
              ) => {

                const inscripcionExistente =
                  inscripcionesParaOportunidades.find(
                    inscripcion =>
                      String(
                        inscripcion.id_oportunidad
                      ) ===
                      String(
                        idOportunidad
                      )
                  );


                setOrigenDetalleVoluntario(
                  'BUSCAR'
                );


                setEstadoInscripcionDetalle(
                  inscripcionExistente
                    ? inscripcionExistente.estado
                    : null
                );


                await cargarDetalleOportunidadVoluntario(
                  idOportunidad
                );

              }}

              filtrosOportunidades={
                filtrosVoluntario
              }

              estadoUbicacionGuardado={
                estadoUbicacionVoluntario
              }

              onGuardarEstadoUbicacion={
                setEstadoUbicacionVoluntario
              }

              showAlert={
                showAlert
              }


              // ==================================================
              // ORGANIZACIONES
              // ==================================================

              organizaciones={
                organizacionesPublicas
              }

              loadingOrganizaciones={
                loadingOrganizacionesPublicas
              }
              errorOrganizaciones={
                errorOrganizacionesPublicas
              }

              onReintentarOrganizaciones={async () => {

                await cargarOrganizacionesPublicas(
                  filtrosOrganizacionesPublicas
                );

              }}

              filtrosOrganizaciones={
                filtrosOrganizacionesPublicas
              }

              onFiltrarOrganizaciones={async (filtros) => {

              // Guardar los filtros seleccionados.

              setFiltrosOrganizacionesPublicas(filtros);


              // Una nueva búsqueda comienza desde arriba.

              setScrollYOrganizacionesPublicas(0);

              scrollRef.current?.scrollTo({

                y: 0,

                animated: false,

              });


              // Ejecutar la consulta.

              await cargarOrganizacionesPublicas(filtros);

            }}

              onSeleccionarOrganizacion={async (
                organizacion
              ) => {

                await cargarDetalleOrganizacionPublica(
                  organizacion.id_organizacion
                );

              }}

            />
              </ScreenTransition>

          )}



          {/* ======================================================
              MIS INSCRIPCIONES
          ====================================================== */}

          {currentScreen === 'MIS_INSCRIPCIONES' && (
            <ScreenTransition

              transitionKey="MIS_INSCRIPCIONES"

              duration={200}

              offset={0}

            >

            <MisInscripcionesScreen

              inscripciones={
                inscripcionesVoluntario
              }

             loading={loading || loadingMisInscripciones}

            loadingConsulta={loadingMisInscripciones}

            inscripcionesCargadas={misInscripcionesCargadas}

            errorConsulta={errorMisInscripciones}
            accionInscripcion={accionInscripcion}

            onReintentar={() =>
              cargarMisInscripciones({
                silencioso: true,
              })
            }

              onOcultar={
                handleOcultarInscripcion
              }

              onCancelar={
                handleCancelarInscripcion
              }

              filtroEstado={
                filtroEstadoInscripciones
              }

              onCambiarFiltroEstado={
                setFiltroEstadoInscripciones
              }
              onCalificarOrganizacion={
                handleCalificarOrganizacion
              }

              loadingCalificacion={
                loadingCalificacionOrganizacion
              }
              onExplorarOportunidades={async () => {

                setModoBusquedaVoluntario('OPORTUNIDADES');

                setScrollYVoluntario(0);

                setCurrentScreen('VOLUNTARIO_HOME');

                requestAnimationFrame(() => {

                  scrollRef.current?.scrollTo({

                    y: 0,

                    animated: false,

                  });

                });

                await cargarOportunidadesVoluntario(
                  filtrosVoluntario
                );

              }}

              onVerDetalle={async (
                idOportunidad,
                estadoInscripcion
              ) => {

                setOrigenDetalleVoluntario(
                  'MIS_INSCRIPCIONES'
                );

                setEstadoInscripcionDetalle(
                  estadoInscripcion
                );

                await cargarDetalleOportunidadVoluntario(
                  idOportunidad
                );

              }}

            />
            </ScreenTransition>

          )}


          {/* ==================================================
              DETALLE VOLUNTARIO
          ================================================== */}


       {currentScreen ===
  'VOLUNTARIO_DONAR' && (

  <ScreenTransition

    transitionKey="VOLUNTARIO_DONAR"

    direction={
      regresandoADonar
        ? 'right'
        : 'up'
    }

    duration={
      regresandoADonar
        ? 280
        : 200
    }

    offset={
      regresandoADonar
        ? 20
        : 0
    }

  >

    <OrganizacionesDonacionScreen

            organizaciones={
              organizacionesDonacion
            }

            loading={
              loadingDonacion
            }
            conservarResultados={lecturaDisponible('cargarOrganizacionesDonacion', filtrosDonacion) && consultaDonacionActiva === readKey(versionSesionRef.current, filtrosDonacion)}

            error={
              errorOrganizacionesDonacion
            }

            organizacionesCargadas={
              organizacionesDonacionCargadas
            }

            preparandoDonacion={
              preparandoDonacion
            }

            idOrganizacionDonando={
              idOrganizacionDonando
            }

            onDonar={organizacion =>

              prepararFormularioDonacion(

                organizacion,

                'VOLUNTARIO_DONAR'

              )

            }

            tiposActividad={
              tiposActividad
            }

            filtrosGuardados={
              filtrosDonacion
            }

            onFiltrar={
              cargarOrganizacionesDonacion
            }

            onBuscarUbicacion={
              buscarUbicaciones
            }

            estadoUbicacionGuardado={
              estadoUbicacionDonacion
            }

            onGuardarEstadoUbicacion={
              setEstadoUbicacionDonacion
            }

            showAlert={
              showAlert
            }


            onMisDonaciones={
              async () => {

                setFiltroEstadoDonaciones(
                  null
                );

                setCurrentScreen(
                  'MIS_DONACIONES'
                );


                await cargarMisDonaciones(
                  null
                );


                setTimeout(
                  () => {

                    scrollRef.current
                      ?.scrollTo({
                        y:
                          scrollYMisDonaciones,

                        animated:
                          false
                      });

                  },
                  0.1
                );

              }
            }


            onSeleccionarOrganizacion={
              async (organizacion) => {

                await cargarDetalleOrganizacionDonacion(
                  organizacion.id_organizacion
                );

              }
            }

            />

  </ScreenTransition>

)}



          {/* ==================================================
              INICIO ORGANIZACIÓN
          ================================================== */}

          {currentScreen ===
            'ORGANIZACION_INICIO' && (

            <InicioOrganizacionScreen

              oportunidades={
                oportunidades
              }

              loading={loading || (loadingConsultaOportunidadesOrg && !lecturaDisponible('cargarOportunidades'))}

              cantidadNoLeidas={
                cantidadNoLeidas
              }

              onNotificaciones={async () => {

                setCurrentScreen(
                  'ORGANIZACION_NOTIFICACIONES'
                );

                scrollRef.current?.scrollTo({
                  y: 0,
                  animated: false
                });

                await cargarNotificacionesVoluntario();

              }}

              onLogout={
                handleLogout
              }


              onMisOportunidades={async () => {

                setCurrentScreen(
                  'ORGANIZACION_HOME'
                );


                await cargarOportunidades();

              }}


              onNuevaOportunidad={async () => {
                const contextoOrigen = capturarOrigenFormularioOportunidad(currentScreen);

                setOportunidadEditando(
                  null
                );


                const tiposCargados =
                  await cargarTiposActividad();


                if (
                  !tiposCargados
                ) {

                  return;

                }


                if (!confirmarOrigenFormularioOportunidad(contextoOrigen)) return;
                setCurrentScreen(
                  'OPORTUNIDAD_FORM'
                );

              }}


              onMiOrganizacion={async () => {

                setCurrentScreen(
                  'ORGANIZACION_PERFIL'
                );


                await Promise.all([
                  cargarDatosOrganizacion(),
                  cargarPerfilPublicoOrganizacion()
                ]);


                setTimeout(() => {

                  scrollRef.current?.scrollTo({
                    y: 0,
                    animated: false
                  });

                }, 0);

              }}

            />

          )}


          {/* ==================================================
              ORGANIZACIÓN
          ================================================== */}

          {currentScreen ===
            'ORGANIZACION_HOME' && (

            <MisOportunidadesScreen

              oportunidades={
                oportunidades
              }

              loading={loading || (loadingConsultaOportunidadesOrg && !lecturaDisponible('cargarOportunidades'))}

              filtroEstado={
                filtroEstadoOrganizacion
              }

              onCambiarFiltroEstado={
                setFiltroEstadoOrganizacion
              }

              busqueda={
                busquedaOrganizacion
              }

              onCambiarBusqueda={
                setBusquedaOrganizacion
              }

              onGestionarInscripciones={
                abrirGestionInscripciones
              }


              onNuevaOportunidad={
                async () => {
                  const contextoOrigen = capturarOrigenFormularioOportunidad(currentScreen);

                  setOportunidadEditando(
                    null
                  );


                  const tiposCargados =
                    await cargarTiposActividad();


                  if (
                    !tiposCargados
                  ) {

                    return;

                  }


                  if (!confirmarOrigenFormularioOportunidad(contextoOrigen)) return;
                  setCurrentScreen(
                    'OPORTUNIDAD_FORM'
                  );

                }
              }

              onEliminar={
                  handleEliminarOportunidad
                }


              onEditar={
                async (
                  idOportunidad
                ) => {
                  const contextoOrigen = capturarOrigenFormularioOportunidad(currentScreen);

                  try {

                    setLoading(
                      true
                    );


                    const token =
                      await obtenerToken();


                    if (!token) {

                      await eliminarToken();


                      setOportunidades(
                        []
                      );


                      setTiposActividad(
                        []
                      );


                      setOportunidadEditando(
                        null
                      );


                      setCurrentScreen(
                        'A01'
                      );


                      showAlert(

                        'error',

                        'Sesión finalizada',

                        'Tu sesión no es válida. Iniciá sesión nuevamente.'

                      );


                      return;

                    }


                    const data =
                      await obtenerOportunidadPorId(
                        token,
                        idOportunidad
                      );


                    const tiposCargados =
                      await cargarTiposActividad();


                    if (
                      !tiposCargados
                    ) {

                      return;

                    }


                    if (!confirmarOrigenFormularioOportunidad(contextoOrigen)) return;
                    setOportunidadEditando(
                      data.oportunidad
                    );
                    setCurrentScreen(
                      'OPORTUNIDAD_FORM'
                    );


                    setTimeout(
                      () => {

                        scrollRef.current
                          ?.scrollTo({

                            y: 0,

                            animated:
                              true

                          });

                      },
                      0.1
                    );

                  }
                  catch (error) {

                    if (
                      error.response
                        ?.status === 401
                    ) {

                      await eliminarToken();


                      setOportunidades(
                        []
                      );


                      setTiposActividad(
                        []
                      );


                      setOportunidadEditando(
                        null
                      );


                      setCurrentScreen(
                        'A01'
                      );


                      showAlert(

                        'error',

                        'Sesión finalizada',

                        'Tu sesión venció. Iniciá sesión nuevamente.'

                      );


                      return;

                    }


                    showAlert(

                      'error',

                      'Error',

                      'No se pudo cargar la oportunidad.'

                    );

                  }
                  finally {

                    setLoading(
                      false
                    );

                  }

                }
              }


              onPublicar={
                async (
                  idOportunidad
                ) => {

                  try {

                    setLoading(
                      true
                    );


                    const token =
                      await obtenerToken();


                    if (!token) {

                      await eliminarToken();


                      setOportunidades(
                        []
                      );


                      setTiposActividad(
                        []
                      );


                      setOportunidadEditando(
                        null
                      );


                      setCurrentScreen(
                        'A01'
                      );


                      showAlert(

                        'error',

                        'Sesión finalizada',

                        'Tu sesión no es válida. Iniciá sesión nuevamente.'

                      );


                      return;

                    }


                    await publicarOportunidad(
                      token,
                      idOportunidad
                    );


                    showAlert(

                      'success',

                      'Oportunidad publicada',

                      'La oportunidad se publicó correctamente.'

                    );


                    await cargarOportunidades();

                  }
                  catch (error) {

                    if (
                      error.response
                        ?.status === 401
                    ) {

                      await eliminarToken();


                      setOportunidades(
                        []
                      );


                      setTiposActividad(
                        []
                      );


                      setOportunidadEditando(
                        null
                      );


                      setCurrentScreen(
                        'A01'
                      );


                      showAlert(

                        'error',

                        'Sesión finalizada',

                        'Tu sesión venció. Iniciá sesión nuevamente.'

                      );


                      return;

                    }


                    showAlert(

                      'error',

                      'No se pudo publicar',

                      error.response
                        ?.data
                        ?.error ||

                      'Ocurrió un error al publicar la oportunidad.'

                    );

                  }
                  finally {

                    setLoading(
                      false
                    );

                  }

                }
              }


              onCancelar={
                async (
                  idOportunidad
                ) => {

                  try {

                    setLoading(
                      true
                    );


                    const token =
                      await obtenerToken();


                    if (!token) {

                      await eliminarToken();


                      setOportunidades(
                        []
                      );


                      setTiposActividad(
                        []
                      );


                      setOportunidadEditando(
                        null
                      );


                      setCurrentScreen(
                        'A01'
                      );


                      showAlert(

                        'error',

                        'Sesión finalizada',

                        'Tu sesión no es válida. Iniciá sesión nuevamente.'

                      );


                      return;

                    }


                    await cancelarOportunidad(
                      token,
                      idOportunidad
                    );


                    showAlert(

                      'success',

                      'Oportunidad cancelada',

                      'La oportunidad se canceló correctamente.'

                    );


                    await cargarOportunidades();

                  }
                  catch (error) {

                    if (
                      error.response
                        ?.status === 401
                    ) {

                      await eliminarToken();


                      setOportunidades(
                        []
                      );


                      setTiposActividad(
                        []
                      );


                      setOportunidadEditando(
                        null
                      );


                      setCurrentScreen(
                        'A01'
                      );


                      showAlert(

                        'error',

                        'Sesión finalizada',

                        'Tu sesión venció. Iniciá sesión nuevamente.'

                      );


                      return;

                    }


                    showAlert(

                      'error',

                      'No se pudo cancelar',

                      error.response
                        ?.data
                        ?.error ||

                      'Ocurrió un error al cancelar la oportunidad.'

                    );

                  }
                  finally {

                    setLoading(
                      false
                    );

                  }

                }
              }


              onCerrar={
                async (
                  idOportunidad
                ) => {

                  try {

                    setLoading(
                      true
                    );


                    const token =
                      await obtenerToken();


                    if (!token) {

                      await eliminarToken();


                      setOportunidades(
                        []
                      );


                      setTiposActividad(
                        []
                      );


                      setOportunidadEditando(
                        null
                      );


                      setCurrentScreen(
                        'A01'
                      );


                      showAlert(

                        'error',

                        'Sesión finalizada',

                        'Tu sesión no es válida. Iniciá sesión nuevamente.'

                      );


                      return;

                    }


                    await cerrarOportunidad(
                      token,
                      idOportunidad
                    );


                    showAlert(

                      'success',

                      'Oportunidad cerrada',

                      'La oportunidad se cerró correctamente.'

                    );


                    await cargarOportunidades();

                  }
                  catch (error) {

                    if (
                      error.response
                        ?.status === 401
                    ) {

                      await eliminarToken();


                      setOportunidades(
                        []
                      );


                      setTiposActividad(
                        []
                      );


                      setOportunidadEditando(
                        null
                      );


                      setCurrentScreen(
                        'A01'
                      );


                      showAlert(

                        'error',

                        'Sesión finalizada',

                        'Tu sesión venció. Iniciá sesión nuevamente.'

                      );


                      return;

                    }


                    showAlert(

                      'error',

                      'No se pudo cerrar',

                      error.response
                        ?.data
                        ?.error ||

                      'Ocurrió un error al cerrar la oportunidad.'

                    );

                  }
                  finally {

                    setLoading(
                      false
                    );

                  }

                }
              }


              onFinalizar={
                async (
                  idOportunidad
                ) => {

                  try {

                    setLoading(
                      true
                    );


                    const token =
                      await obtenerToken();


                    if (!token) {

                      await eliminarToken();


                      setOportunidades(
                        []
                      );


                      setTiposActividad(
                        []
                      );


                      setOportunidadEditando(
                        null
                      );


                      setCurrentScreen(
                        'A01'
                      );


                      showAlert(

                        'error',

                        'Sesión finalizada',

                        'Tu sesión no es válida. Iniciá sesión nuevamente.'

                      );


                      return;

                    }


                    await finalizarOportunidad(
                      token,
                      idOportunidad
                    );


                    showAlert(

                      'success',

                      'Oportunidad finalizada',

                      'La oportunidad se finalizó correctamente.'

                    );


                    await cargarOportunidades();

                  }
                  catch (error) {

                    if (
                      error.response
                        ?.status === 401
                    ) {

                      await eliminarToken();


                      setOportunidades(
                        []
                      );


                      setTiposActividad(
                        []
                      );


                      setOportunidadEditando(
                        null
                      );


                      setCurrentScreen(
                        'A01'
                      );


                      showAlert(

                        'error',

                        'Sesión finalizada',

                        'Tu sesión venció. Iniciá sesión nuevamente.'

                      );


                      return;

                    }


                    showAlert(

                      'error',

                      'No se pudo finalizar',

                      error.response
                        ?.data
                        ?.error ||

                      'Ocurrió un error al finalizar la oportunidad.'

                    );

                  }
                  finally {

                    setLoading(
                      false
                    );

                  }

                }
              }


              onLogout={
                handleLogout
              }

            />

          )}
{/* ==================================================
    Estadisticas de la organización
================================================== */}
{currentScreen ===
  'ORGANIZACION_ESTADISTICAS' && (

  <EstadisticasOrganizacionScreen
    estadisticas={
      estadisticasOrganizacion
    }
    loading={
      loadingEstadisticasOrganizacion
    }
    conservarResultados={lecturaDisponible('cargarEstadisticasOrganizacion')}
  />

)}

{/* ==================================================
    MI ORGANIZACIÓN
================================================== */}

{currentScreen ===
  'ORGANIZACION_PERFIL' && (

  <MiOrganizacionScreen
              onSwipeBlockedChange={actualizarBloqueoPerfilSwipe}


    organizacion={
      datosOrganizacion
    }

    loading={
      loadingDatosOrganizacion
    }

    onGuardarDescripcion={
      guardarDescripcionInstitucional
    }

    guardandoDescripcion={
      guardandoDescripcionInstitucional
    }

    onGuardarTiposActividad={
      guardarTiposActividadInstitucional
    }

    guardandoTiposActividad={
      guardandoTiposActividad
    }

    onGuardarUbicacion={
  guardarUbicacionInstitucional
    }

    guardandoUbicacion={
      guardandoUbicacionInstitucional
    }

    perfilPublico={
      perfilPublicoOrganizacion
    }

    loadingPerfilPublico={
      loadingPerfilPublicoOrganizacion && !lecturaDisponible('cargarPerfilPublicoOrganizacion')
    }

    onLogout={
      handleLogout
    }

    onVerReputacion={async () => {

      // Abrir pantalla de reputación

      setCurrentScreen(
        'ORGANIZACION_REPUTACION'
      );


      // Posicionar el contenido al inicio

      setTimeout(() => {

        scrollRef.current?.scrollTo({
          y: 0,
          animated: false
        });

      }, 0);


      // Consultar valoraciones recibidas

      await cargarReputacionOrganizacion();

    }}

  />

)}

{/* ==================================================
    MI REPUTACIÓN - ORGANIZACIÓN
    ACTIVIDAD 3.2.2
================================================== */}

{currentScreen ===
  'ORGANIZACION_REPUTACION' && (

  <MiReputacionOrganizacionScreen

    reputacion={
      reputacionOrganizacion
    }

    loading={
      loadingReputacionOrganizacion
    }

    onVolver={volverNativo_ORGANIZACION_REPUTACION}

  />

)}

          {/* ==================================================
                DONACIONES RECIBIDAS - ORGANIZACIÓN
            ================================================== */}

            {currentScreen ===
              'ORGANIZACION_DONACIONES' && (

              <DonacionesRecibidasScreen

                donaciones={
                  donacionesRecibidas
                }

                loading={
                  loadingDonacionesRecibidas
                }
                conservarResultados={lecturaDisponible('cargarDonacionesRecibidas', estadoFiltroDonacionesRecibidas) && consultaDonacionesRecibidasActiva === readKey(versionSesionRef.current, estadoFiltroDonacionesRecibidas)}

                estadoFiltro={
                  estadoFiltroDonacionesRecibidas
                }

                onCambiarEstadoFiltro={
                  async (
                    nuevoEstado
                  ) => {

                    await cargarDonacionesRecibidas(
                      nuevoEstado
                    );

                  }
                }

                onVerDetalle={
                  async (
                    donacion
                  ) => {

                    await cargarDetalleDonacionRecibida(
                      donacion.id_donacion
                    );

                  }
                }

              />

            )}

            {/* ==================================================
                DETALLE DE DONACIÓN RECIBIDA - ORGANIZACIÓN
            ================================================== */}

            {currentScreen ===
              'ORGANIZACION_DONACION_DETALLE' && (

              <DetalleDonacionRecibidaScreen

                donacion={
                  donacionRecibidaSeleccionada
                }

                loading={
                  loadingDetalleDonacionRecibida
                }

                loadingAccion={
                  loadingAccionDonacion
                }

                onVolver={volverNativo_ORGANIZACION_DONACION_DETALLE}

                onAceptar={
                  handleAceptarDonacionRecibida
                }

                onRechazar={
                  handleRechazarDonacionRecibida
                }

                onCoordinar={
                  handleCoordinarDonacionRecibida
                }

                onMarcarRecibida={
                  handleMarcarDonacionRecibida
                }

              />

            )}

          {/* ==================================================
                GESTIÓN DE INSCRIPCIONES - ORGANIZACIÓN
            ================================================== */}

            {currentScreen ===
              'GESTION_INSCRIPCIONES' &&
              oportunidadGestionando && (

              <GestionInscripcionesScreen

                oportunidad={
                  oportunidadGestionando
                }
                onMarcarResultado={
                  handleMarcarResultadoParticipacion
                }

                inscripciones={
                  inscripcionesOrganizacion
                }

                loading={
                  loading
                }

                onCalificarVoluntario={
                  handleCalificarVoluntario
                }

                loadingCalificacion={
                  loadingCalificacion
                }

                onAceptar={
                  handleAceptarInscripcion
                }

                onRechazar={
                  handleRechazarInscripcion
                }
                onVerPerfil={cargarPerfilVoluntarioOrganizacion}

                onVolver={volverNativo_GESTION_INSCRIPCIONES}

              />

            )}
          {/* ==================================================
    PERFIL DEL VOLUNTARIO - VISTA ORGANIZACIÓN
    MEJORA 10 - ACTIVIDAD 3.2
================================================== */}

{currentScreen ===
  'PERFIL_VOLUNTARIO_ORGANIZACION' && (

  <PerfilVoluntarioOrganizacionScreen

    perfil={
      perfilVoluntarioOrganizacion
    }

    loading={
      loadingPerfilVoluntarioOrganizacion
    }

    onVolver={volverNativo_PERFIL_VOLUNTARIO_ORGANIZACION}

  />

)}

          {/* ==================================================
              FORMULARIO
          ================================================== */}

          {currentScreen ===
            'OPORTUNIDAD_FORM' && (

            <OportunidadFormScreen

              tiposActividad={
                tiposActividad
              }

              oportunidadEditando={
                oportunidadEditando
              }


              onVolver={volverNativo_OPORTUNIDAD_FORM}


              onGuardado={
                async () => {
                  const version = versionSesionRef.current;
                  await cargarOportunidades();
                  if (version !== versionSesionRef.current || pantallaAdminRef.current !== 'OPORTUNIDAD_FORM' || transicionSesionRef.current) return;
                  origenFormularioOportunidadRef.current = null;


                  setOportunidadEditando(
                    null
                  );


                  restauracionScrollVoluntario.current = { pantalla: 'ORGANIZACION_HOME', posicion: 0 };
                  setCurrentScreen('ORGANIZACION_HOME');


                }
              }


              showAlert={
                showAlert
              }

            />

          )}


          {/* ==================================================
              ADMIN
          ================================================== */}

          {/* ==================================================
              ADMIN - PANTALLA PRINCIPAL
              ACTIVIDAD 3.5.1
          ================================================== */}

          {currentScreen ===
            'ADMIN_HOME' && (

            <InicioAdminScreen

            estadisticas={estadisticasAdmin}

            loading={loadingEstadisticasAdmin}

            error={errorEstadisticasAdmin}

            onRefresh={cargarEstadisticasAdmin}
              // ================================================
              // ORGANIZACIONES
              // ================================================

           onOrganizaciones={() =>

  navegarComunidadAdmin(

    'ADMIN_ORGANIZACIONES',

    'PENDIENTE'

  )

}


              // ================================================
              // USUARIOS
              // ================================================

              onUsuarios={() => navegarComunidadAdmin('ADMIN_VOLUNTARIOS')}

              // ================================================
              // ESTADÍSTICAS GENERALES
              // ================================================

             onEstadisticas={() => {

  setCurrentScreen(
    'ADMIN_ESTADISTICAS'
  );

}}

              // ================================================
              // CERRAR SESIÓN
              // ================================================

              onLogout={
                handleLogout
              }

            />

          )}
  {/* ==================================================
    ADMIN - ORGANIZACIONES
    MEJORAS UI/UX - ACTIVIDADES 4.3, 4.4, 4.5 Y 4.6
================================================== */}

{currentScreen === 'ADMIN_ORGANIZACIONES' && (

  <OrganizacionesPendientesScreen

    organizaciones={
      organizacionesPendientes
    }

    loading={
      loadingAdmin
    }
    conservarResultados={lecturaDisponible('cargarOrganizacionesPendientes')}

    filtroActivo={filtroInicialOrganizacionesAdmin}
    busqueda={busquedaOrganizacionesAdmin}
    onCambiarFiltro={valor => { if (contextoAdminVigente() && pantallaAdminRef.current === 'ADMIN_ORGANIZACIONES') setFiltroInicialOrganizacionesAdmin(valor); }}
    onCambiarBusqueda={valor => { if (contextoAdminVigente() && pantallaAdminRef.current === 'ADMIN_ORGANIZACIONES') setBusquedaOrganizacionesAdmin(valor); }}

    loadingAccion={
      loadingAccionAdmin
    }
    onBloquearOrganizacion={(organizacion, motivo) =>

  gestionarEstadoCuentaAdmin(

    organizacion.id_usuario,

    'BLOQUEAR',

    motivo

  )

}


onOcultarPerfil={(organizacion, motivo) =>

  gestionarPerfilPublicoAdmin(
    organizacion,
    'OCULTAR_PERFIL',
    motivo
  )

}

onRehabilitarPerfil={organizacion =>

  gestionarPerfilPublicoAdmin(
    organizacion,
    'REHABILITAR_PERFIL'
  )

}


onRehabilitarOrganizacion={organizacion =>

  gestionarEstadoCuentaAdmin(

    organizacion.id_usuario,

    'REHABILITAR'

  )

}

    onAprobarOrganizacion={organizacion =>

      resolverSolicitudOrganizacionAdmin(
        organizacion,
        'APROBAR'
      )

    }

    onRechazarOrganizacion={organizacion =>

      resolverSolicitudOrganizacionAdmin(
        organizacion,
        'RECHAZAR'
      )

    }

    onSolicitudResuelta={
      finalizarSolicitudOrganizacionAdmin
    }

    onRetry={
      cargarOrganizacionesPendientes
    }

  />

)}

{/* ==================================================
    ADMIN - VOLUNTARIOS
    MEJORAS UI/UX - ACTIVIDAD 4.7
================================================== */}

{currentScreen === 'ADMIN_VOLUNTARIOS' && (

  <VoluntariosAdminScreen

    voluntarios={voluntariosAdmin}
    filtroActivo={filtroVoluntariosAdmin}
    busqueda={busquedaVoluntariosAdmin}
    onCambiarFiltro={valor => { if (contextoAdminVigente() && pantallaAdminRef.current === 'ADMIN_VOLUNTARIOS') setFiltroVoluntariosAdmin(valor); }}
    onCambiarBusqueda={valor => { if (contextoAdminVigente() && pantallaAdminRef.current === 'ADMIN_VOLUNTARIOS') setBusquedaVoluntariosAdmin(valor); }}

    loading={loadingVoluntariosAdmin}
    conservarResultados={lecturaDisponible('cargarVoluntariosAdmin')}

    error={errorVoluntariosAdmin}

    onRetry={cargarVoluntariosAdmin}

    loadingAccion={loadingAccionAdmin}


    onBloquearVoluntario={

      (voluntario, motivo) =>

        gestionarEstadoCuentaAdmin(

          voluntario.id_usuario,

          'BLOQUEAR',

          motivo

        )

    }


    onRehabilitarVoluntario={

      voluntario =>

        gestionarEstadoCuentaAdmin(

          voluntario.id_usuario,

          'REHABILITAR'

        )

    }

  />

)}

    </ScrollView>
)}

{/* ==================================================
    REGISTRO DE ORGANIZACIÓN - A06
    MEJORAS UI/UX - ACTIVIDAD 5.4
================================================== */}

{currentScreen === 'A06' && (

    <RegisterOrganizacion

        nativeBackRef={registroBackRef}

        onRegister={handleRegisterOrganizacion}

        onBack={volverSeleccionRol}

        loading={loading}

        showAlert={showAlert}

    />

)}

{/* ==================================================
    ADMIN - DASHBOARD DE ESTADÍSTICAS
    MEJORAS UI/UX - ACTIVIDAD 4.11
================================================== */}

{currentScreen === 'ADMIN_ESTADISTICAS' && (

  <EstadisticasAdminScreen

    estadisticas={estadisticasAdmin}

    loading={loadingEstadisticasAdmin}

    error={errorEstadisticasAdmin}

    onRefresh={cargarEstadisticasAdmin}
    onConsultarPerfil={consultarPerfilDesdeRanking}

  />

)}

 {/* ==================================================
    NOTIFICACIONES DE ORGANIZACIÓN
    ACTIVIDAD 3.3.2
================================================== */}

{currentScreen ===
  'ORGANIZACION_NOTIFICACIONES' && (

   <ScreenTransition

    transitionKey="notificaciones-organizacion"

    direction="up"

    duration={260}

    offset={8}
    style={{ flex: 1 }}

  >
  <NotificacionesVoluntarioScreen

    modoOrganizacion={true}

    notificaciones={
      notificacionesVoluntario
    }

    loading={
      loadingNotificaciones
    }

 onRecargar={() =>
  cargarNotificacionesVoluntario(false)
}
    onMarcarLeida={
      handleMarcarNotificacionLeida
    }
    error={errorNotificaciones}

unreadCount={cantidadNoLeidas}

onOcultar={
  handleOcultarNotificacion
}


onMarcarTodasLeidas={
  handleMarcarTodasNotificacionesLeidas
}

onOcultarLeidas={
  handleOcultarNotificacionesLeidas
}

onOcultarTodas={
  handleOcultarTodasLasNotificaciones
}

hayMasNotificaciones={
  hayMasNotificaciones
}

cargandoMas={
  cargandoMasNotificaciones
}

onCargarMas={() =>
  cargarNotificacionesVoluntario(true)
}

    onVolver={volverNativo_ORGANIZACION_NOTIFICACIONES}

    onVerDonacion={async (notificacion) => {



        if (!notificacion.id_donacion) {
          showAlert(
            'error',
            'Donación no disponible',
            'No se pudo identificar la donación.'
          );
          return;
        }

        // Preparar listado para el regreso.
        await cargarDonacionesRecibidas('TODAS');

        // Abrir detalle.
       const detalleAbierto =
          await cargarDetalleDonacionRecibida(
            notificacion.id_donacion
          );

        if (!detalleAbierto) {
          return;
        }

        // Marcar notificación como leída.
        if (!notificacion.leida_en) {
          await handleMarcarNotificacionLeida(
            notificacion
          );
        }

      }}

      onGestionarInscripciones={async (notificacion) => {



        if (!notificacion.id_oportunidad) {
          showAlert(
            'error',
            'Oportunidad no disponible',
            'No se pudo identificar la oportunidad.'
          );
          return;
        }

        try {

          const token = await obtenerToken();

          if (!token) {
            showAlert(
              'error',
              'Sesión finalizada',
              'Iniciá sesión nuevamente.'
            );
            return;
          }

          // Obtener las oportunidades de la organización.
          const data = await obtenerMisOportunidades(token);

          const listaOportunidades =
            data.oportunidades || [];

          const oportunidad = listaOportunidades.find(
            item =>
              String(item.id_oportunidad) ===
              String(notificacion.id_oportunidad)
          );

          if (!oportunidad) {
            showAlert(
              'error',
              'Oportunidad no disponible',
              'No se encontró la oportunidad asociada.'
            );
            return;
          }

          setOportunidades(listaOportunidades);

          // Abrir gestión de inscripciones.
          const gestionAbierta =
            await abrirGestionInscripciones(
              oportunidad
            );

          if (!gestionAbierta) {
            return;
          }

          // Marcar como leída.
          if (!notificacion.leida_en) {
            await handleMarcarNotificacionLeida(
              notificacion
            );
          }

        } catch (error) {

          console.error(
            'Error al abrir inscripciones:',
            error
          );

          showAlert(
            'error',
            'Error',
            'No se pudo acceder a las inscripciones.'
          );

        }

      }}

  />
    </ScreenTransition>

)}

    {/* ================================================== */}
          {/* NOTIFICACIONES DEL VOLUNTARIO - ACTIVIDAD 3.3.1 */}
          {/* ================================================== */}

          {currentScreen ===
            'VOLUNTARIO_NOTIFICACIONES' && (


            <ScreenTransition

    transitionKey="notificaciones-voluntario"

    direction="up"

    duration={260}

    offset={8}
    style={{ flex: 1 }}

  >
<NotificacionesVoluntarioScreen

              notificaciones={
                notificacionesVoluntario
              }

              loading={
                loadingNotificaciones
              }

             onRecargar={() =>
  cargarNotificacionesVoluntario(false)
}

              onMarcarLeida={
                handleMarcarNotificacionLeida
              }
              error={errorNotificaciones}

unreadCount={cantidadNoLeidas}

onOcultar={
  handleOcultarNotificacion
}



onMarcarTodasLeidas={
  handleMarcarTodasNotificacionesLeidas
}

onOcultarLeidas={
  handleOcultarNotificacionesLeidas
}

onOcultarTodas={
  handleOcultarTodasLasNotificaciones
}

hayMasNotificaciones={
  hayMasNotificaciones
}

cargandoMas={
  cargandoMasNotificaciones
}

onCargarMas={() =>
  cargarNotificacionesVoluntario(true)
}

            onVolver={volverNativo_VOLUNTARIO_NOTIFICACIONES}

              onVerDonaciones={async (notificacion) => {


                // Cargar donaciones actualizadas.
                const cargadas = await cargarMisDonaciones(null);

                if (!cargadas) {
                  return;
                }

                // Restablecer filtro.
                setFiltroEstadoDonaciones(null);

                // Abrir pantalla.
                setCurrentScreen('MIS_DONACIONES');

                // Marcar como leída.
                if (!notificacion.leida_en) {
                  await handleMarcarNotificacionLeida(
                    notificacion
                  );
                }

              }}

              onVerInscripciones={async (notificacion) => {


                // Cargar inscripciones actualizadas.
                const cargadas = await cargarMisInscripciones();

                if (!cargadas) {
                  return;
                }

                // Abrir pantalla.
                setCurrentScreen('MIS_INSCRIPCIONES');

                // Marcar como leída.
                if (!notificacion.leida_en) {
                  await handleMarcarNotificacionLeida(
                    notificacion
                  );
                }

              }}

              onVerOportunidad={async (notificacion) => {

                // Actualizar estado de lectura

                if (!notificacion.leida_en) {

                  await handleMarcarNotificacionLeida(
                    notificacion
                  );

                }


                // Comprobar disponibilidad

                if (
                  !notificacion.oportunidad_disponible ||
                  !notificacion.id_oportunidad
                ) {

                  showAlert(
                    'error',
                    'Oportunidad no disponible',
                    'Esta oportunidad ya no se encuentra disponible.'
                  );

                  return;

                }


                // Recuperar inscripción existente

                const inscripcionExistente =
                  inscripcionesParaOportunidades.find(
                    inscripcion =>
                      String(inscripcion.id_oportunidad) ===
                      String(notificacion.id_oportunidad)
                  );


                setEstadoInscripcionDetalle(

                  inscripcionExistente
                    ? inscripcionExistente.estado
                    : null

                );


                // Registrar origen de navegación

                setOrigenDetalleVoluntario(
                  'NOTIFICACIONES'
                );


                // Abrir detalle actual de la oportunidad

                await cargarDetalleOportunidadVoluntario(
                  notificacion.id_oportunidad
                );

              }}

            />
              </ScreenTransition>


          )}


{/* ======================================================
    MIS DONACIONES
    MEJORAS UI/UX - ACTIVIDADES 2.6 Y 2.7
====================================================== */}

{currentScreen === 'MIS_DONACIONES' && (

  <ScreenTransition

    transitionKey="MIS_DONACIONES"

    direction="left"

    duration={280}

    offset={28}

    style={{ flex: 1 }}

  >

    <MisDonacionesScreen

    donaciones={donacionesVoluntario}

    loading={loadingMisDonaciones}

    cargadas={misDonacionesCargadas}

    errorConsulta={errorMisDonaciones}

    estadoFiltro={filtroEstadoDonaciones}

    scrollRef={scrollMisDonacionesRef}

    initialScrollY={scrollYMisDonaciones}

    onScrollY={setScrollYMisDonaciones}


    onCambiarEstado={nuevoEstado => {

      setFiltroEstadoDonaciones(nuevoEstado);

      setScrollYMisDonaciones(0);


    scrollMisDonacionesRef.current?.scrollToOffset({

  offset: 0,

  animated: false,

});


      return cargarMisDonaciones(

        nuevoEstado

      );

    }}


    onReintentar={() =>

      cargarMisDonaciones(

        filtroEstadoDonaciones

      )

    }


    onVolver={volverNativo_MIS_DONACIONES}


 onVerDetalle={
  abrirDetalleDonacionExpandida
}

detalleExpandido={
  detalleDonacionExpandido
}

donacionDetalle={
  donacionSeleccionada
}

loadingDetalle={
  loadingDetalleDonacionPropia
}

errorDetalle={
  errorDetalleDonacionPropia
}

onCerrarDetalle={
  cerrarDetalleDonacionExpandida
}

onReintentarDetalle={
  reintentarDetalleDonacionExpandida
}

    />

  </ScreenTransition>

)}

{/* ==================================================
    REGISTRAR DONACIÓN - V06
    MEJORAS UI/UX - ACTIVIDAD 2.4
================================================== */}

{currentScreen === 'REGISTRAR_DONACION' && (

  <ScreenTransition

    transitionKey="REGISTRAR_DONACION"

    direction="left"

    duration={280}

    offset={20}

    style={{ flex: 1 }}

  >

    <SystemBarContent><RegistrarDonacionScreen

      key={
        organizacionDonacionSeleccionada
          ?.id_organizacion ||
        'registrar-donacion'
      }

      organizacion={
        organizacionDonacionSeleccionada
      }

      categorias={
        categoriasDonacion
      }

      loadingCategorias={
        loadingCategoriasDonacion
      }

      loadingRegistro={
        loadingRegistroDonacion
      }

      showAlert={
        showAlert
      }

      onVolver={volverNativo_REGISTRAR_DONACION}

      onRegistrar={
        handleRegistrarDonacion
      }

     onVerMisDonaciones={async () => {

  setFiltroEstadoDonaciones(null);

  setScrollYMisDonaciones(0);

  setDonacionesVoluntario([]);

  setMisDonacionesCargadas(false);


  navegarPantallaPrincipalVoluntario(

    'MIS_DONACIONES',

    0

  );


  await cargarMisDonaciones(null);

  return true;

}}

      onSesionInvalida={async () => {

        await eliminarToken();

        setDonacionesVoluntario([]);

        setOrganizacionDonacionSeleccionada(null);

        setDonacionSeleccionada(null);

        setCurrentScreen('A01');

        return true;

      }}

    /></SystemBarContent>

  </ScreenTransition>

)}

{/* ==================================================
    DETALLE INSTITUCIONAL DE DONACIONES
    MEJORAS UI/UX - ACTIVIDAD 2.3
================================================== */}

{currentScreen ===
  'DETALLE_ORGANIZACION_DONACION' && (

    <ScreenTransition

      transitionKey={
        'DETALLE_ORGANIZACION_DONACION'
      }

      direction={
        regresandoAlDetalleOrganizacion
          ? 'right'
          : 'left'
      }

      duration={280}

      offset={20}

      style={{ flex: 1 }}

    >

      <DetalleOrganizacionDonacionScreen

        organizacion={
          organizacionDonacionSeleccionada
        }

        loading={
          loadingDetalleDonacion
        }

        loadingCategorias={
          loadingCategoriasDonacion
        }


        error={
          errorDetalleOrganizacionDonacion
        }

        onRetry={() => {

          if (idOrganizacionDonacionSolicitada) {

            return cargarDetalleOrganizacionDonacion(
              idOrganizacionDonacionSolicitada
            );

          }

        }}

        onErrorContacto={mensaje => {

          showAlert(

            'warning',

            'No pudimos abrir el contacto',

            mensaje

          );

        }}

        onErrorPerfilWeb={mensaje => {

          showAlert(

            'warning',

            'Perfil público no disponible',

            mensaje

          );

        }}

        onVolver={volverNativo_DETALLE_ORGANIZACION_DONACION}

        onDonar={() =>

          prepararFormularioDonacion(

            organizacionDonacionSeleccionada,

            'DETALLE_ORGANIZACION_DONACION'

          )

        }

      />

    </ScreenTransition>

)}
{/* ==================================================
              DETALLE ORGANIZACIÓN PÚBLICA
          ================================================== */}

          {currentScreen ===
            'ORGANIZACION_PUBLICA_DETALLE' && (

              <ScreenTransition

                  transitionKey="ORGANIZACION_PUBLICA_DETALLE"

                  direction="left"

                  duration={280}

                  offset={20}
                    style={{ flex: 1 }}

                >

            <DetalleOrganizacionPublicaScreen

              organizacion={
                organizacionPublicaSeleccionada
              }

              loading={
                loadingDetalleOrganizacionPublica
              }
              inscripciones={
                inscripcionesParaOportunidades
              }

              loadingInscripcion={
                loadingInscripcion
              }

              idOportunidadInscribiendo={
                idOportunidadInscribiendo
              }

              onInscribirse={
                handleInscribirse
              }
              error={errorDetalleOrganizacionPublica}
              memoriaScroll={
                memoriaScrollDetalleOrganizacion
              }
              onErrorPerfilWeb={mensaje => {

                  showAlert(

                    'warning',

                    'Perfil público no disponible',

                    mensaje

                  );

                }}

              onRetry={() => {

                if (idOrganizacionPublicaSolicitada) {

                  cargarDetalleOrganizacionPublica(
                    idOrganizacionPublicaSolicitada
                  );

                }

              }}
              oportunidades={
                oportunidadesOrganizacionPublica
              }

              loadingOportunidades={
                loadingOportunidadesOrganizacionPublica
              }

              errorOportunidades={
                errorOportunidadesOrganizacionPublica
              }
              pestanaActiva={
                pestanaDetalleOrganizacion
              }

              onCambiarPestana={
                setPestanaDetalleOrganizacion
              }

              onReintentarOportunidades={() =>
                cargarOportunidadesOrganizacionPublica(
                  organizacionPublicaSeleccionada?.id_organizacion
                )
              }

              onErrorContacto={mensaje => {

                  showAlert(

                    'warning',

                    'No pudimos abrir el contacto',

                    mensaje

                  );

}}

              onVolver={volverNativo_ORGANIZACION_PUBLICA_DETALLE}


              onVerOportunidad={async (
                idOportunidad
              ) => {

                const inscripcionExistente =
                  inscripcionesParaOportunidades.find(
                    inscripcion =>
                      String(
                        inscripcion.id_oportunidad
                      ) ===
                      String(
                        idOportunidad
                      )
                  );


                setOrigenDetalleVoluntario(
                  'ORGANIZACION_PUBLICA'
                );


                setEstadoInscripcionDetalle(
                  inscripcionExistente
                    ? inscripcionExistente.estado
                    : null
                );


                await cargarDetalleOportunidadVoluntario(
                  idOportunidad
                );

              }}

            />
            </ScreenTransition>

          )}

  {currentScreen ===
            'OPORTUNIDAD_DETALLE' && (

              <ScreenTransition

            transitionKey="OPORTUNIDAD_DETALLE"

            direction="left"

            duration={280}

            offset={20}

            style={{ flex: 1 }}

          >
            <DetalleOportunidadScreen

              oportunidad={
                oportunidadSeleccionada
              }
              origenDetalle={origenDetalleVoluntario}

              loading={
                loadingDetalle
              }
              errorDetalle={errorDetalle}

              onReintentar={

                idDetalleSolicitado

                  ? () =>
                      cargarDetalleOportunidadVoluntario(
                        idDetalleSolicitado
                      )

                  : undefined

              }
             loadingInscripcion={
              loadingInscripcion
            }

            enviandoInscripcion={
              loadingInscripcion &&

              idOportunidadInscribiendo != null &&

              String(idOportunidadInscribiendo) ===
                String(oportunidadSeleccionada?.id_oportunidad)
            }

              estadoUbicacion={
                estadoUbicacionVoluntario
              }
              onInscribirse={
                handleInscribirse
              }

              estadoInscripcion={

              inscripcionesParaOportunidades.find(inscripcion =>

                String(inscripcion.id_oportunidad) ===

                  String(oportunidadSeleccionada?.id_oportunidad)

              )?.estado ??

              estadoInscripcionDetalle

            }
              onMisInscripciones={async () => {

                    // Evitar navegación durante una inscripción.

                    if (

                      loading ||

                      loadingInscripcion ||

                      inscripcionEnCurso.current

                    ) {

                      return;

                    }


                    // Restablecer filtros y desplazamiento.

                    setFiltroEstadoInscripciones('TODAS');

                    setScrollYInscripciones(0);


                    // Limpiar el contexto del detalle anterior.

                    setOrigenDetalleVoluntario(null);

                    setEstadoInscripcionDetalle(null);

                    limpiarConsultaDetalleVoluntario();


                    // Navegar inmediatamente.

                    setCurrentScreen('MIS_INSCRIPCIONES');


                    // Posicionar el listado al inicio.

                    requestAnimationFrame(() => {

                      scrollRef.current?.scrollTo({

                        y: 0,

                        animated: false,

                      });

                    });


                    // Actualizar las inscripciones.

                    await cargarMisInscripciones();

                  }}

              onVolver={volverNativo_OPORTUNIDAD_DETALLE}

            />
     </ScreenTransition>
          )}

      </ImageBackground>
  );
};


if (!fontsLoaded && !fontError) {

  return (

    <View

      style={{

        flex: 1,

        backgroundColor: colors.background,

        alignItems: 'center',

        justifyContent: 'center',

      }}

    >

      <ActivityIndicator

        size="large"

        color={colors.primary}

      />

      <Text

        style={{

          marginTop: 16,

          fontSize: 15,

          color: colors.textSecondary,

        }}

      >

        Cargando aplicación...

      </Text>

    </View>

  );

}
  return (

    <SafeAreaProvider>

<StatusBar

  style={
    !pantallaAuthActiva && encabezadoVerdeActivo
      ? 'light'
      : 'dark'
  }

/>

   <SafeAreaView
edges={
  Platform.OS === 'android' ? ['top', 'left', 'right'] :

  pantallaNotificacionesActiva

    ? ['top', 'left', 'right', 'bottom']

    : currentScreen === 'REGISTRAR_DONACION'

      ? ['top', 'left', 'right']

      : (

          currentScreen === 'OPORTUNIDAD_DETALLE' ||

          currentScreen === 'ORGANIZACION_PUBLICA_DETALLE' ||

          currentScreen === 'DETALLE_ORGANIZACION_DONACION'

        )

        ? ['top', 'left', 'right', 'bottom']

        : ['top', 'left', 'right']

}

  style={{
  flex: 1,
backgroundColor:

  pantallaAuthActiva ? fondoSuperiorAuth :
  encabezadoVerdeActivo

    ? colors.primary

    : (
        currentScreen === 'MIS_DONACIONES' ||
        currentScreen === 'VOLUNTARIO_DONAR'
      )

      ? colors.white

      : colors.background,
}}

>

    <View
  style={[
    styles.mainContainer,
    currentScreen === 'REGISTRAR_DONACION' && {
      backgroundColor: colors.white,
    },
  ]}
>
      {deck ? (
        <SwipeScreenContainer
          key={`deck:${versionSesionRef.current}:${deck.group[0]}:${deck.width}:${revisionPista}`}
          translateX={swipe.translateX}
          panHandlers={swipe.panHandlers}
          enabled={swipe.enabled}
          onExcludeTouch={swipe.excludeTouch}
          touchHandlers={swipe.touchHandlers}
          trackWidth={deck.trackWidth}
          onViewportLayout={onViewportLayout}
        >
          <RetainedTabDeck deck={deck} screen={currentScreen} session={versionSesionRef.current}
            revisit={regresoPestanaVisitada} globalScrollRef={scrollRef} renderScreen={renderizarPantalla} />
        </SwipeScreenContainer>
      ) : (
        <RetainedTabDeck key={`single:${versionSesionRef.current}:${currentScreen}`} deck={null}
          screen={currentScreen} session={versionSesionRef.current}
          revisit={regresoPestanaVisitada} globalScrollRef={scrollRef} renderScreen={renderizarPantalla} />
      )}



      {(
        currentScreen === 'VOLUNTARIO_INICIO' ||
        currentScreen === 'VOLUNTARIO_HOME' ||
        currentScreen === 'VOLUNTARIO_DONAR' ||
        currentScreen === 'MIS_DONACIONES'||
        currentScreen === 'MIS_INSCRIPCIONES'||
        currentScreen === 'VOLUNTARIO_PERFIL'
      ) && (

            <SystemBarContent><VoluntarioBottomNav

              opcionActiva={

              currentScreen === 'VOLUNTARIO_INICIO'
                ? 'INICIO'

                : currentScreen === 'VOLUNTARIO_HOME'
                  ? 'BUSCAR'

                  : (
                    currentScreen === 'VOLUNTARIO_DONAR' ||
                    currentScreen === 'MIS_DONACIONES'
                  )
                    ? 'DONAR'

                    : (
                          currentScreen === 'VOLUNTARIO_PERFIL'
                        )
                          ? 'PERFIL'

                      : 'INSCRIPCIONES'

            }


              onInicio={accionesPestanasSwipe.VOLUNTARIO_INICIO}


           onBuscar={accionesPestanasSwipe.VOLUNTARIO_HOME}


              onDonar={accionesPestanasSwipe.VOLUNTARIO_DONAR}


             onMisInscripciones={accionesPestanasSwipe.MIS_INSCRIPCIONES}

            onPerfil={accionesPestanasSwipe.VOLUNTARIO_PERFIL}

            /></SystemBarContent>

            )}



            {/* ======================================================
                Barra de navegación inferior para la organización
            ====================================================== */}

            {(
              currentScreen === 'ORGANIZACION_INICIO' ||
              currentScreen === 'ORGANIZACION_HOME' ||
              currentScreen === 'ORGANIZACION_DONACIONES' ||
              currentScreen === 'ORGANIZACION_ESTADISTICAS' ||
              currentScreen === 'ORGANIZACION_PERFIL'||
              currentScreen === 'ORGANIZACION_REPUTACION'
            ) && (

              <SystemBarContent><OrganizacionBottomNav

                opcionActiva={

                  currentScreen ===
                    'ORGANIZACION_INICIO'

                    ? 'INICIO'

                    : currentScreen ===
                        'ORGANIZACION_HOME'

                      ? 'OPORTUNIDADES'

                      : currentScreen ===
                          'ORGANIZACION_DONACIONES'

                        ? 'DONACIONES'

                        : currentScreen ===
                            'ORGANIZACION_ESTADISTICAS'

                          ? 'ESTADISTICAS'

                          : 'ORGANIZACION'

                }


                onInicio={accionesPestanasSwipe.ORGANIZACION_INICIO}


                onMisOportunidades={accionesPestanasSwipe.ORGANIZACION_HOME}


                onDonaciones={accionesPestanasSwipe.ORGANIZACION_DONACIONES}


                onMiOrganizacion={accionesPestanasSwipe.ORGANIZACION_PERFIL}

              onEstadisticas={accionesPestanasSwipe.ORGANIZACION_ESTADISTICAS}

              /></SystemBarContent>

            )}

       {/* ================================================== */}
{/* NAVEGACIÓN INFERIOR ADMINISTRATIVA */}
{/* MEJORAS UI/UX - ACTIVIDAD 4.2 */}
{/* ================================================== */}

{(

  currentScreen === 'ADMIN_HOME' ||

  currentScreen === 'ADMIN_ORGANIZACIONES' ||

  currentScreen === 'ADMIN_VOLUNTARIOS' ||

  currentScreen === 'ADMIN_ESTADISTICAS'

) && (
  <SystemBarContent><AdminBottomNav

    opcionActiva={

      currentScreen === 'ADMIN_HOME'

        ? 'INICIO'

        : currentScreen === 'ADMIN_ESTADISTICAS'

          ? 'ESTADISTICAS'

          : 'COMUNIDAD'

    }


    onInicio={accionesPestanasSwipe.ADMIN_HOME}


    onComunidad={accionesPestanasSwipe.ADMIN_ORGANIZACIONES

    }


    onEstadisticas={accionesPestanasSwipe.ADMIN_ESTADISTICAS}

  /></SystemBarContent>

)}

{/* ======================================================
    CONFIRMACIÓN PREVIA A LA INSCRIPCIÓN
    MEJORAS UI/UX - ACTIVIDAD 5.4
====================================================== */}

<ConfirmModal

  visible={

    confirmacionInscripcion !== null &&

    confirmacionInscripcion.pantalla === currentScreen &&

    confirmacionInscripcion.versionSesion ===
      versionSesionRef.current &&

    !modalVisible &&

    !logoutVisible

  }

  title="¿Confirmás tu inscripción?"

  message={

    confirmacionInscripcion?.titulo

      ? `Estás por enviar una solicitud de inscripción a la oportunidad «${confirmacionInscripcion.titulo}».\n\nLa organización evaluará tu solicitud de participación.`

      : 'Estás por enviar una solicitud de inscripción a esta oportunidad.\n\nLa organización evaluará tu solicitud de participación.'

  }

  icon="heart-outline"

  confirmText="Confirmar"

  cancelText="Cancelar"

  onConfirm={confirmarSolicitudInscripcion}

  onCancel={cancelarConfirmacionInscripcion}

/>
{/* ======================================================
    CONFIRMACIÓN DE REGISTRO EXITOSO
    MEJORAS UI/UX - ACTIVIDAD 5.5
====================================================== */}

<RegistrationSuccessModal

  visible={registroExitosoRol !== null}

  role={registroExitosoRol}

  onClose={cerrarConfirmacionRegistro}

/>

    {/* ======================================================
    MODAL GENERAL
    MEJORAS UI/UX - ACTIVIDAD 1.14
====================================================== */}

<AlertModal

  visible={modalVisible}

  type={modalType}

  title={modalTitle}

  message={modalMessage}

  onClose={() => {

    setModalVisible(false);

  }}

/>


      {/* ======================================================
          MODAL LOGOUT
      ====================================================== */}

      <Modal

        visible={
          logoutVisible
        }

        transparent={
          true
        }

        animationType="fade"

        onRequestClose={() =>
          setLogoutVisible(
            false
          )
        }

      >

        <View
          style={
            styles.logoutOverlay
          }
        >

          <View
            style={
              styles.logoutModal
            }
          >

            <Text
              style={
                styles.logoutModalTitle
              }
            >
              Cerrar sesión
            </Text>


            <Text
              style={
                styles.logoutModalText
              }
            >
              ¿Estás seguro de que querés cerrar sesión?
            </Text>


            <View
              style={
                styles.logoutModalButtons
              }
            >

              <TouchableOpacity

                style={
                  styles.cancelButton
                }

                onPress={() =>
                  setLogoutVisible(
                    false
                  )
                }

                activeOpacity={
                  0.8
                }

              >

                <Text
                  style={
                    styles.cancelButtonText
                  }
                >
                  Cancelar
                </Text>

              </TouchableOpacity>


              <TouchableOpacity

                style={
                  styles.confirmLogoutButton
                }

                onPress={
                  confirmarLogout
                }

                activeOpacity={
                  0.8
                }

              >

                <Text
                  style={
                    styles.confirmLogoutButtonText
                  }
                >
                  Cerrar sesión
                </Text>

              </TouchableOpacity>

            </View>

          </View>

        </View>

      </Modal>

    </View>
    </SafeAreaView>
    <SystemBarInset backgroundColor={pantallaAuthActiva ? fondoInferiorAuth : undefined} />
    </SafeAreaProvider>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles =
  StyleSheet.create({


    mainContainer: {

      flex: 1,

      backgroundColor:
        '#FFFFFF'

    },


    backgroundImage: {

      flex: 1,

      width: '100%',



    },


 scrollContainer: {

  flexGrow: 1,

  justifyContent:
    'center',

  alignItems:
    'center',

  paddingVertical:
    40,

  paddingHorizontal:
    20

},

// ======================================================
// CONTENEDOR DE AUTENTICACIÓN
// MEJORAS UI/UX - ACTIVIDAD 5.1
// ======================================================

scrollContainerLogin: {

  flexGrow: 1,

  justifyContent: 'flex-start',

  alignItems: 'stretch',

  paddingVertical: 0,

  paddingHorizontal: 0,

},

    scrollContainerOrganizacion: {

      justifyContent:
        'flex-start'

    },
    // ======================================================
// CONTENEDOR DE MIS INSCRIPCIONES
// MEJORAS UI/UX - ACTIVIDAD 1.12
// ======================================================

scrollContainerInscripciones: {

  justifyContent: 'flex-start',

  paddingTop: 40,

  paddingBottom: 24,

},

    logoutOverlay: {

      flex: 1,

      backgroundColor:
        'rgba(0,0,0,0.5)',

      justifyContent:
        'center',

      alignItems:
        'center',

      paddingHorizontal:
        30

    },


    logoutModal: {

      width:
        '100%',

      maxWidth:
        360,

      backgroundColor:
        '#FFFFFF',

      borderRadius:
        18,

      padding:
        22,

      elevation:
        10,

      shadowColor:
        '#000000',

      shadowOffset: {

        width: 0,

        height: 4

      },

      shadowOpacity:
        0.18,

      shadowRadius:
        10

    },


    logoutModalTitle: {

      fontSize:
        20,

      fontWeight:
        'bold',

      color:
        '#164C40',

      textAlign:
        'center',

      marginBottom:
        10

    },


    logoutModalText: {

      fontSize:
        14,

      color:
        '#5F6B76',

      textAlign:
        'center',

      lineHeight:
        20,

      marginBottom:
        22

    },


    logoutModalButtons: {

      flexDirection:
        'row',

      gap:
        10

    },


    cancelButton: {

      flex:
        1,

      height:
        46,

      borderRadius:
        10,

      borderWidth:
        1,

      borderColor:
        '#1F6F5C',

      backgroundColor:
        '#FFFFFF',

      alignItems:
        'center',

      justifyContent:
        'center'

    },


    cancelButtonText: {

      color:
        '#1F6F5C',

      fontSize:
        14,

      fontWeight:
        'bold'

    },


    confirmLogoutButton: {

      flex:
        1,

      height:
        46,

      borderRadius:
        10,

      backgroundColor:
        '#C62828',

      alignItems:
        'center',

      justifyContent:
        'center'

    },


    confirmLogoutButtonText: {

      color:
        '#FFFFFF',

      fontSize:
        14,

      fontWeight:
        'bold'

    },
    // ======================================================
// CONTENEDOR PRINCIPAL DE DONACIONES
// ======================================================

scrollContainerDonaciones: {

  justifyContent: 'flex-start',

  paddingTop: 0,

  paddingBottom: 0,

  paddingHorizontal: 0,

  backgroundColor: colors.white,

},
// ======================================================
// ENCABEZADO FIJO DEL INICIO DEL VOLUNTARIO
// ======================================================

stickyVolunteerHeader: {
  width: '100%',
  flexShrink: 0,
  paddingHorizontal: 16,
  paddingTop: 12,
  paddingBottom: 12,
  backgroundColor: colors.background,
  borderBottomWidth: 1,
  borderBottomColor: colors.divider,
},

scrollContainerInicioSticky: {
  justifyContent: 'flex-start',
  paddingHorizontal: 16,
  paddingTop: 16,
  paddingBottom: 24,
},
scrollContainerAdminDashboard: {

  paddingHorizontal: 0,

  paddingVertical: 0,

  justifyContent: 'flex-start',

  alignItems: 'center',

},
stickyAdminHeader: {

  width: '100%',

  paddingHorizontal: 20,

  paddingTop: 8,

  paddingBottom: 8,

  backgroundColor: colors.background,

  borderBottomWidth: 1,

  borderBottomColor: colors.divider,

},
scrollContainerAdminComunidad: {

  justifyContent: 'flex-start',

  paddingTop: 12,

  paddingBottom: 24,

},
  });