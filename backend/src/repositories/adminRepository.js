const pool = require('../config/db');
const sessionRepository =
    require('./sessionRepository');




// ======================================================
// LISTAR TODAS LAS ORGANIZACIONES - ADMIN
// MEJORAS UI/UX - ACTIVIDAD 4.3
// ======================================================

exports.listarOrganizaciones = async () => {

  const result = await pool.query(
    `
    SELECT

      -- ================================================
      -- INFORMACIÓN INSTITUCIONAL
      -- ================================================

      o.id_organizacion,

      o.id_usuario,

      o.razon_social,

      o.cuit,
      o.telefono,

      o.descripcion,

      o.estado_verificacion,


      o.creado_en,

      o.actualizado_en,


      -- ================================================
      -- INFORMACIÓN DE CUENTA
      -- ================================================

      u.email,

      u.estado_cuenta,

      u.motivo_bloqueo,


      -- ================================================
      -- UBICACIÓN
      -- ================================================

      ub.direccion,

      ub.localidad,

      ub.provincia,

      ub.es_aproximada,


      -- ================================================
      -- PERFIL PÚBLICO
      -- ================================================

      p.id_perfil_publico,

      p.nombre_visible,

      p.slug,

      p.estado_publicacion,

      p.estado_publicacion_anterior,

      p.publicado_en,

      p.ocultado_en,

      p.motivo_ocultamiento,


      -- ================================================
      -- TIPOS DE ACTIVIDAD
      -- ================================================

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


-- ================================================
-- IDENTIDAD VISUAL INSTITUCIONAL
-- ================================================

o.foto_perfil_url,

o.foto_perfil_url AS logo_url,

NULL::text AS logo_texto_alternativo,

o.portada_url,

NULL::text AS portada_texto_alternativo


    FROM organizacion o


    INNER JOIN usuario u

      ON u.id_usuario =
        o.id_usuario


    LEFT JOIN ubicacion ub

      ON ub.id_ubicacion =
        o.id_ubicacion


    -- ================================================
    -- PERFIL PÚBLICO
    -- ================================================

    LEFT JOIN LATERAL (

      SELECT

        pp.id_perfil_publico,

        pp.nombre_visible,

        pp.slug,

        pp.estado_publicacion,

        pp.estado_publicacion_anterior,

        pp.publicado_en,

        pp.ocultado_en,

        pp.motivo_ocultamiento

      FROM perfil_publico_organizacion pp

      WHERE pp.id_organizacion =
        o.id_organizacion

      ORDER BY
        pp.publicado_en DESC NULLS LAST,
        pp.id_perfil_publico

      LIMIT 1

    ) p ON TRUE



    -- ================================================
    -- ORDENAMIENTO
    -- ================================================

    ORDER BY

  CASE

    WHEN o.estado_verificacion = 'PENDIENTE'
      THEN 1

    WHEN o.estado_verificacion = 'VERIFICADA'
      THEN 2

    ELSE 3

  END,

  o.creado_en ASC

    `
  );


  return result.rows;

};
// ======================================================
// APROBAR ORGANIZACIÓN
// ======================================================

exports.aprobarOrganizacion = async (idOrganizacion) => {

  const result = await pool.query(
    `
    UPDATE organizacion
    SET
      estado_verificacion = 'VERIFICADA',
      actualizado_en = CURRENT_TIMESTAMP
    WHERE id_organizacion = $1
      AND estado_verificacion = 'PENDIENTE'
    RETURNING
      id_organizacion,
      razon_social,
      cuit,
      estado_verificacion
    `,
    [idOrganizacion]
  );

  return result.rows[0];

};


// ======================================================
// BLOQUEAR USUARIO
// MEJORAS UI/UX - ACTIVIDADES 4.8 Y 5.10
// ======================================================

exports.bloquearUsuario =
    async (
        idUsuario,
        motivo
    ) => {

        return sessionRepository.ejecutarTransaccion(

            async client => {

                // ======================================
                // 1. BLOQUEAR CUENTA DEL USUARIO
                // ======================================

                const result = await client.query(

                    `
                    UPDATE usuario

                    SET

                        estado_cuenta = 'BLOQUEADA',

                        motivo_bloqueo = $2,

                        actualizado_en = CURRENT_TIMESTAMP

                    WHERE id_usuario = $1

                    AND estado_cuenta = 'ACTIVA'

                    AND rol IN (
                        'VOLUNTARIO',
                        'ORGANIZACION'
                    )

                    RETURNING

                        id_usuario,

                        email,

                        rol,

                        estado_cuenta,

                        motivo_bloqueo
                    `,

                    [

                        idUsuario,

                        motivo

                    ]

                );


                // ======================================
                // 2. VERIFICAR RESULTADO DEL BLOQUEO
                // ======================================

                const usuarioBloqueado =
                    result.rows[0];


                if (!usuarioBloqueado) {

                    return undefined;

                }


                // ======================================
                // 3. REVOCAR TODAS LAS SESIONES
                // ======================================

                await sessionRepository
                    .revocarSesionesUsuario(

                        client,

                        {

                            idUsuario:
                                usuarioBloqueado.id_usuario,

                            motivo:
                                'CUENTA_BLOQUEADA'

                        }

                    );


                // ======================================
                // 4. DEVOLVER USUARIO BLOQUEADO
                // ======================================

                return usuarioBloqueado;

            }

        );

    };
// ======================================================
// REHABILITAR USUARIO
// ======================================================

exports.rehabilitarUsuario = async (idUsuario) => {

  const result = await pool.query(
    `
    UPDATE usuario
    SET
      estado_cuenta = 'ACTIVA',
      motivo_bloqueo = NULL,
      actualizado_en = CURRENT_TIMESTAMP
   WHERE id_usuario = $1
  AND estado_cuenta = 'BLOQUEADA'
  AND rol IN ('VOLUNTARIO', 'ORGANIZACION')
    RETURNING
      id_usuario,
      email,
      rol,
      estado_cuenta,
      motivo_bloqueo
    `,
    [idUsuario]
  );

  return result.rows[0];

};

// ======================================================
// LISTAR VOLUNTARIOS - ADMIN
// MEJORAS UI/UX - ACTIVIDAD 4.7
// ======================================================

exports.listarVoluntarios = async () => {

  const result = await pool.query(
    `
    SELECT

      -- ================================================
      -- INFORMACIÓN DE CUENTA
      -- ================================================

      u.id_usuario,
      u.email,
      u.rol,
      u.estado_cuenta,
      u.motivo_bloqueo,
      u.creado_en,
      u.actualizado_en,


      -- ================================================
      -- INFORMACIÓN PERSONAL
      -- ================================================

      pv.nombre,
      pv.apellido,
      pv.telefono,
      pv.foto_perfil_url,


      -- ================================================
      -- PARTICIPACIÓN
      -- ================================================

      COALESCE(
        participacion.total_inscripciones,
        0
      ) AS total_inscripciones,

      COALESCE(
        participacion.inscripciones_pendientes,
        0
      ) AS inscripciones_pendientes,

      COALESCE(
        participacion.inscripciones_aceptadas,
        0
      ) AS inscripciones_aceptadas,

      COALESCE(
        participacion.participaciones_completadas,
        0
      ) AS participaciones_completadas,

      COALESCE(
        participacion.otras_inscripciones,
        0
      ) AS otras_inscripciones,


      -- ================================================
      -- DONACIONES
      -- ================================================

      COALESCE(
        donaciones.total_donaciones,
        0
      ) AS total_donaciones,

      COALESCE(
        donaciones.donaciones_recibidas,
        0
      ) AS donaciones_recibidas,


      -- ================================================
      -- REPUTACIÓN
      -- ================================================

      reputacion.promedio
        AS reputacion_promedio,

      COALESCE(
        reputacion.cantidad,
        0
      ) AS reputacion_cantidad


    FROM usuario u


    INNER JOIN perfil_voluntario pv

      ON pv.id_usuario =
        u.id_usuario


    -- ================================================
    -- INDICADORES DE INSCRIPCIONES
    -- ================================================

    LEFT JOIN LATERAL (

      SELECT

        COUNT(*)::integer
          AS total_inscripciones,

        COUNT(*) FILTER (
          WHERE i.estado = 'PENDIENTE'
        )::integer
          AS inscripciones_pendientes,

        COUNT(*) FILTER (
          WHERE i.estado = 'ACEPTADA'
        )::integer
          AS inscripciones_aceptadas,

        COUNT(*) FILTER (
          WHERE i.estado = 'COMPLETADA'
        )::integer
          AS participaciones_completadas,

        COUNT(*) FILTER (
          WHERE i.estado NOT IN (
            'PENDIENTE',
            'ACEPTADA',
            'COMPLETADA'
          )
        )::integer
          AS otras_inscripciones

      FROM inscripcion i

      WHERE i.id_voluntario =
        u.id_usuario

    ) participacion ON TRUE


    -- ================================================
    -- INDICADORES DE DONACIONES
    -- ================================================

    LEFT JOIN LATERAL (

      SELECT

        COUNT(*)::integer
          AS total_donaciones,

        COUNT(*) FILTER (
          WHERE d.estado = 'RECIBIDA'
        )::integer
          AS donaciones_recibidas

      FROM donacion d

      WHERE d.id_voluntario =
        u.id_usuario

    ) donaciones ON TRUE


    -- ================================================
    -- REPUTACIÓN DEL VOLUNTARIO
    -- ================================================

    LEFT JOIN LATERAL (

      SELECT

        ROUND(
          AVG(c.puntuacion)::numeric,
          1
        ) AS promedio,

        COUNT(*)::integer
          AS cantidad

      FROM calificacion c

      INNER JOIN inscripcion i

        ON i.id_inscripcion =
          c.id_inscripcion

      WHERE i.id_voluntario =
        u.id_usuario

        AND c.autor_rol =
          'ORGANIZACION'

        AND i.estado =
          'COMPLETADA'

    ) reputacion ON TRUE


    -- ================================================
    -- EXCLUIR OTROS ROLES
    -- ================================================

    WHERE u.rol = 'VOLUNTARIO'


    -- ================================================
    -- ORDENAMIENTO
    -- ================================================

    ORDER BY

      LOWER(pv.apellido) ASC,

      LOWER(pv.nombre) ASC,

      u.id_usuario ASC

    `
  );

  return result.rows;

};
// ======================================================
// RECHAZAR SOLICITUD DE REGISTRO
// ELIMINACIÓN TRANSACCIONAL
// MEJORAS UI/UX - ACTIVIDADES 4.5 Y 4.6
// ======================================================

exports.rechazarOrganizacion =
  async (idOrganizacion) => {

    const client =
      await pool.connect();

    try {

      await client.query('BEGIN');


      // --------------------------------------------------
      // 1. BLOQUEAR Y OBTENER ORGANIZACIÓN
      // --------------------------------------------------

      const organizacionResult =
        await client.query(
          `
          SELECT
            o.id_organizacion,
            o.id_usuario,
            o.razon_social,
            o.cuit,
            o.estado_verificacion,
            u.email

          FROM organizacion o

          INNER JOIN usuario u
            ON u.id_usuario = o.id_usuario

          WHERE o.id_organizacion = $1

          FOR UPDATE
          `,
          [idOrganizacion]
        );


      if (
        organizacionResult.rows.length === 0
      ) {

        await client.query('ROLLBACK');

        return {
          resultado: 'NO_EXISTE'
        };

      }


      const organizacion =
        organizacionResult.rows[0];


      // --------------------------------------------------
      // 2. VALIDAR ESTADO
      // --------------------------------------------------

if (
  organizacion.estado_verificacion !== 'PENDIENTE'
) {

        await client.query('ROLLBACK');

        return {
          resultado:
            'ESTADO_NO_PERMITIDO',

          organizacion
        };

      }


      // --------------------------------------------------
      // 3. COMPROBACIONES DEFENSIVAS
      // --------------------------------------------------

      const referenciasResult =
        await client.query(
          `
          SELECT

            EXISTS (
              SELECT 1
              FROM oportunidad
              WHERE id_organizacion = $1
            ) AS tiene_oportunidades,

            EXISTS (
              SELECT 1
              FROM donacion
              WHERE id_organizacion = $1
            ) AS tiene_donaciones,

            EXISTS (
              SELECT 1
              FROM perfil_publico_organizacion
              WHERE id_organizacion = $1
            ) AS tiene_perfil_publico
          `,
          [idOrganizacion]
        );


      const referencias =
        referenciasResult.rows[0];


      if (
        referencias.tiene_oportunidades ||
        referencias.tiene_donaciones ||
        referencias.tiene_perfil_publico
      ) {

        await client.query('ROLLBACK');

        return {
          resultado:
            'TIENE_REFERENCIAS'
        };

      }


      // --------------------------------------------------
      // 4. ELIMINAR RELACIONES DEL REGISTRO
      // --------------------------------------------------

      await client.query(
        `
        DELETE FROM organizacion_tipo_actividad
        WHERE id_organizacion = $1
        `,
        [idOrganizacion]
      );


      // --------------------------------------------------
      // 5. ELIMINAR ORGANIZACIÓN
      // --------------------------------------------------

      await client.query(
        `
        DELETE FROM organizacion
        WHERE id_organizacion = $1
        `,
        [idOrganizacion]
      );


      // --------------------------------------------------
      // 6. ELIMINAR TOKENS DE RECUPERACIÓN
      // --------------------------------------------------

      await client.query(
        `
        DELETE FROM token_recuperacion_contrasena
        WHERE id_usuario = $1
        `,
        [organizacion.id_usuario]
      );


      // --------------------------------------------------
      // 7. ELIMINAR USUARIO
      // --------------------------------------------------

      await client.query(
        `
        DELETE FROM usuario
        WHERE id_usuario = $1
        `,
        [organizacion.id_usuario]
      );


      await client.query('COMMIT');


     return {
  resultado: 'ELIMINADA',
  organizacion
};

    }
    catch (error) {

      await client.query('ROLLBACK');

      throw error;

    }
    finally {

      client.release();

    }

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

    const client =
      await pool.connect()


    try {

      await client.query(
        'BEGIN'
      )


      // Bloqueamos el registro para evitar
      // modificaciones concurrentes.
      const perfilResult =
        await client.query(
          `
          SELECT
            id_perfil_publico,
            id_organizacion,
            slug,
            estado_publicacion

          FROM perfil_publico_organizacion

          WHERE id_perfil_publico = $1

          FOR UPDATE
          `,
          [
            idPerfilPublico
          ]
        )


      if (
        perfilResult.rows.length === 0
      ) {

        await client.query(
          'ROLLBACK'
        )

        return null
      }


      const perfil =
        perfilResult.rows[0]


      if (
        ![
          'PUBLICADO',
          'NO_PUBLICADO'
        ].includes(
          perfil.estado_publicacion
        )
      ) {

        await client.query(
          'ROLLBACK'
        )

        return {
          estadoInvalido: true,
          estadoActual:
            perfil.estado_publicacion
        }
      }


      const estadoAnterior =
        perfil.estado_publicacion


      const actualizadoResult =
        await client.query(
          `
          UPDATE perfil_publico_organizacion

          SET
            estado_publicacion =
              'OCULTO',

            estado_publicacion_anterior =
              $2,

            ocultado_por =
              $3,

            ocultado_en =
              NOW(),

            motivo_ocultamiento =
              $4,

            actualizado_en =
              NOW()

          WHERE id_perfil_publico =
            $1

          RETURNING
            id_perfil_publico,
            id_organizacion,
            slug,
            estado_publicacion,
            estado_publicacion_anterior,
            ocultado_por,
            ocultado_en,
            motivo_ocultamiento,
            actualizado_en
          `,
          [
            idPerfilPublico,
            estadoAnterior,
            idAdmin,
            motivo
          ]
        )


      await client.query(
        `
        INSERT INTO historial_moderacion_perfil (
          id_perfil_publico,
          accion,
          estado_anterior,
          estado_nuevo,
          id_admin,
          motivo
        )

        VALUES (
          $1,
          'OCULTAR',
          $2,
          'OCULTO',
          $3,
          $4
        )
        `,
        [
          idPerfilPublico,
          estadoAnterior,
          idAdmin,
          motivo
        ]
      )


      await client.query(
        'COMMIT'
      )


      return {
        perfil:
          actualizadoResult.rows[0]
      }

    }
    catch (error) {

      await client.query(
        'ROLLBACK'
      )

      throw error

    }
    finally {

      client.release()

    }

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

    const client =
      await pool.connect()


    try {

      await client.query(
        'BEGIN'
      )


      const perfilResult =
        await client.query(
          `
          SELECT
            id_perfil_publico,
            id_organizacion,
            slug,
            estado_publicacion,
            estado_publicacion_anterior

          FROM perfil_publico_organizacion

          WHERE id_perfil_publico = $1

          FOR UPDATE
          `,
          [
            idPerfilPublico
          ]
        )


      if (
        perfilResult.rows.length === 0
      ) {

        await client.query(
          'ROLLBACK'
        )

        return null
      }


      const perfil =
        perfilResult.rows[0]


      if (
        perfil.estado_publicacion !==
          'OCULTO'
      ) {

        await client.query(
          'ROLLBACK'
        )

        return {
          estadoInvalido: true,
          estadoActual:
            perfil.estado_publicacion
        }
      }


      if (
        ![
          'PUBLICADO',
          'NO_PUBLICADO'
        ].includes(
          perfil
            .estado_publicacion_anterior
        )
      ) {

        await client.query(
          'ROLLBACK'
        )

        return {
          estadoAnteriorInvalido:
            true
        }
      }


      const estadoRestaurado =
        perfil
          .estado_publicacion_anterior


      const actualizadoResult =
        await client.query(
          `
          UPDATE perfil_publico_organizacion

          SET
            estado_publicacion =
              $2,

            estado_publicacion_anterior =
              NULL,

            ocultado_por =
              NULL,

            ocultado_en =
              NULL,

            motivo_ocultamiento =
              NULL,

            actualizado_en =
              NOW()

          WHERE id_perfil_publico =
            $1

          RETURNING
            id_perfil_publico,
            id_organizacion,
            slug,
            estado_publicacion,
            estado_publicacion_anterior,
            ocultado_por,
            ocultado_en,
            motivo_ocultamiento,
            actualizado_en
          `,
          [
            idPerfilPublico,
            estadoRestaurado
          ]
        )


      await client.query(
        `
        INSERT INTO historial_moderacion_perfil (
          id_perfil_publico,
          accion,
          estado_anterior,
          estado_nuevo,
          id_admin,
          motivo
        )

        VALUES (
          $1,
          'REHABILITAR',
          'OCULTO',
          $2,
          $3,
          NULL
        )
        `,
        [
          idPerfilPublico,
          estadoRestaurado,
          idAdmin
        ]
      )


      await client.query(
        'COMMIT'
      )


      return {
        perfil:
          actualizadoResult.rows[0]
      }

    }
    catch (error) {

      await client.query(
        'ROLLBACK'
      )

      throw error

    }
    finally {

      client.release()

    }

  }