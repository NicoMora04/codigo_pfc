const pool =
  require('../config/db');

// ======================================================
// NOTIFICACIONES - ACTIVIDAD 3.3.2
// ======================================================

const notificacionRepository =
  require('./notificacionRepository');

const envioPushRepository =
  require('./envioPushRepository');

// ======================================================
// LISTAR CATEGORÍAS DE DONACIÓN
// ======================================================

exports.listarCategorias =
  async () => {

    const result =
      await pool.query(
        `
        SELECT
          id_categoria_donacion,
          nombre,
          descripcion
        FROM categoria_donacion
        ORDER BY nombre ASC
        `
      );


    return result.rows;

  };


  // ======================================================
// CREAR DONACIÓN + HISTORIAL INICIAL
// TRANSACCIÓN ACID
// ======================================================

exports.crearDonacionTransaccional =
  async (datos) => {

    const {
      idVoluntario,
      idOrganizacion,
      idCategoriaDonacion,
      idUbicacion,
      descripcion,
      cantidad,
      unidad,
      condicionBien,
      disponibleDesde,
      idempotencyKey
    } = datos;


    const client =
      await pool.connect();


    try {

      await client.query(
        'BEGIN'
      );
      
      // ==================================================
      // BLOQUEO DE IDEMPOTENCIA
      // ==================================================
      //
      // Serializa únicamente solicitudes que utilicen
      // la misma clave de idempotencia.
      //
      // El bloqueo se libera automáticamente al hacer
      // COMMIT o ROLLBACK.

      await client.query(
        `
        SELECT pg_advisory_xact_lock(
          hashtext($1)::bigint
        )
        `,
        [
          idempotencyKey
        ]
      );

      // ==================================================
      // 1. CONTROL DE IDEMPOTENCIA
      // ==================================================

      const donacionExistente =
        await client.query(
          `
          SELECT *
          FROM donacion
          WHERE idempotency_key = $1
          `,
          [
            idempotencyKey
          ]
        );


      if (
        donacionExistente.rows.length > 0
      ) {

        const existente =
          donacionExistente.rows[0];


        if (
          existente.id_voluntario !==
          idVoluntario
        ) {

          const error =
            new Error(
              'La clave de idempotencia ya fue utilizada'
            );

          error.status = 409;

          throw error;

        }


        await client.query(
          'COMMIT'
        );


        return {
          donacion:
            existente,

          reutilizada:
            true
        };

      }


      // ==================================================
      // 2. REVALIDAR ORGANIZACIÓN DESTINATARIA
      // ==================================================

      const resultadoOrganizacion =
        await client.query(
          `
          SELECT
            o.id_organizacion,
            o.estado_verificacion,
            u.estado_cuenta
          FROM organizacion o
          INNER JOIN usuario u
            ON u.id_usuario =
              o.id_usuario
          WHERE o.id_organizacion = $1
            AND o.estado_verificacion =
              'VERIFICADA'
            AND u.estado_cuenta =
              'ACTIVA'
          FOR UPDATE OF o, u
          `,
          [
            idOrganizacion
          ]
        );


      if (
        resultadoOrganizacion.rows.length === 0
      ) {

        const error =
          new Error(
            'La organización no está disponible para recibir donaciones'
          );

        error.status = 400;

        throw error;

      }


      // ==================================================
      // 3. VALIDAR CATEGORÍA
      // ==================================================

      const resultadoCategoria =
        await client.query(
          `
          SELECT
            id_categoria_donacion
          FROM categoria_donacion
          WHERE id_categoria_donacion = $1
          `,
          [
            idCategoriaDonacion
          ]
        );


      if (
        resultadoCategoria.rows.length === 0
      ) {

        const error =
          new Error(
            'La categoría de donación no es válida'
          );

        error.status = 400;

        throw error;

      }


      // ==================================================
      // 4. VALIDAR UBICACIÓN SI FUE INFORMADA
      // ==================================================

      if (
        idUbicacion
      ) {

        const resultadoUbicacion =
          await client.query(
            `
            SELECT
              id_ubicacion
            FROM ubicacion
            WHERE id_ubicacion = $1
              AND es_aproximada = TRUE
            `,
            [
              idUbicacion
            ]
          );


        if (
          resultadoUbicacion.rows.length === 0
        ) {

          const error =
            new Error(
              'La ubicación indicada no es válida'
            );

          error.status = 400;

          throw error;

        }

      }


      // ==================================================
      // 5. CREAR DONACIÓN
      // ==================================================

      const resultadoDonacion =
        await client.query(
          `
          INSERT INTO donacion (
            id_voluntario,
            id_organizacion,
            id_categoria_donacion,
            id_ubicacion,
            descripcion,
            cantidad,
            unidad,
            condicion_bien,
            disponible_desde,
            estado,
            idempotency_key
          )
          VALUES (
            $1,
            $2,
            $3,
            $4,
            $5,
            $6,
            $7,
            $8,
            $9,
            'PENDIENTE',
            $10
          )
          RETURNING *
          `,
          [
            idVoluntario,
            idOrganizacion,
            idCategoriaDonacion,
            idUbicacion || null,
            descripcion,
            cantidad,
            unidad,
            condicionBien,
            disponibleDesde,
            idempotencyKey
          ]
        );


      const donacion =
        resultadoDonacion.rows[0];


      // ==================================================
      // 6. CREAR HISTORIAL INICIAL
      // ==================================================

      await client.query(
        `
        INSERT INTO historial_estado_donacion (
          id_donacion,
          cambiado_por,
          estado,
          observacion
        )
        VALUES (
          $1,
          $2,
          'PENDIENTE',
          $3
        )
        `,
        [
          donacion.id_donacion,
          idVoluntario,
          'Donación registrada por el voluntario'
        ]
      );

      // ======================================================
      // NOTIFICAR NUEVA DONACIÓN A ORGANIZACIÓN
      // ACTIVIDAD 3.3.2
      // ======================================================

      // Generar notificación dentro de la misma transacción.

      const notificaciones =
        await notificacionRepository
          .crearPorNuevaDonacionOrganizacion(
            donacion.id_donacion,
            client
          );


      // ======================================================
      // REGISTRAR ENVÍOS PUSH PENDIENTES
      // ======================================================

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
      // 7. CONFIRMAR TRANSACCIÓN
      // ==================================================

      await client.query(
        'COMMIT'
      );


      return {
        donacion,
        reutilizada:
          false
      };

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
// BUSCAR DONACIÓN PROPIA POR ID
// ======================================================

exports.buscarDonacionPropiaPorId =
  async (
    idDonacion,
    idVoluntario
  ) => {

    const result =
      await pool.query(
        `
        SELECT
          id_donacion,
          id_voluntario,
          imagen_url
        FROM donacion
        WHERE id_donacion = $1
          AND id_voluntario = $2
        LIMIT 1
        `,
        [
          idDonacion,
          idVoluntario
        ]
      );


    return (
      result.rows[0] ||
      null
    );

  };

  // ======================================================
// ACTUALIZAR IMAGEN DE UNA DONACIÓN PROPIA
// ======================================================

exports.actualizarImagenDonacion =
  async (
    idDonacion,
    idVoluntario,
    imagenUrl
  ) => {

    const result =
      await pool.query(
        `
        UPDATE donacion
        SET
          imagen_url = $1,
          actualizada_en = CURRENT_TIMESTAMP
        WHERE id_donacion = $2
          AND id_voluntario = $3
        RETURNING
          id_donacion,
          imagen_url,
          actualizada_en
        `,
        [
          imagenUrl,
          idDonacion,
          idVoluntario
        ]
      );


    return (
      result.rows[0] ||
      null
    );

  };




  // ======================================================
// LISTAR DONACIONES PROPIAS DEL VOLUNTARIO
// ======================================================

exports.listarDonacionesPropias =
  async (
    idVoluntario,
    estado = null
  ) => {

    const result =
      await pool.query(
        `
        SELECT
          d.id_donacion,
          d.id_organizacion,

          o.razon_social
            AS organizacion,

          d.id_categoria_donacion,

          cd.nombre
            AS categoria,

          d.descripcion,
          d.cantidad,
          d.unidad,
          d.condicion_bien,
          d.disponible_desde,
          d.imagen_url,
          d.estado,

          d.creada_en,
          d.actualizada_en,

          u.id_ubicacion,
          u.direccion,
          u.localidad,
          u.provincia,
          u.latitud,
          u.longitud,
          u.es_aproximada

        FROM donacion d

        INNER JOIN organizacion o
          ON o.id_organizacion =
            d.id_organizacion

        INNER JOIN categoria_donacion cd
          ON cd.id_categoria_donacion =
            d.id_categoria_donacion

        LEFT JOIN ubicacion u
          ON u.id_ubicacion =
            d.id_ubicacion

        WHERE d.id_voluntario = $1

          AND (
            $2::text IS NULL
            OR d.estado = $2
          )

        ORDER BY
          d.creada_en DESC
        `,
        [
          idVoluntario,
          estado
        ]
      );


    return result.rows;

  };


// ======================================================
// OBTENER DETALLE DE UNA DONACIÓN PROPIA
// ======================================================

exports.obtenerDetalleDonacionPropia =
  async (
    idDonacion,
    idVoluntario
  ) => {

    const result =
      await pool.query(
        `
        SELECT
          d.id_donacion,
          d.id_voluntario,
          d.id_organizacion,

          o.razon_social
            AS organizacion,

          d.id_categoria_donacion,

          cd.nombre
            AS categoria,

          d.descripcion,
          d.cantidad,
          d.unidad,
          d.condicion_bien,
          d.disponible_desde,
          d.imagen_url,
          d.estado,
          d.detalle_coordinacion,
          d.telefono_contacto,

          (
            SELECT h.observacion
            FROM historial_estado_donacion h
            WHERE h.id_donacion =
              d.id_donacion
              AND h.estado =
                'RECHAZADA'
            LIMIT 1
          ) AS motivo_rechazo,

          d.creada_en,
          d.actualizada_en,

          u.id_ubicacion,
          u.direccion,
          u.localidad,
          u.provincia,
          u.latitud,
          u.longitud,
          u.es_aproximada

        FROM donacion d

        INNER JOIN organizacion o
          ON o.id_organizacion =
            d.id_organizacion

        INNER JOIN categoria_donacion cd
          ON cd.id_categoria_donacion =
            d.id_categoria_donacion

        LEFT JOIN ubicacion u
          ON u.id_ubicacion =
            d.id_ubicacion

        WHERE d.id_donacion = $1
          AND d.id_voluntario = $2

        LIMIT 1
        `,
        [
          idDonacion,
          idVoluntario
        ]
      );


    return (
      result.rows[0] ||
      null
    );

  };

  // ======================================================
// LISTAR DONACIONES RECIBIDAS POR LA ORGANIZACIÓN
// ======================================================

exports.listarDonacionesRecibidas =
  async (
    idUsuarioOrganizacion,
    estado = null
  ) => {

    const result =
      await pool.query(
        `
        SELECT
          d.id_donacion,
          d.id_voluntario,
          concat_ws(' ', pv.nombre, pv.apellido) AS donante_nombre,
          pv.foto_perfil_url AS donante_foto_perfil_url,
          d.id_organizacion,

          d.id_categoria_donacion,

          cd.nombre
            AS categoria,

          d.descripcion,
          d.cantidad,
          d.unidad,
          d.condicion_bien,
          d.disponible_desde,
          d.imagen_url,
          d.estado,

          d.creada_en,
          d.actualizada_en,

          u.id_ubicacion,
          u.direccion,
          u.localidad,
          u.provincia,
          u.latitud,
          u.longitud,
          u.es_aproximada

        FROM donacion d

        INNER JOIN organizacion o
          ON o.id_organizacion =
            d.id_organizacion

        INNER JOIN perfil_voluntario pv
          ON pv.id_usuario = d.id_voluntario

        INNER JOIN categoria_donacion cd
          ON cd.id_categoria_donacion =
            d.id_categoria_donacion

        LEFT JOIN ubicacion u
          ON u.id_ubicacion =
            d.id_ubicacion

        WHERE o.id_usuario = $1

          AND (
            $2::text IS NULL
            OR d.estado = $2
          )

        ORDER BY
          d.creada_en DESC
        `,
        [
          idUsuarioOrganizacion,
          estado
        ]
      );


    return result.rows;

  };


  // ======================================================
// OBTENER DETALLE DE DONACIÓN RECIBIDA POR ORGANIZACIÓN
// ======================================================

exports.obtenerDetalleDonacionRecibida =
  async (
    idDonacion,
    idUsuarioOrganizacion
  ) => {

    const result =
      await pool.query(
        `
        SELECT
          d.id_donacion,
          d.id_voluntario,
          concat_ws(' ', pv.nombre, pv.apellido) AS donante_nombre,
          pv.foto_perfil_url AS donante_foto_perfil_url,
          d.id_organizacion,

          d.id_categoria_donacion,

          cd.nombre
            AS categoria,

          d.descripcion,
          d.cantidad,
          d.unidad,
          d.condicion_bien,
          d.disponible_desde,
          d.imagen_url,
          d.estado,
          d.detalle_coordinacion,
          d.telefono_contacto,
          (
            SELECT h.observacion
            FROM historial_estado_donacion h
            WHERE h.id_donacion = d.id_donacion
              AND h.estado = 'RECHAZADA'
            LIMIT 1
          ) AS motivo_rechazo,

          d.creada_en,
          d.actualizada_en,

          u.id_ubicacion,
          u.direccion,
          u.localidad,
          u.provincia,
          u.latitud,
          u.longitud,
          u.es_aproximada

        FROM donacion d

        INNER JOIN organizacion o
          ON o.id_organizacion =
            d.id_organizacion

        INNER JOIN perfil_voluntario pv
          ON pv.id_usuario = d.id_voluntario

        INNER JOIN categoria_donacion cd
          ON cd.id_categoria_donacion =
            d.id_categoria_donacion

        LEFT JOIN ubicacion u
          ON u.id_ubicacion =
            d.id_ubicacion

        WHERE d.id_donacion = $1

          AND o.id_usuario = $2

        LIMIT 1
        `,
        [
          idDonacion,
          idUsuarioOrganizacion
        ]
      );


    return (
      result.rows[0] ||
      null
    );

  };


 // ======================================================
// CAMBIAR ESTADO DE DONACIÓN POR ORGANIZACIÓN
// TRANSACCIÓN ACID
// ======================================================

exports.cambiarEstadoDonacionOrganizacion =
  async ({
    idDonacion,
    idUsuarioOrganizacion,
    estadoActualEsperado,
    nuevoEstado,
    observacion = null,
    detalleCoordinacion = null,
    telefonoContacto = null
  }) => {

    const client =
      await pool.connect();


    try {

      await client.query(
        'BEGIN'
      );


      // ==================================================
      // 1. BLOQUEAR Y VALIDAR DONACIÓN
      // ==================================================

      const resultadoActual =
        await client.query(
          `
          SELECT
            d.*
          FROM donacion d

          INNER JOIN organizacion o
            ON o.id_organizacion =
              d.id_organizacion

          WHERE d.id_donacion = $1
            AND o.id_usuario = $2

          FOR UPDATE OF d
          `,
          [
            idDonacion,
            idUsuarioOrganizacion
          ]
        );


      if (
        resultadoActual.rows.length === 0
      ) {

        const error =
          new Error(
            'Donación no encontrada'
          );

        error.status = 404;

        throw error;

      }


      const donacionActual =
        resultadoActual.rows[0];


      // ==================================================
      // 2. VALIDAR ESTADO DE ORIGEN
      // ==================================================

      if (
        donacionActual.estado !==
          estadoActualEsperado
      ) {

        const error =
          new Error(
            `La donación debe encontrarse en estado ${estadoActualEsperado}`
          );

        error.status = 409;

        throw error;

      }


      // Reintentar el mismo guardado no genera historial ni avisos nuevos.
      // La comparación se realiza bajo FOR UPDATE para serializar las ediciones.
      const esEdicion = estadoActualEsperado === 'ACEPTADA' &&
        nuevoEstado === 'ACEPTADA';

      if (esEdicion &&
          donacionActual.detalle_coordinacion === detalleCoordinacion &&
          donacionActual.telefono_contacto === telefonoContacto) {
        await client.query('COMMIT');
        return donacionActual;
      }

      // ==================================================
      // 3. ACTUALIZAR ESTADO PRINCIPAL
      // ==================================================
      //
      // Los datos de coordinación solamente se escriben
      // al aceptar o editar una donación ACEPTADA.
      //
      // En las demás transiciones se conservan los valores
      // existentes.

      const resultadoDonacion =
        await client.query(
          `
          UPDATE donacion
          SET
            estado = $1::varchar,

            detalle_coordinacion =
              CASE
                WHEN $1::varchar = 'ACEPTADA'
                  THEN $3::text
                ELSE detalle_coordinacion
              END,

            telefono_contacto =
              CASE
                WHEN $1::varchar = 'ACEPTADA'
                  THEN $4::varchar
                ELSE telefono_contacto
              END,

            actualizada_en =
              CURRENT_TIMESTAMP

          WHERE id_donacion = $2

          RETURNING *
          `,
          [
            nuevoEstado,
            idDonacion,
            detalleCoordinacion,
            telefonoContacto
          ]
        );


      const donacion =
        resultadoDonacion.rows[0];


      // ==================================================
      // 4. REGISTRAR HISTORIAL
      // ==================================================

      await client.query(
        `
        INSERT INTO historial_estado_donacion (
          id_donacion,
          cambiado_por,
          estado,
          observacion
        )
        VALUES (
          $1,
          $2,
          $3,
          $4
        )
        `,
        [
          idDonacion,
          idUsuarioOrganizacion,
          nuevoEstado,
          observacion
        ]
      );

      // ==================================================
      // 5. REGISTRAR NOTIFICACIÓN Y ENVÍOS PUSH PENDIENTES
      // ==================================================

      let notificaciones = [];

      if (estadoActualEsperado === 'PENDIENTE' && nuevoEstado === 'ACEPTADA') {
        notificaciones = await notificacionRepository.crearPorDonacionCoordinada(
          idDonacion,
          client
        );
      } else {
        const tipo = esEdicion
          ? 'DONACION_COORDINACION_ACTUALIZADA'
          : nuevoEstado === 'RECHAZADA'
            ? 'DONACION_RECHAZADA'
            : nuevoEstado === 'RECIBIDA'
              ? 'DONACION_RECIBIDA'
              : null;

        if (tipo) {
          notificaciones = await notificacionRepository.crearPorGestionDonacion(
            idDonacion,
            tipo,
            client
          );
        }
      }

      for (const notificacion of notificaciones) {
        await envioPushRepository.crearPendientesPorNotificacion(
          notificacion.id_notificacion,
          client
        );
      }

      // ==================================================
      // 6. CONFIRMAR
      // ==================================================

      await client.query(
        'COMMIT'
      );


      return donacion;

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

// Perfil del donante: la propiedad se verifica en la misma consulta SQL.
exports.obtenerPerfilDonante = async (idDonacion, idUsuarioOrganizacion) => {
  const query = `
    SELECT

      -- DONACIÓN
      d.id_donacion,

      -- VOLUNTARIO
      pv.id_usuario AS id_voluntario,
      pv.nombre,
      pv.apellido,
      pv.telefono,
      pv.foto_perfil_url,

      -- CUENTA
      u.email,

      -- REPUTACIÓN
      reputacion.promedio,
      reputacion.cantidad,
      reputacion.distribucion,
      reputacion.calificaciones

    FROM donacion d

    INNER JOIN organizacion o
      ON o.id_organizacion = d.id_organizacion

    INNER JOIN perfil_voluntario pv
      ON pv.id_usuario = d.id_voluntario

    INNER JOIN usuario u
      ON u.id_usuario = d.id_voluntario

    LEFT JOIN LATERAL (

      SELECT

        ROUND(
          AVG(c.puntuacion)::numeric,
          1
        ) AS promedio,

        COUNT(c.id_calificacion)::integer
          AS cantidad,

        jsonb_build_object(

          '5', COUNT(*) FILTER (
            WHERE c.puntuacion = 5
          ),

          '4', COUNT(*) FILTER (
            WHERE c.puntuacion = 4
          ),

          '3', COUNT(*) FILTER (
            WHERE c.puntuacion = 3
          ),

          '2', COUNT(*) FILTER (
            WHERE c.puntuacion = 2
          ),

          '1', COUNT(*) FILTER (
            WHERE c.puntuacion = 1
          )

        ) AS distribucion,

        COALESCE(

          jsonb_agg(

            jsonb_build_object(

              'puntuacion',
              c.puntuacion,

              'comentario',
              c.comentario

            )

            ORDER BY
              c.creada_en DESC,
              c.id_calificacion DESC

          ),

          '[]'::jsonb

        ) AS calificaciones

      FROM inscripcion historial

      INNER JOIN calificacion c
        ON c.id_inscripcion =
          historial.id_inscripcion

      WHERE historial.id_voluntario =
        d.id_voluntario

        AND historial.estado = 'COMPLETADA'

        AND c.autor_rol = 'ORGANIZACION'

    ) reputacion ON TRUE

    -- CONTROLES DE ACCESO
    WHERE d.id_donacion = $1

      AND o.id_usuario = $2;
  `;

  const { rows } = await pool.query(query, [idDonacion, idUsuarioOrganizacion]);
  return rows[0] || null;
};
