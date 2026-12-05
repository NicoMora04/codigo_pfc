const pool = require('../config/db');
const notificacionRepository =
  require('./notificacionRepository');

const envioPushRepository =
  require('./envioPushRepository');

const buscarPorOportunidadYVoluntario = async (idOportunidad, idVoluntario) => {
  const query = `
    SELECT *
    FROM inscripcion
    WHERE id_oportunidad = $1
      AND id_voluntario = $2
  `;

  const { rows } = await pool.query(query, [idOportunidad, idVoluntario]);

  return rows[0] || null;
};



// ======================================================
// CREAR INSCRIPCIÓN CON CONTROL DE DISPONIBILIDAD
// MEJORAS UI/UX - ACTIVIDAD 4.8
// ======================================================

const crear = async (
  idOportunidad,
  idVoluntario
) => {

  const client = await pool.connect();

  try {

    await client.query('BEGIN');

    // ==================================================
    // REVALIDAR DISPONIBILIDAD DE LA ORGANIZACIÓN
    // ==================================================

    const disponibilidad = await client.query(
      `
      SELECT
        o.id_oportunidad

      FROM oportunidad o

      INNER JOIN organizacion org
        ON org.id_organizacion = o.id_organizacion

      INNER JOIN usuario usr_org
        ON usr_org.id_usuario = org.id_usuario

      WHERE o.id_oportunidad = $1

        AND usr_org.estado_cuenta = 'ACTIVA'

        AND org.estado_verificacion = 'VERIFICADA'

        AND o.estado = 'PUBLICADA'

        AND o.eliminado_en IS NULL

        AND o.fecha_inicio > NOW()

        AND o.fecha_fin >= NOW()

      FOR UPDATE OF o, org, usr_org
      `,
      [idOportunidad]
    );


    if (disponibilidad.rows.length === 0) {

      const error = new Error(
        'La oportunidad ya no se encuentra disponible para recibir inscripciones'
      );

      error.status = 409;

      throw error;

    }


    // ==================================================
    // CREAR INSCRIPCIÓN
    // ==================================================

    const { rows } = await client.query(
      `
      INSERT INTO inscripcion (
        id_oportunidad,
        id_voluntario
      )
      VALUES ($1, $2)
      RETURNING *;
      `,
      [
        idOportunidad,
        idVoluntario,
      ]
    );


    await client.query('COMMIT');

    return rows[0];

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
// LISTAR INSCRIPCIONES DEL VOLUNTARIO
// INCLUYE ESTADO DE CALIFICACIÓN - ACTIVIDAD 3.2.2
// ======================================================

const listarPorVoluntario = async (idVoluntario) => {

  const query = `
    SELECT
      i.*,

      o.titulo AS oportunidad_titulo,
      o.descripcion AS oportunidad_descripcion,
      o.fecha_inicio,
      o.fecha_fin,
      o.estado AS oportunidad_estado,

      org.razon_social AS organizacion_nombre,

      EXISTS (
        SELECT 1
        FROM calificacion c
        WHERE c.id_inscripcion = i.id_inscripcion
          AND c.autor_rol = 'VOLUNTARIO'
      ) AS calificada_por_voluntario

    FROM inscripcion i

    INNER JOIN oportunidad o
      ON o.id_oportunidad = i.id_oportunidad

    INNER JOIN organizacion org
      ON org.id_organizacion = o.id_organizacion

    WHERE i.id_voluntario = $1
      AND i.ocultada_en IS NULL

    ORDER BY i.inscrita_en DESC;
  `;

  const { rows } = await pool.query(
    query,
    [idVoluntario]
  );

  return rows;

};

// ======================================================
// LISTAR INSCRIPCIONES DE UNA OPORTUNIDAD
// ======================================================

const listarPorOportunidad = async (
  idOportunidad
) => {

  const query = `
    SELECT
      i.id_inscripcion,
      i.id_oportunidad,
      i.id_voluntario,
      i.estado,
      i.inscrita_en,
      i.respondida_en,
      i.actualizada_en,
      pv.nombre AS voluntario_nombre,
      pv.apellido AS voluntario_apellido,
      EXISTS (
        SELECT 1
        FROM calificacion c
        WHERE c.id_inscripcion = i.id_inscripcion
          AND c.autor_rol = 'ORGANIZACION'
      ) AS calificada_por_organizacion

    FROM inscripcion i
    INNER JOIN perfil_voluntario pv
      ON pv.id_usuario = i.id_voluntario
    WHERE i.id_oportunidad = $1
    ORDER BY
      CASE i.estado
        WHEN 'PENDIENTE' THEN 1
        WHEN 'ACEPTADA' THEN 2
        WHEN 'RECHAZADA' THEN 3
        WHEN 'CANCELADA' THEN 4
        WHEN 'COMPLETADA' THEN 5
        WHEN 'AUSENTE' THEN 6
        ELSE 7
      END,
      i.inscrita_en ASC;
  `;

  const { rows } = await pool.query(
    query,
    [idOportunidad]
  );

  return rows;
};

// ======================================================
// BUSCAR INSCRIPCIÓN POR ID
// ======================================================

const buscarPorId = async (
  idInscripcion
) => {

  const query = `
    SELECT
      i.*,
      o.id_organizacion,
      o.cupo_total,
      o.estado AS oportunidad_estado,
      o.fecha_inicio
    FROM inscripcion i
    INNER JOIN oportunidad o
      ON o.id_oportunidad = i.id_oportunidad
    WHERE i.id_inscripcion = $1;
  `;

  const { rows } = await pool.query(
    query,
    [idInscripcion]
  );

  return rows[0] || null;
};


// ======================================================
// ACEPTAR INSCRIPCIÓN CON CONTROL DE CUPO
// ======================================================

const aceptarConControlCupo = async (
  idInscripcion
) => {

  const client =
    await pool.connect();

  try {

    await client.query(
      'BEGIN'
    );


    // 1. Obtener y bloquear la oportunidad asociada
    const resultadoInscripcion =
      await client.query(
        `
        SELECT
          i.id_inscripcion,
          i.id_oportunidad,
          i.estado,
          o.cupo_total,
          o.estado AS oportunidad_estado,
          o.eliminado_en,
          (o.fecha_inicio > NOW()) AS antes_del_inicio
        FROM inscripcion i
        INNER JOIN oportunidad o
          ON o.id_oportunidad = i.id_oportunidad
        WHERE i.id_inscripcion = $1
        FOR UPDATE OF o;
        `,
        [idInscripcion]
      );


    if (
      resultadoInscripcion.rows.length === 0
    ) {

      const error =
        new Error(
          'La inscripción no existe'
        );

      error.status = 404;

      throw error;
    }


    const inscripcion =
      resultadoInscripcion.rows[0];

      // ======================================================
// VALIDAR QUE LA OPORTUNIDAD ADMITA ACEPTACIONES
// ======================================================

if (
  inscripcion.oportunidad_estado !== 'PUBLICADA' ||
  inscripcion.eliminado_en !== null ||
  !inscripcion.antes_del_inicio
) {

  const error = new Error(
    'La oportunidad ya no admite nuevas aceptaciones'
  );

  error.status = 409;

  throw error;
}


  // ======================================================
// CONTAR PARTICIPANTES QUE OCUPARON UN CUPO
// ======================================================

const resultadoCupo =
  await client.query(
    `
    SELECT
      COUNT(*)::int AS cupos_ocupados

    FROM inscripcion

    WHERE id_oportunidad = $1

      AND estado IN (
        'ACEPTADA',
        'COMPLETADA',
        'AUSENTE'
      );
    `,
    [
      inscripcion.id_oportunidad
    ]
  );


const cuposOcupados =
  resultadoCupo.rows[0].cupos_ocupados;


    // 3. Verificar capacidad
    if (
        cuposOcupados >=
  inscripcion.cupo_total
    ) {

      const error =
        new Error(
          'No hay cupos disponibles para aceptar esta inscripción'
        );

      error.status = 409;

      throw error;
    }


    // 4. Aceptar inscripción
    const resultadoActualizacion =
      await client.query(
        `
        UPDATE inscripcion
        SET
          estado = 'ACEPTADA',
          respondida_en = NOW(),
          actualizada_en = NOW()
        WHERE id_inscripcion = $1
          AND estado = 'PENDIENTE'
        RETURNING *;
        `,
        [idInscripcion]
      );


    if (
      resultadoActualizacion.rows.length === 0
    ) {

      const error =
        new Error(
          'La inscripción ya no se encuentra pendiente'
        );

      error.status = 409;

      throw error;
    }

    // ======================================================
    // 5. GENERAR NOTIFICACIÓN POR INSCRIPCIÓN ACEPTADA
    // ACTIVIDAD 3.3.2
    // ======================================================

    const notificaciones =
      await notificacionRepository
        .crearPorInscripcionAceptada(
          idInscripcion,
          client
        );


    // ======================================================
    // 6. REGISTRAR ENVÍOS PUSH PENDIENTES
    // ======================================================

    for (const notificacion of notificaciones) {

      await envioPushRepository
        .crearPendientesPorNotificacion(
          notificacion.id_notificacion,
          client
        );

    }


    await client.query(
      'COMMIT'
    );


    return resultadoActualizacion
      .rows[0];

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
// RECHAZAR INSCRIPCIÓN
// ======================================================

const rechazar = async (
  idInscripcion
) => {

  const query = `
    UPDATE inscripcion
    SET
      estado = 'RECHAZADA',
      respondida_en = NOW(),
      actualizada_en = NOW()
    WHERE id_inscripcion = $1
      AND estado = 'PENDIENTE'
    RETURNING *;
  `;

  const { rows } =
    await pool.query(
      query,
      [idInscripcion]
    );

  return rows[0] || null;
};

// ======================================================
// CONTAR INSCRIPCIONES ACEPTADAS DE UNA OPORTUNIDAD
// ======================================================

const contarAceptadasPorOportunidad = async (
  idOportunidad
) => {

  const query = `
    SELECT COUNT(*)::int AS cantidad
    FROM inscripcion
    WHERE id_oportunidad = $1
      AND estado = 'ACEPTADA';
  `;

  const { rows } =
    await pool.query(
      query,
      [idOportunidad]
    );

  return rows[0].cantidad;
};

// ======================================================
// CANCELAR INSCRIPCIÓN POR EL VOLUNTARIO
// NOTIFICAR A ORGANIZACIÓN SI ESTABA ACEPTADA
// ACTIVIDAD 3.3.2
// ======================================================

const cancelarPorVoluntario = async (
  idInscripcion,
  idVoluntario
) => {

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
    // 2. OBTENER Y BLOQUEAR INSCRIPCIÓN
    // ==================================================

    const resultadoAnterior =
      await client.query(
        `
        SELECT estado
        FROM inscripcion
        WHERE id_inscripcion = $1
          AND id_voluntario = $2
        FOR UPDATE;
        `,
        [
          idInscripcion,
          idVoluntario
        ]
      );


    if (
      resultadoAnterior.rows.length === 0
    ) {

      await client.query(
        'ROLLBACK'
      );

      return null;

    }


    const estadoAnterior =
      resultadoAnterior.rows[0].estado;


    // ==================================================
    // 3. VERIFICAR ESTADO PERMITIDO
    // ==================================================

    if (
      ![
        'PENDIENTE',
        'ACEPTADA'
      ].includes(estadoAnterior)
    ) {

      await client.query(
        'ROLLBACK'
      );

      return null;

    }


    // ==================================================
    // 4. CANCELAR INSCRIPCIÓN
    // ==================================================

    const resultadoCancelacion =
      await client.query(
        `
        UPDATE inscripcion

        SET
          estado = 'CANCELADA',
          actualizada_en = NOW()

        WHERE id_inscripcion = $1

          AND id_voluntario = $2

          AND estado IN (
            'PENDIENTE',
            'ACEPTADA'
          )

        RETURNING *;
        `,
        [
          idInscripcion,
          idVoluntario
        ]
      );


    if (
      resultadoCancelacion.rows.length === 0
    ) {

      await client.query(
        'ROLLBACK'
      );

      return null;

    }


    const inscripcionCancelada =
      resultadoCancelacion.rows[0];


    // ==================================================
    // 5. NOTIFICAR SOLO SI ESTABA ACEPTADA
    // ==================================================

    if (
      estadoAnterior === 'ACEPTADA'
    ) {

      const notificaciones =
        await notificacionRepository
          .crearPorCancelacionInscripcionAceptada(
            idInscripcion,
            client
          );


      // ================================================
      // 6. REGISTRAR ENVÍOS PUSH
      // ================================================

      for (
        const notificacion of notificaciones
      ) {

        await envioPushRepository
          .crearPendientesPorNotificacion(
            notificacion.id_notificacion,
            client
          );

      }

    }


    // ==================================================
    // 7. CONFIRMAR TRANSACCIÓN
    // ==================================================

    await client.query(
      'COMMIT'
    );


    return inscripcionCancelada;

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
// MARCAR RESULTADO DE PARTICIPACIÓN
// ======================================================

const marcarResultadoParticipacion = async (
  idInscripcion,
  nuevoEstado
) => {

  const query = `
    UPDATE inscripcion
    SET
      estado = $2,
      actualizada_en = NOW()
    WHERE id_inscripcion = $1
      AND estado = 'ACEPTADA'
    RETURNING *;
  `;

  const { rows } =
    await pool.query(
      query,
      [
        idInscripcion,
        nuevoEstado
      ]
    );

  return rows[0] || null;
};

// ======================================================
// QUITAR INSCRIPCIÓN DEL LISTADO DEL VOLUNTARIO
// MEJORAS UI/UX - ACTIVIDAD 1.12
// ======================================================

const ocultarParaVoluntario = async (
  idInscripcion
) => {

  const query = `
    UPDATE inscripcion i

    SET
      ocultada_en = NOW(),
      actualizada_en = NOW()

    WHERE i.id_inscripcion = $1

      AND i.ocultada_en IS NULL

      AND (

        i.estado IN (
          'RECHAZADA',
          'CANCELADA'
        )

        OR EXISTS (

          SELECT 1

          FROM oportunidad o

          WHERE o.id_oportunidad = i.id_oportunidad

            AND (

              o.estado = 'CANCELADA'

              OR (

                o.estado = 'FINALIZADA'

                AND i.estado IN (
                  'PENDIENTE',
                  'ACEPTADA'
                )

              )

            )

        )

      )

    RETURNING i.*;
  `;


  const { rows } =

    await pool.query(
      query,
      [idInscripcion]
    );


  return rows[0] || null;

};

// ======================================================
// OBTENER PERFIL DE VOLUNTARIO DESDE UNA INSCRIPCIÓN
// MEJORA 10 - ACTIVIDAD 3.2
// ======================================================

const obtenerPerfilVoluntarioPorInscripcion = async (
  idInscripcion,
  idOrganizacion
) => {

  const query = `
    SELECT

      -- INSCRIPCIÓN
      i.id_inscripcion,
      i.estado AS estado_inscripcion,

      -- VOLUNTARIO
      pv.id_usuario AS id_voluntario,
      pv.nombre,
      pv.apellido,
      pv.telefono,

      -- CUENTA
      u.email,

      -- REPUTACIÓN
      reputacion.promedio,
      reputacion.cantidad

    FROM inscripcion i

    -- Oportunidad asociada a la inscripción
    INNER JOIN oportunidad o
      ON o.id_oportunidad = i.id_oportunidad

    -- Perfil del voluntario
    INNER JOIN perfil_voluntario pv
      ON pv.id_usuario = i.id_voluntario

    -- Datos de la cuenta
    INNER JOIN usuario u
      ON u.id_usuario = i.id_voluntario

    -- Calificaciones históricas recibidas
    LEFT JOIN LATERAL (

      SELECT

        ROUND(
          AVG(c.puntuacion)::numeric,
          1
        ) AS promedio,

        COUNT(c.id_calificacion)::integer
          AS cantidad

      FROM inscripcion historial

      INNER JOIN calificacion c
        ON c.id_inscripcion =
          historial.id_inscripcion

      WHERE historial.id_voluntario =
        i.id_voluntario

        AND historial.estado = 'COMPLETADA'

        AND c.autor_rol = 'ORGANIZACION'

    ) reputacion ON TRUE

    -- CONTROLES DE ACCESO
    WHERE i.id_inscripcion = $1

      AND o.id_organizacion = $2;
  `;

  const { rows } = await pool.query(
    query,
    [
      idInscripcion,
      idOrganizacion
    ]
  );

  return rows[0] || null;

};

module.exports = {
  buscarPorOportunidadYVoluntario,
  crear,
  listarPorVoluntario,
  listarPorOportunidad,
  buscarPorId,
  aceptarConControlCupo,
  rechazar,
  contarAceptadasPorOportunidad,
  ocultarParaVoluntario,
  cancelarPorVoluntario,
  marcarResultadoParticipacion,
  obtenerPerfilVoluntarioPorInscripcion
};

