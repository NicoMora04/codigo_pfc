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
  o.id_oportunidad,
  o.cupo_total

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

       AND o.fecha_fin > clock_timestamp()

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
// REVALIDAR DISPONIBILIDAD DE CUPOS
// F3.C.17
// ==================================================

const resultadoCupos = await client.query(
  `
  SELECT COUNT(*)::int AS cantidad

  FROM inscripcion

  WHERE id_oportunidad = $1

    AND estado IN (
      'ACEPTADA',
      'COMPLETADA',
      'AUSENTE'
    );
  `,
  [idOportunidad]
);

const cuposOcupados =
  resultadoCupos.rows[0].cantidad;

const cupoTotal =
  disponibilidad.rows[0].cupo_total;

if (cupoTotal !== null && cuposOcupados >= cupoTotal) {

  const error = new Error(
    'La oportunidad no tiene cupos disponibles'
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

  SELECT
    o.id_oportunidad,
    $2

  FROM oportunidad o

  WHERE o.id_oportunidad = $1

    AND o.estado = 'PUBLICADA'

    AND o.eliminado_en IS NULL

    AND o.fecha_fin > clock_timestamp()

  RETURNING *;
  `,
  [
    idOportunidad,
    idVoluntario,
  ]
);

if (rows.length === 0) {

  const error = new Error(
    'La oportunidad ya no admite nuevas inscripciones'
  );

  error.status = 409;

  throw error;

}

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
      (SELECT im.nombre_archivo FROM imagen_oportunidad im WHERE im.id_oportunidad = o.id_oportunidad) AS imagen_version,

      o.titulo AS oportunidad_titulo,
      o.descripcion AS oportunidad_descripcion,
      o.fecha_inicio,
      o.fecha_fin,
      o.estado AS oportunidad_estado,
      ta.nombre AS tipo_actividad,
      u.localidad,
      u.provincia,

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

    LEFT JOIN tipo_actividad ta
      ON ta.id_tipo_actividad = o.id_tipo_actividad

    LEFT JOIN ubicacion u
      ON u.id_ubicacion = o.id_ubicacion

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
pv.foto_perfil_url AS voluntario_foto_perfil_url,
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
o.fecha_inicio,
o.fecha_fin,
o.eliminado_en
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
          (o.fecha_fin > clock_timestamp()) AS antes_del_fin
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
  !inscripcion.antes_del_fin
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
        inscripcion.cupo_total !== null &&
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
    UPDATE inscripcion i

    SET
      estado = 'ACEPTADA',
      respondida_en = clock_timestamp(),
      actualizada_en = clock_timestamp()

    FROM oportunidad o

    WHERE i.id_inscripcion = $1

      AND i.estado = 'PENDIENTE'

      AND o.id_oportunidad = i.id_oportunidad

      AND o.estado = 'PUBLICADA'

      AND o.eliminado_en IS NULL

      AND o.fecha_fin > clock_timestamp()

    RETURNING i.*;
    `,
    [idInscripcion]
  );


if (
  resultadoActualizacion.rows.length === 0
) {

  const error =
    new Error(
      'La inscripción ya no puede aceptarse'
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
// RECHAZAR SOLICITUDES PENDIENTES POR CIERRE
// F3.C.17
// ======================================================

const rechazarPendientesPorCierre = async (
  idOportunidad,
  db
) => {

  const { rows } = await db.query(
    `
    UPDATE inscripcion

    SET
      estado = 'RECHAZADA',
      respondida_en = clock_timestamp(),
      actualizada_en = clock_timestamp()

    WHERE id_oportunidad = $1

      AND estado = 'PENDIENTE'

    RETURNING *
    `,
    [idOportunidad]
  );

  return rows;

};
// ======================================================
// RECHAZAR INSCRIPCIÓN
// ======================================================
// ======================================================
// RECHAZAR INSCRIPCIÓN
// F3.C.17
// ======================================================

const rechazar = async (
  idInscripcion
) => {

  const client = await pool.connect();

  try {

    await client.query('BEGIN');

    // ==================================================
    // BLOQUEAR OPORTUNIDAD
    // ==================================================

    const resultadoOportunidad =
      await client.query(
        `
        SELECT
          o.id_oportunidad

        FROM oportunidad o

        INNER JOIN inscripcion i

          ON i.id_oportunidad = o.id_oportunidad

        WHERE i.id_inscripcion = $1

        FOR UPDATE OF o;
        `,
        [idInscripcion]
      );

    if (resultadoOportunidad.rows.length === 0) {

      await client.query('ROLLBACK');

      return null;

    }

    // ==================================================
    // RECHAZAR SOLICITUD PENDIENTE
    // ==================================================

    const { rows } = await client.query(
      `
      UPDATE inscripcion i

      SET
        estado = 'RECHAZADA',
        respondida_en = clock_timestamp(),
        actualizada_en = clock_timestamp()

      FROM oportunidad o

      WHERE i.id_inscripcion = $1

        AND i.estado = 'PENDIENTE'

        AND o.id_oportunidad = i.id_oportunidad

        AND o.estado = 'PUBLICADA'

        AND o.eliminado_en IS NULL

        AND o.fecha_fin > clock_timestamp()

      RETURNING i.*;
      `,
      [idInscripcion]
    );

    await client.query('COMMIT');

    return rows[0] || null;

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
// ==================================================
// BLOQUEAR PRIMERO LA OPORTUNIDAD
// ==================================================

const resultadoOportunidad =
  await client.query(
    `
    SELECT
      o.id_oportunidad

    FROM oportunidad o

    INNER JOIN inscripcion i
      ON i.id_oportunidad = o.id_oportunidad

    WHERE i.id_inscripcion = $1

      AND i.id_voluntario = $2

    FOR UPDATE OF o;
    `,
    [
      idInscripcion,
      idVoluntario
    ]
  );

if (resultadoOportunidad.rows.length === 0) {

  await client.query('ROLLBACK');

  return null;

}

// ==================================================
// RECUPERAR Y BLOQUEAR LA INSCRIPCIÓN
// ==================================================

const resultadoAnterior =
  await client.query(
    `
    SELECT
      estado,
      id_oportunidad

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
    UPDATE inscripcion i

    SET
      estado = 'CANCELADA',
      actualizada_en = clock_timestamp()

    FROM oportunidad o

    WHERE i.id_inscripcion = $1

      AND i.id_voluntario = $2

      AND o.id_oportunidad = i.id_oportunidad

      AND o.eliminado_en IS NULL

      AND o.fecha_fin > clock_timestamp()

      AND (

        (
          o.estado = 'PUBLICADA'

          AND i.estado IN (
            'PENDIENTE',
            'ACEPTADA'
          )
        )

        OR

        (
          o.estado = 'CERRADA'

          AND i.estado = 'ACEPTADA'

          AND o.fecha_inicio >=
            clock_timestamp() + INTERVAL '24 hours'
        )

      )

    RETURNING i.*;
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

            AND o.estado = 'CANCELADA'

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
pv.foto_perfil_url,

      -- CUENTA
      u.email,

      -- REPUTACIÓN
      reputacion.promedio,
      reputacion.cantidad,
      reputacion.distribucion,
      reputacion.calificaciones

    FROM inscripcion i

    INNER JOIN oportunidad o
      ON o.id_oportunidad = i.id_oportunidad

    INNER JOIN perfil_voluntario pv
      ON pv.id_usuario = i.id_voluntario

    INNER JOIN usuario u
      ON u.id_usuario = i.id_voluntario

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
  obtenerPerfilVoluntarioPorInscripcion,
  rechazarPendientesPorCierre,
};

