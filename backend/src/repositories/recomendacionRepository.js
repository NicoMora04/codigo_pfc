const pool = require('../config/db');


// ======================================================
// OBTENER HISTORIAL DE PARTICIPACIÓN POR TIPO
// ======================================================

const obtenerHistorialPorTipo = async (
  idVoluntario
) => {

  const result = await pool.query(
    `
    SELECT
      o.id_tipo_actividad,

      SUM(
        CASE
          WHEN i.estado = 'COMPLETADA'
            THEN 6
          WHEN i.estado = 'ACEPTADA'
            THEN 4
          WHEN i.estado = 'PENDIENTE'
            THEN 1
          ELSE 0
        END
      )::int AS puntaje_historial

    FROM inscripcion i

    INNER JOIN oportunidad o
      ON o.id_oportunidad =
        i.id_oportunidad

    WHERE i.id_voluntario = $1

    GROUP BY
      o.id_tipo_actividad
    `,
    [idVoluntario]
  );


  return result.rows;

};


// ======================================================
// OBTENER OPORTUNIDADES CANDIDATAS
// ======================================================

const obtenerOportunidadesCandidatas =
  async (
    idVoluntario,
    ubicacion = null
  ) => {

    const valores = [
      idVoluntario
    ];

   const condiciones = [

  `usr_org.estado_cuenta = 'ACTIVA'`,

  `org.estado_verificacion = 'VERIFICADA'`,

  `o.estado = 'PUBLICADA'`,

  `o.fecha_fin > NOW()`,

  `o.eliminado_en IS NULL`,

      `
      NOT EXISTS (
        SELECT 1
        FROM inscripcion i_vol
        WHERE
          i_vol.id_oportunidad =
            o.id_oportunidad
          AND
          i_vol.id_voluntario = $1
      )
      `,

      `
      (o.cupo_total IS NULL OR (
        SELECT COUNT(*)::int
        FROM inscripcion i_cupo
        WHERE
          i_cupo.id_oportunidad =
            o.id_oportunidad
          AND
          i_cupo.estado IN ('ACEPTADA', 'COMPLETADA', 'AUSENTE')
      ) < o.cupo_total)
      `
    ];


    let selectDistancia = '';


    // ==================================================
    // FILTRO GEOGRÁFICO OPCIONAL
    // ==================================================

    if (
      ubicacion &&
      ubicacion.latitud != null &&
      ubicacion.longitud != null &&
      ubicacion.radioKm != null
    ) {

      valores.push(
        ubicacion.latitud
      );

      const indiceLatitud =
        valores.length;


      valores.push(
        ubicacion.longitud
      );

      const indiceLongitud =
        valores.length;


      valores.push(
        ubicacion.radioKm
      );

      const indiceRadio =
        valores.length;


      const expresionDistancia = `
        (
          6371 * 2 * ASIN(
            SQRT(
              POWER(
                SIN(
                  RADIANS(
                    u.latitud -
                    $${indiceLatitud}
                  ) / 2
                ),
                2
              )
              +
              COS(
                RADIANS(
                  $${indiceLatitud}
                )
              )
              *
              COS(
                RADIANS(
                  u.latitud
                )
              )
              *
              POWER(
                SIN(
                  RADIANS(
                    u.longitud -
                    $${indiceLongitud}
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
        AND ${expresionDistancia}
          <= $${indiceRadio}
      `);

    }


    const query = `
      SELECT
        o.id_oportunidad,
        (SELECT im.nombre_archivo FROM imagen_oportunidad im WHERE im.id_oportunidad = o.id_oportunidad) AS imagen_version,
        o.id_tipo_actividad,
        o.titulo,
        o.descripcion,
        o.fecha_inicio,
        o.fecha_fin,
        o.urgencia,
        o.estado,
        o.cupo_total,
        (o.cupo_total IS NULL) AS cupo_ilimitado,

        ta.nombre AS tipo_actividad,

        org.razon_social
          AS organizacion,

        u.latitud,
        u.longitud,
        u.direccion,
        u.localidad,
        u.provincia,
        u.es_aproximada

        ${selectDistancia},

        (
          SELECT COUNT(*)::int
          FROM inscripcion i
          WHERE
            i.id_oportunidad =
              o.id_oportunidad
            AND
            i.estado IN ('ACEPTADA', 'COMPLETADA', 'AUSENTE')
        ) AS cupos_ocupados,

        CASE WHEN o.cupo_total IS NULL THEN NULL ELSE GREATEST(
        o.cupo_total -
          (
            SELECT COUNT(*)::int
            FROM inscripcion i
            WHERE
              i.id_oportunidad =
                o.id_oportunidad
              AND
              i.estado IN ('ACEPTADA', 'COMPLETADA', 'AUSENTE')
          ),
          0
        ) END AS cupos_disponibles

      FROM oportunidad o

      INNER JOIN tipo_actividad ta
        ON ta.id_tipo_actividad =
          o.id_tipo_actividad

    INNER JOIN organizacion org
  ON org.id_organizacion =
    o.id_organizacion

INNER JOIN usuario usr_org
  ON usr_org.id_usuario =
    org.id_usuario

LEFT JOIN ubicacion u
  ON u.id_ubicacion =
    o.id_ubicacion

      WHERE
        ${condiciones.join('\n AND ')}

      ORDER BY
        o.fecha_inicio ASC
    `;


    const result =
      await pool.query(
        query,
        valores
      );


    return result.rows;

  };


module.exports = {
  obtenerHistorialPorTipo,
  obtenerOportunidadesCandidatas
};