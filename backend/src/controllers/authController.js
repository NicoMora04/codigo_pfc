const pool = require('../config/db');
const legal = require('../services/legalService');
const bcrypt = require('bcrypt');

const sessionService =
    require('../services/sessionService');

    const {

    establecerCookieRefreshWeb,

    obtenerRefreshTokenWeb,

    obtenerRespuestaSesionWeb

} = require('../config/webSession');


const {

    aplicarEncabezadosSesion,

    responderErrorSesion

} = require('./sessionController');

const {

    SessionError

} = require('../utils/sessionError');
const passwordRecoveryService =
    require('../services/passwordRecoveryService');

    const {

    PASSWORD_POLICY_ERROR,

    validarPasswordNueva,

    validarPasswordLogin,

} = require('../utils/passwordPolicy');
const passwordRecoveryConfig =
    require('../config/passwordRecovery');

const passwordRecoveryMailer =
    require('../services/passwordRecoveryMailer');

const {

    normalizarTelefonoInternacional,

    normalizarTelefonoVoluntario,

    esCelularArgentino,

} = require('../utils/telefono');

// ======================================================
// ENCABEZADOS DE SEGURIDAD PARA RECUPERACION
// MEJORAS UI/UX - ACTIVIDAD 5.8
// ======================================================

function aplicarEncabezadosRecuperacion(res) {

    res.set({

        'Cache-Control': 'no-store',

        'Pragma': 'no-cache',

    });

}

// ======================================================
// 1. REGISTRO DE USUARIO (CU-001)
// ======================================================

exports.register = async (req, res) => {

const {
    email,
    password,
    rol,
    nombre,
    apellido,
    telefono,
    razon_social,
    cuit,
    descripcion,
    ubicacion,
    tipos_actividad,
    contacto_institucional_visible
} = req.body;

  let client;

  try {
    const documentosLegales = legal.obtenerDocumentos();
    const registrarAceptacion = legal.validarAceptacion(req.body.aceptacion_legal, documentosLegales);

    // ==================================================
    // 1. VALIDACIONES GENERALES
    // ==================================================

    if (!email || !password || !rol) {
      return res.status(400).json({
        error: 'Email, contraseña y rol son obligatorios'
      });
    }

if (!validarPasswordNueva(password)) {

    return res.status(400).json({

        error: PASSWORD_POLICY_ERROR,

    });

}

    if (!['VOLUNTARIO', 'ORGANIZACION'].includes(rol)) {
      return res.status(400).json({
        error: 'Rol no válido'
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
      error: 'El formato del email no es válido'
  })};



  let tiposActividadNormalizados = [];
  let telefonoInstitucionalNormalizado = null;
  let telefonoVoluntarioNormalizado = null;
  let contactoInstitucionalVisible = false;

    // ==================================================
    // 2. VALIDACIONES SEGÚN EL ROL
    // ==================================================

    if (rol === 'VOLUNTARIO') {

      if (!nombre || !apellido) {
        return res.status(400).json({
          error:
            'Nombre y apellido son obligatorios para voluntarios'
        });
      }

   // ======================================================
// VALIDAR TELEFONO OPCIONAL DEL VOLUNTARIO
// ======================================================

if (
    telefono != null &&
    typeof telefono !== 'string'
) {

    return res.status(400).json({

        error:
            'El teléfono debe enviarse como texto'

    });

}


if (
    typeof telefono === 'string' &&
    telefono.trim() !== ''
) {

    telefonoVoluntarioNormalizado =
        normalizarTelefonoVoluntario(
            telefono
        );


    if (!telefonoVoluntarioNormalizado) {

        return res.status(400).json({

            error:
                'Ingresá un número de teléfono válido'

        });

    }

}
    }

       


    if (rol === 'ORGANIZACION') {

      // ======================================================
// VALIDAR AUTORIZACIÓN DE CONTACTO INSTITUCIONAL
// MEJORAS UI/UX - ACTIVIDAD 5.4
// ======================================================

if (

    contacto_institucional_visible !== undefined &&

    typeof contacto_institucional_visible !== 'boolean'

) {

    return res.status(400).json({

        error:
            'La autorización de contacto institucional debe ser un valor booleano'

    });

}


contactoInstitucionalVisible =

    contacto_institucional_visible === true;

      if (!razon_social || !cuit) {
        return res.status(400).json({
          error:
            'Razón social y CUIT son obligatorios para organizaciones'
        });
      }

      if (!/^\d{11}$/.test(cuit)) {
        return res.status(400).json({
        error: 'El CUIT debe contener exactamente 11 dígitos'
      });
      }

      // ======================================================
// VALIDAR TELEFONO INSTITUCIONAL
// MEJORAS UI/UX - ACTIVIDAD 5.4
// ======================================================

if (

    typeof telefono !== 'string' ||

    telefono.trim().length === 0

) {

    return res.status(400).json({

        error:
            'El teléfono institucional es obligatorio'

    });

}


telefonoInstitucionalNormalizado =

    normalizarTelefonoInternacional(

        telefono

    );


if (
    !esCelularArgentino(
        telefonoInstitucionalNormalizado
    )
) {

    return res.status(400).json({

        error:
            'Ingresá un número de celular argentino válido en formato internacional (+54 9).'

    });

}

      if (!ubicacion) {
  return res.status(400).json({
    error:
      'La ubicación institucional es obligatoria para organizaciones'
  });}




    const {
      latitud,
      longitud,
      direccion,
      localidad,
      provincia
    } = ubicacion;


    if (
      typeof latitud !== 'number' ||
      !Number.isFinite(latitud) ||
      latitud < -90 ||
      latitud > 90
    ) {

      return res.status(400).json({
        error:
          'La latitud indicada no es válida'
      });

    }


    if (
      typeof longitud !== 'number' ||
      !Number.isFinite(longitud) ||
      longitud < -180 ||
      longitud > 180
    ) {

      return res.status(400).json({
        error:
          'La longitud indicada no es válida'
      });

    }


    if (
      localidad != null &&
      typeof localidad !== 'string'
    ) {

      return res.status(400).json({
        error:
          'La localidad indicada no es válida'
      });

    }


    if (
      provincia != null &&
      typeof provincia !== 'string'
    ) {

      return res.status(400).json({
        error:
          'La provincia indicada no es válida'
      });

    }


    if (
      direccion != null &&
      (
        typeof direccion !== 'string' ||
        direccion.trim().length === 0 ||
        direccion.trim().length > 255
      )
    ) {

      return res.status(400).json({
        error:
          'La dirección indicada no es válida'
      });

    }

    if (
  !Array.isArray(tipos_actividad) ||
  tipos_actividad.length === 0
) {

  return res.status(400).json({
    error:
      'La organización debe seleccionar al menos un tipo de actividad'
  });

}


 tiposActividadNormalizados =
    [
    ...new Set(
      tipos_actividad.map(
        (id) => Number(id)
      )
    )
  ];


if (
  tiposActividadNormalizados.some(
    (id) =>
      !Number.isInteger(id) ||
      id <= 0
  )
) {

  return res.status(400).json({
    error:
      'Uno o más tipos de actividad no son válidos'
  });

}

      if (
        descripcion &&
        descripcion.trim().length > 500
      ) {

        return res.status(400).json({
          error:
            'La descripción institucional no puede superar los 500 caracteres'
        });

}

    }


    // ==================================================
    // 3. OBTENER CONEXIÓN E INICIAR TRANSACCIÓN
    // ==================================================

    client = await pool.connect();

    await client.query('BEGIN');


    // ==================================================
    // 4. HASHEAR CONTRASEÑA
    // ==================================================

    const saltRounds = 10;

    const passwordHash = await bcrypt.hash(
      password,
      saltRounds
    );


    // ==================================================
    // 5. CREAR USUARIO
    // ==================================================

    const userRes = await client.query(
      `
      INSERT INTO usuario
        (
          email,
          password_hash,
          rol,
          estado_cuenta
        )
      VALUES
        ($1, $2, $3, 'ACTIVA')
      RETURNING
        id_usuario,
        email,
        rol,
        estado_cuenta
      `,
      [
        email,
        passwordHash,
        rol
      ]
    );


    const userId =
      userRes.rows[0].id_usuario;


    // ==================================================
    // 6. CREAR PERFIL SEGÚN EL ROL
    // ==================================================

    if (rol === 'VOLUNTARIO') {

      await client.query(
        `
        INSERT INTO perfil_voluntario
          (
            id_usuario,
            nombre,
            apellido,
            telefono
          )
        VALUES
          ($1, $2, $3,$4)
        `,
        [
          userId,
          nombre,
          apellido,
         telefonoVoluntarioNormalizado
        ]
      );

    }


    else if (rol === 'ORGANIZACION') {

        // ==================================================
        // 6.1 OBTENER O CREAR UBICACIÓN INSTITUCIONAL
        // ==================================================

        const {
          latitud,
          longitud,
          direccion,
          localidad,
          provincia
        } = ubicacion;


        // ======================================================
        // BUSCAR UBICACIÓN INSTITUCIONAL EXISTENTE
        // ACTIVIDAD 3.5.1
        // ======================================================

        const ubicacionExistente =
          await client.query(
            `
            SELECT
              id_ubicacion

            FROM ubicacion

            WHERE latitud = $1
              AND longitud = $2

              AND localidad
                IS NOT DISTINCT FROM $3

              AND provincia
                IS NOT DISTINCT FROM $4

              AND es_aproximada = FALSE

              AND LOWER(
                BTRIM(COALESCE(direccion, ''))
              ) = LOWER(
                BTRIM(COALESCE($5::text, ''))
              )

            LIMIT 1
            `,
            [
              latitud,
              longitud,
              localidad?.trim() || null,
              provincia?.trim() || null,
              direccion?.trim() || null
            ]
          );

        let idUbicacion;


          if (
            ubicacionExistente.rows.length > 0
          ) {

            // ==================================================
            // REUTILIZAR UBICACIÓN COINCIDENTE
            // ==================================================

            idUbicacion =
              ubicacionExistente.rows[0].id_ubicacion;

          }
          else {

          const nuevaUbicacion =
            await client.query(
              `
              INSERT INTO ubicacion
                (
                  latitud,
                  longitud,
                  direccion,
                  localidad,
                  provincia,
                  es_aproximada
                )
              VALUES
                ($1, $2, $3, $4, $5, FALSE)
              RETURNING
                id_ubicacion
              `,
              [
                latitud,
                longitud,
                direccion?.trim() || null,
                localidad?.trim() || null,
                provincia?.trim() || null
              ]
            );


          idUbicacion =
            nuevaUbicacion
              .rows[0]
              .id_ubicacion;

        }


        // ==================================================
        // 6.2 CREAR ORGANIZACIÓN
        // ==================================================
const organizacionResult =

    await client.query(

        `

        INSERT INTO organizacion

          (

            id_usuario,

            razon_social,

            cuit,

            descripcion,

            id_ubicacion,

            telefono,

            contacto_institucional_visible,

            estado_verificacion

          )

        VALUES

          (

            $1,

            $2,

            $3,

            $4,

            $5,

            $6,

            $7,

            'PENDIENTE'

          )

        RETURNING

          id_organizacion

        `,

        [

            userId,

            razon_social,

            cuit,

            descripcion?.trim() || null,

            idUbicacion,

            telefonoInstitucionalNormalizado,

            contactoInstitucionalVisible

        ]

    );
        const idOrganizacion =
          organizacionResult
            .rows[0]
            .id_organizacion;

        const tiposExistentes =
          await client.query(
            `
            SELECT
              id_tipo_actividad
            FROM tipo_actividad
            WHERE id_tipo_actividad =
              ANY($1::smallint[])
            `,
            [
              tiposActividadNormalizados
            ]
          );


        if (
          tiposExistentes.rows.length !==
          tiposActividadNormalizados.length
        ) {

          const error =
            new Error(
              'Uno o más tipos de actividad no existen'
            );

          error.status = 400;

          throw error;

        }


        await client.query(
          `
          INSERT INTO organizacion_tipo_actividad
            (
              id_organizacion,
              id_tipo_actividad
            )
          SELECT
            $1,
            UNNEST($2::smallint[])
          `,
          [
            idOrganizacion,
            tiposActividadNormalizados
          ]
        );

      }

    // ==================================================
    // 7. CONFIRMAR TRANSACCIÓN
    // ==================================================

    if (registrarAceptacion) await legal.guardarAceptacion(client, userId, documentosLegales);
    await client.query('COMMIT');


    return res.status(201).json({

      message:
        'Usuario registrado exitosamente',

      user:
        userRes.rows[0]

    });


  } catch (error) {

    if (client) {
      try {
        await client.query('ROLLBACK');
      } catch (rollbackError) {
        console.error(
          'ERROR AL HACER ROLLBACK:',
          rollbackError
        );
      }
    }


    console.error(
      'ERROR AL REGISTRAR USUARIO:',
      error
    );


    // Email o CUIT duplicado
    if (error.code === '23505') {
      return res.status(409).json({
        error:
          'Ya existe un registro con alguno de los datos ingresados'
      });
    }

    if (error.status) {

        return res.status(
          error.status
        ).json({
          error: error.message
        });

      }


    return res.status(500).json({
      error:
        'Error al registrar usuario'
    });


  } finally {

    if (client) {
      client.release();
    }

  }

};

// ======================================================
// 2. INICIO DE SESIÓN (CU-002)
// ======================================================

async function procesarLogin(
    req,
    res,
    clienteWeb = false
) {

  aplicarEncabezadosSesion(res);

const {

    email,

    password,

    dispositivo

} = req.body || {};
 if (

    typeof email !== 'string' ||

    email.trim().length === 0 ||

    !validarPasswordLogin(password)

) {

    return res.status(400).json({

        error: 'Email y contraseña son obligatorios',

    });

}


  try {

    // Buscar usuario por correo
    const userRes = await pool.query(
      `
      SELECT *
      FROM usuario
      WHERE email = $1
      `,
      [email]
    );


    // Usuario inexistente
    if (userRes.rows.length === 0) {

      return res.status(401).json({
        error: 'Credenciales inválidas'
      });

    }


    const user = userRes.rows[0];


    // Comparar contraseña ingresada
    // con contraseña encriptada
    const validPassword = await bcrypt.compare(
      password,
      user.password_hash
    );

   // ======================================================
// VALIDAR CREDENCIALES
// ======================================================

if (!validPassword) {

  return res.status(401).json({
    error: 'Credenciales inválidas'
  });

}


// ======================================================
// VERIFICAR ESTADO DE CUENTA
// MEJORAS UI/UX - ACTIVIDAD 4.8
// ======================================================

if (user.estado_cuenta === 'BLOQUEADA') {

  const motivo = user.motivo_bloqueo?.trim() || null;

  return res.status(403).json({

    codigo: 'CUENTA_BLOQUEADA',

    error: 'Tu cuenta fue bloqueada por la administración de la plataforma.',

    motivo_bloqueo: motivo,

  });

}


if (user.estado_cuenta !== 'ACTIVA') {

  return res.status(403).json({
    error: 'La cuenta no se encuentra activa'
  });

}

// ======================================================
// RESTRICCION DE ACCESO AL PORTAL WEB
// AUTH-W02.2
// ======================================================

if (

    clienteWeb &&

    user.rol !== 'ORGANIZACION'

) {

    return res.status(403).json({

        codigo:
            'ROL_WEB_NO_PERMITIDO',

        error:
            'El acceso web de gestión está disponible únicamente para organizaciones'

    });

}



// ======================================================
// NUEVO SISTEMA DE SESIONES
// AUTH-01 - MOVIL Y WEB
// ======================================================



    const resultado =
        await sessionService.crearSesionAutenticada({

            idUsuario:
                user.id_usuario,

            passwordHashAutenticado:
                user.password_hash,

            dispositivo:

                clienteWeb

                    ? `Web - ${req.get('User-Agent') || 'Navegador'}`

                    : dispositivo ||
                      req.get('User-Agent') ||
                      null

        });


    // ==================================================
    // RESPUESTA EXCLUSIVA PARA EL NAVEGADOR
    // ==================================================

    if (clienteWeb) {

        try {

            // Revocar la sesion web anterior, si existe.
            // No afecta otras sesiones del usuario.

            const refreshAnterior =
                obtenerRefreshTokenWeb(req);

            if (refreshAnterior) {

                await sessionService.cerrarSesion(
                    refreshAnterior
                );

            }


            establecerCookieRefreshWeb(

                res,

                resultado.refreshToken,

                resultado.sesion.expiraEn

            );

        }

        catch (error) {

            // Evitar dejar una sesion nueva activa
            // si no pudo entregarse correctamente.

            try {

                await sessionService.cerrarSesion(
                    resultado.refreshToken
                );

            }

            catch {

                console.error(
                    'No fue posible revocar la nueva sesion web'
                );

            }

            throw error;

        }


        return res.status(200).json({

            message:
                'Inicio de sesión exitoso',

            ...obtenerRespuestaSesionWeb(
                resultado
            )

        });

    }


    // ==================================================
    // RESPUESTA ORIGINAL PARA ANDROID
    // ==================================================

    return res.status(200).json({

        message:
            'Inicio de sesión exitoso',

        ...resultado

    });



} catch (error) {

    if (error instanceof SessionError) {

        return responderErrorSesion(

            res,

            error

        );

    }


    console.error(

        'ERROR AL INICIAR SESION:',

        error.code ||

        error.name ||

        'ERROR_DESCONOCIDO'

    );


    return res.status(500).json({

        error:
            'Error en el servidor al intentar loguearse'

    });

}

}


// ======================================================
// LOGIN MOVIL
// ======================================================

exports.login = (req, res) => {

    return procesarLogin(

        req,

        res,

        false

    );

};


// ======================================================
// LOGIN WEB
// AUTH-W02.2
// ======================================================

exports.loginWeb = (req, res) => {

    return procesarLogin(

        req,

        res,

        true

    );

};

// ======================================================
// 3. RECUPERAR CONTRASENA
// MEJORAS UI/UX - ACTIVIDAD 5.7
// ======================================================

exports.forgotPassword = async (req, res) => {

    aplicarEncabezadosRecuperacion(res);

    try {
        const resultado =
            await passwordRecoveryService.prepararSolicitud(

                req.body?.email,

                req.ip

            );


        // ==============================================
        // LIMITE GENERAL POR IP
        // ==============================================

        if (resultado.estado === 'LIMITE_IP') {

            return res.status(429).json({

                error:
                    'Demasiadas solicitudes. Intentá nuevamente más tarde.',

            });

        }


        // ==============================================
        // RESPUESTA GENERICA
        // ==============================================

      res.status(200).json({

    message:
        passwordRecoveryService.GENERIC_MESSAGE,

    vigencia_minutos:
        passwordRecoveryConfig.tokenMinutes,

});

        // ==============================================
        // ENVIO POSTERIOR A LA RESPUESTA HTTP
        //
        // El cliente no necesita esperar al SMTP.
        // No se revela si existe una cuenta.
        // ==============================================

        if (resultado.envio) {

            try {

                await passwordRecoveryMailer
                    .enviarCorreoRecuperacion(

                        resultado.envio

                    );

            }

            catch (errorEnvio) {

                console.error(

                    'ERROR SMTP EN RECUPERACION:',

                    errorEnvio.code || 'ERROR_ENVIO'

                );


                try {

                    await passwordRecoveryService
                        .invalidarPorErrorEnvio(

                            resultado.envio

                        );

                }

                catch (errorInvalidacion) {

                    console.error(

                        'ERROR AL INVALIDAR TOKEN DE RECUPERACION:',

                        errorInvalidacion.code ||
                            'ERROR_INVALIDACION'

                    );

                }

            }

        }

    }

    catch (error) {

        console.error(

            'ERROR EN RECUPERACION DE CONTRASENA:',

            error.code || 'ERROR_RECUPERACION'

        );


        if (res.headersSent) {

            return;

        }


        return res.status(

            error.status === 400
                ? 400
                : 503

        ).json({

            error:

                error.status === 400

                    ? error.message

                    : 'No se pudo procesar la solicitud de recuperación.',

        });

    }

};
// ======================================================
// 4. RESTABLECER CONTRASENA
// MEJORAS UI/UX - ACTIVIDADES 5.7 Y 5.8
// ======================================================

exports.resetPassword = async (req, res) => {

    aplicarEncabezadosRecuperacion(res);

    try {
        const resultado =
            await passwordRecoveryService
                .restablecerPassword(

                    req.body?.token,

                    req.body?.nuevaPassword

                );


        return res.status(200).json(resultado);

    }

    catch (error) {

        if (error.status === 400) {

            return res.status(400).json({

                error: error.message,

            });

        }


        console.error(

            'ERROR AL RESTABLECER CONTRASENA:',

            error.code || 'ERROR_RESTABLECIMIENTO'

        );


        return res.status(500).json({

            error:
                'No se pudo restablecer la contraseña.',

        });

    }

};

// ======================================================
// VALIDAR TOKEN DE RESTABLECIMIENTO
// MEJORAS UI/UX - ACTIVIDAD 5.8
// ======================================================

exports.validateResetToken = async (req, res) => {

    // Evitar almacenamiento de respuestas
    // relacionadas con enlaces de recuperacion.

    aplicarEncabezadosRecuperacion(res);


    try {

        const token = req.body?.token;


        const valido =

            await passwordRecoveryService

                .validarEnlaceRecuperacion(token);


        if (!valido) {

            return res.status(400).json({

                valido: false,

            });

        }


        return res.status(200).json({

            valido: true,

        });

    }

    catch (error) {

        // No registrar el token ni el cuerpo
        // de la solicitud.

        console.error(

            'ERROR AL VALIDAR ENLACE DE RECUPERACION:',

            error.code || 'ERROR_VALIDACION_TOKEN'

        );


        return res.status(500).json({

            error:

                'No se pudo verificar el enlace de recuperación.',

        });

    }

};

// ======================================================
// 8. OBTENER MI ORGANIZACIÓN
// ======================================================

    exports.obtenerMiOrganizacion = async (
      req,
      res
    ) => {

      try {

        const idUsuario =
          req.user.id;


        const resultado =
        await pool.query(
          `
          SELECT
            u.id_usuario,
            u.email,
            u.estado_cuenta,

            -- ============================================
            -- INFORMACIÓN INSTITUCIONAL
            -- ============================================

            o.id_organizacion,
            o.razon_social,
            o.cuit,
            o.descripcion AS descripcion_institucional,
            o.estado_verificacion,
            o.foto_perfil_url,
            o.portada_url,
            o.telefono,
            o.sitio_web_externo,

            -- ============================================
            -- UBICACIÓN INSTITUCIONAL
            -- ============================================

            CASE
              WHEN ub.id_ubicacion IS NOT NULL
              THEN json_build_object(
                'id_ubicacion', ub.id_ubicacion,
                'direccion', ub.direccion,
                'localidad', ub.localidad,
                'provincia', ub.provincia,
                'latitud', ub.latitud,
                'longitud', ub.longitud,
                'es_aproximada', ub.es_aproximada
              )
              ELSE NULL
            END AS ubicacion_institucional,

            -- ============================================
            -- TIPOS DE ACTIVIDAD
            -- ============================================

            COALESCE(
              (
                SELECT json_agg(
                  json_build_object(
                    'id_tipo_actividad',
                    ta.id_tipo_actividad,
                    'nombre',
                    ta.nombre
                  )
                  ORDER BY ta.nombre ASC
                )

                FROM organizacion_tipo_actividad ota

                INNER JOIN tipo_actividad ta
                  ON ta.id_tipo_actividad =
                    ota.id_tipo_actividad

                WHERE ota.id_organizacion =
                  o.id_organizacion
              ),
              '[]'::json
            ) AS tipos_actividad,

            -- ============================================
            -- PERFIL WEB
            -- ============================================

            p.slug,
            p.estado_publicacion

          FROM usuario u

          INNER JOIN organizacion o
            ON o.id_usuario =
              u.id_usuario

          LEFT JOIN ubicacion ub
            ON ub.id_ubicacion =
              o.id_ubicacion

          LEFT JOIN perfil_publico_organizacion p
            ON p.id_organizacion =
              o.id_organizacion

          WHERE u.id_usuario = $1
          `,
          [
            idUsuario
          ]
        );

        if (
          resultado.rows.length === 0
        ) {

          return res.status(404).json({
            error:
              'No se encontró la organización asociada al usuario'
          });

        }


        return res.json({
          organizacion:
            resultado.rows[0]
        });

      }
      catch (error) {

        console.error(
          'ERROR AL OBTENER ORGANIZACIÓN:',
          error
        );


        return res.status(500).json({
          error:
            'No se pudo obtener la información de la organización'
        });

      }

    };

    // ======================================================
// OBTENER MI PERFIL DE VOLUNTARIO
// ACTIVIDAD 3.2.1
// ======================================================

exports.obtenerMiVoluntario = async (
  req,
  res
) => {

  try {

    // ==================================================
    // 1. OBTENER USUARIO AUTENTICADO
    // ==================================================

    const idUsuario =
      req.user.id;


    // ==================================================
    // 2. CONSULTAR DATOS DEL VOLUNTARIO
    // ==================================================

    const resultado =
      await pool.query(
        `
       SELECT
  u.id_usuario,
  u.email,
  u.estado_cuenta,

  pv.nombre,
  pv.apellido,
  pv.telefono,
  pv.foto_perfil_url

        FROM usuario u

        INNER JOIN perfil_voluntario pv
          ON pv.id_usuario = u.id_usuario

        WHERE u.id_usuario = $1;
        `,
        [idUsuario]
      );


    // ==================================================
    // 3. VERIFICAR EXISTENCIA
    // ==================================================

    if (
      resultado.rows.length === 0
    ) {

      return res.status(404).json({
        mensaje:
          'No se encontró el perfil del voluntario'
      });

    }


    // ==================================================
    // 4. DEVOLVER PERFIL
    // ==================================================

    return res.status(200).json({

      voluntario:
        resultado.rows[0]

    });

  }
  catch (error) {

    console.error(
      'Error al obtener perfil del voluntario:',
      error
    );

    return res.status(500).json({
      mensaje:
        'No se pudo obtener la información del voluntario'
    });

  }

};
