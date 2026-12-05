const adminService =
  require('../services/adminService');


// ======================================================
// 1. LISTAR ORGANIZACIONES PENDIENTES
// ======================================================

exports.listarOrganizacionesPendientes =
  async (req, res) => {

    try {

      const organizaciones =
        await adminService
          .listarOrganizacionesPendientes();


      return res.status(200).json({
        organizaciones
      });

    }
    catch (error) {

      console.error(
        'ERROR AL LISTAR ORGANIZACIONES PENDIENTES:',
        error
      );


      return res.status(
        error.status || 500
      ).json({
        error:
          error.status
            ? error.message
            : 'No se pudieron obtener las organizaciones pendientes'
      });

    }

  };

  // ======================================================
// LISTAR TODAS LAS ORGANIZACIONES
// MEJORAS UI/UX - ACTIVIDAD 4.3
// ======================================================

exports.listarOrganizaciones = async (req, res) => {

  try {

    const organizaciones =

      await adminService.listarOrganizaciones();


    return res.status(200).json({

      organizaciones,

    });

  } catch (error) {

    console.error(

      'ERROR AL LISTAR ORGANIZACIONES:',

      error

    );


    return res.status(
      error.status || 500
    ).json({

      error:

        error.status

          ? error.message

          : 'No se pudieron obtener las organizaciones.',

    });

  }

};


// ======================================================
// 2. APROBAR ORGANIZACIÓN
// ======================================================

exports.aprobarOrganizacion =
  async (req, res) => {

    const {
      idOrganizacion
    } = req.params;


    try {

      const organizacion =
        await adminService
          .aprobarOrganizacion(
            idOrganizacion
          );


      return res.status(200).json({

        message:
          'Organización verificada correctamente',

        organizacion

      });

    }
    catch (error) {

      console.error(
        'ERROR AL APROBAR ORGANIZACIÓN:',
        error
      );


      return res.status(
        error.status || 500
      ).json({
        error:
          error.status
            ? error.message
            : 'No se pudo verificar la organización'
      });

    }

  };


// ======================================================
// RECHAZAR SOLICITUD DE ORGANIZACIÓN
// MEJORAS UI/UX - ACTIVIDADES 4.5 Y 4.6
// ======================================================

exports.rechazarOrganizacion =
  async (req, res) => {

    const {

      idOrganizacion,

    } = req.params;


    try {

      const resultado =

        await adminService
          .rechazarOrganizacion(
            idOrganizacion
          );


      return res.status(200).json({

        message:

          'Solicitud rechazada. El registro fue eliminado correctamente.',

        organizacion:
          resultado.organizacion,

        registro_eliminado:
          resultado.registro_eliminado,

        correo_liberado:
          resultado.correo_liberado,

        cuit_liberado:
          resultado.cuit_liberado,

      });

    }

    catch (error) {

      console.error(

        'ERROR AL RECHAZAR SOLICITUD:',

        error

      );


      return res.status(

        error.status || 500

      ).json({

        error:

          error.status

            ? error.message

            : 'No se pudo rechazar la solicitud de registro',

      });

    }

  };
// ======================================================
// 4. BLOQUEAR USUARIO
// ======================================================

exports.bloquearUsuario =
  async (req, res) => {

    const {
      idUsuario
    } = req.params;


    const {
      motivo
    } = req.body;


    try {

      const usuario =
        await adminService
          .bloquearUsuario(
            idUsuario,
            motivo
          );


      return res.status(200).json({

        message:
          'Usuario bloqueado correctamente',

        usuario

      });

    }
    catch (error) {

      console.error(
        'ERROR AL BLOQUEAR USUARIO:',
        error
      );


      return res.status(
        error.status || 500
      ).json({
        error:
          error.status
            ? error.message
            : 'No se pudo bloquear el usuario'
      });

    }

  };


// ======================================================
// 5. REHABILITAR USUARIO
// ======================================================

exports.rehabilitarUsuario =
  async (req, res) => {

    const {
      idUsuario
    } = req.params;


    try {

      const usuario =
        await adminService
          .rehabilitarUsuario(
            idUsuario
          );


      return res.status(200).json({

        message:
          'Usuario rehabilitado correctamente',

        usuario

      });

    }
    catch (error) {

      console.error(
        'ERROR AL REHABILITAR USUARIO:',
        error
      );


      return res.status(
        error.status || 500
      ).json({
        error:
          error.status
            ? error.message
            : 'No se pudo rehabilitar el usuario'
      });

    }

  };

  // ======================================================
// LISTAR USUARIOS
// ======================================================

exports.listarUsuarios =
  async (req, res) => {

    try {

      const usuarios =
        await adminService
          .listarUsuarios();


      return res.status(200).json({
        usuarios
      });

    }
    catch (error) {

      console.error(
        'ERROR AL LISTAR USUARIOS:',
        error
      );


      return res.status(500).json({
        error:
          'No se pudieron obtener los usuarios'
      });

    }

  };


// ======================================================
// LISTAR VOLUNTARIOS - ADMIN
// MEJORAS UI/UX - ACTIVIDAD 4.7
// ======================================================

exports.listarVoluntarios = async (req, res) => {

  try {

    const voluntarios =
      await adminService.listarVoluntarios();


    return res.status(200).json({

      voluntarios,

    });

  }

  catch (error) {

    console.error(

      'ERROR AL LISTAR VOLUNTARIOS:',

      error

    );


    return res.status(
      error.status || 500
    ).json({

      error:

        error.status

          ? error.message

          : 'No se pudieron obtener los voluntarios.',

    });

  }

};

// ======================================================
// OCULTAR PERFIL PÚBLICO
// ACTIVIDAD 3.6.4
// ======================================================

exports.ocultarPerfilPublico =
  async (
    req,
    res
  ) => {

    try {

      const {
        idPerfilPublico
      } = req.params


      const {
        motivo
      } = req.body


      const perfil =
        await adminService
          .ocultarPerfilPublico(
            idPerfilPublico,
            req.user.id,
            motivo
          )


      return res
        .status(200)
        .json({

          message:
            'Perfil ocultado correctamente',

          perfil

        })

    }
    catch (error) {

      console.error(
        'ERROR AL OCULTAR PERFIL:',
        error
      )


      return res
        .status(
          error.status ||
          500
        )
        .json({

          error:
            error.status
              ? error.message
              : 'No se pudo ocultar el perfil'

        })

    }

  }


// ======================================================
// REHABILITAR PERFIL PÚBLICO
// ACTIVIDAD 3.6.4
// ======================================================

exports.rehabilitarPerfilPublico =
  async (
    req,
    res
  ) => {

    try {

      const {
        idPerfilPublico
      } = req.params


      const perfil =
        await adminService
          .rehabilitarPerfilPublico(
            idPerfilPublico,
            req.user.id
          )


      return res
        .status(200)
        .json({

          message:
            'Perfil rehabilitado correctamente',

          perfil

        })

    }
    catch (error) {

      console.error(
        'ERROR AL REHABILITAR PERFIL:',
        error
      )


      return res
        .status(
          error.status ||
          500
        )
        .json({

          error:
            error.status
              ? error.message
              : 'No se pudo rehabilitar el perfil'

        })

    }

  }

// ======================================================
// LISTAR PERFILES PÚBLICOS PARA MODERACIÓN
// ACTIVIDAD 3.6.4
// ======================================================

exports.listarPerfilesPublicos =
  async (
    req,
    res
  ) => {

    try {

      const perfiles =
        await adminService
          .listarPerfilesPublicos(
            req.query.estado
          )


      return res
        .status(200)
        .json({

          perfiles

        })

    }
    catch (error) {

      console.error(
        'ERROR AL LISTAR PERFILES PÚBLICOS:',
        error
      )


      return res
        .status(
          error.status ||
          500
        )
        .json({

          error:
            error.status
              ? error.message
              : 'No se pudieron obtener los perfiles públicos'

        })

    }

  }