const adminRepository =
  require('../repositories/adminRepository');


// ======================================================
// LISTAR ORGANIZACIONES PENDIENTES
// ======================================================

exports.listarOrganizacionesPendientes = async () => {

  return await adminRepository
    .listarOrganizacionesPendientes();

};

// ======================================================
// LISTAR TODAS LAS ORGANIZACIONES
// MEJORAS UI/UX - ACTIVIDAD 4.3
// ======================================================

exports.listarOrganizaciones = async () => {

  const organizaciones =

    await adminRepository
      .listarOrganizaciones();


  return organizaciones.map(organizacion => {

    return {

      ...organizacion,


      // ==============================================
      // NOMBRE PARA LA TARJETA ADMINISTRATIVA
      // ==============================================

      nombre_visible:
        organizacion.razon_social,


      nombre_perfil_publico:
        organizacion.nombre_visible || null,


      // ==============================================
      // CATEGORÍAS
      // ==============================================

      tipos_actividad:

        Array.isArray(
          organizacion.tipos_actividad
        )

          ? organizacion.tipos_actividad

          : [],


      // ==============================================
      // UBICACIÓN PARA LA TARJETA
      // ==============================================

      ubicacion_aproximada: {

        localidad:
          organizacion.localidad,

        provincia:
          organizacion.provincia,

      },


      // ==============================================
      // LOGO
      // ==============================================

      logo:

        organizacion.logo_url

          ? {

              url:
                organizacion.logo_url,

              texto_alternativo:
                organizacion.logo_texto_alternativo,

            }

          : null,


      // ==============================================
      // PORTADA
      // ==============================================

      portada:

        organizacion.portada_url

          ? {

              url:
                organizacion.portada_url,

              texto_alternativo:
                organizacion.portada_texto_alternativo,

            }

          : null,


      // ==============================================
      // PERFIL PÚBLICO
      // ==============================================

      tiene_perfil_publico:

        organizacion.id_perfil_publico != null,


      perfil_publicado:

        organizacion.estado_publicacion ===
          'PUBLICADO',


      perfil_oculto:

        organizacion.estado_publicacion ===
          'OCULTO',

    };

  });

};


// ======================================================
// APROBAR ORGANIZACIÓN
// ======================================================

exports.aprobarOrganizacion =
  async (idOrganizacion) => {

    const organizacion =
      await adminRepository
        .aprobarOrganizacion(
          idOrganizacion
        );

    if (!organizacion) {

      const error = new Error(
        'Organización no encontrada o ya procesada'
      );

      error.status = 404;

      throw error;

    }

    return organizacion;

  };


// ======================================================
// RECHAZAR SOLICITUD DE ORGANIZACIÓN
// MEJORAS UI/UX - ACTIVIDADES 4.5 Y 4.6
// ======================================================

exports.rechazarOrganizacion =
  async (idOrganizacion) => {

    // ==================================================
    // 1. VALIDAR IDENTIFICADOR
    // ==================================================

    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;


    if (

      typeof idOrganizacion !== 'string' ||

      !uuidRegex.test(idOrganizacion)

    ) {

      const error = new Error(

        'El identificador de la organización no es válido'

      );

      error.status = 400;

      throw error;

    }


    // ==================================================
    // 2. EJECUTAR RECHAZO DEFINITIVO
    // ==================================================

    const resultado =

      await adminRepository
        .rechazarOrganizacion(
          idOrganizacion
        );


    // ==================================================
    // 3. ORGANIZACIÓN INEXISTENTE
    // ==================================================

    if (resultado.resultado === 'NO_EXISTE') {

      const error = new Error(

        'La organización no existe'

      );

      error.status = 404;

      throw error;

    }


    // ==================================================
    // 4. ESTADO NO PERMITIDO
    // ==================================================

    if (

      resultado.resultado ===
      'ESTADO_NO_PERMITIDO'

    ) {

      const error = new Error(

        'Solo se pueden rechazar organizaciones pendientes de verificación'

      );

      error.status = 409;

      throw error;

    }


    // ==================================================
    // 5. REFERENCIAS EXISTENTES
    // ==================================================

    if (

      resultado.resultado ===
      'TIENE_REFERENCIAS'

    ) {

      const error = new Error(

        'La organización posee información asociada y su registro no puede eliminarse'

      );

      error.status = 409;

      throw error;

    }


    // ==================================================
    // 6. VALIDAR RESULTADO DE LA OPERACIÓN
    // ==================================================

   if (resultado.resultado !== 'ELIMINADA') {
      throw new Error(

        'Resultado inesperado al rechazar la solicitud'

      );

    }


    // ==================================================
    // 7. CONFIRMAR RECHAZO DEFINITIVO
    // ==================================================

    return {

      organizacion:
        resultado.organizacion,

      registro_eliminado: true,

      correo_liberado: true,

      cuit_liberado: true,

    };

  };
// ======================================================
// BLOQUEAR USUARIO
// ======================================================

exports.bloquearUsuario =
  async (
    idUsuario,
    motivo
  ) => {

    if (
  typeof motivo !== 'string' ||
  motivo.trim() === ''
) {

      const error = new Error(
        'El motivo del bloqueo es obligatorio'
      );

      error.status = 400;

      throw error;

    }


    const usuario =
      await adminRepository
        .bloquearUsuario(
          idUsuario,
          motivo.trim()
        );


    if (!usuario) {

     const error = new Error(
  'No se encontró una cuenta activa que pueda ser bloqueada'
);

      error.status = 404;

      throw error;

    }


    return usuario;

  };


// ======================================================
// REHABILITAR USUARIO
// ======================================================

exports.rehabilitarUsuario =
  async (idUsuario) => {

    const usuario =
      await adminRepository
        .rehabilitarUsuario(
          idUsuario
        );


    if (!usuario) {

    const error = new Error(
  'No se encontró una cuenta bloqueada que pueda ser rehabilitada'
);
      error.status = 404;

      throw error;

    }


    return usuario;

  };

  // ======================================================
// LISTAR USUARIOS
// ======================================================

exports.listarUsuarios = async () => {

  return await adminRepository
    .listarUsuarios();

};

// ======================================================
// LISTAR VOLUNTARIOS - ADMIN
// MEJORAS UI/UX - ACTIVIDAD 4.7
// ======================================================

exports.listarVoluntarios = async () => {

  const voluntarios =
    await adminRepository.listarVoluntarios();


  return voluntarios.map(voluntario => {

    const nombre =
      voluntario.nombre?.trim() || '';

    const apellido =
      voluntario.apellido?.trim() || '';

    const telefono =
      voluntario.telefono?.trim() || null;


    // ==================================================
    // IDENTIDAD
    // ==================================================

    const nombreCompleto =

      [nombre, apellido]

        .filter(Boolean)

        .join(' ');


    const iniciales =

      [
        nombre.charAt(0),
        apellido.charAt(0),
      ]

        .join('')

        .toUpperCase();


    // ==================================================
    // RESPUESTA ADMINISTRATIVA
    // ==================================================

    return {

      // Información de cuenta.

      id_usuario:
        voluntario.id_usuario,

      email:
        voluntario.email,

      rol:
        voluntario.rol,

      estado_cuenta:
        voluntario.estado_cuenta,

      motivo_bloqueo:
        voluntario.estado_cuenta === 'BLOQUEADA'

          ? voluntario.motivo_bloqueo

          : null,

      creado_en:
        voluntario.creado_en,

      actualizado_en:
        voluntario.actualizado_en,


      // Información personal.

      nombre,

      apellido,

      nombre_completo:
        nombreCompleto,

      iniciales:
        iniciales || null,

      telefono,


      // ================================================
      // INDICADORES DE PARTICIPACIÓN
      // ================================================

      participacion: {

        total_inscripciones:
          Number(
            voluntario.total_inscripciones ?? 0
          ),

        inscripciones_pendientes:
          Number(
            voluntario.inscripciones_pendientes ?? 0
          ),

        inscripciones_aceptadas:
          Number(
            voluntario.inscripciones_aceptadas ?? 0
          ),

        participaciones_completadas:
          Number(
            voluntario.participaciones_completadas ?? 0
          ),

        otras_inscripciones:
          Number(
            voluntario.otras_inscripciones ?? 0
          ),

      },


      // ================================================
      // INDICADORES DE DONACIONES
      // ================================================

      donaciones: {

        total:
          Number(
            voluntario.total_donaciones ?? 0
          ),

        recibidas:
          Number(
            voluntario.donaciones_recibidas ?? 0
          ),

      },


      // ================================================
      // REPUTACIÓN
      // ================================================

      reputacion: {

        promedio:

          voluntario.reputacion_promedio == null

            ? null

            : Number(
                voluntario.reputacion_promedio
              ),

        cantidad:
          Number(
            voluntario.reputacion_cantidad ?? 0
          ),

      },

    };

  });

};
// ======================================================
// OCULTAR PERFIL PÚBLICO
// ACTIVIDAD 3.6.4
// ======================================================

exports.ocultarPerfilPublico =
  async (
    idPerfilPublico,
    idAdmin,
    motivo
  ) => {

    const motivoLimpio =
  typeof motivo === 'string'
    ? motivo.trim()
    : '';


    if (!motivoLimpio) {

      const error =
        new Error(
          'El motivo de ocultamiento es obligatorio'
        )

      error.status = 400

      throw error

    }


    const resultado =
      await adminRepository
        .ocultarPerfilPublico(
          idPerfilPublico,
          idAdmin,
          motivoLimpio
        )


    if (!resultado) {

      const error =
        new Error(
          'Perfil público no encontrado'
        )

      error.status = 404

      throw error

    }


    if (
      resultado.estadoInvalido
    ) {

      const error =
        new Error(
          `No se puede ocultar un perfil en estado ${resultado.estadoActual}`
        )

      error.status = 409

      throw error

    }


    return resultado.perfil

  }


// ======================================================
// REHABILITAR PERFIL PÚBLICO
// ACTIVIDAD 3.6.4
// ======================================================

exports.rehabilitarPerfilPublico =
  async (
    idPerfilPublico,
    idAdmin
  ) => {

    const resultado =
      await adminRepository
        .rehabilitarPerfilPublico(
          idPerfilPublico,
          idAdmin
        )


    if (!resultado) {

      const error =
        new Error(
          'Perfil público no encontrado'
        )

      error.status = 404

      throw error

    }


    if (
      resultado.estadoInvalido
    ) {

      const error =
        new Error(
          `Solo puede rehabilitarse un perfil oculto. Estado actual: ${resultado.estadoActual}`
        )

      error.status = 409

      throw error

    }


    if (
      resultado.estadoAnteriorInvalido
    ) {

      const error =
        new Error(
          'El perfil no posee un estado anterior válido para rehabilitar'
        )

      error.status = 409

      throw error

    }


    return resultado.perfil

  }

// ======================================================
// LISTAR PERFILES PÚBLICOS PARA MODERACIÓN
// ACTIVIDAD 3.6.4
// ======================================================

exports.listarPerfilesPublicos =
  async (
    estado
  ) => {

    let estadoNormalizado =
      null


    if (
      estado !== undefined &&
      estado !== null &&
      String(estado).trim() !== ''
    ) {

      estadoNormalizado =
        String(
          estado
        )
          .trim()
          .toUpperCase()


      if (
        ![
          'PUBLICADO',
          'OCULTO'
        ].includes(
          estadoNormalizado
        )
      ) {

        const error =
          new Error(
            'El estado debe ser PUBLICADO u OCULTO'
          )

        error.status = 400

        throw error

      }

    }


    return await adminRepository
      .listarPerfilesPublicos(
        estadoNormalizado
      )

  }