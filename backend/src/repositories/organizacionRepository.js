const pool = require('../config/db');
const identidad = require('../services/identidadInstitucionalPublicada');




// ======================================================
// ACTUALIZAR DESCRIPCIÓN INSTITUCIONAL
// ACTIVIDAD 3.5.1
// ======================================================

exports.actualizarDescripcionInstitucional = async (
  idOrganizacion,
  descripcion
) => {

  const result = await pool.query(
    `
    UPDATE organizacion

    SET
      descripcion = $2,
      actualizado_en = CURRENT_TIMESTAMP

    WHERE id_organizacion = $1

    RETURNING
      id_organizacion,
      descripcion AS descripcion_institucional,
      actualizado_en
    `,
    [
      idOrganizacion,
      descripcion
    ]
  );

  return result.rows[0] || null;

};

// ======================================================
// LISTAR ORGANIZACIONES DISPONIBLES PARA DONACIÓN
// MEJORAS UI/UX - ACTIVIDAD 2.3
// ======================================================

exports.listarDisponiblesParaDonacion = async (
  filtros = {}
) => {

  const {

    nombre,

    idTipoActividad,

    latitud,

    longitud,

    radioBusquedaKm,

  } = filtros;


  const valores = [];
  const sincronizar = identidad.habilitada();


  // ====================================================
  // CONDICIONES DE DISPONIBILIDAD
  // ====================================================

  const condiciones = [

    `usr.estado_cuenta = 'ACTIVA'`,

    `o.estado_verificacion = 'VERIFICADA'`,

  ];


  let selectDistancia = '';

  let ordenamiento = `

    nombre_visible ASC,

    o.id_organizacion ASC

  `;


  // ====================================================
  // FILTRO POR NOMBRE
  // ====================================================

if (nombre) {

    valores.push(
        `%${nombre}%`
    );

    const indiceNombre =
        valores.length;

    condiciones.push(`

        ${sincronizar ? `(o.razon_social ILIKE $${indiceNombre} OR p.nombre_visible ILIKE $${indiceNombre})` : `o.razon_social ILIKE $${indiceNombre}`}

    `);

}


  // ====================================================
  // FILTRO POR TIPO DE ACTIVIDAD
  // ====================================================

  if (idTipoActividad != null) {

    valores.push(
      idTipoActividad
    );

    const indiceTipoActividad =
      valores.length;


    condiciones.push(`

      EXISTS (

        SELECT 1

        FROM organizacion_tipo_actividad ota_filtro

        WHERE ota_filtro.id_organizacion =
          o.id_organizacion

          AND ota_filtro.id_tipo_actividad =
            $${indiceTipoActividad}

      )

    `);

  }


  // ====================================================
  // FILTRO POR UBICACIÓN Y RADIO
  // ====================================================

  if (

    latitud != null &&

    longitud != null &&

    radioBusquedaKm != null

  ) {

    valores.push(latitud);

    const indiceLatitud =
      valores.length;


    valores.push(longitud);

    const indiceLongitud =
      valores.length;


    valores.push(radioBusquedaKm);

    const indiceRadio =
      valores.length;


    // Distancia geográfica mediante Haversine.
    //
    // El argumento de la raíz y del arco seno
    // se limita al intervalo [0, 1] para evitar
    // errores de precisión numérica.

    const expresionDistancia = `

      (

        6371 * 2 * ASIN(

          SQRT(

            LEAST(

              1.0,

              GREATEST(

                0.0,

                POWER(

                  SIN(

                    RADIANS(

                      ub.latitud -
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
                    ub.latitud
                  )

                )

                *

                POWER(

                  SIN(

                    RADIANS(

                      ub.longitud -
                        $${indiceLongitud}

                    ) / 2

                  ),

                  2

                )

              )

            )

          )

        )

      )

    `;


    selectDistancia = `

      ,

      ROUND(

        (${expresionDistancia})::numeric,

        2

      ) AS distancia_km

    `;


    condiciones.push(`

      ub.latitud IS NOT NULL

      AND ub.longitud IS NOT NULL

      AND ${expresionDistancia}
        <= $${indiceRadio}

    `);


    // Priorizar organizaciones cercanas.

    ordenamiento = `

      ${expresionDistancia} ASC,

      nombre_visible ASC,

      o.id_organizacion ASC

    `;

  }


  // ====================================================
  // CONSULTA PRINCIPAL
  // ====================================================

  const query = `

SELECT

    o.id_organizacion,

    o.razon_social,

    o.estado_verificacion,

    o.foto_perfil_url,

    o.portada_url,

    ${sincronizar ? "COALESCE(NULLIF(p.nombre_visible, ''),o.razon_social)" : 'o.razon_social'} AS nombre_visible,


      (

        p.id_perfil_publico IS NOT NULL

      ) AS tiene_perfil_publico,


      p.slug,


      ub.latitud,

      ub.longitud,

      ub.localidad,

      ub.provincia,

      ub.es_aproximada


      ${selectDistancia},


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


     o.foto_perfil_url AS logo_url,

NULL::text AS logo_texto_alternativo,

NULL::text AS portada_texto_alternativo
      ${sincronizar ? identidad.columnas : ''}


    FROM organizacion o


    INNER JOIN usuario usr

      ON usr.id_usuario =
        o.id_usuario


    LEFT JOIN ubicacion ub

      ON ub.id_ubicacion =
        o.id_ubicacion


    LEFT JOIN perfil_publico_organizacion p

      ON p.id_organizacion =
        o.id_organizacion

      AND p.estado_publicacion =
        'PUBLICADO'
      ${sincronizar ? identidad.uniones : ''}

    WHERE

      ${condiciones.join('\n AND ')}


    ORDER BY

      ${ordenamiento}

  `;


  // ====================================================
  // EJECUTAR CONSULTA
  // ====================================================

  const result =
    await pool.query(

      query,

      valores

    );


  return sincronizar ? result.rows.map(identidad.proyectar) : result.rows;

};
