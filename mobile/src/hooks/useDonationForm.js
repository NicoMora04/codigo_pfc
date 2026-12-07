import {
  useState,
  useRef,
  useMemo,
  useCallback,
  useEffect,
} from 'react';

import * as Location
  from 'expo-location';

  import * as ImagePicker
  from 'expo-image-picker';

import {

    obtenerReferenciaSesionActual as obtenerToken

} from '../services/sessionManager';
import {
    esErrorSesionGestionado,
    esRenovacionTemporalmenteLimitada
} from '../utils/sessionErrors';

import {
  buscarUbicacionesPorTexto,
  registrarUbicacion,
} from '../services/ubicacionService';

import {
  formatearUbicacion,
} from '../utils/formatearUbicacion';

import {
  DONATION_STEPS,
  normalizarTexto,
  normalizarCantidad,
  formatearFechaBackend,
  validarOrganizacion,
  validarEtapaAporte,
  validarEtapaDisponibilidad,
  validarFormularioDonacion,
  hayErrores,
  coordenadasValidas,
  validarImagen,
} from '../utils/donationFormValidation';

// ======================================================
// MENSAJES TEMPORALES DE AUTENTICACION
// ======================================================

function obtenerMensajeSesionTemporal(error) {

    if (esRenovacionTemporalmenteLimitada(error)) {

        const segundos = Math.max(
            1,
            Math.ceil(
                (error.reintentarEnMs || 60000) / 1000
            )
        );

        return `Esperá ${segundos} segundos antes de volver a intentarlo.`;

    }

    if (
        error?.codigo ===
        'ACCESS_TOKEN_REINTENTO_AGOTADO'
    ) {

        return 'No pudimos autorizar la solicitud. Intentá nuevamente.';

    }

    return null;

}
// ======================================================
// ESTADO INICIAL DEL FORMULARIO
// MEJORAS UI/UX - ACTIVIDAD 2.4
// ======================================================

const crearEstadoInicial = () => ({

  // ====================================================
  // ETAPA 1 - TU APORTE
  // ====================================================

  idCategoria: null,

  descripcion: '',

  cantidad: '',

  unidad: '',

  condicionBien: '',


  // ====================================================
  // ETAPA 2 - DISPONIBILIDAD
  // ====================================================

  disponibleDesde: null,


  // ====================================================
  // UBICACIÓN OPCIONAL
  // ====================================================

  modoUbicacion: null,

  ubicacionActual: null,

  direccionActual: '',

  ubicacionSeleccionada: null,

  busquedaUbicacion: '',


  // ====================================================
  // IMAGEN OPCIONAL
  // ====================================================

  imagenSeleccionada: null,

});


// ======================================================
// CAMPOS Y ERRORES ASOCIADOS
// ======================================================

const CAMPOS_UBICACION = [

  'modoUbicacion',

  'ubicacionActual',

  'direccionActual',

  'ubicacionSeleccionada',

  'busquedaUbicacion',

];


const obtenerClaveError = campo => {

  if (CAMPOS_UBICACION.includes(campo)) {

    return 'ubicacion';

  }

  return campo;

};
// ======================================================
// GENERAR CLAVE DE IDEMPOTENCIA
// ======================================================

const generarUuid = () => {

  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'

    .replace(/[xy]/g, caracter => {

      const random =

        Math.random() * 16 | 0;


      const valor =

        caracter === 'x'

          ? random

          : (random & 0x3) | 0x8;


      return valor.toString(16);

    });

};

// ======================================================
// PREPARAR DATOS DE UBICACIÓN
// ======================================================

const prepararDatosUbicacion = datos => {

  const ubicacion =

    datos.modoUbicacion === 'GPS'

      ? datos.ubicacionActual

      : datos.modoUbicacion === 'MANUAL'

        ? datos.ubicacionSeleccionada

        : null;


  if (!coordenadasValidas(ubicacion)) {

    return null;

  }


  return {

    latitud:

      Number(ubicacion.latitud),


    longitud:

      Number(ubicacion.longitud),


    localidad:

      normalizarTexto(ubicacion.localidad) || null,


    provincia:

      normalizarTexto(ubicacion.provincia) || null,


    esAproximada: true,


    direccion:

      normalizarTexto(ubicacion.nombre) ||

      normalizarTexto(datos.direccionActual) ||

      null,

  };

};


// ======================================================
// PREPARAR DATOS DE LA DONACIÓN
// ======================================================

const prepararDatosDonacion = (

  datos,

  organizacion

) => ({

  id_organizacion:

    organizacion.id_organizacion,


  id_categoria_donacion:

    Number(datos.idCategoria),


  descripcion:

    normalizarTexto(datos.descripcion),


  cantidad:

    normalizarCantidad(datos.cantidad),


  unidad:

    normalizarTexto(datos.unidad),


  condicion_bien:

    normalizarTexto(datos.condicionBien),


  disponible_desde:

    formatearFechaBackend(datos.disponibleDesde),

});


// ======================================================
// IDENTIFICAR LOS DATOS DE UNA OPERACIÓN
// ======================================================

const generarFirmaRegistro = (

  datosDonacion,

  datosUbicacion

) => {

  return JSON.stringify({

    donacion: datosDonacion,

    ubicacion: datosUbicacion,

  });

};


// ======================================================
// HOOK DEL FORMULARIO DE DONACIONES
// ======================================================

export default function useDonationForm({

  organizacion,

  categorias = [],

  loadingRegistro = false,

  onRegistrar,

  onVolver,

} = {}) {


  // ====================================================
  // DATOS DEL FORMULARIO
  // ====================================================

  const [

    datos,

    setDatos,

  ] = useState(crearEstadoInicial);


  // ====================================================
  // ETAPA ACTUAL
  // ====================================================

  const [

    etapaActual,

    setEtapaActual,

  ] = useState(DONATION_STEPS.APORTE);

  // ====================================================
// CONTROL DE NAVEGACIÓN ENTRE ETAPAS
// MEJORAS UI/UX - ACTIVIDAD 2.4
// ====================================================

const [
  direccionTransicion,
  setDireccionTransicion,
] = useState('left');


const [
  etapasCompletadas,
  setEtapasCompletadas,
] = useState([]);


const [
  editandoDesdeResumen,
  setEditandoDesdeResumen,
] = useState(false);


// ====================================================
// CONFIRMACIÓN DE ABANDONO DEL FORMULARIO
// ====================================================

const [
  confirmacionSalidaVisible,
  setConfirmacionSalidaVisible,
] = useState(false);


// ====================================================
// CONTROL DE NAVEGACIONES SIMULTÁNEAS
// ====================================================

const navegacionEnCurso =
  useRef(false);


  // ====================================================
  // ERRORES DE VALIDACIÓN
  // ====================================================

  const [

    errores,

    setErrores,

  ] = useState({});


  // ====================================================
  // ESTADO DE PROCESAMIENTO LOCAL
  // ====================================================

  const [

    procesandoRegistro,

    setProcesandoRegistro,

  ] = useState(false);


  const registroEnCurso = useRef(false);

  // ====================================================
// ESTADOS DEL PROCESO DE REGISTRO
// ====================================================

const [

  faseRegistro,

  setFaseRegistro,

] = useState(null);


const [

  errorRegistro,

  setErrorRegistro,

] = useState(null);


const [

  registroPendienteConfirmacion,

  setRegistroPendienteConfirmacion,

] = useState(false);

// ======================================================
// RESULTADO DEL REGISTRO
// ======================================================

const [
  donacionRegistrada,
  setDonacionRegistrada,
] = useState(null);


const [
  imagenPendiente,
  setImagenPendiente,
] = useState(false);


const [
  registroCompletado,
  setRegistroCompletado,
] = useState(false);


const [
  advertenciaRegistro,
  setAdvertenciaRegistro,
] = useState(null);


const [
  sesionInvalida,
  setSesionInvalida,
] = useState(false);
// ====================================================
// CONTROL DE IDEMPOTENCIA
// ====================================================

const idempotencyKey =

  useRef(null);


const intentoRegistro =

  useRef(null);


// ====================================================
// CONTROL DE UBICACIÓN PERSISTIDA
// ====================================================

const ubicacionPersistida =

  useRef(null);

  // ====================================================
// ESTADOS DE BÚSQUEDA GEOGRÁFICA
// MEJORAS UI/UX - ACTIVIDAD 2.4
// ====================================================

const [

  resultadosUbicacion,

  setResultadosUbicacion,

] = useState([]);


const [

  buscandoUbicacion,

  setBuscandoUbicacion,

] = useState(false);


const [

  busquedaUbicacionRealizada,

  setBusquedaUbicacionRealizada,

] = useState(false);


const [

  errorBusquedaUbicacion,

  setErrorBusquedaUbicacion,

] = useState(null);


// ====================================================
// ESTADOS DE UBICACIÓN GPS
// ====================================================

const [

  obteniendoUbicacion,

  setObteniendoUbicacion,

] = useState(false);


const [

  errorUbicacionGPS,

  setErrorUbicacionGPS,

] = useState(null);


// ====================================================
// CONTROL DE OPERACIONES ASÍNCRONAS
// ====================================================

const solicitudBusquedaUbicacion =

  useRef(0);


const solicitudUbicacionGPS =

  useRef(0);


const operacionGPSEnCurso =

  useRef(null);


const formularioActivo =

  useRef(true);

  // ====================================================
// ESTADOS DE SELECCIÓN DE IMÁGENES
// MEJORAS UI/UX - ACTIVIDAD 2.4
// ====================================================

const [
  seleccionandoImagen,
  setSeleccionandoImagen,
] = useState(false);


const [
  errorSeleccionImagen,
  setErrorSeleccionImagen,
] = useState(null);


// ====================================================
// CONTROL DE OPERACIONES DE IMÁGENES
// ====================================================

const solicitudSeleccionImagen =
  useRef(0);


const operacionImagenEnCurso =
  useRef(null);

// ====================================================
// CONTROLAR MONTAJE Y DESMONTAJE DEL FORMULARIO
// ====================================================

useEffect(() => {

  formularioActivo.current = true;


  return () => {

    formularioActivo.current = false;


    // Invalidar búsquedas manuales pendientes.

    solicitudBusquedaUbicacion.current += 1;


    // Invalidar solicitudes GPS pendientes.

    solicitudUbicacionGPS.current += 1;

    operacionGPSEnCurso.current = null;


    // Invalidar operaciones de imágenes pendientes.

    solicitudSeleccionImagen.current += 1;

    operacionImagenEnCurso.current = null;

  };

}, []);

// ====================================================
// LIBERAR BLOQUEO AL CAMBIAR DE ETAPA
// ====================================================

useEffect(() => {

  navegacionEnCurso.current = false;

}, [etapaActual]);

  // Considerar tanto las operaciones locales como
  // el procesamiento realizado desde App.js.

const bloqueado =
  procesandoRegistro ||
  loadingRegistro ||
  registroCompletado ||
  sesionInvalida;

  // ====================================================
  // ORGANIZACIÓN DESTINATARIA
  // ====================================================
const nombreOrganizacion =

    normalizarTexto(
        organizacion?.razon_social
    ) ||

    'Organización';


  const organizacionVerificada =

    organizacion?.estado_verificacion ===

      'VERIFICADA';


  // ====================================================
  // CATEGORÍAS DISPONIBLES
  // ====================================================

  const categoriasValidas = useMemo(() => {

    if (!Array.isArray(categorias)) {

      return [];

    }


    return categorias.filter(categoria => {

      const valor =

        categoria?.id_categoria_donacion;


      if (

        typeof valor !== 'number' &&

        typeof valor !== 'string'

      ) {

        return false;

      }


      const id = Number(valor);


      return (

        Number.isInteger(id) &&

        id > 0 &&

        normalizarTexto(categoria?.nombre) !== ''

      );

    });

  }, [categorias]);


  // ====================================================
  // CATEGORÍA SELECCIONADA
  // ====================================================

  const categoriaSeleccionada = useMemo(() => {

    if (datos.idCategoria == null) {

      return null;

    }


    return categoriasValidas.find(categoria =>

      String(categoria.id_categoria_donacion) ===

        String(datos.idCategoria)

    ) || null;

  }, [

    categoriasValidas,

    datos.idCategoria,

  ]);


  // ====================================================
  // ELIMINAR ERROR DE UN CAMPO
  // ====================================================

  const limpiarErrorCampo = useCallback(campo => {

    const clave = obtenerClaveError(campo);


    setErrores(actuales => {

      if (

        !Object.prototype.hasOwnProperty.call(

          actuales,

          clave

        )

      ) {

        return actuales;

      }


      const nuevos = {

        ...actuales,

      };


      delete nuevos[clave];


      return nuevos;

    });

  }, []);


  // ====================================================
  // ACTUALIZAR UN CAMPO
  // ====================================================

  const actualizarCampo = useCallback((

    campo,

    valor

  ) => {

    if (

      bloqueado ||

      registroEnCurso.current

    ) {

      return false;

    }

    // Proteger los datos de una donación cuyo
// registro todavía no fue confirmado.

if (

  intentoRegistro.current &&

  campo !== 'imagenSeleccionada'

) {

  return false;

}


    // Evitar incorporar propiedades desconocidas.

    if (

      !Object.prototype.hasOwnProperty.call(

        crearEstadoInicial(),

        campo

      )

    ) {

      return false;

    }


    setDatos(actuales => {

      if (actuales[campo] === valor) {

        return actuales;

      }


      return {

        ...actuales,

        [campo]: valor,

      };

    });


    limpiarErrorCampo(campo);


    return true;

  }, [

    bloqueado,

    limpiarErrorCampo,

  ]);


  // ====================================================
  // ACTUALIZAR VARIOS CAMPOS SIMULTÁNEAMENTE
  // ====================================================

  const actualizarCampos = useCallback(cambios => {

    if (

      bloqueado ||

      registroEnCurso.current ||

      !cambios ||

      typeof cambios !== 'object'

    ) {

      return false;

    }


    const camposPermitidos = crearEstadoInicial();


    const cambiosValidos = Object.fromEntries(

      Object.entries(cambios).filter(([campo]) =>

        Object.prototype.hasOwnProperty.call(

          camposPermitidos,

          campo

        )

      )

    );


    const camposModificados =

      Object.keys(cambiosValidos);

     // Impedir modificaciones de los datos de
// una operación pendiente de confirmación.

if (

  intentoRegistro.current &&

  camposModificados.some(

    campo => campo !== 'imagenSeleccionada'

  )

) {

  return false;

}


    if (camposModificados.length === 0) {

      return false;

    }


    setDatos(actuales => ({

      ...actuales,

      ...cambiosValidos,

    }));


    setErrores(actuales => {

      const nuevos = {

        ...actuales,

      };


      camposModificados.forEach(campo => {

        delete nuevos[obtenerClaveError(campo)];

      });


      return nuevos;

    });


    return true;

  }, [bloqueado]);

  // ====================================================
// INVALIDAR BÚSQUEDA MANUAL
// ====================================================

const invalidarBusquedaUbicacion = useCallback(() => {

  solicitudBusquedaUbicacion.current += 1;


  setResultadosUbicacion([]);

  setBuscandoUbicacion(false);

  setBusquedaUbicacionRealizada(false);

  setErrorBusquedaUbicacion(null);

}, []);


// ====================================================
// INVALIDAR OPERACIÓN GPS
// ====================================================

const invalidarUbicacionGPS = useCallback(() => {

  solicitudUbicacionGPS.current += 1;


  operacionGPSEnCurso.current = null;


  setObteniendoUbicacion(false);

  setErrorUbicacionGPS(null);

}, []);

// ====================================================
// ACTIVAR MODO DE UBICACIÓN MANUAL
// ====================================================

const activarUbicacionManual = useCallback(() => {

  if (

    bloqueado ||

    registroEnCurso.current

  ) {

    return false;

  }


  // Evitar borrar una selección manual existente
  // al pulsar nuevamente sobre el mismo modo.

  if (datos.modoUbicacion === 'MANUAL') {

    return true;

  }


  invalidarUbicacionGPS();

  invalidarBusquedaUbicacion();


  return actualizarCampos({

    modoUbicacion: 'MANUAL',

    ubicacionActual: null,

    direccionActual: '',

    ubicacionSeleccionada: null,

    busquedaUbicacion: '',

  });

}, [

  bloqueado,

  datos.modoUbicacion,

  invalidarUbicacionGPS,

  invalidarBusquedaUbicacion,

  actualizarCampos,

]);

// ====================================================
// ACTUALIZAR TEXTO DE BÚSQUEDA
// ====================================================

const actualizarBusquedaUbicacion = useCallback(texto => {

  if (

    bloqueado ||

    registroEnCurso.current

  ) {

    return false;

  }


  invalidarUbicacionGPS();

  invalidarBusquedaUbicacion();


  return actualizarCampos({

    modoUbicacion: 'MANUAL',

    busquedaUbicacion:

      typeof texto === 'string'

        ? texto

        : '',

    ubicacionSeleccionada: null,

    ubicacionActual: null,

    direccionActual: '',

  });

}, [

  bloqueado,

  invalidarUbicacionGPS,

  invalidarBusquedaUbicacion,

  actualizarCampos,

]);


// ====================================================
// BUSCAR UBICACIONES POR TEXTO
// ====================================================

const buscarUbicacion = useCallback(async texto => {

  if (

    bloqueado ||

    registroEnCurso.current ||

    !formularioActivo.current

  ) {

    return false;

  }


  const busqueda = normalizarTexto(texto);


  if (busqueda.length < 3) {

    invalidarBusquedaUbicacion();

    return false;

  }


  const idSolicitud =

    ++solicitudBusquedaUbicacion.current;


  const solicitudVigente = () => (

    formularioActivo.current &&

    idSolicitud ===

      solicitudBusquedaUbicacion.current

  );


  setBuscandoUbicacion(true);

  setErrorBusquedaUbicacion(null);

  setBusquedaUbicacionRealizada(false);

  setResultadosUbicacion([]);


  try {

    // ==================================================
    // RECUPERAR SESIÓN
    // ==================================================

    const token = await obtenerToken();


    if (!solicitudVigente()) {

      return false;

    }


    if (!token) {

      setErrorBusquedaUbicacion(

        'Tu sesión no está disponible. Iniciá sesión nuevamente.'

      );

      return false;

    }


    // ==================================================
    // CONSULTAR SERVICIO DE UBICACIONES
    // ==================================================

    const data = await buscarUbicacionesPorTexto(

      token,

      busqueda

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


    // ==================================================
    // VALIDAR RESPUESTA
    // ==================================================

    if (!Array.isArray(data?.resultados)) {

      throw new Error(

        'La respuesta de ubicaciones no es válida.'

      );

    }


    const resultadosValidos =

      data.resultados.filter(resultado =>

        resultado?.placeId != null &&

        coordenadasValidas(resultado)

      );


    setResultadosUbicacion(resultadosValidos);

    setBusquedaUbicacionRealizada(true);


    return true;

  }

 catch (error) {

    if (!solicitudVigente()) {

        return false;

    }

    if (esErrorSesionGestionado(error)) {

        return false;

    }

    const mensajeTemporal =
        obtenerMensajeSesionTemporal(error);

    if (mensajeTemporal) {

        setErrorBusquedaUbicacion(
            mensajeTemporal
        );

        return false;

    }

    const status = error.response?.status;


    let mensaje =

      'No pudimos buscar ubicaciones. Intentá nuevamente.';


   if (status === 401) {

    mensaje =

        'No fue posible autorizar la búsqueda. Intentá nuevamente.';

}



    else if (status === 403) {

      mensaje =

        'No tenés permisos para consultar ubicaciones.';

    }

    else if (!error.response) {

      mensaje =

        'No pudimos conectarnos. Verificá tu conexión e intentá nuevamente.';

    }

    else if (status >= 500) {

      mensaje =

        'El servicio de ubicaciones no está disponible temporalmente.';

    }


    console.warn(

      'ERROR AL BUSCAR UBICACIÓN DE DONACIÓN:',

      status || error.message

    );


    setResultadosUbicacion([]);

    setErrorBusquedaUbicacion(mensaje);


    return false;

  }

  finally {

    if (solicitudVigente()) {

      setBuscandoUbicacion(false);

    }

  }

}, [

  bloqueado,

  invalidarBusquedaUbicacion,

]);

// ====================================================
// BÚSQUEDA AUTOMÁTICA CON DEBOUNCE
// ====================================================
useEffect(() => {

  if (

    bloqueado ||

    registroPendienteConfirmacion ||

    etapaActual !== DONATION_STEPS.DISPONIBILIDAD ||

    datos.modoUbicacion !== 'MANUAL' ||

    datos.ubicacionSeleccionada

  ) {

    return;

  }


  const texto = normalizarTexto(

    datos.busquedaUbicacion

  );


  if (texto.length < 3) {

    return;

  }


  const temporizador = setTimeout(() => {

    buscarUbicacion(texto);

  }, 600);


  return () => {

    clearTimeout(temporizador);

    solicitudBusquedaUbicacion.current += 1;

  };

}, [

  etapaActual,

  bloqueado,

  registroPendienteConfirmacion,

  datos.modoUbicacion,

  datos.busquedaUbicacion,

  datos.ubicacionSeleccionada,

  buscarUbicacion,

]);

// ====================================================
// RESTABLECER CARGA AL ABANDONAR DISPONIBILIDAD
// ====================================================

useEffect(() => {

  if (

    etapaActual !== DONATION_STEPS.DISPONIBILIDAD ||

    bloqueado ||

    registroPendienteConfirmacion

  ) {

    solicitudBusquedaUbicacion.current += 1;

    setBuscandoUbicacion(false);

  }

}, [

  etapaActual,

  bloqueado,

  registroPendienteConfirmacion,

]);

// ====================================================
// SELECCIONAR UBICACIÓN MANUAL
// ====================================================

const seleccionarUbicacionManual = useCallback(resultado => {

  if (

    bloqueado ||

    registroEnCurso.current ||

    !coordenadasValidas(resultado)

  ) {

    return false;

  }


  invalidarUbicacionGPS();

  invalidarBusquedaUbicacion();


  return actualizarCampos({

    modoUbicacion: 'MANUAL',

    ubicacionSeleccionada: resultado,

    busquedaUbicacion:

      formatearUbicacion(resultado),

    ubicacionActual: null,

    direccionActual: '',

  });

}, [

  bloqueado,

  invalidarUbicacionGPS,

  invalidarBusquedaUbicacion,

  actualizarCampos,

]);


// ====================================================
// REINTENTAR BÚSQUEDA MANUAL
// ====================================================

const reintentarBusquedaUbicacion = useCallback(() => {

  if (

    bloqueado ||

    buscandoUbicacion ||

    datos.modoUbicacion !== 'MANUAL' ||

    datos.ubicacionSeleccionada

  ) {

    return false;

  }


  return buscarUbicacion(

    datos.busquedaUbicacion

  );

}, [

  bloqueado,

  buscandoUbicacion,

  datos.modoUbicacion,

  datos.ubicacionSeleccionada,

  datos.busquedaUbicacion,

  buscarUbicacion,

]);

// ====================================================
// OBTENER UBICACIÓN ACTUAL MEDIANTE GPS
// ====================================================

const obtenerUbicacionActual = useCallback(async () => {

  if (

    bloqueado ||

    registroEnCurso.current ||

    operacionGPSEnCurso.current !== null ||

    !formularioActivo.current

  ) {

    return false;

  }


  // Invalidar búsquedas manuales anteriores.

  invalidarBusquedaUbicacion();


  // ==================================================
  // IDENTIFICAR OPERACIÓN GPS
  // ==================================================

  const idSolicitud =

    ++solicitudUbicacionGPS.current;


  operacionGPSEnCurso.current = idSolicitud;


  const solicitudVigente = () => (

    formularioActivo.current &&

    solicitudUbicacionGPS.current === idSolicitud &&

    operacionGPSEnCurso.current === idSolicitud

  );


  setObteniendoUbicacion(true);

  setErrorUbicacionGPS(null);


  try {

    // ==================================================
    // 1. SOLICITAR PERMISO
    // ==================================================

    const permiso =

      await Location.requestForegroundPermissionsAsync();


    if (!solicitudVigente()) {

      return false;

    }


    if (permiso.status !== 'granted') {

      setErrorUbicacionGPS(

        'No pudimos acceder a tu ubicación. Revisá los permisos de la aplicación o seleccioná una ubicación manualmente.'

      );

      return false;

    }


    // ==================================================
    // 2. VERIFICAR SERVICIOS DE UBICACIÓN
    // ==================================================

    const serviciosActivos =

      await Location.hasServicesEnabledAsync();


    if (!solicitudVigente()) {

      return false;

    }


    if (!serviciosActivos) {

      setErrorUbicacionGPS(

        'La ubicación del dispositivo está desactivada. Activala e intentá nuevamente.'

      );

      return false;

    }


    // ==================================================
    // 3. OBTENER COORDENADAS
    // ==================================================

    const posicion =

      await Location.getCurrentPositionAsync({

        accuracy: Location.Accuracy.Balanced,

      });


    if (!solicitudVigente()) {

      return false;

    }


    const coordenadas = {

      latitud: posicion?.coords?.latitude,

      longitud: posicion?.coords?.longitude,

    };


    if (!coordenadasValidas(coordenadas)) {

      throw new Error(

        'Las coordenadas obtenidas no son válidas.'

      );

    }


  let localidad = null;
let provincia = null;
let calle = null;
let numeracion = null;
let codigoPostal = null;
let pais = null;

let direccionTexto = 'Ubicación actual';


    try {

      const direcciones =

        await Location.reverseGeocodeAsync({

          latitude: coordenadas.latitud,

          longitude: coordenadas.longitud,

        });


      if (!solicitudVigente()) {

        return false;

      }


      const direccion = direcciones?.[0];


      if (direccion) {

  calle =
    direccion.street ||
    null;

  numeracion =
    direccion.streetNumber ||
    null;

  localidad =
    direccion.city ||
    direccion.subregion ||
    direccion.district ||
    null;

  provincia =
    direccion.region ||
    null;

  codigoPostal =
    direccion.postalCode ||
    null;

  pais =
    direccion.country ||
    null;


  // Combinar calle y numeración.
  const direccionCalle = [
    calle,
    numeracion,
  ].filter(Boolean).join(' ');


  // Construir la dirección completa.
  const partes = Array.from(

    new Set([

      direccionCalle ||
        direccion.name,

      localidad,

      provincia,

      codigoPostal,

      pais,

    ].filter(Boolean))

  );


  if (partes.length > 0) {

    direccionTexto = partes.join(', ');

  }

}

    }

    catch (errorGeocodificacion) {

      if (!solicitudVigente()) {

        return false;

      }


      // La geocodificación inversa es complementaria.
      // Si falla, las coordenadas siguen disponibles.

      console.warn(

        'No se pudo obtener una dirección de referencia:',

        errorGeocodificacion.message

      );

    }


    // ==================================================
    // 5. GUARDAR UBICACIÓN
    // ==================================================

    if (!solicitudVigente()) {

      return false;

    }


  const ubicacion = {
  ...coordenadas,

  calle,
  numeracion,
  localidad,
  provincia,
  codigoPostal,
  pais,

  nombre: direccionTexto,
};


    return actualizarCampos({

      modoUbicacion: 'GPS',

      ubicacionActual: ubicacion,

      direccionActual: direccionTexto,

      ubicacionSeleccionada: null,

      busquedaUbicacion: '',

    });

  }

  catch (error) {

    if (!solicitudVigente()) {

      return false;

    }


    console.warn(

      'ERROR AL OBTENER GPS DE DONACIÓN:',

      error.message

    );


    setErrorUbicacionGPS(

      'No pudimos obtener tu ubicación actual. Verificá que esté activada o seleccioná una ubicación manualmente.'

    );


    return false;

  }

  finally {

    if (solicitudVigente()) {

      operacionGPSEnCurso.current = null;

      setObteniendoUbicacion(false);

    }

  }

}, [

  bloqueado,

  invalidarBusquedaUbicacion,

  actualizarCampos,

]);


// ====================================================
// CONTINUAR SIN UBICACIÓN
// ====================================================

const quitarUbicacion = useCallback(() => {

  if (

    bloqueado ||

    registroEnCurso.current

  ) {

    return false;

  }


  invalidarBusquedaUbicacion();

  invalidarUbicacionGPS();


  return actualizarCampos({

    modoUbicacion: null,

    ubicacionActual: null,

    direccionActual: '',

    ubicacionSeleccionada: null,

    busquedaUbicacion: '',

  });

}, [

  bloqueado,

  invalidarBusquedaUbicacion,

  invalidarUbicacionGPS,

  actualizarCampos,

]);


// ====================================================
// UBICACIÓN SELECCIONADA PARA LA DONACIÓN
// ====================================================

const ubicacionDonacion = useMemo(() => {

  if (datos.modoUbicacion === 'GPS') {

    return datos.ubicacionActual;

  }


  if (datos.modoUbicacion === 'MANUAL') {

    return datos.ubicacionSeleccionada;

  }


  return null;

}, [

  datos.modoUbicacion,

  datos.ubicacionActual,

  datos.ubicacionSeleccionada,

]);


// ====================================================
// INDICAR SI EXISTE UNA UBICACIÓN VÁLIDA
// ====================================================

const tieneUbicacion =

  coordenadasValidas(ubicacionDonacion);


// ====================================================
// DESCRIPCIÓN VISIBLE DE LA UBICACIÓN
// ====================================================

const descripcionUbicacion = useMemo(() => {

  if (!tieneUbicacion) {

    return '';

  }


  if (datos.modoUbicacion === 'GPS') {

    return (

      datos.direccionActual ||

      'Ubicación actual'

    );

  }


  return formatearUbicacion(

    datos.ubicacionSeleccionada

  );

}, [

  tieneUbicacion,

  datos.modoUbicacion,

  datos.direccionActual,

  datos.ubicacionSeleccionada,

]);


// ====================================================
// ESTADO VACÍO DE BÚSQUEDA
// ====================================================

const sinResultadosUbicacion =

  datos.modoUbicacion === 'MANUAL' &&

  !datos.ubicacionSeleccionada &&

  !buscandoUbicacion &&

  !errorBusquedaUbicacion &&

  busquedaUbicacionRealizada &&

  resultadosUbicacion.length === 0;


// ====================================================
// OPERACIONES GEOGRÁFICAS EN CURSO
// ====================================================

const procesandoUbicacion =

  buscandoUbicacion ||

  obteniendoUbicacion;

// ====================================================
// INVALIDAR OPERACIÓN DE SELECCIÓN DE IMAGEN
// ====================================================

const invalidarSeleccionImagen = useCallback(() => {

  solicitudSeleccionImagen.current += 1;


  operacionImagenEnCurso.current = null;


  setSeleccionandoImagen(false);

  setErrorSeleccionImagen(null);

}, []);

// ====================================================
// SELECCIONAR O REEMPLAZAR IMAGEN DE LA DONACIÓN
// ====================================================

const seleccionarImagen = useCallback(async () => {

  // Evitar operaciones simultáneas.

  if (

    bloqueado ||

    registroEnCurso.current ||

    operacionImagenEnCurso.current !== null ||

    !formularioActivo.current

  ) {

    return false;

  }


  // ==================================================
  // IDENTIFICAR OPERACIÓN
  // ==================================================

  const idSolicitud =

    ++solicitudSeleccionImagen.current;


  operacionImagenEnCurso.current = idSolicitud;


  const solicitudVigente = () => (

    formularioActivo.current &&

    solicitudSeleccionImagen.current === idSolicitud &&

    operacionImagenEnCurso.current === idSolicitud

  );


  setSeleccionandoImagen(true);

  setErrorSeleccionImagen(null);


  try {

    // ==================================================
    // 1. SOLICITAR PERMISOS DE GALERÍA
    // ==================================================

    const permiso =

      await ImagePicker

        .requestMediaLibraryPermissionsAsync();


    if (!solicitudVigente()) {

      return false;

    }


    if (!permiso.granted) {

      setErrorSeleccionImagen(

        'No pudimos acceder a tus imágenes. Revisá los permisos de la aplicación. También podés continuar sin adjuntar una fotografía.'

      );


      return false;

    }


    // ==================================================
    // 2. ABRIR GALERÍA
    // ==================================================

    const resultado =

      await ImagePicker.launchImageLibraryAsync({

        mediaTypes: ['images'],

        allowsEditing: false,

        allowsMultipleSelection: false,

        quality: 0.85,

      });


    if (!solicitudVigente()) {

      return false;

    }


    // ==================================================
    // 3. CONTROLAR CANCELACIÓN
    // ==================================================

    if (resultado.canceled) {

      // Cancelar la operación no modifica
      // la imagen seleccionada anteriormente.

      return false;

    }


    // ==================================================
    // 4. RECUPERAR IMAGEN
    // ==================================================

    const imagen =

      resultado.assets?.[0];


    if (!imagen) {

      setErrorSeleccionImagen(

        'No pudimos recuperar la imagen seleccionada. Intentá nuevamente.'

      );


      return false;

    }


    // ==================================================
    // 5. VALIDAR IMAGEN
    // ==================================================

    const errorImagen = validarImagen(imagen);


    if (errorImagen) {

      setErrorSeleccionImagen(errorImagen);


      // Conservar la imagen anterior si el
      // nuevo archivo no cumple las restricciones.

      return false;

    }


    // ==================================================
    // 6. GUARDAR IMAGEN
    // ==================================================

    if (!solicitudVigente()) {

      return false;

    }


    const actualizada = actualizarCampo(

      'imagenSeleccionada',

      imagen

    );


    if (!actualizada) {

      return false;

    }


    setErrorSeleccionImagen(null);


    return true;

  }

  catch (error) {

    if (!solicitudVigente()) {

      return false;

    }


    console.warn(

      'ERROR AL SELECCIONAR IMAGEN DE DONACIÓN:',

      error.message

    );


    setErrorSeleccionImagen(

      'No pudimos seleccionar la imagen. Intentá nuevamente.'

    );


    return false;

  }

  finally {

    if (solicitudVigente()) {

      operacionImagenEnCurso.current = null;

      setSeleccionandoImagen(false);

    }

  }

}, [

  bloqueado,

  actualizarCampo,

]);

// ====================================================
// QUITAR IMAGEN DE LA DONACIÓN
// ====================================================

const quitarImagen = useCallback(() => {

  if (

    bloqueado ||

    registroEnCurso.current ||

    operacionImagenEnCurso.current !== null

  ) {

    return false;

  }


  invalidarSeleccionImagen();


  return actualizarCampo(

    'imagenSeleccionada',

    null

  );

}, [

  bloqueado,

  invalidarSeleccionImagen,

  actualizarCampo,

]);

// ====================================================
// LIMPIAR ERROR DE SELECCIÓN DE IMAGEN
// ====================================================

const limpiarErrorSeleccionImagen = useCallback(() => {

  setErrorSeleccionImagen(null);

}, []);


// ====================================================
// INFORMACIÓN DE LA IMAGEN SELECCIONADA
// ====================================================

const tieneImagen = Boolean(

  datos.imagenSeleccionada?.uri

);


const informacionImagen = useMemo(() => {

  const imagen = datos.imagenSeleccionada;


  if (!imagen?.uri) {

    return null;

  }


  // ==================================================
  // NOMBRE DEL ARCHIVO
  // ==================================================

  const nombre =

    normalizarTexto(imagen.fileName) ||

    'Imagen de referencia';


  // ==================================================
  // TAMAÑO DEL ARCHIVO
  // ==================================================

  let tamanioVisible = null;


  const bytes = imagen.fileSize;


  if (

    typeof bytes === 'number' &&

    Number.isFinite(bytes) &&

    bytes > 0

  ) {

    const kilobytes = bytes / 1024;

    const megabytes = kilobytes / 1024;


    if (megabytes >= 1) {

      tamanioVisible =

        `${megabytes.toFixed(2).replace('.', ',')} MB`;

    }

    else {

      tamanioVisible =

        `${Math.ceil(kilobytes)} KB`;

    }

  }


  // ==================================================
  // FORMATO DE ARCHIVO
  // ==================================================

  const formatos = {

    'image/jpeg': 'JPG',

    'image/png': 'PNG',

    'image/webp': 'WEBP',

  };


  const formato =

    formatos[imagen.mimeType] || null;


  // ==================================================
  // DIMENSIONES DE LA IMAGEN
  // ==================================================

  const dimensiones =

    Number.isFinite(imagen.width) &&

    Number.isFinite(imagen.height) &&

    imagen.width > 0 &&

    imagen.height > 0

      ? `${imagen.width} × ${imagen.height}`

      : null;


  return {

    uri: imagen.uri,

    nombre,

    tamanioVisible,

    formato,

    dimensiones,

  };

}, [datos.imagenSeleccionada]);

  // ====================================================
  // SELECCIONAR CATEGORÍA
  // ====================================================

  const seleccionarCategoria = useCallback(

    idCategoria => {

      const categoria =

        categoriasValidas.find(item =>

          String(item.id_categoria_donacion) ===

            String(idCategoria)

        );


      if (!categoria) {

        return false;

      }


      return actualizarCampo(

        'idCategoria',

        categoria.id_categoria_donacion

      );

    },

    [

      categoriasValidas,

      actualizarCampo,

    ]

  );


  // ====================================================
  // DETECTAR INFORMACIÓN INGRESADA
  // ====================================================

  const tieneDatosIngresados = useMemo(() => {

    return (

      datos.idCategoria != null ||

      Boolean(normalizarTexto(datos.descripcion)) ||

      Boolean(normalizarTexto(datos.cantidad)) ||

      Boolean(normalizarTexto(datos.unidad)) ||

      Boolean(normalizarTexto(datos.condicionBien)) ||

      datos.disponibleDesde != null ||

      datos.ubicacionActual != null ||

      datos.ubicacionSeleccionada != null ||

      Boolean(

        normalizarTexto(datos.busquedaUbicacion)

      ) ||

      datos.imagenSeleccionada != null

    );

  }, [datos]);


  // ====================================================
  // VALIDAR ETAPA 1 - APORTE
  // ====================================================

  const validarAporte = useCallback(() => {

    const nuevosErrores = validarEtapaAporte(

      datos,

      categoriasValidas

    );


    const errorOrganizacion =

      validarOrganizacion(organizacion);


    if (errorOrganizacion) {

      nuevosErrores.organizacion =

        errorOrganizacion;

    }


    setErrores(nuevosErrores);


    return !hayErrores(nuevosErrores);

  }, [

    datos,

    categoriasValidas,

    organizacion,

  ]);


  // ====================================================
  // VALIDAR ETAPA 2 - DISPONIBILIDAD
  // ====================================================

  const validarDisponibilidad = useCallback(() => {

    const nuevosErrores =

      validarEtapaDisponibilidad(datos);


    setErrores(nuevosErrores);


    return !hayErrores(nuevosErrores);

  }, [datos]);


  // ====================================================
  // VALIDAR FORMULARIO COMPLETO
  // ====================================================

  const validarCompleto = useCallback(() => {

    const resultado = validarFormularioDonacion({

      datos,

      categorias: categoriasValidas,

      organizacion,

    });


    setErrores(resultado.errores);


    return resultado;

  }, [

    datos,

    categoriasValidas,

    organizacion,

  ]);


  // ====================================================
  // VALIDAR ETAPA ACTUAL
  // ====================================================

  const validarEtapaActual = useCallback(() => {

    switch (etapaActual) {

      case DONATION_STEPS.APORTE:

        return validarAporte();


      case DONATION_STEPS.DISPONIBILIDAD:

        return validarDisponibilidad();


      case DONATION_STEPS.CONFIRMACION:

        return validarCompleto().valido;


      default:

        return false;

    }

  }, [

    etapaActual,

    validarAporte,

    validarDisponibilidad,

    validarCompleto,

  ]);


  // ====================================================
  // LIMPIAR ERRORES
  // ====================================================

  const limpiarErrores = useCallback(() => {

    setErrores({});

  }, []);

// ====================================================
// OBTENER IDENTIFICADOR DE UBICACIÓN
// ====================================================

const obtenerIdUbicacion = useCallback(async (

  token,

  datosUbicacion

) => {

  // La ubicación es opcional.

  if (!datosUbicacion) {

    return null;

  }


  // ==================================================
  // IDENTIFICAR LA UBICACIÓN
  // ==================================================

  const firma =

    JSON.stringify(datosUbicacion);


  const ubicacionAnterior =

    ubicacionPersistida.current;


  // ==================================================
  // REUTILIZAR UNA UBICACIÓN YA REGISTRADA
  // ==================================================

  if (

    ubicacionAnterior?.firma === firma &&

    ubicacionAnterior?.token === token &&

    ubicacionAnterior?.idUbicacion

  ) {

    return ubicacionAnterior.idUbicacion;

  }


  // ==================================================
  // REGISTRAR UBICACIÓN
  // ==================================================

  setFaseRegistro('REGISTRANDO_UBICACION');


  const respuesta = await registrarUbicacion(

    token,

    datosUbicacion

  );


  const idUbicacion =

    respuesta?.ubicacion?.id_ubicacion;


  if (

    !idUbicacion ||

    typeof idUbicacion !== 'string'

  ) {

    throw new Error(

      'El servidor no devolvió una ubicación válida.'

    );

  }


  // ==================================================
  // COMPROBAR QUE EL FORMULARIO SIGUE ACTIVO
  // ==================================================

  if (!formularioActivo.current) {

    throw new Error(

      'El formulario ya no está activo.'

    );

  }


  // ==================================================
  // CONSERVAR UBICACIÓN PARA POSIBLES REINTENTOS
  // ==================================================

  ubicacionPersistida.current = {

    firma,

    token,

    idUbicacion,

  };


  return idUbicacion;

}, []);

// ====================================================
// CONFIRMAR REGISTRO DE DONACIÓN
// ====================================================

// ======================================================
// CONFIRMAR REGISTRO DE DONACIÓN
// ======================================================

const confirmarRegistro = useCallback(async () => {

  // ====================================================
  // 1. CONTROLAR DISPONIBILIDAD
  // ====================================================

  if (
    bloqueado ||
    registroEnCurso.current ||
    operacionGPSEnCurso.current !== null ||
    operacionImagenEnCurso.current !== null ||
    buscandoUbicacion ||
    !formularioActivo.current ||
    etapaActual !== DONATION_STEPS.CONFIRMACION
  ) {

    return false;

  }


  if (typeof onRegistrar !== 'function') {

    setErrorRegistro(
      'El servicio de registro no está disponible.'
    );

    return false;

  }


  // ====================================================
  // 2. RECUPERAR INTENTO ANTERIOR
  // ====================================================

  const intentoAnterior =
    intentoRegistro.current;


  // Validar únicamente cuando se trata de un envío nuevo.
  // Los reintentos deben conservar exactamente los datos
  // de la operación original.

  if (!intentoAnterior) {

    const validacion = validarCompleto();

    if (!validacion.valido) {

      if (validacion.primeraEtapaConError) {

        setEtapaActual(
          validacion.primeraEtapaConError
        );

      }

      return false;

    }

  }


  // ====================================================
  // 3. PREPARAR DATOS
  // ====================================================

  const datosDonacion =
    prepararDatosDonacion(
      datos,
      organizacion
    );

  const datosUbicacion =
    prepararDatosUbicacion(datos);

  const firmaRegistro =
    intentoAnterior?.firma ||
    generarFirmaRegistro(
      datosDonacion,
      datosUbicacion
    );


  // ====================================================
  // 4. BLOQUEAR INMEDIATAMENTE
  // ====================================================

  registroEnCurso.current = true;

  setProcesandoRegistro(true);

  setErrorRegistro(null);

  setFaseRegistro('PREPARANDO');


  let envioIniciado = false;


  try {

    // ==================================================
    // 5. RECUPERAR SESIÓN
    // ==================================================

    const token = await obtenerToken();

    if (!formularioActivo.current) {

      return false;

    }


    if (
      !token ||
      (
        intentoAnterior &&
        intentoAnterior.token !== token
      )
    ) {

      setSesionInvalida(true);

      setErrorRegistro(
        'Tu sesión no está disponible o cambió durante el registro.'
      );

      return false;

    }


    // ==================================================
    // 6. REGISTRAR O REUTILIZAR UBICACIÓN
    // ==================================================

    const idUbicacion =
      intentoAnterior
        ? intentoAnterior.datos.id_ubicacion
        : await obtenerIdUbicacion(
            token,
            datosUbicacion
          );


    if (!formularioActivo.current) {

      return false;

    }


    // Comprobar nuevamente la sesión.

    const tokenActual = await obtenerToken();

    if (!formularioActivo.current) {

      return false;

    }

    if (tokenActual !== token) {

      setSesionInvalida(true);

      setErrorRegistro(
        'La sesión cambió durante el registro.'
      );

      return false;

    }


    // ==================================================
    // 7. PREPARAR CUERPO DEFINITIVO
    // ==================================================

    const datosRegistro =
      intentoAnterior?.datos || {
        ...datosDonacion,
        id_ubicacion: idUbicacion,
      };


    // Conservar la misma clave durante los reintentos.

    if (!idempotencyKey.current) {

      idempotencyKey.current =
        generarUuid();

    }


    // ==================================================
    // 8. CONSERVAR OPERACIÓN
    // ==================================================

    intentoRegistro.current = {

      firma: firmaRegistro,

      token,

      datos: datosRegistro,

      idempotencyKey:
        idempotencyKey.current,

      donacionRegistrada:
        intentoAnterior?.donacionRegistrada ||
        null,

    };


    setRegistroPendienteConfirmacion(true);

    envioIniciado = true;


    // ==================================================
    // 9. EJECUTAR REGISTRO O RECUPERACIÓN
    // ==================================================

    const resultado = await onRegistrar(

      datosRegistro,

      idempotencyKey.current,

      datos.imagenSeleccionada,

      {

        tokenEsperado: token,

        esReintento:
          Boolean(intentoAnterior),

        donacionRegistrada:
          intentoAnterior?.donacionRegistrada ||
          null,

        onCambiarFase: fase => {

          if (formularioActivo.current) {

            setFaseRegistro(fase);

          }

        },

      }

    );


    if (!formularioActivo.current) {

      return false;

    }


    // ==================================================
    // 10. CONSERVAR DONACIÓN REGISTRADA
    // ==================================================

    if (resultado?.donacion?.id_donacion) {

      setDonacionRegistrada(
        resultado.donacion
      );

      intentoRegistro.current = {

        ...intentoRegistro.current,

        donacionRegistrada:
          resultado.donacion,

      };

    }


    // ==================================================
    // 11. PROCESAR RESULTADO
    // ==================================================

    switch (resultado?.estado) {

      // ================================================
      // REGISTRO COMPLETADO
      // ================================================

      case 'COMPLETADO': {

        if (!resultado.donacion?.id_donacion) {

          setErrorRegistro(
            'No pudimos identificar la donación registrada.'
          );

          return false;

        }

        intentoRegistro.current = null;

        setRegistroPendienteConfirmacion(false);

        setImagenPendiente(false);

        setAdvertenciaRegistro(null);

        setErrorRegistro(null);

        setRegistroCompletado(true);

        setFaseRegistro('COMPLETADO');

        return true;

      }


      // ================================================
      // IMAGEN PENDIENTE
      // ================================================

      case 'IMAGEN_PENDIENTE': {

        setImagenPendiente(true);

        setRegistroPendienteConfirmacion(true);

        setErrorRegistro(
          resultado.mensaje ||
          'No pudimos confirmar la carga de la imagen.'
        );

        return false;

      }


      // ================================================
      // SOLICITUD RECHAZADA
      // ================================================

      case 'RECHAZADO': {

        // Un rechazo posterior a un envío incierto
        // no demuestra que el primer envío haya fallado.

        if (!intentoAnterior) {

          intentoRegistro.current = null;

          idempotencyKey.current = null;

          setRegistroPendienteConfirmacion(false);

          setImagenPendiente(false);

        }

        setErrorRegistro(
          resultado.mensaje ||
          'Revisá los datos de la donación.'
        );

        return false;

      }


      // ================================================
      // SESIÓN INVÁLIDA
      // ================================================

      case 'SESION_INVALIDA': {

        setSesionInvalida(true);

        setErrorRegistro(
          resultado.mensaje ||
          'Tu sesión venció.'
        );

        return false;

      }


      // ================================================
      // RESULTADO INCIERTO
      // ================================================

      case 'INCIERTO':

      default: {

        setRegistroPendienteConfirmacion(true);

        setErrorRegistro(
          resultado?.mensaje ||
          'No pudimos confirmar el envío. Intentá nuevamente.'
        );

        return false;

      }

    }

  }

  catch (error) {

    if (!formularioActivo.current) {

      return false;

    }

    console.warn(
      'ERROR EN EL PROCESO DE DONACIÓN:',
      error.response?.status ||
      error.message
    );
    // ======================================================
// ERRORES DEL SISTEMA CENTRAL DE SESIONES
// ======================================================

if (esErrorSesionGestionado(error)) {

    if (envioIniciado || intentoRegistro.current) {

        setRegistroPendienteConfirmacion(true);

    }

    return false;

}

const mensajeTemporal =
    obtenerMensajeSesionTemporal(error);

if (mensajeTemporal) {

    if (envioIniciado || intentoRegistro.current) {

        setRegistroPendienteConfirmacion(true);

        setErrorRegistro(

            'No pudimos completar la operación. ' +
            mensajeTemporal

        );

    }

    else {

        setErrorRegistro(mensajeTemporal);

    }

    return false;

}


   if (error.response?.status === 401) {

    if (envioIniciado || intentoRegistro.current) {

        setRegistroPendienteConfirmacion(true);

    }

    setErrorRegistro(

        'No fue posible autorizar la operación. ' +
        'Verificá el estado de la donación antes de volver a intentarlo.'

    );

}

    else if (
      envioIniciado ||
      intentoRegistro.current
    ) {

      setRegistroPendienteConfirmacion(true);

      setErrorRegistro(
        'No pudimos confirmar el envío. Verificá tu conexión e intentá nuevamente.'
      );

    }

    else {

      setErrorRegistro(
        'No pudimos preparar la donación. Intentá nuevamente.'
      );

    }

    return false;

  }

  finally {

    registroEnCurso.current = false;

    if (formularioActivo.current) {

      setProcesandoRegistro(false);

      setFaseRegistro(faseActual =>
        faseActual === 'COMPLETADO'
          ? faseActual
          : null
      );

    }

  }

}, [

  bloqueado,

  buscandoUbicacion,

  etapaActual,

  onRegistrar,

  validarCompleto,

  datos,

  organizacion,

  obtenerIdUbicacion,

]);
// ======================================================
// REINTENTAR CARGA DE IMAGEN
// ======================================================

const reintentarImagen = useCallback(() => {

  if (
    !imagenPendiente ||
    !intentoRegistro.current
      ?.donacionRegistrada?.id_donacion ||
    bloqueado ||
    registroEnCurso.current
  ) {

    return false;

  }

  return confirmarRegistro();

}, [

  imagenPendiente,

  bloqueado,

  confirmarRegistro,

]);


// ======================================================
// FINALIZAR SIN CONFIRMAR LA IMAGEN
// ======================================================

const finalizarSinImagen = useCallback(() => {

  if (
    !imagenPendiente ||
    !donacionRegistrada?.id_donacion ||
    bloqueado ||
    registroEnCurso.current
  ) {

    return false;

  }


  intentoRegistro.current = null;

  setRegistroPendienteConfirmacion(false);

  setImagenPendiente(false);

  setErrorRegistro(null);

  setAdvertenciaRegistro(
    'La donación fue registrada, pero no pudimos confirmar la carga de la imagen.'
  );

  setRegistroCompletado(true);

  setFaseRegistro('COMPLETADO');

  return true;

}, [

  imagenPendiente,

  donacionRegistrada,

  bloqueado,

]);
// ====================================================
// LIMPIAR MENSAJE DE ERROR DE REGISTRO
// ====================================================

const limpiarErrorRegistro = useCallback(() => {

  if (registroEnCurso.current) {

    return false;

  }


  setErrorRegistro(null);


  return true;

}, []);

// ====================================================
// CONTROL GENERAL DE NAVEGACIÓN
// ====================================================

const navegacionBloqueada =

  bloqueado ||

  obteniendoUbicacion ||

  seleccionandoImagen ||

  registroPendienteConfirmacion;


const puedeNavegar = useCallback(() => {

  return (

    formularioActivo.current &&

    !bloqueado &&

    !registroEnCurso.current &&

    !navegacionEnCurso.current &&

    !intentoRegistro.current &&

    !confirmacionSalidaVisible &&

    operacionGPSEnCurso.current === null &&

    operacionImagenEnCurso.current === null

  );

}, [

  bloqueado,

  confirmacionSalidaVisible,

]);

// ====================================================
// CAMBIAR ETAPA DEL FORMULARIO
// ====================================================

const cambiarEtapa = useCallback(nuevaEtapa => {

  if (!puedeNavegar()) {

    return false;

  }


  // Validar que la etapa exista.

  if (

    !Object.values(DONATION_STEPS)

      .includes(nuevaEtapa)

  ) {

    return false;

  }


  // Evitar navegar a la etapa actual.

  if (nuevaEtapa === etapaActual) {

    return false;

  }


  navegacionEnCurso.current = true;


  // Determinar dirección de la transición.

  setDireccionTransicion(

    nuevaEtapa > etapaActual

      ? 'left'

      : 'right'

  );


  // Invalidar búsquedas pendientes cuando se
  // abandona la etapa de disponibilidad.

  if (

    etapaActual === DONATION_STEPS.DISPONIBILIDAD

  ) {

    solicitudBusquedaUbicacion.current += 1;

    setBuscandoUbicacion(false);

  }


  setEtapaActual(nuevaEtapa);


  return true;

}, [

  puedeNavegar,

  etapaActual,

]);

// ====================================================
// MARCAR ETAPA COMO COMPLETADA
// ====================================================

const marcarEtapaCompletada = useCallback(etapa => {

  setEtapasCompletadas(actuales => {

    if (actuales.includes(etapa)) {

      return actuales;

    }


    return [

      ...actuales,

      etapa,

    ];

  });

}, []);


// ====================================================
// MARCAR ETAPA COMO PENDIENTE
// ====================================================

const marcarEtapaPendiente = useCallback(etapa => {

  setEtapasCompletadas(actuales =>

    actuales.filter(item => item !== etapa)

  );

}, []);


// ====================================================
// AVANZAR A LA SIGUIENTE ETAPA
// ====================================================

const avanzarEtapa = useCallback(() => {

  if (!puedeNavegar()) {

    return false;

  }


  // No avanzar durante una búsqueda geográfica.

  if (buscandoUbicacion) {

    return false;

  }


  // ==================================================
  // ETAPA 1 - TU APORTE
  // ==================================================

  if (etapaActual === DONATION_STEPS.APORTE) {

    if (!validarAporte()) {

      marcarEtapaPendiente(

        DONATION_STEPS.APORTE

      );

      return false;

    }


    // Edición iniciada desde el resumen.

    if (editandoDesdeResumen) {

      const resultado = validarCompleto();


      if (!resultado.valido) {

        if (

          resultado.primeraEtapaConError ===

            DONATION_STEPS.DISPONIBILIDAD

        ) {

          marcarEtapaCompletada(

            DONATION_STEPS.APORTE

          );

          marcarEtapaPendiente(

            DONATION_STEPS.DISPONIBILIDAD

          );

          return cambiarEtapa(

            DONATION_STEPS.DISPONIBILIDAD

          );

        }


        marcarEtapaPendiente(

          DONATION_STEPS.APORTE

        );

        return false;

      }


      marcarEtapaCompletada(

        DONATION_STEPS.APORTE

      );


      setEditandoDesdeResumen(false);


      return cambiarEtapa(

        DONATION_STEPS.CONFIRMACION

      );

    }


    marcarEtapaCompletada(

      DONATION_STEPS.APORTE

    );


    return cambiarEtapa(

      DONATION_STEPS.DISPONIBILIDAD

    );

  }


  // ==================================================
  // ETAPA 2 - DISPONIBILIDAD
  // ==================================================

  if (

    etapaActual === DONATION_STEPS.DISPONIBILIDAD

  ) {

    if (!validarDisponibilidad()) {

      marcarEtapaPendiente(

        DONATION_STEPS.DISPONIBILIDAD

      );

      return false;

    }


    // Comprobar todos los datos antes del resumen.

    const resultado = validarCompleto();


    if (!resultado.valido) {

      if (

        resultado.primeraEtapaConError ===

          DONATION_STEPS.APORTE

      ) {

        marcarEtapaCompletada(

          DONATION_STEPS.DISPONIBILIDAD

        );


        marcarEtapaPendiente(

          DONATION_STEPS.APORTE

        );


        setEditandoDesdeResumen(true);


        return cambiarEtapa(

          DONATION_STEPS.APORTE

        );

      }


      marcarEtapaPendiente(

        DONATION_STEPS.DISPONIBILIDAD

      );

      return false;

    }


    marcarEtapaCompletada(

      DONATION_STEPS.APORTE

    );

    marcarEtapaCompletada(

      DONATION_STEPS.DISPONIBILIDAD

    );


    setEditandoDesdeResumen(false);


    return cambiarEtapa(

      DONATION_STEPS.CONFIRMACION

    );

  }


  // En la etapa 3 no existe una etapa siguiente.
  // El envío se administra mediante confirmarRegistro.

  return false;

}, [

  puedeNavegar,

  buscandoUbicacion,

  etapaActual,

  validarAporte,

  validarDisponibilidad,

  validarCompleto,

  editandoDesdeResumen,

  marcarEtapaCompletada,

  marcarEtapaPendiente,

  cambiarEtapa,

]);

// ====================================================
// RETROCEDER A LA ETAPA ANTERIOR
// ====================================================

const retrocederEtapa = useCallback(() => {

  if (!puedeNavegar()) {

    return false;

  }


  // Si estamos editando desde el resumen,
  // regresar solamente cuando los datos sean válidos.

  if (editandoDesdeResumen) {

    return avanzarEtapa();

  }


  // Desde la confirmación, regresar a disponibilidad.

  if (

    etapaActual === DONATION_STEPS.CONFIRMACION

  ) {

    return cambiarEtapa(

      DONATION_STEPS.DISPONIBILIDAD

    );

  }


  // Desde disponibilidad, regresar al aporte.

  if (

    etapaActual === DONATION_STEPS.DISPONIBILIDAD

  ) {

    return cambiarEtapa(

      DONATION_STEPS.APORTE

    );

  }


  return false;

}, [

  puedeNavegar,

  etapaActual,

  editandoDesdeResumen,

  avanzarEtapa,

  cambiarEtapa,

]);


// ====================================================
// EDITAR APORTE DESDE EL RESUMEN
// ====================================================

const editarAporte = useCallback(() => {

  if (

    !puedeNavegar() ||

    etapaActual !== DONATION_STEPS.CONFIRMACION

  ) {

    return false;

  }


  const cambioRealizado = cambiarEtapa(

    DONATION_STEPS.APORTE

  );


  if (cambioRealizado) {

    setEditandoDesdeResumen(true);

  }


  return cambioRealizado;

}, [

  puedeNavegar,

  etapaActual,

  cambiarEtapa,

]);


// ====================================================
// EDITAR DISPONIBILIDAD DESDE EL RESUMEN
// ====================================================

const editarDisponibilidad = useCallback(() => {

  if (

    !puedeNavegar() ||

    etapaActual !== DONATION_STEPS.CONFIRMACION

  ) {

    return false;

  }


  const cambioRealizado = cambiarEtapa(

    DONATION_STEPS.DISPONIBILIDAD

  );


  if (cambioRealizado) {

    setEditandoDesdeResumen(true);

  }


  return cambioRealizado;

}, [

  puedeNavegar,

  etapaActual,

  cambiarEtapa,

]);

// ====================================================
// ACTUALIZAR PROGRESO DE LAS ETAPAS
// ====================================================

useEffect(() => {

  setEtapasCompletadas(actuales => {

    const siguientes = actuales.filter(etapa => {

      if (etapa === DONATION_STEPS.APORTE) {

        return (

          !validarOrganizacion(organizacion) &&

          !hayErrores(

            validarEtapaAporte(

              datos,

              categoriasValidas

            )

          )

        );

      }


      if (

        etapa === DONATION_STEPS.DISPONIBILIDAD

      ) {

        return !hayErrores(

          validarEtapaDisponibilidad(datos)

        );

      }


      return false;

    });


    if (

      siguientes.length === actuales.length

    ) {

      return actuales;

    }


    return siguientes;

  });

}, [

  datos,

  categoriasValidas,

  organizacion,

]);

// ====================================================
// SOLICITAR SALIDA DEL FORMULARIO
// ====================================================

const solicitarSalida = useCallback(() => {

  if (

    bloqueado ||

    registroEnCurso.current ||

    operacionImagenEnCurso.current !== null ||

    !formularioActivo.current

  ) {

    return false;

  }


  // No permitir abandonar silenciosamente
  // una donación cuyo resultado es incierto.

 if (intentoRegistro.current) {

  setConfirmacionSalidaVisible(true);

  return true;

}


  if (typeof onVolver !== 'function') {

    return false;

  }


  // Si no existen datos ni operaciones pendientes,
  // regresar directamente a la pantalla anterior.

  if (

    !tieneDatosIngresados &&

    operacionGPSEnCurso.current === null &&

    !buscandoUbicacion

  ) {

    invalidarBusquedaUbicacion();

    invalidarUbicacionGPS();

    invalidarSeleccionImagen();


    onVolver();


    return true;

  }


  setConfirmacionSalidaVisible(true);


  return true;

}, [

  bloqueado,

  onVolver,

  tieneDatosIngresados,

  buscandoUbicacion,

  invalidarBusquedaUbicacion,

  invalidarUbicacionGPS,

  invalidarSeleccionImagen,

]);

// ====================================================
// CANCELAR SALIDA DEL FORMULARIO
// ====================================================

const cancelarSalida = useCallback(() => {

  setConfirmacionSalidaVisible(false);

}, []);

// ====================================================
// CONFIRMAR ABANDONO DEL FORMULARIO
// ====================================================

const confirmarSalida = useCallback(() => {

  if (

    bloqueado ||

    registroEnCurso.current ||


    operacionImagenEnCurso.current !== null ||

    !confirmacionSalidaVisible ||

    typeof onVolver !== 'function'

  ) {

    return false;

  }


  // Invalidar operaciones pendientes.

  invalidarBusquedaUbicacion();

  invalidarUbicacionGPS();

  invalidarSeleccionImagen();


  setConfirmacionSalidaVisible(false);


  onVolver();


  return true;

}, [

  bloqueado,

  confirmacionSalidaVisible,

  onVolver,

  invalidarBusquedaUbicacion,

  invalidarUbicacionGPS,

  invalidarSeleccionImagen,

]);

// ====================================================
// ADMINISTRAR ACCIÓN VOLVER
// ====================================================

const manejarVolver = useCallback(() => {

  if (confirmacionSalidaVisible) {

    cancelarSalida();

    return true;

  }


  if (

    bloqueado ||

    registroEnCurso.current

  ) {

    return false;

  }


  if (intentoRegistro.current) {

    return solicitarSalida();

  }


  if (etapaActual === DONATION_STEPS.APORTE) {

    if (editandoDesdeResumen) {

      return retrocederEtapa();

    }

    return solicitarSalida();

  }


  return retrocederEtapa();

}, [

  bloqueado,

  confirmacionSalidaVisible,

  cancelarSalida,

  etapaActual,

  editandoDesdeResumen,

  solicitarSalida,

  retrocederEtapa,

]);

// ====================================================
// ESTADOS DERIVADOS DE NAVEGACIÓN
// ====================================================

const esPrimeraEtapa =

  etapaActual === DONATION_STEPS.APORTE;


const esUltimaEtapa =

  etapaActual === DONATION_STEPS.CONFIRMACION;


const totalEtapas =

  Object.keys(DONATION_STEPS).length;


// ====================================================
// PROGRESO GENERAL DEL FORMULARIO
// ====================================================

const progresoFormulario =

  etapaActual / totalEtapas;


// ====================================================
// TEXTO DE LA ACCIÓN PRINCIPAL
// ====================================================

const textoAccionPrincipal =

  esUltimaEtapa

    ? imagenPendiente

      ? 'Reintentar imagen'

      : registroPendienteConfirmacion

        ? 'Reintentar envío'

        : 'Confirmar donación'

    : editandoDesdeResumen

      ? 'Guardar cambios'

      : 'Continuar';
// ====================================================
// DISPONIBILIDAD DE LA ACCIÓN PRINCIPAL
// ====================================================

const accionPrincipalDeshabilitada =

  bloqueado ||

  obteniendoUbicacion ||

  seleccionandoImagen ||

  buscandoUbicacion ||

  confirmacionSalidaVisible ||

  (

    registroPendienteConfirmacion &&

    !esUltimaEtapa

  );
// ====================================================
// EJECUTAR ACCIÓN PRINCIPAL
// ====================================================

const ejecutarAccionPrincipal = useCallback(() => {

  if (

    accionPrincipalDeshabilitada ||

    navegacionEnCurso.current ||

    registroEnCurso.current

  ) {

    return false;

  }


  if (

    etapaActual === DONATION_STEPS.CONFIRMACION

  ) {

    return confirmarRegistro();

  }


  return avanzarEtapa();

}, [

  accionPrincipalDeshabilitada,

  etapaActual,

  confirmarRegistro,

  avanzarEtapa,

]);

// ====================================================
// RESTABLECER FORMULARIO
// ====================================================

const restablecerFormulario = useCallback(() => {

  if (

    bloqueado ||

    registroEnCurso.current ||

    operacionImagenEnCurso.current !== null ||

    intentoRegistro.current

  ) {

    return false;

  }


  // Invalidar operaciones geográficas.

  invalidarBusquedaUbicacion();

  invalidarUbicacionGPS();


  // Invalidar operaciones de imágenes.

  invalidarSeleccionImagen();


  // Restablecer datos generales.

  setDatos(crearEstadoInicial());

  setErrores({});


  // Restablecer navegación.

  navegacionEnCurso.current = false;

  setEtapaActual(DONATION_STEPS.APORTE);

  setDireccionTransicion('left');

  setEtapasCompletadas([]);

  setEditandoDesdeResumen(false);

  setConfirmacionSalidaVisible(false);


  // Restablecer control de registro.

  idempotencyKey.current = null;

  intentoRegistro.current = null;

  ubicacionPersistida.current = null;


  setErrorRegistro(null);

  setFaseRegistro(null);

  setRegistroPendienteConfirmacion(false);
  setDonacionRegistrada(null);

setRegistroCompletado(false);

setImagenPendiente(false);

setAdvertenciaRegistro(null);

setSesionInvalida(false);


  return true;

}, [

  bloqueado,

  invalidarBusquedaUbicacion,

  invalidarUbicacionGPS,

  invalidarSeleccionImagen,

]);
  // ====================================================
  // INTERFAZ PÚBLICA DEL HOOK
  // ====================================================

  return {

    // Datos.

    datos,

    errores,


    // Organización.

    nombreOrganizacion,

    organizacionVerificada,


    // Categorías.

    categoriasValidas,

    categoriaSeleccionada,

    seleccionarCategoria,


    // Actualización de campos.

    actualizarCampo,

    actualizarCampos,
    // ======================================================
// RESULTADO Y RECUPERACIÓN DEL REGISTRO
// ======================================================

donacionRegistrada,

registroCompletado,

imagenPendiente,

advertenciaRegistro,

sesionInvalida,

reintentarImagen,

finalizarSinImagen,


    // ==================================================
// NAVEGACIÓN ENTRE ETAPAS
// ==================================================

etapaActual,

totalEtapas,

direccionTransicion,

etapasCompletadas,

progresoFormulario,

editandoDesdeResumen,

esPrimeraEtapa,

esUltimaEtapa,

navegacionBloqueada,


// Operaciones de navegación.

avanzarEtapa,

retrocederEtapa,

editarAporte,

editarDisponibilidad,

manejarVolver,


// Acción principal.

textoAccionPrincipal,

accionPrincipalDeshabilitada,

ejecutarAccionPrincipal,


// Confirmación de salida.

confirmacionSalidaVisible,

solicitarSalida,

cancelarSalida,

confirmarSalida,

    // Validaciones.

    validarAporte,

    validarDisponibilidad,

    validarCompleto,

    validarEtapaActual,

    limpiarErrorCampo,

    limpiarErrores,
    // ==================================================
// UBICACIÓN
// ==================================================

ubicacionDonacion,

tieneUbicacion,

descripcionUbicacion,


// Búsqueda manual.

resultadosUbicacion,

buscandoUbicacion,

busquedaUbicacionRealizada,

errorBusquedaUbicacion,

sinResultadosUbicacion,


// GPS.

obteniendoUbicacion,

errorUbicacionGPS,

procesandoUbicacion,


// Operaciones geográficas.

activarUbicacionManual,

actualizarBusquedaUbicacion,

seleccionarUbicacionManual,

reintentarBusquedaUbicacion,

obtenerUbicacionActual,

quitarUbicacion,
// ==================================================
// IMAGEN DE LA DONACIÓN
// ==================================================

tieneImagen,

informacionImagen,

seleccionandoImagen,

errorSeleccionImagen,


// Operaciones de imagen.

seleccionarImagen,

quitarImagen,

limpiarErrorSeleccionImagen,
// ==================================================
// REGISTRO DE DONACIÓN
// ==================================================

faseRegistro,

errorRegistro,

registroPendienteConfirmacion,

confirmarRegistro,

limpiarErrorRegistro,


    // Estado general.

    bloqueado,

    procesandoRegistro,

    tieneDatosIngresados,


    // Restablecimiento.

    restablecerFormulario,

  };

}