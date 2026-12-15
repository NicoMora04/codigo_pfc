const pool = require('../config/db');


// ======================================================
// CREAR OPORTUNIDAD
// ======================================================

exports.crearOportunidad = async (datos) => {

  const {
    idOrganizacion,
    idTipoActividad,
    idUbicacion,
    titulo,
    descripcion,
    requisitos,
    cupoTotal,
    fechaInicio,
    fechaFin,
    urgencia,
    estado,
    tipoUbicacion,
    radioKm
  } = datos;

  const result = await pool.query(
    `
    INSERT INTO oportunidad (
      id_organizacion,
      id_tipo_actividad,
      id_ubicacion,
      titulo,
      descripcion,
      requisitos,
      cupo_total,
      fecha_inicio,
      fecha_fin,
      urgencia,
      estado,
      tipo_ubicacion,
      radio_km
    )
    VALUES (
      $1, $2, $3, $4, $5, $6, $7,
      $8, $9, $10, $11, $12, $13
    )
    RETURNING *, (cupo_total IS NULL) AS cupo_ilimitado
    `,
    [
      idOrganizacion,
      idTipoActividad,
      idUbicacion,
      titulo,
      descripcion,
      requisitos,
      cupoTotal,
      fechaInicio,
      fechaFin,
      urgencia,
      estado,
      tipoUbicacion,
      radioKm
    ]
  );

  return result.rows[0];

};


exports.existeTipoActividad = async (idTipoActividad) => {

  const result = await pool.query(
    `
    SELECT id_tipo_actividad
    FROM tipo_actividad
    WHERE id_tipo_actividad = $1
    `,
    [idTipoActividad]
  );

  return result.rows.length > 0;
};

exports.existeUbicacion = async (idUbicacion) => {

  const result = await pool.query(
    `
    SELECT id_ubicacion
    FROM ubicacion
    WHERE id_ubicacion = $1
    `,
    [idUbicacion]
  );

  return result.rows.length > 0;
};


// ======================================================
// BUSCAR OPORTUNIDAD POR ID
// ======================================================

exports.buscarOportunidadPorId = async (idOportunidad) => {

 const result = await pool.query(
    `
    SELECT
      o.*,
        (SELECT im.nombre_archivo FROM imagen_oportunidad im WHERE im.id_oportunidad = o.id_oportunidad) AS imagen_version,
      (o.cupo_total IS NULL) AS cupo_ilimitado,
      ta.nombre AS tipo_actividad,
      u.latitud,
      u.longitud,
      u.localidad,
      u.provincia,
      u.es_aproximada,
      u.direccion
    FROM oportunidad o
    JOIN tipo_actividad ta
      ON ta.id_tipo_actividad = o.id_tipo_actividad
    LEFT JOIN ubicacion u
      ON u.id_ubicacion = o.id_ubicacion
    WHERE o.id_oportunidad = $1
    `,
    [idOportunidad]
  );

  return result.rows[0];
};


// ======================================================
// ACTUALIZAR OPORTUNIDAD
// ======================================================

exports.actualizarOportunidad = async (idOportunidad, datos) => {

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

  const result = await pool.query(
    `
    UPDATE oportunidad
    SET
      id_tipo_actividad = $1,
      id_ubicacion = $2,
      titulo = $3,
      descripcion = $4,
      requisitos = $5,
      cupo_total = $6,
      fecha_inicio = $7,
      fecha_fin = $8,
      urgencia = $9,
      tipo_ubicacion = $10,
      radio_km = $11,
      actualizado_en = CURRENT_TIMESTAMP
    WHERE id_oportunidad = $12
      AND estado = 'BORRADOR'
      AND eliminado_en IS NULL
    RETURNING *, (cupo_total IS NULL) AS cupo_ilimitado
    `,
    [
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
      radioKm,
      idOportunidad
    ]
  );

  return result.rows[0];
};




// ======================================================
// CANCELAR OPORTUNIDAD
// SOPORTE TRANSACCIONAL - ACTIVIDAD 3.3.2
// ======================================================

exports.cancelarOportunidad = async (
  idOportunidad,
  idOrganizacion,
  db = pool
) => {

  const query = `

    UPDATE oportunidad

    SET
      estado = 'CANCELADA',
      actualizado_en = CURRENT_TIMESTAMP

    WHERE id_oportunidad = $1

      AND id_organizacion = $2

     AND estado = 'PUBLICADA'

      AND eliminado_en IS NULL

    RETURNING *, (cupo_total IS NULL) AS cupo_ilimitado;

  `;


  const { rows } =
    await db.query(
      query,
      [
        idOportunidad,
        idOrganizacion
      ]
    );


  return rows[0] || null;

};

// ======================================================
// PUBLICAR OPORTUNIDAD
// ======================================================

// ======================================================
// PUBLICAR OPORTUNIDAD
// ACTIVIDAD 3.3.1 - INTEGRACIÓN TRANSACCIONAL
// ======================================================

exports.publicarOportunidad = async (
  idOportunidad,
  idOrganizacion,
  db = pool
) => {

  const query = `
    UPDATE oportunidad

    SET
      estado = 'PUBLICADA',
      actualizado_en = CURRENT_TIMESTAMP

    WHERE id_oportunidad = $1

      AND id_organizacion = $2

      AND estado = 'BORRADOR'

      AND eliminado_en IS NULL

      AND id_ubicacion IS NOT NULL

      AND tipo_ubicacion IS NOT NULL

    RETURNING *, (cupo_total IS NULL) AS cupo_ilimitado;
  `;

  const { rows } = await db.query(
    query,
    [
      idOportunidad,
      idOrganizacion
    ]
  );

  return rows[0] || null;

};

exports.buscarOportunidadesPorOrganizacion = async (
  idOrganizacion
) => {

  const result = await pool.query(
    `
    SELECT
      o.*,
        (SELECT im.nombre_archivo FROM imagen_oportunidad im WHERE im.id_oportunidad = o.id_oportunidad) AS imagen_version,
      (o.cupo_total IS NULL) AS cupo_ilimitado,
      ta.nombre AS tipo_actividad,
      org.razon_social AS organizacion,
      u.latitud,
      u.longitud,
      u.localidad,
      u.provincia,
      u.es_aproximada,
      u.direccion,
      (
        SELECT COUNT(*)::int
        FROM inscripcion i
        WHERE i.id_oportunidad = o.id_oportunidad
          AND i.estado IN (
  'ACEPTADA',
  'COMPLETADA',
  'AUSENTE'
)
      ) AS cupos_ocupados,

      (
        SELECT COUNT(*)::int
        FROM inscripcion i
        WHERE i.id_oportunidad = o.id_oportunidad
          AND i.estado = 'PENDIENTE'
      ) AS inscripciones_pendientes,

      (
  SELECT COUNT(*)::int
  FROM inscripcion i
  WHERE i.id_oportunidad = o.id_oportunidad
    AND o.estado = 'FINALIZADA'
    AND i.estado = 'COMPLETADA'
    AND NOT EXISTS (
      SELECT 1
      FROM calificacion c
      WHERE c.id_inscripcion = i.id_inscripcion
        AND c.autor_rol = 'ORGANIZACION'
    )
) AS calificaciones_pendientes,
 (
    SELECT COUNT(*)::int
    FROM inscripcion i
    WHERE i.id_oportunidad = o.id_oportunidad
      AND i.estado = 'ACEPTADA'
      AND o.estado = 'FINALIZADA'
) AS participaciones_pendientes,

      CASE WHEN o.cupo_total IS NULL THEN NULL ELSE GREATEST(
        o.cupo_total - (
          SELECT COUNT(*)::int
          FROM inscripcion i
          WHERE i.id_oportunidad = o.id_oportunidad
            AND i.estado IN (
  'ACEPTADA',
  'COMPLETADA',
  'AUSENTE'
)
        ),
        0
      ) END AS cupos_disponibles
    FROM oportunidad o
    INNER JOIN tipo_actividad ta
      ON ta.id_tipo_actividad = o.id_tipo_actividad
    INNER JOIN organizacion org
      ON org.id_organizacion = o.id_organizacion  
    LEFT JOIN ubicacion u
      ON u.id_ubicacion = o.id_ubicacion
    WHERE o.id_organizacion = $1
    AND o.eliminado_en IS NULL
    ORDER BY o.creado_en DESC
    `,
    [idOrganizacion]
  );

  return result.rows;
};


// ======================================================
// CERRAR INSCRIPCIONES MANUALMENTE
// F3.C.17
// ======================================================

exports.cerrarOportunidad = async (
  idOportunidad,
  idOrganizacion,
  db = pool
) => {

  const result = await db.query(
    `
    UPDATE oportunidad

    SET
      estado = 'CERRADA',
      cerrado_en = clock_timestamp(),
      actualizado_en = clock_timestamp()

    WHERE id_oportunidad = $1

      AND id_organizacion = $2

      AND estado = 'PUBLICADA'

      AND eliminado_en IS NULL

      AND fecha_fin > clock_timestamp()

    RETURNING *, (cupo_total IS NULL) AS cupo_ilimitado
    `,
    [
      idOportunidad,
      idOrganizacion
    ]
  );

  return result.rows[0] || null;

};


// ======================================================
// BUSCAR OPORTUNIDADES CUYA FECHA DE FIN YA SE ALCANZÓ
// Incluye oportunidades PUBLICADAS y CERRADAS.
// ======================================================

exports.buscarOportunidadesVencidasParaFinalizar = async (
  limite = 50
) => {

  const { rows } = await pool.query(
    `
    SELECT
      id_oportunidad,
      id_organizacion,
      titulo,
      estado,
      fecha_fin

    FROM oportunidad

    WHERE estado IN ('PUBLICADA', 'CERRADA')

      AND eliminado_en IS NULL

      AND fecha_fin <= clock_timestamp()

    ORDER BY
      fecha_fin ASC,
      id_oportunidad ASC

    LIMIT $1;
    `,
    [limite]
  );

  return rows;

};


// ======================================================
// FINALIZAR OPORTUNIDAD AL ALCANZAR FECHA_FIN
// La actualización condicional hace que el proceso sea
// seguro ante ejecuciones simultáneas del worker.
// ======================================================

exports.finalizarOportunidadVencida = async (
  idOportunidad,
  idOrganizacion,
  db = pool
) => {

  const result = await db.query(
    `
    UPDATE oportunidad

    SET
      estado = 'FINALIZADA',
      cerrado_en = COALESCE(cerrado_en, clock_timestamp()),
      finalizado_en = clock_timestamp(),
      actualizado_en = clock_timestamp()

    WHERE id_oportunidad = $1

      AND id_organizacion = $2

      AND estado IN ('PUBLICADA', 'CERRADA')

      AND eliminado_en IS NULL

      AND fecha_fin <= clock_timestamp()

    RETURNING *, (cupo_total IS NULL) AS cupo_ilimitado
    `,
    [
      idOportunidad,
      idOrganizacion
    ]
  );

  return result.rows[0] || null;

};


exports.finalizarOportunidad = async (
  idOportunidad
) => {

  const result = await pool.query(
    `
    UPDATE oportunidad
    SET
      estado = 'FINALIZADA',
      finalizado_en=now(),
      actualizado_en = now()
    WHERE id_oportunidad = $1
      AND estado = 'CERRADA'
      AND eliminado_en IS NULL
    RETURNING *, (cupo_total IS NULL) AS cupo_ilimitado
    `,
    [idOportunidad]
  );

  return result.rows[0];
};

// ======================================================
// ELIMINAR LÓGICAMENTE OPORTUNIDAD
// ======================================================

exports.eliminarLogicamenteOportunidad = async (
  idOportunidad
) => {

  const result = await pool.query(
    `
    UPDATE oportunidad
    SET
      eliminado_en = NOW(),
      actualizado_en = NOW()
    WHERE id_oportunidad = $1
      AND estado IN (
        'BORRADOR',
        'CANCELADA'
      )
      AND eliminado_en IS NULL
    RETURNING *, (cupo_total IS NULL) AS cupo_ilimitado;
    `,
    [idOportunidad]
  );

  return result.rows[0] || null;
};


exports.buscarOportunidadesPublicadas = async (

  filtros = {},

  idVoluntario = null

) => {

 const {

  nombre,

  organizacion,

  idOrganizacion,

  tipoActividad,

  urgencia,

  fecha,

  latitud,

  longitud,

  radioBusquedaKm

} = filtros;

  const valores = [];

  const condiciones = [

  // La organización debe encontrarse habilitada.
  `usr_org.estado_cuenta = 'ACTIVA'`,

  `org.estado_verificacion = 'VERIFICADA'`,


  // La oportunidad debe estar publicada.
  `o.estado = 'PUBLICADA'`,

  // No debe estar eliminada.
  `o.eliminado_en IS NULL`,

 // La oportunidad debe continuar vigente.
// Se permiten inscripciones durante la actividad.
`o.fecha_fin > NOW()`,



];

// ======================================================
// EXCLUIR OPORTUNIDADES OCULTADAS POR EL VOLUNTARIO
// MEJORAS UI/UX - ACTIVIDAD 1.13
// ======================================================

if (idVoluntario != null) {

  valores.push(idVoluntario);

  const indiceVoluntario = valores.length;


  condiciones.push(`

    NOT EXISTS (

      SELECT 1

      FROM inscripcion i_oculta

      WHERE i_oculta.id_oportunidad =
        o.id_oportunidad

        AND i_oculta.id_voluntario =
          $${indiceVoluntario}

        AND i_oculta.ocultada_en IS NOT NULL

    )

  `);

}

  let selectDistancia = '';
  // FILTRO: NOMBRE DE OPORTUNIDAD
  if (nombre != null) {

      valores.push(`%${nombre}%`);

      condiciones.push(
        `o.titulo ILIKE $${valores.length}`
      );
  }

  // FILTRO: NOMBRE DE ORGANIZACIÓN
if (organizacion != null) {

  valores.push(
    `%${organizacion}%`
  );

  condiciones.push(
    `org.razon_social ILIKE $${valores.length}`
  );
}
// ======================================================
// FILTRO EXACTO POR ORGANIZACIÓN
// MEJORAS UI/UX - ACTIVIDAD 1.13
// ======================================================

if (idOrganizacion != null) {

  valores.push(idOrganizacion);

  condiciones.push(

    `o.id_organizacion = $${valores.length}`

  );

}

  // FILTRO: TIPO DE ACTIVIDAD
  if (tipoActividad != null) {

    valores.push(tipoActividad);

    condiciones.push(
      `o.id_tipo_actividad = $${valores.length}`
    );
  }

  // FILTRO: URGENCIA
  if (urgencia != null) {

    valores.push(urgencia);

    condiciones.push(
      `o.urgencia = $${valores.length}`
    );
  }

  // FILTRO: FECHA
  if (fecha != null) {

    valores.push(fecha);
    const indiceFecha = valores.length;

    condiciones.push(`
      o.fecha_inicio < ($${indiceFecha}::date + INTERVAL '1 day')
      AND o.fecha_fin >= $${indiceFecha}::date
    `);
  }

  // FILTRO: UBICACIÓN Y RADIO DE BÚSQUEDA
  if (
    latitud != null &&
    longitud != null &&
    radioBusquedaKm != null
  ) {

    valores.push(latitud);
    const indiceLatitud = valores.length;

    valores.push(longitud);
    const indiceLongitud = valores.length;

    valores.push(radioBusquedaKm);
    const indiceRadio = valores.length;

    const expresionDistancia = `
      (
        6371 * 2 * ASIN(
          SQRT(
            POWER(
              SIN(
                RADIANS(
                  u.latitud - $${indiceLatitud}
                ) / 2
              ),
              2
            )
            +
            COS(RADIANS($${indiceLatitud}))
            * COS(RADIANS(u.latitud))
            * POWER(
                SIN(
                  RADIANS(
                    u.longitud - $${indiceLongitud}
                  ) / 2
                ),
                2
              )
          )
        )
      )
    `;

    selectDistancia = `,
      ROUND(
        (${expresionDistancia})::numeric,
        2
      ) AS distancia_km
    `;

    condiciones.push(`
      u.latitud IS NOT NULL
      AND u.longitud IS NOT NULL
      AND ${expresionDistancia} <= $${indiceRadio}
    `);
  }

  const query = `
    SELECT
      o.*,
        (SELECT im.nombre_archivo FROM imagen_oportunidad im WHERE im.id_oportunidad = o.id_oportunidad) AS imagen_version,
      (o.cupo_total IS NULL) AS cupo_ilimitado,
      ta.nombre AS tipo_actividad,
      org.razon_social AS organizacion,
      u.latitud,
      u.longitud,
      u.localidad,
      u.provincia,
      u.es_aproximada,
      u.direccion
      ${selectDistancia},
      (
        SELECT COUNT(*)::int
        FROM inscripcion i
        WHERE i.id_oportunidad = o.id_oportunidad
          AND i.estado IN (
  'ACEPTADA',
  'COMPLETADA',
  'AUSENTE'
)
      ) AS cupos_ocupados,

      CASE WHEN o.cupo_total IS NULL THEN NULL ELSE GREATEST(
        o.cupo_total - (
          SELECT COUNT(*)::int
          FROM inscripcion i
          WHERE i.id_oportunidad = o.id_oportunidad
            AND i.estado IN (
  'ACEPTADA',
  'COMPLETADA',
  'AUSENTE'
)
        ),
        0
      ) END AS cupos_disponibles
     
    FROM oportunidad o
    INNER JOIN tipo_actividad ta
      ON ta.id_tipo_actividad = o.id_tipo_actividad
    INNER JOIN organizacion org
  ON org.id_organizacion = o.id_organizacion

INNER JOIN usuario usr_org
  ON usr_org.id_usuario = org.id_usuario

LEFT JOIN ubicacion u
  ON u.id_ubicacion = o.id_ubicacion
    WHERE ${condiciones.join('\n AND ')}
    ORDER BY o.fecha_inicio ASC
  `;

  const result = await pool.query(
    query,
    valores
  );

  return result.rows;
};



// ======================================================
// OBTENER DETALLE DE OPORTUNIDAD PARA VOLUNTARIO
// ======================================================

exports.buscarOportunidadPublicadaPorId = async (
  idOportunidad
) => {

  const result = await pool.query(
    `
    SELECT
      o.*,
        (SELECT im.nombre_archivo FROM imagen_oportunidad im WHERE im.id_oportunidad = o.id_oportunidad) AS imagen_version,
      (o.cupo_total IS NULL) AS cupo_ilimitado,
      ta.nombre AS tipo_actividad,
      org.razon_social AS organizacion,
      u.latitud,
      u.longitud,
      u.localidad,
      u.provincia,
      u.es_aproximada,
      u.direccion,
        (
          SELECT COUNT(*)::int
          FROM inscripcion i
          WHERE i.id_oportunidad = o.id_oportunidad
            AND i.estado IN (
  'ACEPTADA',
  'COMPLETADA',
  'AUSENTE'
)
        ) AS cupos_ocupados,

        CASE WHEN o.cupo_total IS NULL THEN NULL ELSE GREATEST(
        o.cupo_total - (
            SELECT COUNT(*)::int
            FROM inscripcion i
            WHERE i.id_oportunidad = o.id_oportunidad
              AND i.estado IN (
  'ACEPTADA',
  'COMPLETADA',
  'AUSENTE'
)
          ),
          0
        ) END AS cupos_disponibles
    FROM oportunidad o
    INNER JOIN tipo_actividad ta
      ON ta.id_tipo_actividad = o.id_tipo_actividad
   INNER JOIN organizacion org
  ON org.id_organizacion = o.id_organizacion

INNER JOIN usuario usr_org
  ON usr_org.id_usuario = org.id_usuario

LEFT JOIN ubicacion u
  ON u.id_ubicacion = o.id_ubicacion

WHERE o.id_oportunidad = $1

  AND usr_org.estado_cuenta = 'ACTIVA'

  AND org.estado_verificacion = 'VERIFICADA'

  AND o.estado = 'PUBLICADA'

  AND o.eliminado_en IS NULL

AND o.fecha_fin > NOW()
    `,
    [idOportunidad]
  );

  return result.rows[0] || null;
};


// ======================================================
// OBTENER DETALLE DE OPORTUNIDAD PARA VOLUNTARIO
// INCLUYE ACCESO HISTÓRICO SI ESTUVO INSCRIPTO
// ======================================================

exports.buscarDetalleOportunidadVoluntario = async (
  idOportunidad,
  idVoluntario
) => {

  const result = await pool.query(
    `
    SELECT
      o.*,
        (SELECT im.nombre_archivo FROM imagen_oportunidad im WHERE im.id_oportunidad = o.id_oportunidad) AS imagen_version,
      (o.cupo_total IS NULL) AS cupo_ilimitado,
      ta.nombre AS tipo_actividad,
      org.razon_social AS organizacion,
      (
  usr_org.estado_cuenta = 'ACTIVA'
  AND org.estado_verificacion = 'VERIFICADA'
) AS organizacion_disponible,
      u.latitud,
      u.longitud,
      u.localidad,
      u.provincia,
      u.es_aproximada,
      u.direccion,

      (
        SELECT COUNT(*)::int
        FROM inscripcion i
        WHERE i.id_oportunidad = o.id_oportunidad
          AND i.estado IN (
  'ACEPTADA',
  'COMPLETADA',
  'AUSENTE'
)
      ) AS cupos_ocupados,

      CASE WHEN o.cupo_total IS NULL THEN NULL ELSE GREATEST(
        o.cupo_total - (
          SELECT COUNT(*)::int
          FROM inscripcion i
          WHERE i.id_oportunidad = o.id_oportunidad
            AND i.estado IN (
  'ACEPTADA',
  'COMPLETADA',
  'AUSENTE'
)
        ),
        0
      ) END AS cupos_disponibles

    FROM oportunidad o

    INNER JOIN tipo_actividad ta
      ON ta.id_tipo_actividad = o.id_tipo_actividad

    INNER JOIN organizacion org
  ON org.id_organizacion = o.id_organizacion

INNER JOIN usuario usr_org
  ON usr_org.id_usuario = org.id_usuario

LEFT JOIN ubicacion u
  ON u.id_ubicacion = o.id_ubicacion

    WHERE o.id_oportunidad = $1

  AND NOT EXISTS (

    SELECT 1

    FROM inscripcion i_oculta

    WHERE i_oculta.id_oportunidad =
      o.id_oportunidad

      AND i_oculta.id_voluntario = $2

      AND i_oculta.ocultada_en IS NOT NULL

  )

AND (

  (

    o.estado = 'PUBLICADA'

    AND o.fecha_fin > NOW()

    AND o.eliminado_en IS NULL

    AND usr_org.estado_cuenta = 'ACTIVA'

    AND org.estado_verificacion = 'VERIFICADA'

  )

  OR

    (

      o.estado IN (

        'PUBLICADA',

        'CERRADA',

        'FINALIZADA',

        'CANCELADA'

      )

      AND EXISTS (

        SELECT 1

        FROM inscripcion i_hist

        WHERE i_hist.id_oportunidad =
          o.id_oportunidad

          AND i_hist.id_voluntario = $2

      )

    )

  )
    `,
    [
      idOportunidad,
      idVoluntario
    ]
  );

  return result.rows[0] || null;
};