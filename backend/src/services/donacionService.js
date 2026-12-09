const donacionRepository =
  require(
    '../repositories/donacionRepository'
  );

const {
  normalizarTelefonoInternacional,
  esCelularArgentino,
} = require('../utils/telefono');
// ======================================================
// LISTAR CATEGORÍAS DE DONACIÓN
// ======================================================

exports.listarCategorias =
  async () => {

    const categorias =
      await donacionRepository
        .listarCategorias();


    return categorias;

  };

  // ======================================================
// CREAR DONACIÓN
// ======================================================

exports.crearDonacion =
  async (
    idVoluntario,
    datos,
    idempotencyKey
  ) => {

    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;


    // Un cuerpo ausente o de otro tipo no debe llegar a PostgreSQL.
    if (!datos || typeof datos !== 'object' || Array.isArray(datos)) {
      const error = new Error('Faltan datos obligatorios para registrar la donación');
      error.status = 400;
      throw error;
    }

    const {
      id_organizacion,
      id_categoria_donacion,
      id_ubicacion,
      descripcion,
      cantidad,
      unidad,
      condicion_bien,
      disponible_desde
    } = datos;


    // ==================================================
    // CAMPOS OBLIGATORIOS
    // ==================================================

    if (
      !id_organizacion ||
      id_categoria_donacion == null ||
      cantidad == null ||
      !unidad ||
      !condicion_bien ||
      !disponible_desde
    ) {

      const error =
        new Error(
          'Faltan datos obligatorios para registrar la donación'
        );

      error.status = 400;

      throw error;

    }


    // ==================================================
    // UUID ORGANIZACIÓN
    // ==================================================

    if (
      typeof id_organizacion !== 'string' ||
      !uuidRegex.test(id_organizacion)
    ) {

      const error =
        new Error(
          'La organización indicada no es válida'
        );

      error.status = 400;

      throw error;

    }


    // ==================================================
    // UUID UBICACIÓN OPCIONAL
    // ==================================================

    if (
      id_ubicacion != null && id_ubicacion !== '' &&
      (typeof id_ubicacion !== 'string' || !uuidRegex.test(id_ubicacion))
    ) {

      const error =
        new Error(
          'La ubicación indicada no es válida'
        );

      error.status = 400;

      throw error;

    }


    // ==================================================
    // IDEMPOTENCY KEY
    // ==================================================

    if (
      typeof idempotencyKey !== 'string' ||
      !uuidRegex.test(idempotencyKey)
    ) {

      const error =
        new Error(
          'La clave de idempotencia no es válida'
        );

      error.status = 400;

      throw error;

    }


    // ==================================================
    // CATEGORÍA
    // ==================================================

    const categoria = (
      typeof id_categoria_donacion === 'number' ||
      typeof id_categoria_donacion === 'string'
    ) ? Number(id_categoria_donacion) : NaN;


    if (
      (typeof id_categoria_donacion !== 'number' &&
        (typeof id_categoria_donacion !== 'string' ||
          !/^\d+$/.test(id_categoria_donacion.trim()))) ||
      !Number.isInteger(categoria) ||
      categoria <= 0 ||
      categoria > 32767
    ) {

      const error =
        new Error(
          'La categoría de donación no es válida'
        );

      error.status = 400;

      throw error;

    }


    // ==================================================
    // DESCRIPCIÓN
    // ==================================================

    if (typeof descripcion !== 'string' || !descripcion.trim()) {
      const error = new Error('La descripción es obligatoria');
      error.status = 400;
      throw error;
    }

    const descripcionNormalizada = descripcion.trim();


    // ==================================================
    // CANTIDAD
    // ==================================================

    const cantidadNumerica = (
      typeof cantidad === 'number' || typeof cantidad === 'string'
    ) ? Number(cantidad) : NaN;

    if (
      (typeof cantidad !== 'number' && typeof cantidad !== 'string') ||
      !Number.isFinite(cantidadNumerica) ||
      cantidadNumerica <= 0 ||
      !/^\d+(?:\.\d+)?$/.test(String(cantidad).trim())
    ) {
      const error = new Error('La cantidad debe ser un número mayor que cero');
      error.status = 400;
      throw error;
    }

    if (cantidadNumerica > 99999999.99) {
      const error = new Error('La cantidad indicada supera el máximo permitido');
      error.status = 400;
      throw error;
    }

    // NUMERIC(10,2): evitar redondeos silenciosos y cantidades que se
    // convierten en cero al persistirse. Los ceros finales son válidos.
    if (!/^\d+(?:\.\d{1,2}0*)?$/.test(String(cantidad).trim())) {
      const error = new Error('La cantidad admite hasta dos decimales');
      error.status = 400;
      throw error;
    }


    // ==================================================
    // UNIDAD Y CONDICIÓN
    // ==================================================

    const unidadNormalizada = typeof unidad === 'string'
      ? unidad.trim()
      : '';

    const condicionNormalizada = typeof condicion_bien === 'string'
      ? condicion_bien.trim()
      : '';

    if (!unidadNormalizada || !condicionNormalizada) {
      const error = new Error('La unidad y la condición del bien son obligatorias');
      error.status = 400;
      throw error;
    }

    if (unidadNormalizada.length > 40) {
      const error = new Error('La unidad no puede superar los 40 caracteres');
      error.status = 400;
      throw error;
    }

    if (condicionNormalizada.length > 60) {
      const error = new Error('La condición del bien no puede superar los 60 caracteres');
      error.status = 400;
      throw error;
    }


    // ==================================================
// DISPONIBILIDAD
// ==================================================

      const fechaTexto = typeof disponible_desde === 'string'
        ? disponible_desde.trim()
        : '';


      const coincidenciaFecha =
        /^(\d{4})-(\d{2})-(\d{2})$/
          .exec(
            fechaTexto
          );


      if (
        !coincidenciaFecha
      ) {

        const error =
          new Error(
            'La fecha de disponibilidad no es válida'
          );

        error.status =
          400;

        throw error;

      }


      const anio =
        Number(
          coincidenciaFecha[1]
        );

      const mes =
        Number(
          coincidenciaFecha[2]
        );

      const dia =
        Number(
          coincidenciaFecha[3]
        );


      const fechaDisponible =
        new Date(
          anio,
          mes - 1,
          dia
        );


      if (
        fechaDisponible.getFullYear() !==
          anio ||
        fechaDisponible.getMonth() !==
          mes - 1 ||
        fechaDisponible.getDate() !==
          dia
      ) {

        const error =
          new Error(
            'La fecha de disponibilidad no es válida'
          );

        error.status =
          400;

        throw error;

      }


      const hoy =
        new Date();


      hoy.setHours(
        0,
        0,
        0,
        0
      );


      if (
        fechaDisponible < hoy
      ) {

        const error =
          new Error(
            'La fecha de disponibilidad no puede ser anterior a hoy'
          );

        error.status =
          400;

        throw error;

      }

      return await donacionRepository
      .crearDonacionTransaccional({

        idVoluntario,

        idOrganizacion:
          id_organizacion,

        idCategoriaDonacion:
          categoria,

        idUbicacion:
          id_ubicacion || null,

        descripcion:
          descripcionNormalizada,

        cantidad:
          cantidadNumerica,

        unidad:
          unidadNormalizada,

        condicionBien:
          condicionNormalizada,

        disponibleDesde:
          fechaTexto,

        idempotencyKey

      });

  };

 // ======================================================
// ASOCIAR IMAGEN A UNA DONACIÓN
// ======================================================

exports.actualizarImagenDonacion =
  async (
    idDonacion,
    idVoluntario,
    imagenUrl
  ) => {

    if (
      !idDonacion ||
      !idVoluntario
    ) {

      const error =
        new Error(
          'No se pudo identificar la donación'
        );

      error.status = 400;
      throw error;

    }


    if (
      typeof imagenUrl !== 'string' ||
      !imagenUrl.trim()
    ) {

      const error =
        new Error(
          'La referencia de la imagen no es válida'
        );

      error.status = 400;
      throw error;

    }


    const donacion =
      await donacionRepository
        .actualizarImagenDonacion(
          idDonacion,
          idVoluntario,
          imagenUrl.trim()
        );


    if (
      !donacion
    ) {

      const error =
        new Error(
          'Donación no encontrada'
        );

      error.status = 404;
      throw error;

    }


    return donacion;

  }; 

  // ======================================================
// LISTAR DONACIONES PROPIAS DEL VOLUNTARIO
// ======================================================

exports.listarDonacionesPropias =
  async (
    idVoluntario,
    estado
  ) => {

    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;


    if (
      !idVoluntario ||
      !uuidRegex.test(
        idVoluntario
      )
    ) {

      const error =
        new Error(
          'No se pudo identificar al voluntario'
        );

      error.status = 400;

      throw error;

    }


    const estadosPermitidos = [
      'PENDIENTE',
      'ACEPTADA',
      'RECHAZADA',
      'RECIBIDA'
    ];


    let estadoNormalizado =
      null;


    if (
      estado != null &&
      String(estado).trim()
    ) {

      estadoNormalizado =
        String(estado)
          .trim()
          .toUpperCase();


      if (
        !estadosPermitidos.includes(
          estadoNormalizado
        )
      ) {

        const error =
          new Error(
            'El estado de donación indicado no es válido'
          );

        error.status = 400;

        throw error;

      }

    }


    return await donacionRepository
      .listarDonacionesPropias(
        idVoluntario,
        estadoNormalizado
      );

  };


// ======================================================
// OBTENER DETALLE DE UNA DONACIÓN PROPIA
// ======================================================

exports.obtenerDetalleDonacionPropia =
  async (
    idDonacion,
    idVoluntario
  ) => {

    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;


    if (
      !idDonacion ||
      !uuidRegex.test(
        idDonacion
      )
    ) {

      const error =
        new Error(
          'El identificador de la donación no es válido'
        );

      error.status = 400;

      throw error;

    }


    if (
      !idVoluntario ||
      !uuidRegex.test(
        idVoluntario
      )
    ) {

      const error =
        new Error(
          'No se pudo identificar al voluntario'
        );

      error.status = 400;

      throw error;

    }


    const donacion =
      await donacionRepository
        .obtenerDetalleDonacionPropia(
          idDonacion,
          idVoluntario
        );


    if (
      !donacion
    ) {

      const error =
        new Error(
          'Donación no encontrada'
        );

      error.status = 404;

      throw error;

    }


    return donacion;

  };

  // ======================================================
// LISTAR DONACIONES RECIBIDAS POR LA ORGANIZACIÓN
// ======================================================

exports.listarDonacionesRecibidas =
  async (
    idUsuarioOrganizacion,
    estado
  ) => {

    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;


    // ==================================================
    // VALIDAR ORGANIZACIÓN AUTENTICADA
    // ==================================================

    if (
      !idUsuarioOrganizacion ||
      !uuidRegex.test(
        idUsuarioOrganizacion
      )
    ) {

      const error =
        new Error(
          'No se pudo identificar a la organización'
        );

      error.status = 400;

      throw error;

    }


    // ==================================================
    // VALIDAR FILTRO DE ESTADO
    // ==================================================

    const estadosPermitidos = [
      'PENDIENTE',
      'ACEPTADA',
      'RECHAZADA',
      'RECIBIDA'
    ];


    let estadoNormalizado =
      null;


    if (
      estado != null &&
      String(estado).trim()
    ) {

      estadoNormalizado =
        String(estado)
          .trim()
          .toUpperCase();


      if (
        !estadosPermitidos.includes(
          estadoNormalizado
        )
      ) {

        const error =
          new Error(
            'El estado de donación indicado no es válido'
          );

        error.status = 400;

        throw error;

      }

    }


    // ==================================================
    // CONSULTAR DONACIONES DE LA ORGANIZACIÓN
    // ==================================================

    return await donacionRepository
      .listarDonacionesRecibidas(
        idUsuarioOrganizacion,
        estadoNormalizado
      );

  };

  // ======================================================
// OBTENER DETALLE DE DONACIÓN RECIBIDA POR ORGANIZACIÓN
// ======================================================

exports.obtenerDetalleDonacionRecibida =
  async (
    idDonacion,
    idUsuarioOrganizacion
  ) => {

    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;


    // ==================================================
    // VALIDAR DONACIÓN
    // ==================================================

    if (
      !idDonacion ||
      !uuidRegex.test(
        idDonacion
      )
    ) {

      const error =
        new Error(
          'El identificador de la donación no es válido'
        );

      error.status = 400;

      throw error;

    }


    // ==================================================
    // VALIDAR ORGANIZACIÓN AUTENTICADA
    // ==================================================

    if (
      !idUsuarioOrganizacion ||
      !uuidRegex.test(
        idUsuarioOrganizacion
      )
    ) {

      const error =
        new Error(
          'No se pudo identificar a la organización'
        );

      error.status = 400;

      throw error;

    }


    // ==================================================
    // CONSULTAR DETALLE
    // ==================================================

    const donacion =
      await donacionRepository
        .obtenerDetalleDonacionRecibida(
          idDonacion,
          idUsuarioOrganizacion
        );


    if (
      !donacion
    ) {

      const error =
        new Error(
          'Donación no encontrada'
        );

      error.status = 404;

      throw error;

    }


    return donacion;

  };

  // ======================================================
// ACEPTAR DONACIÓN
// ======================================================

exports.aceptarDonacion = async (
  idDonacion,
  idUsuarioOrganizacion,
  detalleCoordinacion,
  telefonoContacto
) => guardarCoordinacionDonacion(
  idDonacion,
  idUsuarioOrganizacion,
  detalleCoordinacion,
  telefonoContacto,
  'PENDIENTE',
  'Donación aceptada y coordinada por la organización'
);


// ======================================================
// RECHAZAR DONACIÓN
// ======================================================

exports.rechazarDonacion =
  async (
    idDonacion,
    idUsuarioOrganizacion,
    observacion = null
  ) => {

    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;


    if (
      !idDonacion ||
      !uuidRegex.test(
        idDonacion
      )
    ) {

      const error =
        new Error(
          'El identificador de la donación no es válido'
        );

      error.status = 400;

      throw error;

    }


    if (
      !idUsuarioOrganizacion ||
      !uuidRegex.test(
        idUsuarioOrganizacion
      )
    ) {

      const error =
        new Error(
          'No se pudo identificar a la organización'
        );

      error.status = 400;

      throw error;

    }


    // El rechazo debe comunicar al donante un motivo concreto.
    const observacionNormalizada = typeof observacion === 'string'
      ? observacion.trim()
      : '';

    if (!observacionNormalizada || observacionNormalizada.length > 500) {
      const error = new Error('Ingresá un motivo de rechazo de hasta 500 caracteres');
      error.status = 400;
      throw error;
    }


    return await donacionRepository
      .cambiarEstadoDonacionOrganizacion({

        idDonacion,

        idUsuarioOrganizacion,

        estadoActualEsperado:
          'PENDIENTE',

        nuevoEstado:
          'RECHAZADA',

        observacion:
          observacionNormalizada

      });

  };

 // ======================================================
// COORDINAR DONACIÓN
// ======================================================

async function guardarCoordinacionDonacion(
  idDonacion,
  idUsuarioOrganizacion,
  detalleCoordinacion,
  telefonoContacto,
  estadoActualEsperado,
  observacion
) {
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

  const rechazar = (mensaje) => {
    const error = new Error(mensaje);
    error.status = 400;
    throw error;
  };

  if (!idDonacion || !uuidRegex.test(idDonacion)) {
    rechazar('El identificador de la donación no es válido');
  }

  if (!idUsuarioOrganizacion || !uuidRegex.test(idUsuarioOrganizacion)) {
    rechazar('No se pudo identificar a la organización');
  }

  if (typeof detalleCoordinacion !== 'string' || !detalleCoordinacion.trim()) {
    rechazar('El detalle de coordinación es obligatorio');
  }

  const detalleNormalizado = detalleCoordinacion.trim();

  if (detalleNormalizado.length > 500) {
    rechazar('El detalle de coordinación no puede superar los 500 caracteres');
  }

  if (telefonoContacto == null ||
      (typeof telefonoContacto === 'string' && !telefonoContacto.trim())) {
    rechazar('El celular de contacto es obligatorio');
  }

  const telefonoNormalizado = normalizarTelefonoInternacional(telefonoContacto);

  if (!telefonoNormalizado || !esCelularArgentino(telefonoNormalizado)) {
    rechazar('Ingresá un celular argentino válido en formato internacional (+54 9 seguido de 10 dígitos)');
  }

  return donacionRepository.cambiarEstadoDonacionOrganizacion({
    idDonacion,
    idUsuarioOrganizacion,
    estadoActualEsperado,
    nuevoEstado: 'ACEPTADA',
    observacion,
    detalleCoordinacion: detalleNormalizado,
    telefonoContacto: telefonoNormalizado,
  });
}

// Editar la coordinación conserva el estado ACEPTADA.
exports.coordinarDonacion = async (
  idDonacion,
  idUsuarioOrganizacion,
  detalleCoordinacion,
  telefonoContacto
) => guardarCoordinacionDonacion(
  idDonacion,
  idUsuarioOrganizacion,
  detalleCoordinacion,
  telefonoContacto,
  'ACEPTADA',
  'Datos de coordinación actualizados por la organización'
);

// ======================================================
// MARCAR DONACIÓN COMO RECIBIDA
// ======================================================

exports.marcarDonacionRecibida =
  async (
    idDonacion,
    idUsuarioOrganizacion
  ) => {

    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;


    if (
      !idDonacion ||
      !uuidRegex.test(
        idDonacion
      )
    ) {

      const error =
        new Error(
          'El identificador de la donación no es válido'
        );

      error.status = 400;

      throw error;

    }


    if (
      !idUsuarioOrganizacion ||
      !uuidRegex.test(
        idUsuarioOrganizacion
      )
    ) {

      const error =
        new Error(
          'No se pudo identificar a la organización'
        );

      error.status = 400;

      throw error;

    }


    return await donacionRepository
      .cambiarEstadoDonacionOrganizacion({

        idDonacion,

        idUsuarioOrganizacion,

        estadoActualEsperado:
          'ACEPTADA',

        nuevoEstado:
          'RECIBIDA',

        observacion:
          'Donación recibida por la organización'

      });

  };

// ======================================================
// PERFIL DEL DONANTE DE UNA DONACIÓN RECIBIDA
// ======================================================

exports.obtenerPerfilDonante = async (
  idDonacion,
  idUsuarioOrganizacion
) => {
  const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

  if (
    !uuid.test(idDonacion || '') ||
    !uuid.test(idUsuarioOrganizacion || '')
  ) {
    const error = new Error('Identificador no válido');
    error.status = 400;
    error.codigo = 'IDENTIFICADOR_DONACION_INVALIDO';
    throw error;
  }

  // El repositorio verifica la propiedad en la misma consulta SQL.
  // No se consulta el perfil por un identificador de voluntario libre.
  const perfil = await donacionRepository.obtenerPerfilDonante(
    idDonacion,
    idUsuarioOrganizacion
  );

  if (!perfil) {
    // Una donación ajena y una inexistente reciben la misma respuesta.
    const error = new Error('Donación no encontrada');
    error.status = 404;
    error.codigo = 'DONANTE_NO_ENCONTRADO';
    throw error;
  }

  return perfil;
};
