const organizacionInstitucionalRepository =
    require('../repositories/organizacionInstitucionalRepository');


// ======================================================
// FUNCIONES AUXILIARES
// ======================================================

const UUID_REGEX =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;


function crearError(status, mensaje) {

    const error = new Error(mensaje);

    error.status = status;

    return error;

}


function normalizarTexto(valor) {

    return typeof valor === 'string'

        ? valor.trim() || null

        : null;

}


function normalizarCoordenada(valor, minimo, maximo) {

    if (

        valor == null ||

        !['number', 'string'].includes(typeof valor) ||

        String(valor).trim() === ''

    ) {

        return null;

    }


    const numero = Number(valor);


    if (

        !Number.isFinite(numero) ||

        numero < minimo ||

        numero > maximo

    ) {

        return null;

    }


    return numero;

}


// ======================================================
// NORMALIZAR IDENTIDAD VISUAL INSTITUCIONAL
// ======================================================

function normalizarIdentidadVisual(organizacion) {

    const nombre =

        normalizarTexto(organizacion.identidad_publicada ? organizacion.nombre_visible : organizacion.razon_social) ||

        'Organización social';


    const fotoUrl =

        normalizarTexto(organizacion.foto_perfil_url);


    const portadaUrl =

        normalizarTexto(organizacion.portada_url);


    return {

        foto_perfil_url:
            fotoUrl,

        portada_url:
            portadaUrl,


        // Compatibilidad con OrganizationCard.

        logo:

            fotoUrl

                ? {

                    url: fotoUrl,

                    texto_alternativo:
                        normalizarTexto(organizacion.logo_texto_alternativo) || `Foto institucional de ${nombre}`,

                }

                : null,


        portada:

            portadaUrl

                ? {

                    url: portadaUrl,

                    texto_alternativo:
                        normalizarTexto(organizacion.portada_texto_alternativo) || `Portada institucional de ${nombre}`,

                }

                : null,

    };

}


// ======================================================
// NORMALIZAR UBICACIÓN APROXIMADA
// ======================================================

function normalizarUbicacionAproximada(organizacion) {

    const localidad =
        normalizarTexto(organizacion.localidad);

    const provincia =
        normalizarTexto(organizacion.provincia);


    return localidad || provincia

        ? {

            localidad,

            provincia,

        }

        : null;

}


// ======================================================
// NORMALIZAR UBICACIÓN INSTITUCIONAL
// ======================================================

function normalizarUbicacionInstitucional(organizacion) {

    const localidad =
        normalizarTexto(organizacion.localidad);

    const provincia =
        normalizarTexto(organizacion.provincia);

    const direccion =
        normalizarTexto(organizacion.direccion);


    const esAproximada =

        typeof organizacion.es_aproximada === 'boolean'

            ? organizacion.es_aproximada

            : null;


    const direccionVisible =

        esAproximada === false

            ? direccion

            : null;


    const latitud = normalizarCoordenada(

        organizacion.latitud,

        -90,

        90

    );


    const longitud = normalizarCoordenada(

        organizacion.longitud,

        -180,

        180

    );


    const mapaDisponible =

        esAproximada === false &&

        Boolean(direccionVisible) &&

        latitud !== null &&

        longitud !== null;


    if (

        !direccionVisible &&

        !localidad &&

        !provincia

    ) {

        return null;

    }


    return {

        direccion:
            direccionVisible,

        localidad,

        provincia,

        es_aproximada:
            esAproximada,

        latitud:

            mapaDisponible

                ? latitud

                : null,

        longitud:

            mapaDisponible

                ? longitud

                : null,

        mapa_disponible:
            mapaDisponible,

    };

}


// ======================================================
// NORMALIZAR INFORMACIÓN GENERAL
// ======================================================

function normalizarOrganizacion(organizacion) {

    const razonSocial =

        normalizarTexto(organizacion.razon_social) ||

        'Organización social';


    const tienePerfilPublico =

        organizacion.tiene_perfil_publico === true &&

        Boolean(normalizarTexto(organizacion.slug));


    return {

        id_organizacion:
            organizacion.id_organizacion,

        razon_social:
            razonSocial,

        nombre_visible:
            (organizacion.identidad_publicada && normalizarTexto(organizacion.nombre_visible)) || razonSocial,
        ...(organizacion.identidad_publicada ? { identidad_publicada: true } : {}),

        descripcion_institucional:

            normalizarTexto(
                organizacion.descripcion_institucional
            ),

        estado_verificacion:
            organizacion.estado_verificacion,

        tiene_perfil_publico:
            tienePerfilPublico,

        slug:

            tienePerfilPublico

                ? normalizarTexto(organizacion.slug)

                : null,

        ubicacion_aproximada:

            normalizarUbicacionAproximada(organizacion),

        tipos_actividad:

            Array.isArray(organizacion.tipos_actividad)

                ? organizacion.tipos_actividad

                : [],

        ...normalizarIdentidadVisual(organizacion),

    };

}


// ======================================================
// NORMALIZAR REPUTACIÓN
// ======================================================

function normalizarReputacion(organizacion) {

    return {

        promedio:

            organizacion.reputacion_promedio == null

                ? null

                : Number(
                    organizacion.reputacion_promedio
                ),

        cantidad:

            Number(
                organizacion.reputacion_cantidad || 0
            ),

        calificaciones:

            Array.isArray(
                organizacion.reputacion_calificaciones
            )

                ? organizacion.reputacion_calificaciones.map(

                    calificacion => ({

                        id_calificacion:
                            calificacion.id_calificacion,

                        puntuacion:
                            Number(calificacion.puntuacion),

                        comentario:
                            calificacion.comentario || null,

                        creada_en:
                            calificacion.creada_en,

                        oportunidad_titulo:
                            calificacion.oportunidad_titulo,

                    })

                )

                : [],

    };

}


// ======================================================
// LISTAR ORGANIZACIONES INSTITUCIONALES
// ======================================================

exports.listarOrganizacionesInstitucionales =
    async (filtros = {}) => {

        const nombre =
            normalizarTexto(filtros.nombre);

        const ubicacion =
            normalizarTexto(filtros.ubicacion);


        let idTipoActividad = null;


        if (

            filtros.idTipoActividad != null &&

            filtros.idTipoActividad !== ''

        ) {

            idTipoActividad =
                Number(filtros.idTipoActividad);


            if (

                !Number.isInteger(idTipoActividad) ||

                idTipoActividad <= 0

            ) {

                throw crearError(

                    400,

                    'El tipo de actividad indicado no es válido'

                );

            }

        }


        const organizaciones =

            await organizacionInstitucionalRepository

                .listarOrganizacionesInstitucionales({

                    nombre,

                    ubicacion,

                    idTipoActividad,

                });


        return organizaciones.map(
            normalizarOrganizacion
        );

    };


// ======================================================
// OBTENER DETALLE INSTITUCIONAL
// ======================================================

exports.obtenerFichaInstitucionalPorId =
    async (idOrganizacion) => {

        const idNormalizado =
            normalizarTexto(idOrganizacion);


        if (

            !idNormalizado ||

            !UUID_REGEX.test(idNormalizado)

        ) {

            throw crearError(

                400,

                'El identificador de la organización no es válido'

            );

        }


        const ficha =

            await organizacionInstitucionalRepository

                .obtenerFichaInstitucionalPorId(
                    idNormalizado
                );


        if (!ficha) {

            throw crearError(

                404,

                'Organización no encontrada o no disponible'

            );

        }


        const organizacion =
            normalizarOrganizacion(ficha);


        // ==============================================
        // IMÁGENES INSTITUCIONALES
        //
        // Compatibilidad temporal con los componentes
        // de detalle y el formulario de donaciones.
        // ==============================================

        const imagenes = [];


        if (organizacion.logo) {

            imagenes.push({

                tipo: 'LOGO',

                ...organizacion.logo,

            });

        }


        if (organizacion.portada) {

            imagenes.push({

                tipo: 'PORTADA',

                ...organizacion.portada,

            });

        }


        return {

            ...organizacion,

            email_institucional:

                normalizarTexto(
                    ficha.email_institucional
                ),

            telefono_institucional:

                normalizarTexto(
                    ficha.telefono_institucional
                ),

            ...(ficha.identidad_publicada ? {
                sitio_web_url: ficha.sitio_web_url,
                redes_sociales: ficha.redes_sociales,
            } : {}),
            sitio_web_externo: ficha.sitio_web_externo || null,

            ubicacion_institucional:

                normalizarUbicacionInstitucional(ficha),

            reputacion:

                normalizarReputacion(ficha),

            imagenes,

            oportunidades:

                Array.isArray(ficha.oportunidades)

                    ? ficha.oportunidades

                    : [],

        };

    };
