import {LegalProfileLinks} from '../components/legal/LegalConsent';
import { construirEnlacePerfilPublico } from '../utils/publicShare.js';
import React from 'react';
import * as ImagePicker from 'expo-image-picker';
import BottomSheet from '../components/overlays/BottomSheet';
import ConfirmModal from '../components/ConfirmModal';
import { normalizarSitioWebExterno } from '../utils/organizationWebsite';
import AnimatedPressable from '../components/motion/AnimatedPressable';
import ScreenTransition from '../components/motion/ScreenTransition';
import AppIcon from '../components/ui/AppIcon';
import AppText from '../components/ui/AppText';
import ExpandableText from '../components/ui/ExpandableText';
import ProfileActionRow from '../components/profile/ProfileActionRow';
import ReputationSection from '../components/reputation/ReputationSection';
import { normalizarResumenReputacion } from '../components/reputation/ReputationSummary';
import MapaLeaflet from '../components/MapaLeaflet';
import FormPhoneInput, { PHONE_COUNTRIES } from '../components/forms/FormPhoneInput';
import useTabActive from '../components/navigation/TabActivityContext';
import { prepararFotoVoluntario } from '../utils/volunteerPhotoSelection';
import { obtenerCelularArgentinaEditable, construirTelefonoInternacional, validarTelefonoArgentina, formatearCelularArgentina } from '../utils/telefono';
import { SafeAreaView } from 'react-native-safe-area-context';
import ProfileIdentity from '../components/profile/ProfileIdentity';
import ProfileInfoRow from '../components/profile/ProfileInfoRow';
import ScreenHeader from '../components/ui/ScreenHeader';
import { colors, spacing, radius, getCategoryVisual } from '../theme';

import {
  View,
  Platform,
  Text,
  TextInput,
  Image,
  ActivityIndicator,
  StyleSheet,
  Linking,
  Share,
  Switch,
} from 'react-native';
import {
  WEB_URL,
  BACKEND_URL
} from '../config/api';

import {
  obtenerTiposActividad
} from '../services/oportunidadService';

import {
  buscarUbicacionesPorTexto
} from '../services/ubicacionService';

import PerfilOcultoNotice
  from '../components/feedback/PerfilOcultoNotice';
import { SwipeExcludedTextInput } from '../components/navigation/SwipeGestureExclusion';


// El perfil público y la identidad institucional tienen permisos independientes.
const obtenerAccesosPublicos = (verificacion, perfil, consultado) => {
  if (verificacion !== 'VERIFICADA') return { habilitado: false, etiqueta: 'Requiere verificación', visible: false };
  if (!consultado) return { habilitado: true, etiqueta: 'Estado no disponible', visible: false };
  const etiquetas = { PUBLICADO: 'Publicado', BORRADOR: 'Borrador', NO_PUBLICADO: 'No publicado', OCULTO: 'Oculto' };
  return { habilitado: true, etiqueta: perfil ? (etiquetas[perfil.estado_publicacion] || 'Estado no disponible') : 'Sin crear',
    visible: perfil?.estado_publicacion === 'PUBLICADO' && Boolean(perfil?.slug) };
};

export default function MiOrganizacionScreen({
  organizacion,
  loading,
  perfilPublico,
  loadingPerfilPublico,
  perfilPublicoConsultado = false,
  onRecargarPerfilPublico,
  sincronizacionWebHabilitada = false,
  onSincronizarPerfilWeb,
  onLogout,
  reputacion,
  loadingReputacion = false,
  errorReputacion = null,
  onCargarReputacion,
  onGuardarDescripcion,
  guardandoDescripcion = false,
  onGuardarTiposActividad,
  guardandoTiposActividad = false,
  onGuardarUbicacion,
  guardandoUbicacion = false,
  onSwipeBlockedChange,
  onGuardarTelefono,
  onGuardarSitioWeb,
  onGuardarImagen,
  onEliminarImagen,
  guardandoIdentidad = false,

}) {

  // ====================================================
  // EDICIÓN DE DESCRIPCIÓN INSTITUCIONAL
  // ACTIVIDAD 3.5.1
  // ====================================================

  const [
    editandoDescripcion,
    setEditandoDescripcion
  ] = React.useState(false);

  const [
    descripcionEditable,
    setDescripcionEditable
  ] = React.useState('');

  // ======================================================
// EDICIÓN DE TIPOS DE ACTIVIDAD
// ACTIVIDAD 3.5.1
// ======================================================

const [
  editandoTiposActividad,
  setEditandoTiposActividad
] = React.useState(false);

const [
  tiposDisponibles,
  setTiposDisponibles
] = React.useState([]);

const [
  tiposSeleccionados,
  setTiposSeleccionados
] = React.useState([]);

const [
  cargandoTiposActividad,
  setCargandoTiposActividad
] = React.useState(false);

const [
  errorTiposActividad,
  setErrorTiposActividad
] = React.useState('');


// ======================================================
// INICIAR EDICIÓN DE TIPOS DE ACTIVIDAD
// ======================================================

const iniciarEdicionTiposActividad = async () => {

  if (cargandoTiposActividad) {
    return;
  }

  // Recuperar los tipos actuales de la organización.

  const idsActuales =
    Array.isArray(organizacion?.tipos_actividad)
      ? organizacion.tipos_actividad
          .map(tipo =>
            Number(tipo.id_tipo_actividad)
          )
          .filter(id =>
            Number.isInteger(id) && id > 0
          )
      : [];

  setTiposSeleccionados(idsActuales);

  setErrorTiposActividad('');

  setCargandoTiposActividad(true);
  const contexto = contextoIdentidad.current;

  try {

    // Consultar el catálogo general.

    const data =
      await obtenerTiposActividad();
    if (contexto !== contextoIdentidad.current) return;

    if (
      !Array.isArray(data?.tiposActividad) ||
      data.tiposActividad.length === 0
    ) {

      throw new Error(
        'No hay tipos de actividad disponibles.'
      );

    }

    setTiposDisponibles(
      data.tiposActividad
    );

    setEditandoTiposActividad(true);

  }
  catch (error) {

    if (contexto !== contextoIdentidad.current) return;
    setErrorTiposActividad(
      error.response?.data?.error ||
      error.message ||
      'No se pudieron cargar los tipos de actividad.'
    );

  }
  finally {

    if (contexto === contextoIdentidad.current) setCargandoTiposActividad(false);

  }

};


// ======================================================
// SELECCIONAR O DESELECCIONAR UNA ACTIVIDAD
// ======================================================

const alternarTipoActividad = (idTipoActividad) => {

  const id = Number(idTipoActividad);

  setTiposSeleccionados(actuales => {

    if (actuales.includes(id)) {

      return actuales.filter(
        tipo => tipo !== id
      );

    }

    return [
      ...actuales,
      id
    ];

  });

  setErrorTiposActividad('');

};


// ======================================================
// CANCELAR EDICIÓN
// ======================================================

const cancelarEdicionTiposActividad = () => {

  setEditandoTiposActividad(false);

  setTiposSeleccionados([]);

  setErrorTiposActividad('');

};


// ======================================================
// GUARDAR TIPOS DE ACTIVIDAD
// ======================================================

const guardarTiposActividad = async () => {

  if (
    guardandoTiposActividad ||
    !onGuardarTiposActividad
  ) {
    return;
  }

  // Mantener al menos una actividad seleccionada.

  if (tiposSeleccionados.length === 0) {

    setErrorTiposActividad(
      'Debés seleccionar al menos un tipo de actividad.'
    );

    return;

  }

  setErrorTiposActividad('');

  const contexto = contextoIdentidad.current;
    const guardadoCorrectamente =
    await onGuardarTiposActividad(
      tiposSeleccionados
    );

  if (guardadoCorrectamente && contexto === contextoIdentidad.current) {

    setEditandoTiposActividad(false);

    setTiposSeleccionados([]);

  }

};
// ======================================================
// EDICIÓN DE UBICACIÓN INSTITUCIONAL
// ACTIVIDAD 3.5.1
// ======================================================

const [
  editandoUbicacion,
  setEditandoUbicacion
] = React.useState(false);

const [
  busquedaUbicacion,
  setBusquedaUbicacion
] = React.useState('');

const [
  resultadosUbicacion,
  setResultadosUbicacion
] = React.useState([]);

const [
  ubicacionSeleccionada,
  setUbicacionSeleccionada
] = React.useState(null);

const [
  buscandoUbicacion,
  setBuscandoUbicacion
] = React.useState(false);

const [
  errorUbicacion,
  setErrorUbicacion
] = React.useState('');


// ======================================================
// BUSCAR UBICACIONES CON GEOAPIFY
// ======================================================

React.useEffect(() => {

  if (
    !editandoUbicacion ||
    ubicacionSeleccionada ||
    busquedaUbicacion.trim().length < 3
  ) {

    setResultadosUbicacion([]);
    setBuscandoUbicacion(false);

    return;

  }

  let solicitudVigente = true;

  const timeout = setTimeout(

    async () => {

      try {

        setBuscandoUbicacion(true);

        const data =
          await buscarUbicacionesPorTexto(
            null,
            busquedaUbicacion.trim()
          );

        if (!solicitudVigente) {
          return;
        }

        setResultadosUbicacion(
          Array.isArray(data?.resultados)
            ? data.resultados
            : []
        );

      }
      catch {

        if (!solicitudVigente) {
          return;
        }

        setResultadosUbicacion([]);

        setErrorUbicacion(
          'No se pudieron consultar las ubicaciones.'
        );

      }
      finally {

        if (solicitudVigente) {

          setBuscandoUbicacion(false);

        }

      }

    },

    600

  );

  return () => {

    solicitudVigente = false;

    clearTimeout(timeout);

  };

}, [
  busquedaUbicacion,
  ubicacionSeleccionada,
  editandoUbicacion
]);


// ======================================================
// INICIAR EDICIÓN
// ======================================================

const iniciarEdicionUbicacion = () => {

  setBusquedaUbicacion('');

  setUbicacionSeleccionada(null);

  setResultadosUbicacion([]);

  setErrorUbicacion('');

  setEditandoUbicacion(true);

};


// ======================================================
// MODIFICAR TEXTO DE BÚSQUEDA
// ======================================================

const cambiarBusquedaUbicacion = (texto) => {

  setBusquedaUbicacion(texto);

  // Si modifica el texto, debe seleccionar
  // nuevamente una ubicación del catálogo.

  setUbicacionSeleccionada(null);

  setResultadosUbicacion([]);

  setErrorUbicacion('');

};


// ======================================================
// SELECCIONAR RESULTADO DE GEOAPIFY
// ======================================================

const seleccionarNuevaUbicacion = (ubicacion) => {

  setUbicacionSeleccionada(ubicacion);

  setBusquedaUbicacion(
    ubicacion.detalle ||
    ubicacion.nombre ||
    ''
  );

  setResultadosUbicacion([]);

  setErrorUbicacion('');

};


// ======================================================
// CANCELAR EDICIÓN
// ======================================================

const cancelarEdicionUbicacion = () => {

  setEditandoUbicacion(false);

  setBusquedaUbicacion('');

  setUbicacionSeleccionada(null);

  setResultadosUbicacion([]);

  setErrorUbicacion('');

};


// ======================================================
// GUARDAR UBICACIÓN INSTITUCIONAL
// ======================================================

const guardarNuevaUbicacion = async () => {

  if (
    guardandoUbicacion ||
    !onGuardarUbicacion
  ) {
    return;
  }

  if (!ubicacionSeleccionada) {

    setErrorUbicacion(
      'Debés seleccionar una ubicación de los resultados.'
    );

    return;

  }

  const ubicacion = {

    direccion:
      ubicacionSeleccionada.detalle ||
      ubicacionSeleccionada.nombre,

    localidad:
      ubicacionSeleccionada.localidad,

    provincia:
      ubicacionSeleccionada.provincia,

    latitud:
      Number(ubicacionSeleccionada.latitud),

    longitud:
      Number(ubicacionSeleccionada.longitud)

  };


  // Validar información necesaria para el guardado.

  if (
    !ubicacion.direccion ||
    !ubicacion.localidad ||
    !ubicacion.provincia ||
    !coordenadasVistaPrevia
  ) {

    setErrorUbicacion(
      'La ubicación seleccionada no contiene todos los datos necesarios. Elegí otra dirección.'
    );

    return;

  }


  setErrorUbicacion('');


  const contexto = contextoIdentidad.current;
    const guardadoCorrectamente =
    await onGuardarUbicacion(
      ubicacion
    );


  if (guardadoCorrectamente && contexto === contextoIdentidad.current) {

    cancelarEdicionUbicacion();

  }

};


  // ====================================================
  // INICIAR EDICIÓN
  // ====================================================

  const iniciarEdicionDescripcion = () => {

    setDescripcionEditable(
      organizacion?.descripcion_institucional || ''
    );

    setEditandoDescripcion(true);

  };


  // ====================================================
  // CANCELAR EDICIÓN
  // ====================================================

  const cancelarEdicionDescripcion = () => {

    setEditandoDescripcion(false);

    setDescripcionEditable('');

  };


  // ====================================================
  // GUARDAR DESCRIPCIÓN
  // ====================================================

  const guardarDescripcion = async () => {

    if (
      guardandoDescripcion ||
      !onGuardarDescripcion
    ) {
      return;
    }

    const contexto = contextoIdentidad.current;
    const guardadoCorrectamente =
      await onGuardarDescripcion(
        descripcionEditable
      );

    if (guardadoCorrectamente && contexto === contextoIdentidad.current) {

      setEditandoDescripcion(false);

    }

  };

// ======================================================
// LOGO INSTITUCIONAL
// ACTIVIDAD 3.5.1
// ======================================================

// La identidad de la aplicación proviene exclusivamente de la organización.
const obtenerUrlImagen = url => {
  if (typeof url !== 'string' || !url.trim()) return null;
  const valor = url.trim();
  if (/^https?:\/\//i.test(valor)) return valor;
  if (!/^\/?uploads\//i.test(valor)) return null;
  return `${BACKEND_URL}${valor.startsWith('/') ? '' : '/'}${valor}`;
};
const logoUrl = obtenerUrlImagen(organizacion?.foto_perfil_url);
const portadaUrl = obtenerUrlImagen(organizacion?.portada_url);
const activo = useTabActive();
const [syncPreview,setSyncPreview]=React.useState(null);
const [syncBusy,setSyncBusy]=React.useState(false);
const [syncError,setSyncError]=React.useState('');
const [syncMensaje,setSyncMensaje]=React.useState('');
const [syncCorreo,setSyncCorreo]=React.useState(false);
const [syncTelefono,setSyncTelefono]=React.useState(false);
const syncLock=React.useRef(false),syncContexto=React.useRef(0);
React.useEffect(()=>{setSyncPreview(null);setSyncError('');setSyncMensaje('');return()=>{++syncContexto.current;}},[activo,organizacion?.id_organizacion]);
const prepararSync=async()=>{
 if(syncLock.current||!activo)return;syncLock.current=true;const ctx=syncContexto.current;setSyncBusy(true);setSyncError('');setSyncMensaje('');setSyncCorreo(false);setSyncTelefono(false);
 try{const r=await onSincronizarPerfilWeb();if(ctx===syncContexto.current)setSyncPreview(r)}catch(e){if(ctx===syncContexto.current)setSyncError(e.response?.data?.error||e.message||'No se pudo consultar la sincronización')}
 finally{syncLock.current=false;setSyncBusy(false)}
};
const confirmarSync=async()=>{
 if(!syncPreview||syncLock.current||!activo)return;syncLock.current=true;const ctx=syncContexto.current;setSyncBusy(true);setSyncError('');
 try{const r=await onSincronizarPerfilWeb({revision:syncPreview.revision,huella:syncPreview.huella,codigo:'comunidad',correo:syncCorreo,telefono:syncTelefono},syncPreview.contextoConfirmacion);if(!r?.documento)throw Error('Resultado no confirmado');if(ctx===syncContexto.current){setSyncPreview(null);setSyncMensaje('Borrador sincronizado. Revisalo y publicalo desde la web.')}}catch(e){if(ctx===syncContexto.current){setSyncPreview(null);setSyncError((e.response?.data?.error||e.message||'No se pudo sincronizar')+'. Volvé a consultar antes de reintentar.')}}finally{syncLock.current=false;setSyncBusy(false)}
};
const [reputacionVisible, setReputacionVisible] = React.useState(false);
const resumenReputacion = reputacion?.resumen;
const { promedio, tieneValoraciones } = normalizarResumenReputacion(resumenReputacion);
const promedioReputacion = tieneValoraciones ? promedio.toFixed(1).replace('.', ',') : '—';
// El endpoint institucional no expone la identidad de quien califica.
const valoracionesReputacion = Array.isArray(reputacion?.calificaciones)
  ? reputacion.calificaciones.map(calificacion => ({
      id: calificacion.id_calificacion,
      authorName: 'Voluntario anónimo',
      activityName: calificacion.oportunidad_titulo,
      rating: calificacion.puntuacion,
      comment: calificacion.comentario,
      date: calificacion.creada_en,
    })) : [];
const alternarSeccionReputacion = () => {
  if (!reputacionVisible && !reputacion && !loadingReputacion && !errorReputacion) {
    onCargarReputacion?.();
  }
  setReputacionVisible(!reputacionVisible);
};
const [editandoTelefono, setEditandoTelefono] = React.useState(false);
const [editandoSitioWeb, setEditandoSitioWeb] = React.useState(false);
const [sitioWebEditable, setSitioWebEditable] = React.useState('');
const [errorSitioWeb, setErrorSitioWeb] = React.useState(null);
const [telefonoEditable, setTelefonoEditable] = React.useState('');
const [errorTelefono, setErrorTelefono] = React.useState(null);
const [tipoImagen, setTipoImagen] = React.useState('logo');
const [menuImagen, setMenuImagen] = React.useState(false);
const [confirmarImagen, setConfirmarImagen] = React.useState(null);
const [procesandoIdentidad, setProcesandoIdentidad] = React.useState(false);
const [errorImagen, setErrorImagen] = React.useState(null);
const identidadEnCurso = React.useRef(false);
const contextoIdentidad = React.useRef(0);
const eliminarAlCerrarMenu = React.useRef(null);
React.useEffect(() => {
  // Un cambio de pestaña o de organización invalida el editor abierto.
  eliminarAlCerrarMenu.current = null;
  setMenuImagen(false);
  setConfirmarImagen(null);
  setEditandoTelefono(false);
  setEditandoSitioWeb(false);
  setErrorSitioWeb(null);
  setEditandoDescripcion(false);
  setEditandoTiposActividad(false);
  setEditandoUbicacion(false);
  setCargandoTiposActividad(false);
  setReputacionVisible(false);
  return () => { ++contextoIdentidad.current; };
}, [activo, organizacion?.id_organizacion]);
const ocupadoIdentidad = guardandoIdentidad || procesandoIdentidad || guardandoDescripcion || guardandoTiposActividad || guardandoUbicacion;
const puedeEditarIdentidad = activo && !!organizacion?.id_organizacion && !ocupadoIdentidad && !cargandoTiposActividad && !editandoDescripcion && !editandoTiposActividad && !editandoUbicacion && !editandoSitioWeb;
const iniciarEdicionSitioWeb = () => {
  setSitioWebEditable(organizacion?.sitio_web_externo || '');
  setErrorSitioWeb(null);
  setEditandoSitioWeb(true);
};
const guardarSitioWeb = async () => {
  if (identidadEnCurso.current || ocupadoIdentidad || !activo || !onGuardarSitioWeb) return;
  const texto = sitioWebEditable.trim();
  const url = normalizarSitioWebExterno(texto);
  if (texto && !url) {
    setErrorSitioWeb('Ingresá una dirección válida que comience con https:// o http://.');
    return;
  }
  identidadEnCurso.current = true;
  setProcesandoIdentidad(true);
  const contexto = contextoIdentidad.current;
  try {
    const ok = await onGuardarSitioWeb(url);
    if (contexto === contextoIdentidad.current && ok) setEditandoSitioWeb(false);
  } catch (error) {
    if (contexto === contextoIdentidad.current) setErrorSitioWeb(error.message || 'No se pudo guardar el sitio web.');
  } finally {
    identidadEnCurso.current = false;
    setProcesandoIdentidad(false);
  }
};
const telefonoNormalizado = construirTelefonoInternacional('+549', telefonoEditable);
const telefonoValido = validarTelefonoArgentina(telefonoEditable);
const iniciarEdicionTelefono = () => {
  if (!puedeEditarIdentidad) return;
  setTelefonoEditable(obtenerCelularArgentinaEditable(organizacion?.telefono));
  setErrorTelefono(null);
  setEditandoTelefono(true);
};
const guardarTelefono = async () => {
  if (identidadEnCurso.current || ocupadoIdentidad || !activo) return;
  if (!telefonoValido) {
    setErrorTelefono('Ingresá los 10 dígitos de tu celular, incluyendo el código de área.');
    return;
  }
  if (telefonoNormalizado === organizacion?.telefono) return;
  identidadEnCurso.current = true;
  setProcesandoIdentidad(true);
  const contexto = contextoIdentidad.current;
  try {
    const ok = await onGuardarTelefono?.(telefonoNormalizado);
    if (contexto === contextoIdentidad.current && ok) setEditandoTelefono(false);
  } catch (error) {
    if (contexto === contextoIdentidad.current) setErrorTelefono(error.message || 'No se pudo actualizar el teléfono.');
  } finally {
    identidadEnCurso.current = false;
    setProcesandoIdentidad(false);
  }
};
const abrirMenuImagen = tipo => {
  if (!puedeEditarIdentidad || editandoTelefono) return;
  setTipoImagen(tipo);
  setErrorImagen(null);
  setMenuImagen(true);
};
const seleccionarImagen = async () => {
  if (identidadEnCurso.current || ocupadoIdentidad || !activo) return;
  identidadEnCurso.current = true;
  setProcesandoIdentidad(true);
  setErrorImagen(null);
  const contexto = contextoIdentidad.current;
  try {
    const permiso = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (contexto !== contextoIdentidad.current) return;
    if (!permiso.granted) throw new Error('Habilitá el acceso a las fotos en los permisos de la aplicación.');
    const resultado = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: false, allowsMultipleSelection: false, quality: 1 });
    if (contexto !== contextoIdentidad.current || resultado.canceled) return;
    const imagen = prepararFotoVoluntario(resultado.assets?.[0]);
    const ok = await onGuardarImagen?.(tipoImagen, imagen);
    if (contexto === contextoIdentidad.current && ok) setMenuImagen(false);
  } catch (error) {
    if (contexto === contextoIdentidad.current) setErrorImagen(error.message || 'No se pudo seleccionar la imagen.');
  } finally {
    identidadEnCurso.current = false;
    setProcesandoIdentidad(false);
  }
};
const eliminarImagen = async () => {
  if (!confirmarImagen || identidadEnCurso.current || ocupadoIdentidad || !activo) return;
  identidadEnCurso.current = true;
  setProcesandoIdentidad(true);
  const contexto = contextoIdentidad.current;
  try {
    const ok = await onEliminarImagen?.(confirmarImagen);
    if (contexto === contextoIdentidad.current && ok) setConfirmarImagen(null);
  } finally {
    identidadEnCurso.current = false;
    setProcesandoIdentidad(false);
  }
};
const imagenActual = tipoImagen === 'logo' ? organizacion?.foto_perfil_url : organizacion?.portada_url;
const imagenExistente = typeof imagenActual === 'string' && !!imagenActual.trim();
const nombreImagen = tipoImagen === 'logo' ? 'Logo institucional' : 'Foto de portada';
const botonCamara = tipo => (
  <AnimatedPressable style={styles.cameraButton} disabled={!puedeEditarIdentidad || editandoTelefono}
    accessibilityRole="button" accessibilityLabel={tipo === 'logo' ? 'Editar logo institucional' : 'Editar foto de portada'}
    onPress={() => abrirMenuImagen(tipo)}>
    <AppIcon name="camera" size={20} color={colors.white} />
  </AnimatedPressable>
);

// E.7: los tres editores comparten las acciones del teléfono, sin alterar los servicios.
const puedeAbrirEditor = puedeEditarIdentidad && !editandoTelefono && !menuImagen &&
  !confirmarImagen && !cargandoTiposActividad;
const encabezadoEditor = (titulo, icono, editando, onPress, cargando = false) => (
  <View style={styles.institutionalHeader}>
    <View style={styles.institutionalIcon}><AppIcon name={icono} size={20} color={colors.primary} /></View>
    <AppText variant="caption" color={colors.textSecondary} style={styles.institutionalTitle}>{titulo}</AppText>
    {!editando && <AnimatedPressable style={styles.editPhoneButton} disabled={!puedeAbrirEditor || cargando}
      accessibilityRole="button" accessibilityLabel={`Editar ${titulo.toLowerCase()}`} onPress={onPress}>
      {cargando ? <ActivityIndicator color={colors.primary} /> : <AppIcon name="create-outline" size={20} color={colors.primary} />}
    </AnimatedPressable>}
  </View>
);
const accionesEditor = (label, cancelar, guardar, ocupado, invalido = false) => (
  <View style={styles.phoneEditActions}>
    <AnimatedPressable style={[styles.phoneActionButton, styles.phoneCancelButton]} disabled={ocupado}
      accessibilityRole="button" accessibilityLabel={`Cancelar edición de ${label}`} onPress={cancelar}>
      <AppIcon name="close-outline" size={23} color={colors.textSecondary} />
    </AnimatedPressable>
    <AnimatedPressable style={[styles.phoneActionButton, styles.phoneSaveButton, (ocupado || invalido) && { opacity: 0.45 }]}
      disabled={ocupado || invalido} accessibilityRole="button" accessibilityLabel={`Guardar ${label}`} onPress={guardar}>
      {ocupado ? <ActivityIndicator color={colors.white} /> : <AppIcon name="checkmark-outline" size={23} color={colors.white} />}
    </AnimatedPressable>
  </View>
);
const coordenadasVistaPrevia = React.useMemo(() => {
  if (!ubicacionSeleccionada) return null;
  const { latitud, longitud } = ubicacionSeleccionada;
  if (![latitud, longitud].every(valor => ['number', 'string'].includes(typeof valor) && String(valor).trim() !== '')) return null;
  const lat = Number(latitud), lng = Number(longitud);
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  return { latitud: lat, longitud: lng, nombre: organizacion?.razon_social || 'Organización',
    direccion: ubicacionSeleccionada.detalle || ubicacionSeleccionada.nombre };
}, [ubicacionSeleccionada, organizacion?.razon_social]);

// MOD-71: bloquear el swipe durante edición en línea o guardado.
const bloquearSwipePerfil = activo && (editandoDescripcion || editandoTiposActividad ||
  editandoUbicacion || cargandoTiposActividad || guardandoDescripcion ||
  guardandoTiposActividad || guardandoUbicacion || editandoTelefono || editandoSitioWeb || menuImagen ||
  Boolean(confirmarImagen) || ocupadoIdentidad || syncBusy || Boolean(syncPreview));
React.useLayoutEffect(() => {
  onSwipeBlockedChange?.(bloquearSwipePerfil);
}, [onSwipeBlockedChange, bloquearSwipePerfil]);
React.useLayoutEffect(() => () => onSwipeBlockedChange?.(false), [onSwipeBlockedChange]);


  const accesosPublicos = obtenerAccesosPublicos(organizacion?.estado_verificacion, perfilPublico, perfilPublicoConsultado);
  const [errorEnlace, setErrorEnlace] = React.useState(null);
  const abrirPortal = async (ruta) => {
    setErrorEnlace(null);
    try { await Linking.openURL(`${WEB_URL}${ruta}`); }
    catch { setErrorEnlace('No se pudo abrir el portal web. Volvé a intentarlo.'); }
  };

  // Compartir el enlace del perfil público institucional.
const compartirPerfilPublico = async () => {

  if (!accesosPublicos.visible || loadingPerfilPublico) {
    return;
  }

  setErrorEnlace(null);

  try {
    const url = construirEnlacePerfilPublico(WEB_URL, perfilPublico.slug);
    if (!url) throw new Error('Enlace público inválido');
    // Android comparte texto: URL sola, sin puntuación ni formato Markdown.
    await Share.share({ title: 'GeoVoluntario', message: url });

  } catch (error) {

    setErrorEnlace(
      'No se pudo compartir el perfil público. Volvé a intentarlo.'
    );

  }

};

  return (

    <View style={styles.container}>


      <ProfileIdentity
        name={organizacion?.razon_social || 'Organización'}
        variant="green"
        avatarSize={112}
        avatarBorderRadius={radius.xl}
        imageSource={logoUrl ? { uri: logoUrl } : null}
        coverImageSource={portadaUrl ? { uri: portadaUrl } : null}
        avatarAction={organizacion?.id_organizacion ? botonCamara('logo') : null}
        coverAction={organizacion?.id_organizacion ? botonCamara('portada') : null}
        fallbackIcon="business-outline"
        badgeLabel={organizacion?.estado_verificacion === 'VERIFICADA' ? 'Organización verificada' : organizacion?.estado_verificacion === 'PENDIENTE' ? 'Verificación pendiente' : undefined}
        badgeIcon={organizacion?.estado_verificacion === 'VERIFICADA' ? 'checkmark-circle-outline' : 'time-outline'}
        badgeColor={organizacion?.estado_verificacion === 'PENDIENTE' ? '#92400E' : colors.primary}
        badgeBackground={organizacion?.estado_verificacion === 'PENDIENTE' ? '#FFF3DB' : colors.primarySoft}
        coverSpacing={56}
        coverHeader={<>
          {Platform.OS === 'android' && <SafeAreaView edges={['top']} pointerEvents="none" />}
          <ScreenHeader title="Mi organización" eyebrow="TU CUENTA"
            subtitle="Tu espacio institucional" variant="green" gradientColors={null}
            layout="expanded" showDivider={false}
            style={{ backgroundColor: 'transparent', minHeight: 116, paddingHorizontal: 20, paddingTop: spacing.lg, paddingBottom: spacing.xs }} />
        </>}
      />
      <View style={styles.infoCard}>
        <Text style={styles.sectionTitle}>INFORMACIÓN INSTITUCIONAL</Text>
       
        {loading && !organizacion && <ActivityIndicator color={colors.primary} />}
        <ProfileInfoRow icon="business-outline" label="Razón social" value={organizacion?.razon_social} fallback="No disponible" />
        <ProfileInfoRow icon="card-outline" label="CUIT" value={organizacion?.cuit} fallback="No disponible" />
        <ProfileInfoRow icon="mail-outline" label="Correo electrónico" value={organizacion?.email} fallback="No disponible" />
        {editandoTelefono ? (
          <ScreenTransition transitionKey="editar-telefono-institucional" duration={180} direction="up" offset={4}>
          <View style={styles.phoneEditContainer}>
            <FormPhoneInput label="Teléfono institucional" country={PHONE_COUNTRIES[0]} required
              value={telefonoEditable} onChangeText={valor => { setTelefonoEditable(valor); setErrorTelefono(null); }}
              error={errorTelefono} disabled={ocupadoIdentidad} returnKeyType="done" onSubmitEditing={guardarTelefono} />
            <View style={styles.phoneEditActions}>
              <AnimatedPressable style={[styles.phoneActionButton, styles.phoneCancelButton]} disabled={ocupadoIdentidad}
                accessibilityRole="button" accessibilityLabel="Cancelar edición del teléfono" onPress={() => { setEditandoTelefono(false); setErrorTelefono(null); }}>
                <AppIcon name="close-outline" size={23} color={colors.textSecondary} />
              </AnimatedPressable>
              <AnimatedPressable style={[styles.phoneActionButton, styles.phoneSaveButton, (ocupadoIdentidad || !telefonoValido || telefonoNormalizado === organizacion?.telefono) && { opacity: 0.45 }]}
                disabled={ocupadoIdentidad || !telefonoValido || telefonoNormalizado === organizacion?.telefono}
                accessibilityRole="button" accessibilityLabel="Guardar teléfono" onPress={guardarTelefono}>
                {procesandoIdentidad ? <ActivityIndicator color={colors.white} /> : <AppIcon name="checkmark-outline" size={23} color={colors.white} />}
              </AnimatedPressable>
            </View>
          </View>
          </ScreenTransition>
        ) : (
          <ProfileInfoRow icon="call-outline" label="Teléfono" value={formatearCelularArgentina(organizacion?.telefono)} fallback="No registrado"
            rightContent={organizacion?.id_organizacion ? (
              <AnimatedPressable style={styles.editPhoneButton} disabled={!puedeEditarIdentidad || menuImagen || Boolean(confirmarImagen)}
                accessibilityRole="button" accessibilityLabel="Editar teléfono" onPress={iniciarEdicionTelefono}>
                <AppIcon name="create-outline" size={20} color={colors.primary} />
              </AnimatedPressable>
            ) : null} />
        )}
        {/* F3.E.7: editores institucionales en línea. */}
        <View style={styles.institutionalSection}>
          {encabezadoEditor('Áreas de actividad', 'grid-outline', editandoTiposActividad,
            iniciarEdicionTiposActividad, cargandoTiposActividad)}
          {!editandoTiposActividad ? (
            <>
              <View style={styles.tiposContainer}>
                {organizacion?.tipos_actividad?.length > 0 ? organizacion.tipos_actividad.map(tipo => (
                  <View key={String(tipo.id_tipo_actividad)} style={styles.institutionalChip}>
                    <AppText variant="caption" color={colors.primaryDark}>{tipo.nombre}</AppText>
                  </View>
                )) : <AppText variant="secondary" color={colors.textSecondary}>No se especificaron áreas de actividad.</AppText>}
              </View>
              {!!errorTiposActividad && <AppText variant="caption" color={colors.error}>{errorTiposActividad}</AppText>}
            </>
          ) : (
            <ScreenTransition transitionKey="editar-actividades-institucionales" duration={180} direction="up" offset={4}>
              <AppText variant="secondary" color={colors.textSecondary}>Seleccioná al menos un área de actividad.</AppText>
              <View style={styles.activityOptions}>
                {tiposDisponibles.map(tipo => {
                  const id = Number(tipo.id_tipo_actividad);
                  const seleccionado = tiposSeleccionados.includes(id);
                  const visual = getCategoryVisual(tipo.nombre);
                  return (
                    <AnimatedPressable key={String(id)}
                      style={[styles.activityOption, seleccionado && styles.activitySelected]}
                      disabled={guardandoTiposActividad} onPress={() => alternarTipoActividad(id)}
                      accessibilityRole="checkbox" accessibilityLabel={tipo.nombre} accessibilityState={{ checked: seleccionado, disabled: guardandoTiposActividad }}>
                      <View style={[styles.activityIcon, { backgroundColor: visual.backgroundColor }]}>
                        <AppIcon name={visual.icon} size={21} color={visual.iconColor} />
                      </View>
                      <AppText variant="secondary" color={colors.textStrong} style={styles.activityName}>{tipo.nombre}</AppText>
                      <AppIcon name={seleccionado ? 'checkbox' : 'square-outline'} size={23}
                        color={seleccionado ? colors.primary : colors.textSecondary} />
                    </AnimatedPressable>
                  );
                })}
              </View>
              {!!errorTiposActividad && <AppText variant="caption" color={colors.error}>{errorTiposActividad}</AppText>}
              {accionesEditor('áreas de actividad', cancelarEdicionTiposActividad, guardarTiposActividad,
                guardandoTiposActividad, tiposSeleccionados.length === 0)}
            </ScreenTransition>
          )}
        </View>
        <View style={styles.institutionalSection}>
          {encabezadoEditor('Ubicación institucional', 'location-outline', editandoUbicacion, iniciarEdicionUbicacion)}
          {!editandoUbicacion ? (
            <>
              <AppText variant="body">{organizacion?.ubicacion_institucional?.direccion || 'No se especificó una dirección institucional.'}</AppText>
              <AppText variant="secondary" color={colors.textSecondary}>
                {[organizacion?.ubicacion_institucional?.localidad, organizacion?.ubicacion_institucional?.provincia].filter(Boolean).join(', ')}
              </AppText>
            </>
          ) : (
            <ScreenTransition transitionKey="editar-ubicacion-institucional" duration={180} direction="up" offset={4}>
              <AppText variant="secondary" color={colors.textSecondary}>Buscá y seleccioná una dirección de los resultados.</AppText>
              <AppText variant="caption" color={colors.textSecondary} style={{ marginTop: spacing.sm }}>Ubicación actual</AppText>
              <AppText variant="body">{organizacion?.ubicacion_institucional?.direccion || 'No disponible'}</AppText>
              <SwipeExcludedTextInput style={styles.ubicacionInput} placeholder="Buscá una dirección o localidad..."
                placeholderTextColor={colors.textSecondary} accessibilityLabel="Buscar ubicación institucional"
                value={busquedaUbicacion} onChangeText={cambiarBusquedaUbicacion} editable={!guardandoUbicacion} autoCorrect={false} />
              {buscandoUbicacion && <ActivityIndicator color={colors.primary} style={styles.ubicacionLoader} />}
              {!ubicacionSeleccionada && resultadosUbicacion.length > 0 && (
                <View style={styles.resultadosUbicacion}>
                  {resultadosUbicacion.map((resultado, index) => (
                    <AnimatedPressable key={resultado.placeId || `ubicacion-${index}`} style={styles.resultadoUbicacion}
                      onPress={() => seleccionarNuevaUbicacion(resultado)} disabled={guardandoUbicacion} accessibilityRole="button">
                      <AppText variant="body">{resultado.nombre}</AppText>
                      {!!resultado.detalle && <AppText variant="caption" color={colors.textSecondary}>{resultado.detalle}</AppText>}
                    </AnimatedPressable>
                  ))}
                </View>
              )}
              {!!ubicacionSeleccionada && (
                <View style={styles.selectedLocation}>
                  <View style={styles.selectedLocationTitle}>
                    <AppIcon name="checkmark-circle-outline" size={20} color={colors.primary} />
                    <AppText variant="label" color={colors.primary}>Ubicación seleccionada</AppText>
                  </View>
                  <AppText variant="body">{ubicacionSeleccionada.detalle || ubicacionSeleccionada.nombre}</AppText>
                  <AppText variant="caption" color={colors.textSecondary}>{[ubicacionSeleccionada.localidad, ubicacionSeleccionada.provincia].filter(Boolean).join(', ')}</AppText>
                  {coordenadasVistaPrevia && <MapaLeaflet ubicacionInstitucional={coordenadasVistaPrevia} height={180} zoom={15}
                    borderRadius={radius.md} mostrarZoom={true} mostrarControlCentrado={false} mostrarBotonDetalle={false} />}
                </View>
              )}
              {!!errorUbicacion && <AppText variant="caption" color={colors.error}>{errorUbicacion}</AppText>}
              {accionesEditor('ubicación', cancelarEdicionUbicacion, guardarNuevaUbicacion,
                guardandoUbicacion, !ubicacionSeleccionada)}
            </ScreenTransition>
          )}
        </View>
        <View style={[styles.institutionalSection, { borderBottomWidth: 0 }]}>
          {encabezadoEditor('Descripción institucional', 'document-text-outline', editandoDescripcion, iniciarEdicionDescripcion)}
          {!editandoDescripcion ? (
            organizacion?.descripcion_institucional?.trim() ? (
              <ExpandableText text={organizacion.descripcion_institucional.trim()} maxLines={4}
                accessibilityName="Descripción institucional" />
            ) : (
              <AppText variant="body">No se especificó una descripción institucional.</AppText>
            )
          ) : (
            <ScreenTransition transitionKey="editar-descripcion-institucional" duration={180} direction="up" offset={4}>
              <SwipeExcludedTextInput style={styles.descripcionInput} value={descripcionEditable} onChangeText={setDescripcionEditable}
                placeholder="Describí las actividades que realiza tu organización..." placeholderTextColor={colors.textSecondary}
                accessibilityLabel="Descripción institucional" multiline numberOfLines={5} maxLength={500}
                textAlignVertical="top" editable={!guardandoDescripcion} />
              <AppText variant="caption" color={colors.textSecondary} style={{ marginTop: spacing.xs }}>{descripcionEditable.length}/500 caracteres</AppText>
              {accionesEditor('descripción', cancelarEdicionDescripcion, guardarDescripcion, guardandoDescripcion)}
            </ScreenTransition>
          )}
        </View>
      </View>
      
      <View style={styles.accessSection}>
        <Text style={styles.sectionTitle}>REPUTACIÓN</Text>
        <ProfileActionRow icon="star-outline" title="Mi reputación"
          description="Consultá las valoraciones recibidas" iconColor={colors.warning}
          iconBackground={colors.warningSoft} value={promedioReputacion}
          onPress={alternarSeccionReputacion} showChevron expanded={reputacionVisible} divider={false} />
        {reputacionVisible && (
          <ScreenTransition transitionKey="reputacion-expandida" direction="up" duration={220} offset={5}>
            <ReputationSection resumen={resumenReputacion} valoraciones={valoracionesReputacion}
              loading={loadingReputacion} error={errorReputacion} onRetry={onCargarReputacion}
              summaryTitle="Reputación general" reviewsTitle="Mis valoraciones"
              emptyTitle="Todavía no recibiste valoraciones"
              emptyDescription="Cuando los voluntarios califiquen tu organización, podrás consultar tus valoraciones en esta sección."
              style={styles.reputationContainer} />
          </ScreenTransition>
        )}
      </View>

      <View style={styles.accessSection}>
        <Text style={styles.sectionTitle}>PERFIL PÚBLICO WEB</Text>
        {!!organizacion?.id_organizacion && (
          <View style={styles.institutionalSection}>
            {encabezadoEditor('Sitio web propio (opcional)', 'globe-outline', editandoSitioWeb, iniciarEdicionSitioWeb)}
            <AppText variant="caption" color={colors.textSecondary}>
              Los voluntarios podrán abrir este enlace público. Si lo dejás vacío, se abrirá tu perfil publicado en GeoVoluntario, si existe.
            </AppText>
            {editandoSitioWeb ? (
              <>
                <SwipeExcludedTextInput style={styles.ubicacionInput}
                  accessibilityLabel="Dirección del sitio web propio"
                  placeholder="https://www.tuorganizacion.org"
                  value={sitioWebEditable}
                  onChangeText={valor => { setSitioWebEditable(valor); setErrorSitioWeb(null); }}
                  autoCapitalize="none" autoCorrect={false} keyboardType="url"
                  maxLength={2048} editable={!ocupadoIdentidad} />
                {!!errorSitioWeb && <AppText color={colors.error} variant="caption">{errorSitioWeb}</AppText>}
                {accionesEditor('sitio web', () => setEditandoSitioWeb(false), guardarSitioWeb, ocupadoIdentidad)}
              </>
            ) : (
              <AppText variant="body" color={colors.textStrong}>{organizacion.sitio_web_externo || 'Sin sitio propio · Usar perfil de GeoVoluntario'}</AppText>
            )}
          </View>
        )}
        {!organizacion?.estado_verificacion ? (
          <ActivityIndicator color={colors.primary} style={styles.publicProfileLoader} />
        ) : !accesosPublicos.habilitado ? (
          <ProfileActionRow icon="lock-closed-outline" title="Perfil público web"
            description="Disponible cuando tu organización esté verificada." disabled showChevron={false} divider={false} />
        ) : (
          <>
            {loadingPerfilPublico ? <ActivityIndicator color={colors.primary} style={styles.publicProfileLoader} /> : (
              <>
                <View style={styles.publicStatusLine}>
                  <AppText variant="secondary" color={colors.textSecondary}>Estado del perfil</AppText>
                  <AppText variant="label" color={perfilPublico?.estado_publicacion === 'PUBLICADO' && perfilPublicoConsultado ? colors.success : perfilPublico?.estado_publicacion === 'OCULTO' && perfilPublicoConsultado ? colors.error : colors.textSecondary}>{accesosPublicos.etiqueta}</AppText>
                </View>
                {perfilPublicoConsultado && <PerfilOcultoNotice perfil={perfilPublico} style={styles.publicProfileModerationNotice} />}
                {!perfilPublicoConsultado && <ProfileActionRow icon="refresh-outline" title="Volver a consultar el estado" onPress={onRecargarPerfilPublico} />}
                {accesosPublicos.visible && <ProfileActionRow icon="globe-outline" title="Ver perfil público" description="Abrir en el navegador"
                  onPress={() => abrirPortal(`/organizaciones/${encodeURIComponent(perfilPublico.slug)}`)} />}
              </>
            )}
            {sincronizacionWebHabilitada && <>
              
              <ProfileActionRow icon="sync-outline" title="Sincronizar perfil con la web" description="Importar datos e imágenes guardados al borrador web. No publica cambios." disabled={syncBusy || ocupadoIdentidad || editandoDescripcion || editandoTiposActividad || editandoUbicacion || editandoTelefono || editandoSitioWeb} onPress={prepararSync}/>
              {syncBusy&&!syncPreview&&<ActivityIndicator color={colors.primary}/>}
              {!!syncError&&<AppText color={colors.error} accessibilityLiveRegion="polite">{syncError}</AppText>}
              {!!syncMensaje&&<AppText color={colors.success} accessibilityLiveRegion="polite">{syncMensaje}</AppText>}
            </>}
            <ProfileActionRow
  icon="create-outline"
  title={perfilPublicoConsultado && !perfilPublico
    ? 'Crear perfil público'
    : 'Administrar perfil público'}
  description="Gestioná tu perfil desde el portal web"
  onPress={() => abrirPortal('/mi-perfil')}
  divider={accesosPublicos.visible && !loadingPerfilPublico}
/>

{accesosPublicos.visible && !loadingPerfilPublico && (
  <ProfileActionRow
    icon="share-social-outline"
    title="Compartir perfil público"
    description="Compartí el enlace de tu organización"
    onPress={compartirPerfilPublico}
    divider={false}
  />
)}
            {!!errorEnlace && <AppText variant="caption" color={colors.error} accessibilityLiveRegion="polite">{errorEnlace}</AppText>}
          </>
        )}
      </View>
      <View style={styles.accessSection}>
        <Text style={styles.sectionTitle}>CUENTA</Text>
        <LegalProfileLinks/>
        <ProfileActionRow icon="log-out-outline" title="Cerrar sesión" onPress={onLogout} destructive showChevron={false} divider={false} />
      </View>
      <BottomSheet visible={Boolean(syncPreview)} title="Sincronizar con la web" closeDisabled={syncBusy} dismissOnBackdrop={!syncBusy} onClose={()=>{if(!syncBusy)setSyncPreview(null)}}>
        {syncPreview&&<View style={{gap:spacing.sm,paddingVertical:spacing.sm}}>
          <AppText variant="label">{syncPreview.datos.nombre}</AppText>
          <AppText>{syncPreview.datos.descripcion||'Sin descripción móvil; se conserva la descripción web existente.'}</AppText>
          <AppText>{syncPreview.datos.logo?'Logo disponible':'Sin logo móvil (se conserva el web)'} · {syncPreview.datos.portada?'Portada disponible':'Sin portada móvil (se conserva la web)'}</AppText>
          <AppText variant="secondary">{syncPreview.revision===null?'Se creará un borrador Comunidad.':syncPreview.formato==='LEGADO'?'Se convertirá el borrador anterior al formato modular y se importará la identidad.':'Se actualizará la identidad del borrador existente.'} Las categorías, ubicación autorizada y oportunidades siguen siendo datos compartidos.</AppText>
          <AppText color={colors.textSecondary}>Se reemplazarán nombre, descripción e imágenes disponibles. El diseño y los otros bloques se conservan. No se publicará nada.</AppText>
          {syncPreview.datos.correo&&<View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}><AppText style={{flex:1}}>Autorizar correo de acceso como contacto público</AppText><Switch accessibilityLabel="Autorizar correo como contacto público" disabled={syncBusy} value={syncCorreo} onValueChange={setSyncCorreo}/></View>}
          {syncPreview.datos.telefono&&<View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}><AppText style={{flex:1}}>Autorizar teléfono como contacto público</AppText><Switch accessibilityLabel="Autorizar teléfono como contacto público" disabled={syncBusy} value={syncTelefono} onValueChange={setSyncTelefono}/></View>}
          <ProfileActionRow icon="checkmark-circle-outline" title="Confirmar sincronización" onPress={confirmarSync} disabled={syncBusy}/>
          <ProfileActionRow icon="close-outline" title="Cancelar" onPress={()=>setSyncPreview(null)} disabled={syncBusy} divider={false}/>
          {syncBusy&&<ActivityIndicator color={colors.primary}/>}
        </View>}
      </BottomSheet>
      <BottomSheet visible={menuImagen} title={nombreImagen} closeDisabled={ocupadoIdentidad} dismissOnBackdrop={!ocupadoIdentidad}
        onClose={() => setMenuImagen(false)} onClosed={() => {
          const tipo = eliminarAlCerrarMenu.current;
          eliminarAlCerrarMenu.current = null;
          if (activo && tipo) setConfirmarImagen(tipo);
        }}>
        <ProfileActionRow icon="image-outline" title={imagenExistente ? 'Cambiar imagen' : 'Seleccionar foto de la galería'} disabled={ocupadoIdentidad} showChevron={false} onPress={seleccionarImagen} />
        {imagenExistente && <ProfileActionRow icon="trash-outline" title="Eliminar imagen" destructive disabled={ocupadoIdentidad} showChevron={false}
          onPress={() => { eliminarAlCerrarMenu.current = tipoImagen; setMenuImagen(false); }} />}
        <ProfileActionRow icon="close-outline" title="Cancelar" disabled={ocupadoIdentidad} showChevron={false} divider={false} onPress={() => setMenuImagen(false)} />
        {procesandoIdentidad && <ActivityIndicator color={colors.primary} />}
        {!!errorImagen && <AppText color={colors.error}>{errorImagen}</AppText>}
      </BottomSheet>
      <ConfirmModal visible={Boolean(confirmarImagen)} title={confirmarImagen === 'portada' ? 'Eliminar foto de portada' : 'Eliminar logo institucional'}
        message={confirmarImagen === 'portada' ? 'Volverás a mostrar la portada verde predeterminada. ¿Deseás eliminar la imagen?' : 'Volverás a mostrar las iniciales. ¿Deseás eliminar la imagen?'}
        confirmText="Eliminar" cancelText="Cancelar" destructive loading={ocupadoIdentidad} onConfirm={eliminarImagen} onCancel={() => setConfirmarImagen(null)} />
    </View>

  );

}


const styles =
  StyleSheet.create({
    institutionalSection: { paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.divider, gap: spacing.sm },
    institutionalHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    institutionalIcon: { width: 42, height: 42, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primarySoft },
    institutionalTitle: { flex: 1, minWidth: 0 },
    institutionalWebHint: { marginTop: spacing.xs, marginBottom: spacing.sm },
    institutionalChip: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: colors.primarySoft, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 16 },
    activityOptions: { gap: spacing.xs, marginVertical: spacing.sm },
    activityOption: { minHeight: 62, flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, gap: spacing.sm, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, backgroundColor: colors.white },
    activitySelected: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
    activityIcon: { width: 38, height: 38, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
    activityName: { flex: 1, minWidth: 0, fontWeight: '500', lineHeight: 20 },
    selectedLocation: { marginVertical: spacing.sm, gap: spacing.xs },
    selectedLocationTitle: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
    cameraButton: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.primary, borderWidth: 2, borderColor: colors.white, alignItems: 'center', justifyContent: 'center' },
    editPhoneButton: { width: 44, height: 44, borderRadius: radius.md, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
    phoneEditContainer: { width: '100%', paddingVertical: spacing.sm, gap: spacing.sm },
    phoneEditActions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: spacing.xs },
    phoneActionButton: { width: 44, height: 44, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
    phoneCancelButton: { backgroundColor: colors.surfaceSecondary, borderWidth: 1, borderColor: colors.border },
    phoneSaveButton: { backgroundColor: colors.primary },

    container: {

      width: '100%',
      backgroundColor: colors.white,
      paddingBottom: spacing.md,

    },


    loader: {

      marginTop: 50,

    },


    header: {

  backgroundColor: '#FFFFFF',

  borderRadius: 16,

  padding: 18,

  marginBottom: 20,

  borderWidth: 1,
  borderColor: '#DDE5E2',

  elevation: 2,

  shadowColor: '#164C40',

  shadowOffset: {
    width: 0,
    height: 2,
  },

  shadowOpacity: 0.08,

  shadowRadius: 5,

},


    title: {

      fontSize: 26,
      fontWeight: 'bold',
      color: '#164C40',

    },


    subtitle: {

      fontSize: 14,
      color: '#5F6B76',

      marginTop: 5,

    },


    logoutText: {

      color: '#C62828',

      fontWeight: '600',

      marginTop: 10,

    },


    identityCard: {

      backgroundColor: '#EAF5F2',

      borderRadius: 18,

      padding: 22,

      alignItems: 'center',

      marginBottom: 18,

      borderWidth: 1,
      borderColor: '#CFE4DE',

    },


    iconCircle: {
  width: 90,
  height: 90,
  borderRadius: 45,
  backgroundColor: '#FFFFFF',
  alignItems: 'center',
  justifyContent: 'center',
  overflow: 'hidden',
  borderWidth: 2,
  borderColor: '#CFE4DE',
},


    icon: {

      fontSize: 34,

    },


    organizationName: {

      fontSize: 20,
      fontWeight: '700',
      color: '#164C40',

      marginTop: 12,

      textAlign: 'center',

    },


    statusBadge: {

      borderRadius: 20,

      paddingHorizontal: 12,
      paddingVertical: 6,

      marginTop: 10,

    },


    statusVerified: {

      backgroundColor: '#D9F2E8',

    },


    statusPending: {

      backgroundColor: '#FFF3CD',

    },


  

    statusText: {

      fontSize: 11,
      fontWeight: '700',
      color: '#164C40',

    },


    infoCard: {
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.lg,
      marginBottom: spacing.md,
    },

    sectionTitle: {

      fontSize: 12,
      letterSpacing: 0.8,
      fontWeight: '600',
      color: colors.primaryDark,
      marginBottom: spacing.xs,

    },


    infoRow: {

      paddingVertical: 8,

    },


    infoLabel: {

      fontSize: 12,
      color: '#5F6B76',

    },


    infoValue: {

      fontSize: 14,
      fontWeight: '600',
      color: '#1F2937',

      marginTop: 3,

    },


    separator: {

      height: 1,

      backgroundColor: '#EEF1F0',

    },


    noteCard: {

      backgroundColor: '#FFF8E7',

      borderRadius: 14,

      padding: 16,

      borderWidth: 1,
      borderColor: '#F3E4B4',

      marginBottom: 20,

    },


    noteTitle: {

      fontSize: 14,
      fontWeight: '700',
      color: '#7A5A00',

    },


    noteText: {

      fontSize: 12,
      color: '#5F6B76',

      lineHeight: 18,

      marginTop: 5,

    },

 // ======================================================
// REPUTACIÓN DE ORGANIZACIÓN - ACTIVIDAD 3.2.2
// ======================================================

reputationContainer: { paddingVertical: spacing.md },
accessSection: { marginHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.sm, borderTopWidth: 1, borderTopColor: colors.divider },
publicStatusLine: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.sm },
publicProfileLoader: { marginVertical: spacing.md },
logoImage: {
  width: 90,
  height: 90,
  borderRadius: 45,
},

// ======================================================
// DESCRIPCIÓN INSTITUCIONAL
// ACTIVIDAD 3.5.1
// ======================================================

descripcionInstitucional: {

  fontSize: 14,

  color: '#374151',

  lineHeight: 21,

  marginTop: 8,

  marginBottom: 12,

},


// ======================================================
// BOTÓN EDITAR
// ======================================================

editarDescripcionButton: {

  alignSelf: 'flex-start',

  backgroundColor: '#EAF5F2',

  borderRadius: 9,

  paddingHorizontal: 14,

  paddingVertical: 10,

  marginTop: 4,

},

editarDescripcionText: {

  color: '#1F6F5C',

  fontSize: 13,

  fontWeight: '600',

},


// ======================================================
// CAMPO DE EDICIÓN
// ======================================================

descripcionInput: {

  minHeight: 120,

  borderWidth: 1,

  borderColor: '#D7E0DD',

  borderRadius: 10,

  backgroundColor: '#FFFFFF',

  padding: 12,

  fontSize: 14,

  color: '#1F2937',

  marginTop: 10,

},


// ======================================================
// CONTADOR DE CARACTERES
// ======================================================

contadorCaracteres: {

  fontSize: 12,

  color: '#6B7280',

  textAlign: 'right',

  marginTop: 6,

},


// ======================================================
// CONTENEDOR DE BOTONES
// ======================================================

descripcionActions: {

  flexDirection: 'row',

  gap: 10,

  marginTop: 16,

},


// ======================================================
// BOTÓN CANCELAR
// ======================================================

cancelarDescripcionButton: {

  flex: 1,

  minHeight: 44,

  borderWidth: 1,

  borderColor: '#1F6F5C',

  borderRadius: 9,

  backgroundColor: '#FFFFFF',

  alignItems: 'center',

  justifyContent: 'center',

},

cancelarDescripcionText: {

  color: '#1F6F5C',

  fontSize: 13,

  fontWeight: '600',

},


// ======================================================
// BOTÓN GUARDAR
// ======================================================

guardarDescripcionButton: {

  flex: 1,

  minHeight: 44,

  backgroundColor: '#1F6F5C',

  borderRadius: 9,

  alignItems: 'center',

  justifyContent: 'center',

},

guardarDescripcionText: {

  color: '#FFFFFF',

  fontSize: 13,

  fontWeight: '700',

},
// ======================================================
// TIPOS DE ACTIVIDAD
// ACTIVIDAD 3.5.1
// ======================================================

tiposContainer: {

  flexDirection: 'row',

  flexWrap: 'wrap',

  gap: 8,

  marginTop: 10,

  marginBottom: 12,

},


// ======================================================
// ACTIVIDAD ACTUAL
// ======================================================

tipoActualChip: {

  backgroundColor: '#EAF5F2',

  borderRadius: 16,

  paddingHorizontal: 12,

  paddingVertical: 8,

},

tipoActualText: {

  color: '#164C40',

  fontSize: 12,

  fontWeight: '600',

},


// ======================================================
// ACTIVIDADES SELECCIONABLES
// ======================================================

tipoSeleccionable: {

  borderWidth: 1,

  borderColor: '#D7E0DD',

  borderRadius: 12,

  paddingHorizontal: 12,

  paddingVertical: 10,

  backgroundColor: '#FFFFFF',

},

tipoSeleccionableActivo: {

  backgroundColor: '#1F6F5C',

  borderColor: '#1F6F5C',

},

tipoSeleccionableText: {

  color: '#374151',

  fontSize: 12,

  fontWeight: '600',

},

tipoSeleccionableTextActivo: {

  color: '#FFFFFF',

},


// ======================================================
// TEXTOS AUXILIARES
// ======================================================

tiposAyuda: {

  fontSize: 13,

  color: '#6B7280',

  lineHeight: 19,

  marginTop: 10,

},

tiposContador: {

  fontSize: 12,

  color: '#6B7280',

  marginTop: 4,

  marginBottom: 8,

},

tiposError: {

  fontSize: 12,

  color: '#C62828',

  marginTop: 8,

  marginBottom: 8,

},
// ======================================================
// UBICACIÓN INSTITUCIONAL
// ACTIVIDAD 3.5.1
// ======================================================

ubicacionActual: {

  fontSize: 14,

  color: '#374151',

  lineHeight: 21,

  marginTop: 8,

  marginBottom: 5,

},

ubicacionDetalle: {

  fontSize: 13,

  color: '#6B7280',

  lineHeight: 19,

  marginBottom: 12,

},

ubicacionAyuda: {

  fontSize: 13,

  color: '#6B7280',

  lineHeight: 20,

  marginTop: 10,

  marginBottom: 14,

},

ubicacionActualLabel: {

  fontSize: 12,

  fontWeight: '700',

  color: '#164C40',

  marginBottom: 5,

},

// ======================================================
// CAMPO DE BÚSQUEDA
// ======================================================

ubicacionInput: {

  minHeight: 46,

  borderWidth: 1,

  borderColor: '#D7E0DD',

  borderRadius: 10,

  backgroundColor: '#FFFFFF',

  paddingHorizontal: 12,

  fontSize: 14,

  color: '#1F2937',

  marginTop: 8,

},

ubicacionLoader: {

  marginVertical: 14,

},

// ======================================================
// RESULTADOS DE GEOAPIFY
// ======================================================

resultadosUbicacion: {

  marginTop: 8,

  borderWidth: 1,

  borderColor: '#DDE5E2',

  borderRadius: 10,

  overflow: 'hidden',

  backgroundColor: '#FFFFFF',

},

resultadoUbicacion: {

  padding: 13,

  borderBottomWidth: 1,

  borderBottomColor: '#EEF1F0',

},

resultadoUbicacionNombre: {

  fontSize: 13,

  fontWeight: '600',

  color: '#164C40',

},

resultadoUbicacionDetalle: {

  fontSize: 12,

  color: '#6B7280',

  marginTop: 4,

},

// ======================================================
// UBICACIÓN SELECCIONADA
// ======================================================

ubicacionSeleccionadaCard: {

  backgroundColor: '#EAF5F2',

  borderWidth: 1,

  borderColor: '#CFE4DE',

  borderRadius: 12,

  padding: 14,

  marginTop: 12,

},

ubicacionSeleccionadaTitulo: {

  fontSize: 13,

  fontWeight: '700',

  color: '#1F6F5C',

  marginBottom: 6,

},

ubicacionSeleccionadaTexto: {

  fontSize: 13,

  color: '#374151',

  fontWeight: '600',

},

ubicacionSeleccionadaDetalle: {

  fontSize: 12,

  color: '#6B7280',

  marginTop: 4,

},
publicProfileModerationNotice: {

  marginBottom: 12,

},

  });
