const oportunidadRepository =
  require('../repositories/oportunidadRepository');
const inscripcionRepository =
  require('../repositories/inscripcionRepository');
const cierreOportunidadService =
  require('./cierreOportunidadService');

  // ======================================================
// COLA PERSISTENTE DE NOTIFICACIONES PUSH
// ACTIVIDAD 3.3.1
// ======================================================
const notificacionRepository =
  require('../repositories/notificacionRepository');
const envioPushRepository =
  require('../repositories/envioPushRepository');
// ======================================================
// NOTIFICACIONES - ACTIVIDAD 3.3.1
// ======================================================

const notificacionService =
  require('./notificacionService');

const pool =
  require('../config/db');  

const uuidRegex =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;


// ======================================================
// VALIDAR OPORTUNIDAD NO ELIMINADA
// ======================================================

const validarOportunidadNoEliminada = (
  oportunidad
) => {

  if (
    oportunidad.eliminado_en
  ) {

    const error = new Error(
      'La oportunidad fue eliminada y ya no puede gestionarse'
    );

    error.status = 409;
    throw error;
  }

};

  // ======================================================
// CREAR OPORTUNIDAD
// ======================================================

exports.crearOportunidad = async (datos) => {

  const {
    idTipoActividad,
    idUbicacion,
    titulo,
    descripcion,
    requisitos,
    cupoTotal,
    fechaInicio,
    fechaFin,
    urgencia,
    tipoUbicacion,
    radioKm
  } = datos;


  // Validaciones básicas

        if (
    !Number.isInteger(idTipoActividad) ||
    idTipoActividad <= 0 || idTipoActividad > 32767
    ) {
    const error = new Error(
        'El tipo de actividad debe ser un identificador válido'
    );

    error.status = 400;
    throw error;
    }

        const tipoActividadExiste =
        await oportunidadRepository.existeTipoActividad(idTipoActividad);

        if (!tipoActividadExiste) {
        const error = new Error(
            'El tipo de actividad indicado no existe'
        );

        error.status = 400;
        throw error;
        }

        if (typeof titulo !== 'string' ||typeof descripcion !== 'string' ||titulo.trim() === '' ||descripcion.trim() === '') {
        const error = new Error(
        'El título y la descripción son obligatorios'
        );

    error.status = 400;
    throw error;
    }
        if (titulo.trim().length > 150) {
    const error = new Error(
        'El título no puede superar los 150 caracteres'
    );

    error.status = 400;
    throw error;
    }

        if (
    requisitos != null &&
    typeof requisitos !== 'string'
    ) {
    const error = new Error(
        'Los requisitos deben ser un texto'
    );

    error.status = 400;
    throw error;
    }

        if (idUbicacion!=null) {
            
            if (
                typeof idUbicacion !== 'string' ||
                !uuidRegex.test(idUbicacion)
            ) {
                const error = new Error(
                'El identificador de ubicación no es válido'
                );

                error.status = 400;
                throw error;
            }
    const ubicacionExiste =
        await oportunidadRepository.existeUbicacion(idUbicacion);

    if (!ubicacionExiste) {
        const error = new Error(
        'La ubicación indicada no existe'
        );

        error.status = 400;
        throw error;
    }

}
if (
  tipoUbicacion != null &&
  idUbicacion == null
) {
  const error = new Error(
    'Debe indicarse una ubicación cuando se define el tipo de ubicación'
  );

  error.status = 400;
  throw error;
}

       if (
    idUbicacion != null &&
    tipoUbicacion == null
    ) {
    const error = new Error(
        'Debe indicarse el tipo de ubicación cuando se define una ubicación'
    );

    error.status = 400;
    throw error;
    }


    if (cupoTotal !== null && (!Number.isInteger(cupoTotal) || cupoTotal <= 0 || cupoTotal > 2147483647)) {
    const error = new Error(
        'El cupo total debe ser un entero positivo válido o null para cupos ilimitados'
    );

    error.status = 400;
    throw error;
    }

    if (!fechaInicio || !fechaFin) {
    const error = new Error(
        'La fecha de inicio y la fecha de fin son obligatorias'
    );

    error.status = 400;
    throw error;
    }

    const inicio = new Date(fechaInicio);
    const fin = new Date(fechaFin);

    if (isNaN(inicio.getTime()) || isNaN(fin.getTime())) {
    const error = new Error(
        'Las fechas indicadas no son válidas'
    );

    error.status = 400;
    throw error;
    }

    if (fin < inicio) {
    const error = new Error(
        'La fecha de fin no puede ser anterior a la fecha de inicio'
    );

    error.status = 400;
    throw error;
    }


  if (!['BAJA', 'MEDIA', 'ALTA'].includes(urgencia)) {
    const error = new Error(
      'La urgencia indicada no es válida'
    );

    error.status = 400;
    throw error;
  }


  if (
    tipoUbicacion!=null &&
    !['EXACTA', 'RADIO'].includes(tipoUbicacion)
  ) {
    const error = new Error(
      'El tipo de ubicación indicado no es válido'
    );

    error.status = 400;
    throw error;
  }


    if (
    tipoUbicacion === 'RADIO' &&
    (
        typeof radioKm !== 'number' ||
        !Number.isFinite(radioKm) ||
        radioKm <= 0||radioKm>999.99
    )
    ) {
    const error = new Error(
        'El radio debe ser un número mayor que cero y menor o igual a 999.99 km'
    );

    error.status = 400;
    throw error;
    }


  if (
    tipoUbicacion === 'EXACTA' &&
    radioKm != null
  ) {
    const error = new Error(
      'Una ubicación exacta no debe indicar radio'
    );

    error.status = 400;
    throw error;
  }

  if (
  tipoUbicacion == null &&
  radioKm != null
) {
  const error = new Error(
    'No se puede indicar un radio sin definir el tipo de ubicación'
  );

  error.status = 400;
  throw error;
}


  const oportunidad =
    await oportunidadRepository.crearOportunidad(datos);

  return oportunidad;

};


// ======================================================
// ACTUALIZAR OPORTUNIDAD
// ======================================================

exports.actualizarOportunidad = async (
  idOportunidad,
  idOrganizacion,
  datos
) => {

        if (
    typeof idOportunidad !== 'string' ||
    !uuidRegex.test(idOportunidad)
    ) {
    const error = new Error(
        'El identificador de oportunidad no es válido'
    );

    error.status = 400;
    throw error;
    }

  const oportunidad =
    await oportunidadRepository.buscarOportunidadPorId(idOportunidad);

  if (!oportunidad) {
    const error = new Error(
      'La oportunidad indicada no existe'
    );

    error.status = 404;
    throw error;
  }

  if (oportunidad.id_organizacion !== idOrganizacion) {
    const error = new Error(
      'No tenés permisos para modificar esta oportunidad'
    );

    error.status = 403;
    throw error;
  }

  validarOportunidadNoEliminada(
  oportunidad
);

  if (oportunidad.estado !== 'BORRADOR') {

  const error = new Error(
    'Solo se pueden modificar oportunidades en estado BORRADOR'
  );

  error.status = 409;
  throw error;
}

    const {
    idTipoActividad,
    idUbicacion,
    titulo,
    descripcion,
    requisitos,
    cupoTotal,
    fechaInicio,
    fechaFin,
    urgencia,
    tipoUbicacion,
    radioKm
    } = datos;

        if (
    !Number.isInteger(idTipoActividad) ||
    idTipoActividad <= 0 || idTipoActividad > 32767
    ) {
    const error = new Error(
        'El tipo de actividad debe ser un identificador válido'
    );

    error.status = 400;
    throw error;
    }

    const tipoActividadExiste =
    await oportunidadRepository.existeTipoActividad(idTipoActividad);

    if (!tipoActividadExiste) {
    const error = new Error(
        'El tipo de actividad indicado no existe'
    );

    error.status = 400;
    throw error;
    }

    if (idUbicacion!=null) {

    if (
        typeof idUbicacion !== 'string' ||
        !uuidRegex.test(idUbicacion)
    ) {
        const error = new Error(
        'El identificador de ubicación no es válido'
        );

        error.status = 400;
        throw error;
    }

  const ubicacionExiste =
    await oportunidadRepository.existeUbicacion(idUbicacion);

  if (!ubicacionExiste) {
    const error = new Error(
      'La ubicación indicada no existe'
    );

    error.status = 400;
    throw error;
  }

    }

    if (
    typeof titulo !== 'string' ||
    typeof descripcion !== 'string' ||
    titulo.trim() === '' ||
    descripcion.trim() === ''
    ) {
    const error = new Error(
        'El título y la descripción son obligatorios'
    );

    error.status = 400;
    throw error;
    }

    if (titulo.trim().length > 150) {
    const error = new Error(
        'El título no puede superar los 150 caracteres'
    );
    error.status = 400;
  throw error;
}

    if (
    requisitos != null &&
    typeof requisitos !== 'string'
    ) {
    const error = new Error(
        'Los requisitos deben ser un texto'
    );

    error.status = 400;
    throw error;
    }

    if (
    cupoTotal !== null && (!Number.isInteger(cupoTotal) || cupoTotal <= 0 || cupoTotal > 2147483647)
    ) {
    const error = new Error(
        'El cupo total debe ser un entero positivo válido o null para cupos ilimitados'
    );

    error.status = 400;
    throw error;
    }

        // Validación de fechas
    if (!fechaInicio || !fechaFin) {
    const error = new Error(
        'La fecha de inicio y la fecha de fin son obligatorias'
    );

    error.status = 400;
    throw error;
    }

    const inicio = new Date(fechaInicio);
    const fin = new Date(fechaFin);

    if (isNaN(inicio.getTime()) || isNaN(fin.getTime())) {
    const error = new Error(
        'Las fechas indicadas no son válidas'
    );

    error.status = 400;
    throw error;
    }

    if (fin < inicio) {
    const error = new Error(
        'La fecha de fin no puede ser anterior a la fecha de inicio'
    );

    error.status = 400;
    throw error;
    }


    // Validación de urgencia
    if (!['BAJA', 'MEDIA', 'ALTA'].includes(urgencia)) {
    const error = new Error(
        'La urgencia indicada no es válida'
    );

    error.status = 400;
    throw error;
    }


    // Validación de ubicación
    if (
    tipoUbicacion !=null &&
    !['EXACTA', 'RADIO'].includes(tipoUbicacion)
    ) {
    const error = new Error(
        'El tipo de ubicación indicado no es válido'
    );

    error.status = 400;
    throw error;
    }

    if (
        tipoUbicacion != null &&
        idUbicacion == null
        ) {
        const error = new Error(
            'Debe indicarse una ubicación cuando se define el tipo de ubicación'
        );

        error.status = 400;
        throw error;
    }

        if (
    idUbicacion != null &&
    tipoUbicacion == null
    ) {
    const error = new Error(
        'Debe indicarse el tipo de ubicación cuando se define una ubicación'
    );

    error.status = 400;
    throw error;
    }


    if (
    tipoUbicacion === 'RADIO' &&
    (
        typeof radioKm !== 'number' ||
        !Number.isFinite(radioKm) ||
        radioKm <= 0||radioKm>999.99
    )
    ) {
    const error = new Error(
        'El radio debe ser un número mayor que cero y menor o igual a 999.99 km'
    );

    error.status = 400;
    throw error;
    }

    if (
    tipoUbicacion === 'EXACTA' &&
    radioKm != null
    ) {
    const error = new Error(
        'Una ubicación exacta no debe indicar radio'
    );

    error.status = 400;
    throw error;
    }

    if (
    tipoUbicacion == null &&
    radioKm != null
    ) {
    const error = new Error(
        'No se puede indicar un radio sin definir el tipo de ubicación'
    );

    error.status = 400;
    throw error;
    }
    
    const oportunidadActualizada = await oportunidadRepository.actualizarOportunidad(
    idOportunidad,
    datos
  );

if (!oportunidadActualizada) {
  const error = new Error('La oportunidad ya no puede modificarse');
  error.status = 409;
  throw error;
}

return oportunidadActualizada;

};


// ======================================================
// CANCELAR OPORTUNIDAD
// ======================================================

exports.cancelarOportunidad = async (
  idOportunidad,
  idOrganizacion
) => {

    if (
  typeof idOportunidad !== 'string' ||
  !uuidRegex.test(idOportunidad)
) {
  const error = new Error(
    'El identificador de oportunidad no es válido'
  );

  error.status = 400;
  throw error;
}

  const oportunidad =
    await oportunidadRepository.buscarOportunidadPorId(idOportunidad);

  if (!oportunidad) {
    const error = new Error(
      'La oportunidad indicada no existe'
    );

    error.status = 404;
    throw error;
  }

  if (oportunidad.id_organizacion !== idOrganizacion) {
    const error = new Error(
      'No tenés permisos para cancelar esta oportunidad'
    );

    error.status = 403;
    throw error;
  }

  validarOportunidadNoEliminada(
  oportunidad
);

if (oportunidad.estado !== 'PUBLICADA') {
  const error = new Error(
    'Solo se pueden cancelar oportunidades publicadas'
  );

  error.status = 409;
  throw error;
}

  // ======================================================
    // CANCELAR OPORTUNIDAD Y GENERAR NOTIFICACIONES
    // ACTIVIDAD 3.3.2
    // ======================================================

    const client =
      await pool.connect();

    try {

      // ==================================================
      // 1. INICIAR TRANSACCIÓN
      // ==================================================

      await client.query(
        'BEGIN'
      );


      // ==================================================
      // 2. CANCELAR OPORTUNIDAD
      // ==================================================

      const oportunidadCancelada =
        await oportunidadRepository.cancelarOportunidad(
          idOportunidad,
          idOrganizacion,
          client
        );


      if (!oportunidadCancelada) {

        const error = new Error(
          'La oportunidad ya no puede cancelarse'
        );

        error.status = 409;

        throw error;

      }


      // ==================================================
      // 3. GENERAR NOTIFICACIONES ANTES DE CAMBIAR LOS ESTADOS
      // ==================================================

      const notificaciones =
        await notificacionRepository
          .crearPorOportunidadCancelada(
            idOportunidad,
            client
          );


      // Rechazar las solicitudes pendientes dentro de la misma transacción.
      // Las notificaciones se generan antes para conservar el estado previo.
      await inscripcionRepository.rechazarPendientesPorCierre(
        idOportunidad,
        client
      );


      // ==================================================
      // 4. REGISTRAR ENVÍOS PUSH
      // ==================================================

      for (
        const notificacion of notificaciones
      ) {

        await envioPushRepository
          .crearPendientesPorNotificacion(
            notificacion.id_notificacion,
            client
          );

      }


      // ==================================================
      // 6. CONFIRMAR TRANSACCIÓN
      // ==================================================

      await client.query(
        'COMMIT'
      );


   

      console.log(
        'Notificaciones de cancelación generadas:',
        notificaciones.length
      );


      return oportunidadCancelada;

    }
    catch (error) {

      await client.query(
        'ROLLBACK'
      );

      throw error;

    }
    finally {

      client.release();

    }
};


// ======================================================
// PUBLICAR OPORTUNIDAD
// ======================================================

exports.publicarOportunidad = async (
  idOportunidad,
  idOrganizacion
) => {

        if (
    typeof idOportunidad !== 'string' ||
    !uuidRegex.test(idOportunidad)
    ) {
    const error = new Error(
        'El identificador de oportunidad no es válido'
    );

    error.status = 400;
    throw error;
    }
  const oportunidad =
    await oportunidadRepository.buscarOportunidadPorId(idOportunidad);

  if (!oportunidad) {
    const error = new Error(
      'La oportunidad indicada no existe'
    );

    error.status = 404;
    throw error;
  }

  if (oportunidad.id_organizacion !== idOrganizacion) {
    const error = new Error(
      'No tenés permisos para publicar esta oportunidad'
    );

    error.status = 403;
    throw error;
  }

  validarOportunidadNoEliminada(
  oportunidad
);

  if (oportunidad.estado !== 'BORRADOR') {
    const error = new Error(
      'Solo se pueden publicar oportunidades en estado borrador'
    );

    error.status = 409;
    throw error;
  }

  if (
    !oportunidad.id_ubicacion ||
    !oportunidad.tipo_ubicacion
  ) {
    const error = new Error(
      'La oportunidad debe tener una ubicación definida antes de publicarse'
    );

    error.status = 400;
    throw error;
  }


// ======================================================
// PUBLICAR OPORTUNIDAD Y REGISTRAR ENVÍOS PUSH
// ACTIVIDAD 3.3.1
// ======================================================

const client = await pool.connect();

let oportunidadPublicada = null;

let cantidadNotificaciones = 0;

let cantidadEnvios = 0;


// ======================================================
// 1. TRANSACCIÓN POSTGRESQL
// ======================================================

try {

  await client.query('BEGIN');


  // ==================================================
  // 2. PUBLICAR OPORTUNIDAD
  // ==================================================

  oportunidadPublicada =
    await oportunidadRepository.publicarOportunidad(
      idOportunidad,
      idOrganizacion,
      client
    );


  if (!oportunidadPublicada) {

    const error = new Error(
      'La oportunidad ya no está disponible para su publicación'
    );

    error.status = 409;

    throw error;

  }


  // ==================================================
  // 3. GENERAR NOTIFICACIONES
  // ==================================================

  const notificaciones =
    await notificacionService.generarPorNuevaOportunidad(
      oportunidadPublicada.id_oportunidad,
      client
    );


  cantidadNotificaciones =
    notificaciones.length;


  // ==================================================
  // 4. REGISTRAR ENVÍOS PUSH PENDIENTES
  // ==================================================

  const enviosPendientes =
    await envioPushRepository
      .crearPendientesPorOportunidad(
        oportunidadPublicada.id_oportunidad,
        client
      );


  cantidadEnvios =
    enviosPendientes.length;


  // ==================================================
  // 5. CONFIRMAR TRANSACCIÓN
  // ==================================================

  await client.query('COMMIT');

}
catch (error) {

  // ==================================================
  // REVERTIR CAMBIOS ANTE ERRORES
  // ==================================================

  try {

    await client.query('ROLLBACK');

  }
  catch (rollbackError) {

    console.error(
      'Error al revertir la transacción:',
      rollbackError
    );

  }

  throw error;

}
finally {

  // Liberar conexión PostgreSQL

  client.release();

}


// ======================================================
// 6. REGISTRAR RESULTADO
// ======================================================

console.log(
  'Notificaciones generadas:',
  cantidadNotificaciones
);

console.log(
  'Envíos push pendientes creados:',
  cantidadEnvios
);


// ======================================================
// 7. DEVOLVER OPORTUNIDAD PUBLICADA
// ======================================================

return oportunidadPublicada;

};
// ======================================================
// LISTAR OPORTUNIDADES DE LA ORGANIZACIÓN
// ======================================================

exports.listarOportunidadesOrganizacion = async (
  idOrganizacion
) => {

  const oportunidades =
    await oportunidadRepository.buscarOportunidadesPorOrganizacion(
      idOrganizacion
    );

  return oportunidades;
};

// ======================================================
// OBTENER OPORTUNIDAD DE LA ORGANIZACIÓN
// ======================================================

exports.obtenerOportunidadOrganizacion = async (
  idOportunidad,
  idOrganizacion
) => {

  if (
    typeof idOportunidad !== 'string' ||
    !uuidRegex.test(idOportunidad)
  ) {
    const error = new Error(
      'El identificador de oportunidad no es válido'
    );

    error.status = 400;
    throw error;
  }

  const oportunidad =
    await oportunidadRepository.buscarOportunidadPorId(
      idOportunidad
    );

  if (!oportunidad) {
    const error = new Error(
      'La oportunidad indicada no existe'
    );

    error.status = 404;
    throw error;
  }

  if (
    oportunidad.id_organizacion !== idOrganizacion
  ) {
    const error = new Error(
      'No tenés permisos para consultar esta oportunidad'
    );

    error.status = 403;
    throw error;
  }

  validarOportunidadNoEliminada(
  oportunidad
);

  return oportunidad;
};


exports.cerrarOportunidad = async (
  idOportunidad,
  idOrganizacion
) => {

    if (
    typeof idOportunidad !== 'string' ||
    !uuidRegex.test(idOportunidad)
  ) {
    const error = new Error(
      'El identificador de oportunidad no es válido'
    );

    error.status = 400;
    throw error;
  }

  const oportunidad =
    await oportunidadRepository.buscarOportunidadPorId(
      idOportunidad
    );

  if (!oportunidad) {
    const error = new Error(
      'La oportunidad no existe'
    );
    error.status = 404;
    throw error;
  }

  if (
    oportunidad.id_organizacion !==
    idOrganizacion
  ) {
    const error = new Error(
      'No tenés permiso para modificar esta oportunidad'
    );
    error.status = 403;
    throw error;
  }

  validarOportunidadNoEliminada(
  oportunidad
);

  if (oportunidad.estado !== 'PUBLICADA') {
    const error = new Error(
      'Solo se puede cerrar una oportunidad publicada'
    );
    error.status = 409;
    throw error;
  }

 return await cierreOportunidadService.cerrar(
  idOportunidad,
  idOrganizacion
);
};


exports.finalizarOportunidad = async (
  idOportunidad,
  idOrganizacion
) => {

  if (
    typeof idOportunidad !== 'string' ||
    !uuidRegex.test(idOportunidad)
  ) {
    const error = new Error(
      'El identificador de oportunidad no es válido'
    );

    error.status = 400;
    throw error;
  }

  const oportunidad =
    await oportunidadRepository.buscarOportunidadPorId(
      idOportunidad
    );

  if (!oportunidad) {
    const error = new Error(
      'La oportunidad no existe'
    );
    error.status = 404;
    throw error;
  }

  if (
    oportunidad.id_organizacion !==
    idOrganizacion
  ) {
    const error = new Error(
      'No tenés permiso para modificar esta oportunidad'
    );
    error.status = 403;
    throw error;
  }

  validarOportunidadNoEliminada(
  oportunidad
);

  if (oportunidad.estado !== 'CERRADA') {
    const error = new Error(
      'Solo se puede finalizar una oportunidad cerrada'
    );
    error.status = 409;
    throw error;
  }

  const oportunidadFinalizada = await oportunidadRepository.finalizarOportunidad(
    idOportunidad
  );

  if (!oportunidadFinalizada) {
    const error = new Error('La oportunidad ya no puede finalizarse');
    error.status = 409;
    throw error;
  }

  return oportunidadFinalizada;
};



exports.obtenerOportunidadesPublicadas = async (

  filtros = {},

  idVoluntario = null

) => {

  const filtrosNormalizados = {};
    
  if (filtros.nombre != null) {

    const nombre =
      String(filtros.nombre).trim();

    if (nombre.length > 150) {
      const error = new Error(
        'El nombre de búsqueda no puede superar los 150 caracteres'
      );

      error.status = 400;
      throw error;
    }

    if (nombre !== '') {
      filtrosNormalizados.nombre = nombre;
    }
  }

  if (filtros.organizacion != null) {

  const organizacion =
    String(filtros.organizacion).trim();

  if (organizacion.length > 150) {

    const error = new Error(
      'El nombre de la organización no puede superar los 150 caracteres'
    );

    error.status = 400;
    throw error;
  }

  if (organizacion !== '') {

    filtrosNormalizados.organizacion =
      organizacion;

  }

}
// ======================================================
// FILTRO EXACTO POR IDENTIFICADOR DE ORGANIZACIÓN
// MEJORAS UI/UX - ACTIVIDAD 1.13
// ======================================================

if (filtros.idOrganizacion != null) {

  const idOrganizacion =
    String(filtros.idOrganizacion).trim();

  const formatoUUID =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (!formatoUUID.test(idOrganizacion)) {

    const error = new Error(
      'El identificador de la organización no es válido'
    );

    error.status = 400;

    throw error;

  }

  filtrosNormalizados.idOrganizacion =
    idOrganizacion;

}

  if (filtros.tipoActividad != null) {

    const idTipoActividad =
      Number(filtros.tipoActividad);

    if (
      !Number.isInteger(idTipoActividad) ||
      idTipoActividad <= 0 ||
      idTipoActividad > 32767
    ) {
      const error = new Error(
        'El tipo de actividad no es válido'
      );
      error.status = 400;
      throw error;
    }

    const existeTipo =
      await oportunidadRepository.existeTipoActividad(
        idTipoActividad
      );

    if (!existeTipo) {
      const error = new Error(
        'El tipo de actividad no existe'
      );
      error.status = 400;
      throw error;
    }

    filtrosNormalizados.tipoActividad =
      idTipoActividad;
  }

  if (filtros.urgencia != null) {

    const urgencia =
      String(filtros.urgencia).trim().toUpperCase();

    const urgenciasValidas = [
      'BAJA',
      'MEDIA',
      'ALTA'
    ];

  if (!urgenciasValidas.includes(urgencia)) {
      const error = new Error(
        'La urgencia no es válida'
      );
      error.status = 400;
      throw error;
    }

    filtrosNormalizados.urgencia = urgencia;
  }

  if (filtros.fecha != null) {

  const fecha = String(filtros.fecha).trim();

  const formatoFecha = /^\d{4}-\d{2}-\d{2}$/;

  if (!formatoFecha.test(fecha)) {
    const error = new Error(
      'La fecha no es válida'
    );
    error.status = 400;
    throw error;
  }

  const fechaParseada = new Date(`${fecha}T00:00:00Z`);

  if (
    Number.isNaN(fechaParseada.getTime()) ||
    fechaParseada.toISOString().slice(0, 10) !== fecha
  ) {
    const error = new Error(
      'La fecha no es válida'
    );
    error.status = 400;
    throw error;
  }

  filtrosNormalizados.fecha = fecha;
}


const tieneLatitud = filtros.latitud != null;
const tieneLongitud = filtros.longitud != null;
const tieneRadioBusqueda = filtros.radioBusquedaKm != null;

const cantidadParametrosUbicacion = [
  tieneLatitud,
  tieneLongitud,
  tieneRadioBusqueda
].filter(Boolean).length;

if (
  cantidadParametrosUbicacion > 0 &&
  cantidadParametrosUbicacion < 3
) {
  const error = new Error(
    'Para filtrar por ubicación se requieren latitud, longitud y radio de búsqueda'
  );
  error.status = 400;
  throw error;
}

if (cantidadParametrosUbicacion === 3) {

  const latitud = Number(filtros.latitud);
  const longitud = Number(filtros.longitud);
  const radioBusquedaKm = Number(filtros.radioBusquedaKm);

  if (
    !Number.isFinite(latitud) ||
    latitud < -90 ||
    latitud > 90
  ) {
    const error = new Error(
      'La latitud no es válida'
    );
    error.status = 400;
    throw error;
  }

  if (
    !Number.isFinite(longitud) ||
    longitud < -180 ||
    longitud > 180
  ) {
    const error = new Error(
      'La longitud no es válida'
    );
    error.status = 400;
    throw error;
  }

  if (
    !Number.isFinite(radioBusquedaKm) ||
    radioBusquedaKm <= 0
  ) {
    const error = new Error(
      'El radio de búsqueda no es válido'
    );
    error.status = 400;
    throw error;
  }

  filtrosNormalizados.latitud = latitud;
  filtrosNormalizados.longitud = longitud;
  filtrosNormalizados.radioBusquedaKm = radioBusquedaKm;
}



  const oportunidades =

  await oportunidadRepository.buscarOportunidadesPublicadas(

    filtrosNormalizados,

    idVoluntario

  );

return oportunidades;
};



// ======================================================
// OBTENER DETALLE DE OPORTUNIDAD PARA VOLUNTARIO
// ======================================================

exports.obtenerDetalleOportunidadVoluntario = async (
  idOportunidad, idVoluntario
) => {

  if (
    typeof idOportunidad !== 'string' ||
    !uuidRegex.test(idOportunidad)
  ) {
    const error = new Error(
      'El identificador de oportunidad no es válido'
    );

    error.status = 400;
    throw error;
  }

  const oportunidad =
  await oportunidadRepository
    .buscarDetalleOportunidadVoluntario(
      idOportunidad,
      idVoluntario
    );

  if (!oportunidad) {
    const error = new Error(
        'La oportunidad no existe o no tenés acceso a su detalle'
    );

    error.status = 404;
    throw error;
  }

  return oportunidad;
};

// ======================================================
// ELIMINAR LÓGICAMENTE OPORTUNIDAD
// ======================================================

exports.eliminarLogicamenteOportunidad = async (
  idOportunidad,
  idOrganizacion
) => {

  if (
    typeof idOportunidad !== 'string' ||
    !uuidRegex.test(idOportunidad)
  ) {

    const error = new Error(
      'El identificador de oportunidad no es válido'
    );

    error.status = 400;
    throw error;
  }


  const oportunidad =
    await oportunidadRepository
      .buscarOportunidadPorId(
        idOportunidad
      );


  if (!oportunidad) {

    const error = new Error(
      'La oportunidad no existe'
    );

    error.status = 404;
    throw error;
  }


  if (
    oportunidad.id_organizacion !==
    idOrganizacion
  ) {

    const error = new Error(
      'No tenés permisos para eliminar esta oportunidad'
    );

    error.status = 403;
    throw error;
  }


  if (
    ![
      'BORRADOR',
      'CANCELADA'
    ].includes(
      oportunidad.estado
    )
  ) {

    const error = new Error(
      'Solo se pueden eliminar oportunidades en estado BORRADOR o CANCELADA'
    );

    error.status = 409;
    throw error;
  }


  if (
    oportunidad.eliminado_en
  ) {

    const error = new Error(
      'La oportunidad ya fue eliminada'
    );

    error.status = 409;
    throw error;
  }


  const oportunidadEliminada =
    await oportunidadRepository
      .eliminarLogicamenteOportunidad(
        idOportunidad
      );


  if (!oportunidadEliminada) {

    const error = new Error(
      'La oportunidad ya no puede eliminarse'
    );

    error.status = 409;
    throw error;
  }


  return oportunidadEliminada;

};