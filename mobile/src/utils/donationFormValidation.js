// ======================================================
// VALIDACIONES DEL FORMULARIO DE DONACIONES
// MEJORAS UI/UX - ACTIVIDAD 2.4
// ======================================================


// ======================================================
// RESTRICCIONES DEL BACKEND
// ======================================================

export const DONATION_LIMITS = Object.freeze({

  MAX_CANTIDAD: 99999999.99,

  MAX_UNIDAD: 40,

  MAX_CONDICION: 60,

  MAX_IMAGEN_BYTES: 5 * 1024 * 1024,

});


export const DONATION_IMAGE_TYPES = Object.freeze([

  'image/jpeg',

  'image/png',

  'image/webp',

]);


const UUID_REGEX =

  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;


// ======================================================
// ETAPAS DEL FORMULARIO
// ======================================================

export const DONATION_STEPS = Object.freeze({

  APORTE: 1,

  DISPONIBILIDAD: 2,

  CONFIRMACION: 3,

});


// ======================================================
// NORMALIZAR TEXTO
// ======================================================

export function normalizarTexto(valor) {

  return typeof valor === 'string'

    ? valor.trim()

    : '';

}


// ======================================================
// VALIDAR UUID
// ======================================================

export function esUuidValido(valor) {

  return (

    typeof valor === 'string' &&

    UUID_REGEX.test(valor)

  );

}


// ======================================================
// NORMALIZAR CANTIDAD
// ======================================================

export function normalizarCantidad(valor) {

  if (

    typeof valor !== 'string' &&

    typeof valor !== 'number'

  ) {

    return null;

  }


  const texto = String(valor).trim();


  if (!texto) {

    return null;

  }


  // Admitir punto o coma como separador decimal.
  // No admitir separadores de miles ni notación científica.

  const formatoValido =

    /^\d+(?:[.,]\d+)?$/.test(texto);


  if (!formatoValido) {

    return null;

  }


  const numero = Number(

    texto.replace(',', '.')

  );


  if (!Number.isFinite(numero)) {

    return null;

  }


  return numero;

}


// ======================================================
// VALIDAR CANTIDAD
// ======================================================

export function validarCantidad(valor) {

  const cantidad = normalizarCantidad(valor);


  if (cantidad === null || cantidad <= 0) {

    return 'Ingresá una cantidad válida mayor que cero.';

  }


  if (cantidad > DONATION_LIMITS.MAX_CANTIDAD) {

    return 'La cantidad no puede superar 99.999.999,99.';

  }


  // La base de datos conserva dos decimales. No aceptar valores que
  // se redondearían al guardar, incluidos valores positivos menores a 0,01.
  // Se admiten ceros finales y ambos separadores decimales de la interfaz.
  if (!/^\d+(?:[.,]\d{1,2}0*)?$/.test(String(valor).trim())) {

    return 'La cantidad admite hasta dos decimales.';

  }

  return null;

}


// ======================================================
// VALIDAR FECHA
// ======================================================

export function esFechaValida(fecha) {

  return (

    fecha instanceof Date &&

    !Number.isNaN(fecha.getTime())

  );

}


// ======================================================
// OBTENER INICIO DEL DÍA
// ======================================================

export function obtenerInicioDia(fecha = new Date()) {

  const resultado = new Date(fecha.getTime());

  resultado.setHours(0, 0, 0, 0);

  return resultado;

}


// ======================================================
// VALIDAR FECHA DE DISPONIBILIDAD
// ======================================================

export function validarFechaDisponibilidad(

  fecha,

  hoy = new Date()

) {

  if (!esFechaValida(fecha)) {

    return 'Seleccioná una fecha de disponibilidad.';

  }


  const fechaSeleccionada =

    obtenerInicioDia(fecha);


  const fechaActual =

    obtenerInicioDia(hoy);


  if (fechaSeleccionada < fechaActual) {

    return 'La fecha no puede ser anterior a hoy.';

  }


  return null;

}


// ======================================================
// FORMATEAR FECHA PARA EL USUARIO
// ======================================================

export function formatearFechaVisible(fecha) {

  if (!esFechaValida(fecha)) {

    return '';

  }


  const dia = String(

    fecha.getDate()

  ).padStart(2, '0');


  const mes = String(

    fecha.getMonth() + 1

  ).padStart(2, '0');


  const anio = fecha.getFullYear();


  return `${dia}/${mes}/${anio}`;

}


// ======================================================
// FORMATEAR FECHA PARA EL BACKEND
// ======================================================

export function formatearFechaBackend(fecha) {

  if (!esFechaValida(fecha)) {

    return null;

  }


  const dia = String(

    fecha.getDate()

  ).padStart(2, '0');


  const mes = String(

    fecha.getMonth() + 1

  ).padStart(2, '0');


  const anio = fecha.getFullYear();


  return `${anio}-${mes}-${dia}`;

}


// ======================================================
// VALIDAR ORGANIZACIÓN DESTINATARIA
// ======================================================

export function validarOrganizacion(organizacion) {

  if (!esUuidValido(organizacion?.id_organizacion)) {

    return 'No pudimos identificar la organización destinataria.';

  }


  if (

    organizacion?.estado_verificacion !==

      'VERIFICADA'

  ) {

    return 'La organización no está habilitada para recibir donaciones.';

  }


  return null;

}


// ======================================================
// VALIDAR CATEGORÍA
// ======================================================

export function validarCategoria(

  idCategoria,

  categorias = []

) {

  if (

    idCategoria == null ||

    (

      typeof idCategoria !== 'number' &&

      typeof idCategoria !== 'string'

    )

  ) {

    return 'Seleccioná una categoría.';

  }


  const id = Number(idCategoria);


  if (!Number.isInteger(id) || id <= 0) {

    return 'Seleccioná una categoría válida.';

  }


  const existe =

    Array.isArray(categorias) &&

    categorias.some(categoria =>

      String(categoria?.id_categoria_donacion) ===

        String(id)

    );


  if (!existe) {

    return 'La categoría seleccionada no está disponible.';

  }


  return null;

}


// ======================================================
// VALIDAR COORDENADAS
// ======================================================

export function coordenadasValidas(ubicacion) {

  if (!ubicacion) {

    return false;

  }


  const {

    latitud,

    longitud,

  } = ubicacion;


  const esCoordenada = valor =>

    (

      typeof valor === 'number' ||

      (

        typeof valor === 'string' &&

        valor.trim() !== ''

      )

    ) &&

    Number.isFinite(Number(valor));


  if (

    !esCoordenada(latitud) ||

    !esCoordenada(longitud)

  ) {

    return false;

  }


  const lat = Number(latitud);

  const lng = Number(longitud);


  return (

    lat >= -90 &&

    lat <= 90 &&

    lng >= -180 &&

    lng <= 180

  );

}


// ======================================================
// VALIDAR UBICACIÓN OPCIONAL
// ======================================================

export function validarUbicacion({

  modoUbicacion,

  ubicacionActual,

  ubicacionSeleccionada,

  busquedaUbicacion,

} = {}) {

  // El usuario puede donar sin indicar ubicación.

  if (modoUbicacion == null) {

    return null;

  }


  if (modoUbicacion === 'GPS') {

    if (!coordenadasValidas(ubicacionActual)) {

      return 'Obtené tu ubicación o continuá sin indicarla.';

    }

    return null;

  }


  if (modoUbicacion === 'MANUAL') {

    if (ubicacionSeleccionada) {

      return coordenadasValidas(ubicacionSeleccionada)

        ? null

        : 'La ubicación seleccionada no es válida.';

    }


    if (normalizarTexto(busquedaUbicacion)) {

      return 'Seleccioná una ubicación de los resultados.';

    }


    return null;

  }


  return 'Seleccioná una ubicación válida.';

}


// ======================================================
// VALIDAR IMAGEN OPCIONAL
// ======================================================

export function validarImagen(imagen) {

  if (!imagen) {

    return null;

  }


  if (

    typeof imagen.uri !== 'string' ||

    imagen.uri.trim() === ''

  ) {

    return 'No pudimos identificar la imagen seleccionada.';

  }


  if (

    imagen.fileSize != null &&

    imagen.fileSize > DONATION_LIMITS.MAX_IMAGEN_BYTES

  ) {

    return 'La imagen no puede superar los 5 MB.';

  }


  if (

    imagen.mimeType &&

    !DONATION_IMAGE_TYPES.includes(imagen.mimeType)

  ) {

    return 'Seleccioná una imagen JPG, PNG o WEBP.';

  }


  return null;

}


// ======================================================
// VALIDAR ETAPA 1 - TU APORTE
// ======================================================

export function validarEtapaAporte(

  datos = {},

  categorias = []

) {

  const errores = {};


  // CATEGORÍA

  const errorCategoria =

    validarCategoria(

      datos.idCategoria,

      categorias

    );


  if (errorCategoria) {

    errores.idCategoria = errorCategoria;

  }


  // DESCRIPCIÓN

  if (!normalizarTexto(datos.descripcion)) {

    errores.descripcion =

      'Describí los bienes que querés donar.';

  }


  // CANTIDAD

  const errorCantidad =

    validarCantidad(datos.cantidad);


  if (errorCantidad) {

    errores.cantidad = errorCantidad;

  }


  // UNIDAD

  const unidad =

    normalizarTexto(datos.unidad);


  if (!unidad) {

    errores.unidad =

      'Indicá una unidad de medida.';

  }

  else if (

    unidad.length > DONATION_LIMITS.MAX_UNIDAD

  ) {

    errores.unidad =

      'La unidad no puede superar los 40 caracteres.';

  }


  // CONDICIÓN DEL BIEN

  const condicion =

    normalizarTexto(datos.condicionBien);


  if (!condicion) {

    errores.condicionBien =

      'Indicá la condición del bien.';

  }

  else if (

    condicion.length >

      DONATION_LIMITS.MAX_CONDICION

  ) {

    errores.condicionBien =

      'La condición no puede superar los 60 caracteres.';

  }


  return errores;

}


// ======================================================
// VALIDAR ETAPA 2 - DISPONIBILIDAD
// ======================================================

export function validarEtapaDisponibilidad(

  datos = {},

  hoy = new Date()

) {

  const errores = {};


  // FECHA

  const errorFecha =

    validarFechaDisponibilidad(

      datos.disponibleDesde,

      hoy

    );


  if (errorFecha) {

    errores.disponibleDesde = errorFecha;

  }


  // UBICACIÓN

  const errorUbicacion =

    validarUbicacion(datos);


  if (errorUbicacion) {

    errores.ubicacion = errorUbicacion;

  }


  // IMAGEN

  const errorImagen =

    validarImagen(datos.imagenSeleccionada);


  if (errorImagen) {

    errores.imagenSeleccionada = errorImagen;

  }


  return errores;

}


// ======================================================
// VALIDAR FORMULARIO COMPLETO
// ======================================================

export function validarFormularioDonacion({

  datos = {},

  categorias = [],

  organizacion,

  hoy = new Date(),

} = {}) {

  const errorOrganizacion =

    validarOrganizacion(organizacion);


  const erroresAporte =

    validarEtapaAporte(

      datos,

      categorias

    );


  const erroresDisponibilidad =

    validarEtapaDisponibilidad(

      datos,

      hoy

    );


  const errores = {

    ...erroresAporte,

    ...erroresDisponibilidad,

  };


  if (errorOrganizacion) {

    errores.organizacion = errorOrganizacion;

  }


  let primeraEtapaConError = null;


  if (errorOrganizacion) {

    primeraEtapaConError =

      DONATION_STEPS.APORTE;

  }

  else if (

    Object.keys(erroresAporte).length > 0

  ) {

    primeraEtapaConError =

      DONATION_STEPS.APORTE;

  }

  else if (

    Object.keys(erroresDisponibilidad).length > 0

  ) {

    primeraEtapaConError =

      DONATION_STEPS.DISPONIBILIDAD;

  }


  return {

    valido: Object.keys(errores).length === 0,

    errores,

    primeraEtapaConError,

  };

}


// ======================================================
// COMPROBAR EXISTENCIA DE ERRORES
// ======================================================

export function hayErrores(errores = {}) {

  return Object.keys(errores).length > 0;

}