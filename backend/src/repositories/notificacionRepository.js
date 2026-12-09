const pool = require('../config/db');


// ======================================================
// CREAR NOTIFICACIÓN
// ACTIVIDAD 3.3.1
// ======================================================

const crear = async (
  idUsuario,
  titulo,
  mensaje,
  tipo
) => {

  const query = `
    INSERT INTO notificacion (
      id_usuario,
      titulo,
      mensaje,
      tipo
    )
    VALUES ($1, $2, $3, $4)
    RETURNING *;
  `;

  const { rows } = await pool.query(
    query,
    [
      idUsuario,
      titulo,
      mensaje,
      tipo
    ]
  );

  return rows[0];

};


/// ======================================================
// LISTAR NOTIFICACIONES CON ESTADO DE OPORTUNIDAD
// ACTIVIDAD 3.3.1
// ======================================================

const listarPorUsuario = async (
  idUsuario,
  limite = 30,
  offset = 0
) => {

  const query = `

    SELECT
      n.id_notificacion,
      n.titulo,
      n.mensaje,
      n.tipo,

      COALESCE(
        n.id_oportunidad,
        i.id_oportunidad
      ) AS id_oportunidad,

      n.id_inscripcion,
      n.id_donacion,

      n.creada_en,
      n.leida_en,

      o.titulo AS oportunidad_titulo,

      o.estado AS oportunidad_estado,

      CASE

        WHEN n.tipo = 'NUEVA_OPORTUNIDAD'

        THEN COALESCE(

          o.estado = 'PUBLICADA'

          AND o.eliminado_en IS NULL

          AND o.fecha_fin > NOW()
          AND (o.cupo_total IS NULL OR (

            SELECT COUNT(*)::INTEGER

            FROM inscripcion i

            WHERE i.id_oportunidad =
              o.id_oportunidad

              AND i.estado IN ('ACEPTADA', 'COMPLETADA', 'AUSENTE')

          ) < o.cupo_total),

          FALSE

        )

        ELSE NULL

      END AS oportunidad_disponible

 FROM (

  SELECT *

  FROM notificacion

  WHERE id_usuario = $1

    AND ocultada_en IS NULL

  ORDER BY
    creada_en DESC,
    id_notificacion DESC

  LIMIT $2

  OFFSET $3

) n

    LEFT JOIN inscripcion i

    ON i.id_inscripcion = n.id_inscripcion

    LEFT JOIN oportunidad o

      ON o.id_oportunidad = COALESCE(
        n.id_oportunidad,
        i.id_oportunidad
      )

    ORDER BY
      n.creada_en DESC,
      n.id_notificacion DESC;

  `;


  const { rows } = await pool.query(
    query,
    [
      idUsuario,
      limite,
      offset
    ]
  );


  return rows;

};

// ======================================================
// MARCAR NOTIFICACIÓN COMO LEÍDA
// ======================================================

const marcarComoLeida = async (
  idNotificacion,
  idUsuario
) => {

  const query = `
    UPDATE notificacion

    SET leida_en = COALESCE(
      leida_en,
      NOW()
    )

    WHERE id_notificacion = $1
  AND id_usuario = $2
  AND ocultada_en IS NULL

RETURNING *;
  `;

  const { rows } = await pool.query(
    query,
    [
      idNotificacion,
      idUsuario
    ]
  );

  return rows[0] || null;

};


// ======================================================
// CONTAR NOTIFICACIONES NO LEÍDAS
// ======================================================

const contarNoLeidas = async (
  idUsuario
) => {

  const query = `
    SELECT
      COUNT(*)::INTEGER AS cantidad

    FROM notificacion

    WHERE id_usuario = $1
  AND leida_en IS NULL
  AND ocultada_en IS NULL;
  `;

  const { rows } = await pool.query(
    query,
    [idUsuario]
  );

  return rows[0].cantidad;

};

// ======================================================
// BUSCAR DESTINATARIOS POR TIPO DE ACTIVIDAD
// ACTIVIDAD 3.3.1
// ======================================================

const buscarDestinatariosPorTipoActividad = async (
  idTipoActividad
) => {

  const query = `
    SELECT DISTINCT
      u.id_usuario

    FROM voluntario_tipo_actividad vta

    INNER JOIN usuario u
      ON u.id_usuario = vta.id_voluntario

    WHERE vta.id_tipo_actividad = $1

      AND u.rol = 'VOLUNTARIO'

      AND u.estado_cuenta = 'ACTIVA'

    ORDER BY u.id_usuario;
  `;

  const { rows } = await pool.query(
    query,
    [idTipoActividad]
  );

  return rows.map(
    (fila) => fila.id_usuario
  );

};


// ======================================================
// GENERAR NOTIFICACIONES POR NUEVA OPORTUNIDAD
// ACTIVIDAD 3.3.1
// ======================================================

const crearPorOportunidadPublicada = async (
  idOportunidad,
  db = pool
) => {

  const query = `

    INSERT INTO notificacion (
      id_usuario,
      titulo,
      mensaje,
      tipo,
      id_oportunidad
    )

    SELECT DISTINCT

      u.id_usuario,

      'Nueva oportunidad de voluntariado',

      'Se publicó "' ||
      o.titulo ||
      '", una oportunidad compatible con tus intereses.',

      'NUEVA_OPORTUNIDAD',

      o.id_oportunidad

    FROM oportunidad o

    INNER JOIN voluntario_tipo_actividad vta
      ON vta.id_tipo_actividad =
         o.id_tipo_actividad

    INNER JOIN usuario u
      ON u.id_usuario =
         vta.id_voluntario

    WHERE o.id_oportunidad = $1

      AND o.estado = 'PUBLICADA'

      AND o.eliminado_en IS NULL

      AND u.rol = 'VOLUNTARIO'

      AND u.estado_cuenta = 'ACTIVA'

    ON CONFLICT
      ON CONSTRAINT
        uq_notificacion_usuario_tipo_oportunidad

    DO NOTHING

    RETURNING
      id_notificacion,
      id_usuario,
      titulo,
      mensaje,
      tipo,
      id_oportunidad,
      creada_en;

  `;

  const { rows } = await db.query(
    query,
    [idOportunidad]
  );

  return rows;

};

// ======================================================
// CREAR NOTIFICACIÓN POR INSCRIPCIÓN ACEPTADA
// ACTIVIDAD 3.3.2
// ======================================================

const crearPorInscripcionAceptada = async (
  idInscripcion,
  db = pool
) => {

  const query = `

    INSERT INTO notificacion (
      id_usuario,
      titulo,
      mensaje,
      tipo,
      id_inscripcion
    )

    SELECT

      i.id_voluntario,

      'Inscripción aceptada',

      'Tu inscripción a "' ||
      o.titulo ||
      '" fue aceptada por la organización.',

      'INSCRIPCION_ACEPTADA',

      i.id_inscripcion

    FROM inscripcion i

    INNER JOIN oportunidad o
      ON o.id_oportunidad = i.id_oportunidad

    INNER JOIN usuario u
      ON u.id_usuario = i.id_voluntario

    WHERE i.id_inscripcion = $1

      AND i.estado = 'ACEPTADA'

      AND u.rol = 'VOLUNTARIO'

      AND u.estado_cuenta = 'ACTIVA'

    ON CONFLICT
      ON CONSTRAINT
        uq_notificacion_usuario_tipo_inscripcion

    DO NOTHING

    RETURNING
      id_notificacion,
      id_usuario,
      titulo,
      mensaje,
      tipo,
      id_inscripcion,
      creada_en;

  `;

  const { rows } = await db.query(
    query,
    [idInscripcion]
  );

  return rows;

};
// ======================================================
// CREAR NOTIFICACIÓN POR DONACIÓN COORDINADA
// ACTIVIDAD 3.3.2
// ======================================================

const crearPorDonacionCoordinada = async (
  idDonacion,
  db = pool
) => {

  const query = `

    INSERT INTO notificacion (
      id_usuario,
      titulo,
      mensaje,
      tipo,
      id_donacion
    )

    SELECT

      d.id_voluntario,

      'Donación aceptada',

      'La organización ' ||
      o.razon_social ||
      ' aceptó tu donación y coordinó su entrega. ' ||
      'Consultá los detalles en Mis Donaciones.',

      'DONACION_COORDINADA',

      d.id_donacion

    FROM donacion d

    INNER JOIN organizacion o
      ON o.id_organizacion = d.id_organizacion

    INNER JOIN usuario u
      ON u.id_usuario = d.id_voluntario

    WHERE d.id_donacion = $1

      AND d.estado = 'ACEPTADA'

      AND u.rol = 'VOLUNTARIO'

      AND u.estado_cuenta = 'ACTIVA'

    ON CONFLICT (id_usuario, tipo, id_donacion)
      WHERE tipo <> 'DONACION_COORDINACION_ACTUALIZADA'

    DO NOTHING

    RETURNING
      id_notificacion,
      id_usuario,
      titulo,
      mensaje,
      tipo,
      id_donacion,
      creada_en;

  `;

  const { rows } = await db.query(
    query,
    [idDonacion]
  );

  return rows;

};

// ======================================================
// NOTIFICAR CANCELACIÓN DE INSCRIPCIÓN ACEPTADA
// DESTINATARIO: ORGANIZACIÓN
// ACTIVIDAD 3.3.2
// ======================================================

const crearPorCancelacionInscripcionAceptada = async (
  idInscripcion,
  db = pool
) => {

  const query = `

    INSERT INTO notificacion (

      id_usuario,
      titulo,
      mensaje,
      tipo,
      id_inscripcion

    )

    SELECT

      u.id_usuario,

      'Inscripción cancelada',

      'Un voluntario canceló su inscripción aceptada a "' ||
      o.titulo ||
      '". Revisá las inscripciones de la actividad.',

      'INSCRIPCION_CANCELADA_ORGANIZACION',

      i.id_inscripcion

     FROM inscripcion i

    INNER JOIN oportunidad o
      ON o.id_oportunidad = i.id_oportunidad

    INNER JOIN organizacion org
      ON org.id_organizacion = o.id_organizacion

    INNER JOIN usuario u
      ON u.id_usuario = org.id_usuario

    WHERE i.id_inscripcion = $1

      AND i.estado = 'CANCELADA'

      AND u.rol = 'ORGANIZACION'

      AND u.estado_cuenta = 'ACTIVA'

    ON CONFLICT
      ON CONSTRAINT
        uq_notificacion_usuario_tipo_inscripcion

    DO NOTHING

    RETURNING

      id_notificacion,
      id_usuario,
      titulo,
      mensaje,
      tipo,
      id_inscripcion,
      creada_en;

  `;

  const { rows } = await db.query(
    query,
    [idInscripcion]
  );

  return rows;

};

// ======================================================
// NOTIFICAR NUEVA DONACIÓN A ORGANIZACIÓN
// ACTIVIDAD 3.3.2
// ======================================================

const crearPorNuevaDonacionOrganizacion = async (
  idDonacion,
  db = pool
) => {

  const query = `

    INSERT INTO notificacion (

      id_usuario,
      titulo,
      mensaje,
      tipo,
      id_donacion

    )

    SELECT

      u.id_usuario,

      'Nuevo ofrecimiento',

      'Recibiste un nuevo ofrecimiento de ' ||
      c.nombre ||
      '. Consultá los detalles para gestionarlo.',

      'NUEVA_DONACION_ORGANIZACION',

      d.id_donacion

    FROM donacion d

    INNER JOIN organizacion org
      ON org.id_organizacion = d.id_organizacion

    INNER JOIN usuario u
      ON u.id_usuario = org.id_usuario

    INNER JOIN categoria_donacion c
      ON c.id_categoria_donacion =
         d.id_categoria_donacion

    WHERE d.id_donacion = $1

      AND d.estado = 'PENDIENTE'

      AND u.rol = 'ORGANIZACION'

      AND u.estado_cuenta = 'ACTIVA'

    ON CONFLICT (id_usuario, tipo, id_donacion)
      WHERE tipo <> 'DONACION_COORDINACION_ACTUALIZADA'

    DO NOTHING

    RETURNING

      id_notificacion,
      id_usuario,
      titulo,
      mensaje,
      tipo,
      id_donacion,
      creada_en;

  `;


  const { rows } =
    await db.query(
      query,
      [idDonacion]
    );


  return rows;

};

// ======================================================
// NOTIFICAR CANCELACIÓN DE ACTIVIDAD
// VOLUNTARIOS PENDIENTES Y ACEPTADOS
// ACTIVIDAD 3.3.2
// ======================================================

const crearPorOportunidadCancelada = async (
  idOportunidad,
  db = pool
) => {

  const query = `

    INSERT INTO notificacion (

      id_usuario,
      titulo,
      mensaje,
      tipo,
      id_oportunidad

    )

    SELECT DISTINCT

      u.id_usuario,

      'Actividad cancelada',

      CASE
        WHEN i.estado = 'PENDIENTE' THEN
          'La organización canceló la actividad "' ||
          o.titulo ||
          '". Tu solicitud fue rechazada debido a la cancelación.'
        ELSE
          'La organización canceló la actividad "' ||
          o.titulo ||
          '" en la que estabas inscripto.'
      END,

      'OPORTUNIDAD_CANCELADA',

      o.id_oportunidad

    FROM oportunidad o

    INNER JOIN inscripcion i
      ON i.id_oportunidad = o.id_oportunidad

    INNER JOIN usuario u
      ON u.id_usuario = i.id_voluntario

    WHERE o.id_oportunidad = $1

      AND o.estado = 'CANCELADA'

      AND i.estado IN (
        'PENDIENTE',
        'ACEPTADA'
      )

      AND u.rol = 'VOLUNTARIO'

      AND u.estado_cuenta = 'ACTIVA'

    ON CONFLICT
      ON CONSTRAINT
        uq_notificacion_usuario_tipo_oportunidad

    DO NOTHING

    RETURNING

      id_notificacion,
      id_usuario,
      titulo,
      mensaje,
      tipo,
      id_oportunidad,
      creada_en;

  `;


  const { rows } =
    await db.query(
      query,
      [idOportunidad]
    );


  return rows;

};
// ======================================================
// OCULTAR NOTIFICACIÓN INDIVIDUAL
// MEJORAS UI/UX - ACTIVIDAD 2.13
// ======================================================

const ocultarNotificacion = async (
  idNotificacion,
  idUsuario
) => {

  const query = `

    UPDATE notificacion

    SET ocultada_en = COALESCE(
      ocultada_en,
      NOW()
    )

    WHERE id_notificacion = $1

      AND id_usuario = $2

    RETURNING
      id_notificacion,
      leida_en,
      ocultada_en;

  `;

  const { rows } = await pool.query(
    query,
    [
      idNotificacion,
      idUsuario
    ]
  );

  return rows[0] || null;

};
// ======================================================
// RESTAURAR NOTIFICACIÓN OCULTADA
// MEJORAS UI/UX - ACTIVIDAD 2.13
// ======================================================

const restaurarNotificacion = async (
  idNotificacion,
  idUsuario
) => {

  const query = `

    UPDATE notificacion

    SET ocultada_en = NULL

    WHERE id_notificacion = $1

      AND id_usuario = $2

    RETURNING
      id_notificacion,
      leida_en,
      ocultada_en;

  `;

  const { rows } = await pool.query(
    query,
    [
      idNotificacion,
      idUsuario
    ]
  );

  return rows[0] || null;

};

// ======================================================
// MARCAR TODAS LAS NOTIFICACIONES VISIBLES COMO LEÍDAS
// MEJORAS UI/UX - ACTIVIDAD 2.13
// ======================================================

const marcarTodasComoLeidas = async (
  idUsuario
) => {

  const query = `

    UPDATE notificacion

    SET leida_en = NOW()

    WHERE id_usuario = $1

      AND leida_en IS NULL

      AND ocultada_en IS NULL;

  `;

  const resultado = await pool.query(
    query,
    [idUsuario]
  );

  return resultado.rowCount;

};
// ======================================================
// OCULTAR TODAS LAS NOTIFICACIONES LEÍDAS
// MEJORAS UI/UX - ACTIVIDAD 2.13
// ======================================================

const ocultarNotificacionesLeidas = async (
  idUsuario
) => {

  const query = `

    UPDATE notificacion

    SET ocultada_en = NOW()

    WHERE id_usuario = $1

      AND leida_en IS NOT NULL

      AND ocultada_en IS NULL;

  `;

  const resultado = await pool.query(
    query,
    [idUsuario]
  );

  return resultado.rowCount;

};
// ======================================================
// OCULTAR TODAS LAS NOTIFICACIONES VISIBLES
// MEJORAS UI/UX - ACTIVIDAD 2.13
// ======================================================

const ocultarTodasLasNotificaciones = async (
  idUsuario
) => {

  const query = `

    UPDATE notificacion

    SET ocultada_en = NOW()

    WHERE id_usuario = $1

      AND ocultada_en IS NULL;

  `;

  const resultado = await pool.query(
    query,
    [idUsuario]
  );

  return resultado.rowCount;

};

// ======================================================
// NOTIFICACIÓN POR RECHAZO AUTOMÁTICO DE INSCRIPCIÓN
// F3.C.17
// ======================================================

const crearPorRechazoAutomaticoInscripcion = async (
  idInscripcion,
  db = pool
) => {

  const query = `
    INSERT INTO notificacion (
      id_usuario,
      titulo,
      mensaje,
      tipo,
      id_inscripcion
    )

    SELECT

      i.id_voluntario,

      'Inscripciones cerradas',

      'Tu solicitud para participar en "' ||
      o.titulo ||
      '" no fue aceptada debido al cierre de las inscripciones.',

      'INSCRIPCION_RECHAZADA',

      i.id_inscripcion

    FROM inscripcion i

    INNER JOIN oportunidad o
      ON o.id_oportunidad = i.id_oportunidad

    INNER JOIN usuario u
      ON u.id_usuario = i.id_voluntario

    WHERE i.id_inscripcion = $1

      AND i.estado = 'RECHAZADA'

      AND u.rol = 'VOLUNTARIO'

      AND u.estado_cuenta = 'ACTIVA'

    ON CONFLICT
      ON CONSTRAINT
        uq_notificacion_usuario_tipo_inscripcion

    DO NOTHING

    RETURNING
      id_notificacion,
      id_usuario,
      titulo,
      mensaje,
      tipo,
      id_inscripcion,
      creada_en;
  `;

  const { rows } = await db.query(
    query,
    [idInscripcion]
  );

  return rows;

};

// ======================================================
// NOTIFICACIÓN DE CIERRE AUTOMÁTICO
// F3.C.17
// ======================================================

const crearPorCierreAutomaticoOportunidad = async (
  idOportunidad,
  db = pool
) => {

  const query = `

    INSERT INTO notificacion (

      id_usuario,
      titulo,
      mensaje,
      tipo,
      id_oportunidad

    )

    SELECT

      u.id_usuario,

      'Inscripciones cerradas',

      'Las inscripciones de "' ||
      o.titulo ||
      '" se cerraron automáticamente al alcanzar la fecha de finalización. Ya podés gestionar la finalización de la actividad.',

      'OPORTUNIDAD_CERRADA_AUTOMATICAMENTE',

      o.id_oportunidad

    FROM oportunidad o

    INNER JOIN organizacion org
      ON org.id_organizacion = o.id_organizacion

    INNER JOIN usuario u
      ON u.id_usuario = org.id_usuario

    WHERE o.id_oportunidad = $1

      AND o.estado = 'CERRADA'

      AND u.rol = 'ORGANIZACION'

      AND u.estado_cuenta = 'ACTIVA'

    ON CONFLICT
      ON CONSTRAINT
        uq_notificacion_usuario_tipo_oportunidad

    DO NOTHING

    RETURNING

      id_notificacion,
      id_usuario,
      titulo,
      mensaje,
      tipo,
      id_oportunidad,
      creada_en;

  `;

  const { rows } = await db.query(
    query,
    [idOportunidad]
  );

  return rows;

};

// ======================================================
// F3.D - NOTIFICACIONES POR GESTIÓN DE DONACIONES
// ======================================================

const EVENTOS_GESTION_DONACION = Object.freeze({
  DONACION_RECHAZADA: {
    estado: 'RECHAZADA',
    titulo: 'Donación rechazada',
    mensaje: 'La organización no pudo aceptar tu ofrecimiento. Consultá el motivo del rechazo.',
  },
  DONACION_RECIBIDA: {
    estado: 'RECIBIDA',
    titulo: 'Donación recibida',
    mensaje: 'La organización confirmó la recepción de tu aporte. ¡Gracias por contribuir con tu comunidad!',
  },
  DONACION_COORDINACION_ACTUALIZADA: {
    estado: 'ACEPTADA',
    titulo: 'Coordinación actualizada',
    mensaje: 'La organización actualizó los datos de entrega de tu donación. Consultá la nueva información.',
  },
});

// Se llama dentro de la transacción que modifica la donación. Las ediciones
// sin cambios efectivos se descartan bajo el bloqueo de la fila de donación.
const crearPorGestionDonacion = async (idDonacion, tipo, db) => {
  const evento = EVENTOS_GESTION_DONACION[tipo];

  if (!Object.hasOwn(EVENTOS_GESTION_DONACION, tipo)) {
    throw new Error('Tipo de evento de donación no válido');
  }

  const query = `
    INSERT INTO notificacion (
      id_usuario, titulo, mensaje, tipo, id_donacion
    )
    SELECT d.id_voluntario, $2, $3, $4, d.id_donacion
    FROM donacion d
    INNER JOIN usuario u ON u.id_usuario = d.id_voluntario
    WHERE d.id_donacion = $1
      AND d.estado = $5
      AND u.rol = 'VOLUNTARIO'
      AND u.estado_cuenta = 'ACTIVA'
    ON CONFLICT (id_usuario, tipo, id_donacion)
      WHERE tipo <> 'DONACION_COORDINACION_ACTUALIZADA'
    DO NOTHING
    RETURNING id_notificacion, id_usuario, titulo, mensaje,
      tipo, id_donacion, creada_en;
  `;

  const { rows } = await db.query(query, [
    idDonacion, evento.titulo, evento.mensaje, tipo, evento.estado,
  ]);

  return rows;
};

// ======================================================
// EXPORTACIONES
// ======================================================

module.exports = {

  crear,

  listarPorUsuario,

  marcarComoLeida,

  contarNoLeidas,

  ocultarNotificacion,

  restaurarNotificacion,

  marcarTodasComoLeidas,

  ocultarNotificacionesLeidas,

  ocultarTodasLasNotificaciones,

  buscarDestinatariosPorTipoActividad,

  crearPorOportunidadPublicada,

  crearPorInscripcionAceptada,

  crearPorDonacionCoordinada,

  crearPorGestionDonacion,

  crearPorCancelacionInscripcionAceptada,

  crearPorNuevaDonacionOrganizacion,
  crearPorCierreAutomaticoOportunidad,

  crearPorOportunidadCancelada,
  crearPorRechazoAutomaticoInscripcion,

};