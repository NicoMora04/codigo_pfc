const pool = require('../config/db');
const identidad = require('../services/identidadInstitucionalPublicada');


// ======================================================
// DIRECTORIO INSTITUCIONAL DE ORGANIZACIONES
// MEJORAS UI/UX - ACTIVIDAD 5.4
// ======================================================

exports.listarOrganizacionesInstitucionales =
    async (filtros = {}) => {

        const {
            nombre,
            idTipoActividad,
            ubicacion,
        } = filtros;

        const valores = [];
        const sincronizar = identidad.habilitada();

        const condiciones = [

            `u.estado_cuenta = 'ACTIVA'`,

            `o.estado_verificacion = 'VERIFICADA'`,

        ];


        // ==============================================
        // FILTRO POR RAZÓN SOCIAL
        // ==============================================

        if (nombre) {

            valores.push(`%${nombre}%`);

            condiciones.push(
                sincronizar ? `(o.razon_social ILIKE $${valores.length} OR p.nombre_visible ILIKE $${valores.length})` : `o.razon_social ILIKE $${valores.length}`
            );

        }


        // ==============================================
        // FILTRO POR TIPO DE ACTIVIDAD
        // ==============================================

        if (idTipoActividad != null) {

            valores.push(idTipoActividad);

            condiciones.push(`

                EXISTS (

                    SELECT 1

                    FROM organizacion_tipo_actividad ota

                    WHERE ota.id_organizacion =
                        o.id_organizacion

                    AND ota.id_tipo_actividad =
                        $${valores.length}

                )

            `);

        }


        // ==============================================
        // FILTRO POR UBICACIÓN
        // ==============================================

        if (ubicacion) {

            valores.push(`%${ubicacion}%`);

            const indice = valores.length;

            condiciones.push(`

                (

                    ub.localidad ILIKE $${indice}

                    OR ub.provincia ILIKE $${indice}

                    OR CONCAT_WS(
                        ', ',
                        ub.localidad,
                        ub.provincia
                    ) ILIKE $${indice}

                )

            `);

        }


        // ==============================================
        // CONSULTAR ORGANIZACIONES
        // ==============================================

        const result = await pool.query(

            `

            SELECT

                o.id_organizacion,

                o.razon_social,

                o.descripcion
                    AS descripcion_institucional,

                o.estado_verificacion,

                o.foto_perfil_url,

                o.portada_url,

                ub.localidad,

                ub.provincia,


                (
                    p.id_perfil_publico IS NOT NULL
                ) AS tiene_perfil_publico,

                p.slug,


                COALESCE(

                    (

                        SELECT json_agg(

                            ta.nombre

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

                ) AS tipos_actividad
                ${sincronizar ? identidad.columnas : ''}

            FROM organizacion o

            INNER JOIN usuario u

                ON u.id_usuario =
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

            WHERE ${condiciones.join('\n AND ')}


            ORDER BY

                ${sincronizar ? "LOWER(COALESCE(NULLIF(p.nombre_visible, ''), o.razon_social))" : 'LOWER(o.razon_social)'} ASC,

                o.id_organizacion ASC

            `,

            valores

        );


        return sincronizar ? result.rows.map(identidad.proyectar) : result.rows;

    };


// ======================================================
// DETALLE INSTITUCIONAL DE ORGANIZACIÓN
// MEJORAS UI/UX - ACTIVIDAD 5.4
// ======================================================

exports.obtenerFichaInstitucionalPorId =
    async (idOrganizacion) => {
        const sincronizar = identidad.habilitada();

        const result = await pool.query(

            `

            SELECT

                o.id_organizacion,

                o.razon_social,

                o.descripcion
                    AS descripcion_institucional,

                o.estado_verificacion,

                o.foto_perfil_url,

                o.portada_url,
                CASE WHEN NOT EXISTS (
                    SELECT 1 FROM perfil_publico_organizacion moderado
                    WHERE moderado.id_organizacion = o.id_organizacion
                      AND moderado.estado_publicacion = 'OCULTO'
                ) THEN o.sitio_web_externo ELSE NULL END AS sitio_web_externo,


                -- ======================================
                -- CONTACTO INSTITUCIONAL AUTORIZADO
                -- ======================================

                CASE

                    WHEN o.contacto_institucional_visible
                        IS TRUE

                    THEN u.email

                    ELSE NULL

                END AS email_institucional,


                CASE

                    WHEN o.contacto_institucional_visible
                        IS TRUE

                    THEN o.telefono

                    ELSE NULL

                END AS telefono_institucional,


                -- ======================================
                -- DISPONIBILIDAD DEL PERFIL WEB
                -- ======================================

                (
                    p.id_perfil_publico IS NOT NULL
                ) AS tiene_perfil_publico,

                p.slug,


                -- ======================================
                -- UBICACIÓN
                -- ======================================

                ub.direccion,

                ub.localidad,

                ub.provincia,

                ub.latitud,

                ub.longitud,

                ub.es_aproximada,


                -- ======================================
                -- TIPOS DE ACTIVIDAD
                -- ======================================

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


                -- ======================================
                -- REPUTACIÓN
                -- ======================================

                reputacion.promedio
                    AS reputacion_promedio,

                reputacion.cantidad
                    AS reputacion_cantidad,

                reputacion.calificaciones
                    AS reputacion_calificaciones
                ${sincronizar ? identidad.columnas : ''}

            FROM organizacion o


            INNER JOIN usuario u

                ON u.id_usuario =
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

            LEFT JOIN LATERAL (

                SELECT

                    ROUND(
                        AVG(c.puntuacion)::numeric,
                        1
                    ) AS promedio,

                    COUNT(*)::integer
                        AS cantidad,

                    COALESCE(

                        JSON_AGG(

                            JSON_BUILD_OBJECT(

                                'id_calificacion',
                                c.id_calificacion,

                                'puntuacion',
                                c.puntuacion,

                                'comentario',
                                c.comentario,

                                'creada_en',
                                c.creada_en,

                                'oportunidad_titulo',
                                op.titulo

                            )

                            ORDER BY

                                c.creada_en DESC,

                                c.id_calificacion DESC

                        ),

                        '[]'::json

                    ) AS calificaciones


                FROM calificacion c


                INNER JOIN inscripcion i

                    ON i.id_inscripcion =
                        c.id_inscripcion


                INNER JOIN oportunidad op

                    ON op.id_oportunidad =
                        i.id_oportunidad


                WHERE op.id_organizacion =
                    o.id_organizacion

                    AND i.estado = 'COMPLETADA'

                    AND c.autor_rol = 'VOLUNTARIO'

            ) reputacion ON TRUE


            WHERE o.id_organizacion = $1

                AND u.estado_cuenta = 'ACTIVA'

                AND o.estado_verificacion =
                    'VERIFICADA'

            LIMIT 1

            `,

            [idOrganizacion]

        );


        if (result.rows.length === 0) {

            return null;

        }


        const organizacion = sincronizar ? identidad.proyectar(result.rows[0]) : result.rows[0];


        // ==============================================
        // OPORTUNIDADES DISPONIBLES
        // ==============================================

        const oportunidadesResult =

            await pool.query(

                `

                SELECT

                    op.id_oportunidad,
        (SELECT im.nombre_archivo FROM imagen_oportunidad im WHERE im.id_oportunidad = op.id_oportunidad) AS imagen_version,
                    (SELECT ta.nombre FROM tipo_actividad ta WHERE ta.id_tipo_actividad = op.id_tipo_actividad) AS tipo_actividad,

                    op.titulo,

                    op.descripcion,

                    op.fecha_inicio,

                    op.fecha_fin,

                    op.urgencia,
                    op.estado,
                    op.cupo_total,
                    (op.cupo_total IS NULL) AS cupo_ilimitado,
                    CASE WHEN op.cupo_total IS NULL THEN NULL ELSE GREATEST(
                        op.cupo_total - (
                            SELECT COUNT(*)::int
                            FROM inscripcion i
                            WHERE i.id_oportunidad = op.id_oportunidad
                              AND i.estado IN ('ACEPTADA', 'COMPLETADA', 'AUSENTE')
                        ), 0
                    ) END AS cupos_disponibles


                FROM oportunidad op


                WHERE op.id_organizacion = $1

                    AND op.estado = 'PUBLICADA'

                    AND op.eliminado_en IS NULL

                    -- Mostrar oportunidades publicadas y vigentes,
-- incluyendo actividades en curso y con cupo completo.

AND op.fecha_fin > NOW()


                ORDER BY op.fecha_inicio ASC

                `,

                [idOrganizacion]

            );


        return {

            ...organizacion,

            oportunidades:
                oportunidadesResult.rows,

        };

    };
