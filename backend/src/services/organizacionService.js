const organizacionRepository =
  require('../repositories/organizacionRepository');

const perfilPublicoService =
  require('./perfilPublicoService');


// ======================================================
// VOLVER A SOLICITAR VERIFICACIÓN
// ======================================================

exports.solicitarNuevaVerificacion = async (idUsuario) => {

  const organizacion =
    await organizacionRepository.solicitarNuevaVerificacion(
      idUsuario
    );

  if (!organizacion) {

    const error = new Error(
      'La organización no está rechazada o no existe'
    );

    error.status = 400;

    throw error;
  }

  return organizacion;

};

// ======================================================
// ACTUALIZAR DESCRIPCIÓN INSTITUCIONAL
// ACTIVIDAD 3.5.1
// ======================================================

exports.actualizarDescripcionInstitucional =
  async (
    idOrganizacion,
    descripcion
  ) => {

    // ================================================
    // 1. VALIDAR TIPO DE DATO
    // ================================================

    if (
      descripcion !== null &&
      typeof descripcion !== 'string'
    ) {

      const error = new Error(
        'La descripción institucional debe ser un texto'
      );

      error.status = 400;

      throw error;

    }


    // ================================================
    // 2. NORMALIZAR DESCRIPCIÓN
    // ================================================

    const descripcionNormalizada =
      descripcion?.trim() || null;


    // ================================================
    // 3. VALIDAR LONGITUD
    // ================================================

    if (
      descripcionNormalizada &&
      descripcionNormalizada.length > 500
    ) {

      const error = new Error(
        'La descripción institucional no puede superar los 500 caracteres'
      );

      error.status = 400;

      throw error;

    }


    // ================================================
    // 4. ACTUALIZAR EN BASE DE DATOS
    // ================================================

    const organizacion =
      await organizacionRepository
        .actualizarDescripcionInstitucional(
          idOrganizacion,
          descripcionNormalizada
        );


    // ================================================
    // 5. VERIFICAR RESULTADO
    // ================================================

    if (!organizacion) {

      const error = new Error(
        'No se encontró la organización'
      );

      error.status = 404;

      throw error;

    }


    // ================================================
    // 6. DEVOLVER DATOS ACTUALIZADOS
    // ================================================

    return organizacion;

  };

// ======================================================
// LISTAR ORGANIZACIONES DISPONIBLES PARA DONACIÓN
// ======================================================

exports.listarDisponiblesParaDonacion =
  async (filtros = {}) => {

    const {
      nombre,
      idTipoActividad,
      latitud,
      longitud,
      radioBusquedaKm
    } = filtros;


    const tieneLatitud =
      latitud != null &&
      latitud !== '';

    const tieneLongitud =
      longitud != null &&
      longitud !== '';

    const tieneRadio =
      radioBusquedaKm != null &&
      radioBusquedaKm !== '';


    const usaUbicacion =
      tieneLatitud ||
      tieneLongitud ||
      tieneRadio;


    if (
      usaUbicacion &&
      !(
        tieneLatitud &&
        tieneLongitud &&
        tieneRadio
      )
    ) {

      const error = new Error(
        'Para filtrar por cercanía deben indicarse latitud, longitud y radio'
      );

      error.status = 400;

      throw error;

    }

    let tipoActividadNormalizado =
      null;


    if (
      idTipoActividad != null &&
      idTipoActividad !== ''
    ) {

      const tipoNumero =
        Number(
          idTipoActividad
        );


      if (
        !Number.isInteger(
          tipoNumero
        ) ||
        tipoNumero <= 0
      ) {

        const error =
          new Error(
            'El tipo de actividad indicado no es válido'
          );


        error.status =
          400;


        throw error;

      }


      tipoActividadNormalizado =
        tipoNumero;

    }


    const filtrosNormalizados = {

      nombre:
        nombre?.trim() || null,

      idTipoActividad: tipoActividadNormalizado,

      latitud: null,

      longitud: null,

      radioBusquedaKm: null

    };


    if (usaUbicacion) {

      const latitudNumero =
        Number(latitud);

      const longitudNumero =
        Number(longitud);

      const radioNumero =
        Number(radioBusquedaKm);


      if (
        !Number.isFinite(latitudNumero) ||
        latitudNumero < -90 ||
        latitudNumero > 90
      ) {

        const error = new Error(
          'La latitud indicada no es válida'
        );

        error.status = 400;

        throw error;

      }


      if (
        !Number.isFinite(longitudNumero) ||
        longitudNumero < -180 ||
        longitudNumero > 180
      ) {

        const error = new Error(
          'La longitud indicada no es válida'
        );

        error.status = 400;

        throw error;

      }


      if (
        !Number.isFinite(radioNumero) ||
        radioNumero <= 0
      ) {

        const error = new Error(
          'El radio de búsqueda debe ser mayor que cero'
        );

        error.status = 400;

        throw error;

      }


      filtrosNormalizados.latitud =
        latitudNumero;

      filtrosNormalizados.longitud =
        longitudNumero;

      filtrosNormalizados.radioBusquedaKm =
        radioNumero;

    }


    // ======================================================
    // OBTENER ORGANIZACIONES DISPONIBLES
    // ======================================================

    const organizaciones =
      await organizacionRepository
        .listarDisponiblesParaDonacion(
          filtrosNormalizados
        );


    // ======================================================
    // NORMALIZIZAR RESPUESTA INSTITUCIONAL
    // MEJORAS UI/UX - ACTIVIDAD 2.3
    // ======================================================

    return organizaciones.map(organizacion => {

      // ====================================================
      // FUNCIONES AUXILIARES
      // ====================================================

      const normalizarTexto = valor =>

        typeof valor === 'string'

          ? valor.trim()

          : '';


      const normalizarImagen = (
        url,
        textoAlternativo
      ) => {

        const urlNormalizada =
          normalizarTexto(url);

        if (!urlNormalizada) {

          return null;

        }

        return {

          url: urlNormalizada,

          texto_alternativo:
            normalizarTexto(
              textoAlternativo
            ) || null,

        };

      };


      // ====================================================
      // IDENTIFICACIÓN INSTITUCIONAL
      // ====================================================

      const razonSocial =
        normalizarTexto(
          organizacion.razon_social
        );

      const tienePerfilPublico =

        organizacion.tiene_perfil_publico ===
          true;


      const nombreVisible =

        (
          tienePerfilPublico

            ? normalizarTexto(
                organizacion.nombre_visible
              )

            : ''
        )

        ||

        razonSocial

        ||

        'Organización social';


      // ====================================================
      // UBICACIÓN INSTITUCIONAL
      // ====================================================

      const localidad =
        normalizarTexto(
          organizacion.localidad
        ) || null;

      const provincia =
        normalizarTexto(
          organizacion.provincia
        ) || null;


      const ubicacionAproximada =

        localidad || provincia

          ? {

              localidad,

              provincia,

            }

          : null;


      // ====================================================
      // IMÁGENES DEL PERFIL PUBLICADO
      // ====================================================

      const portada =

        tienePerfilPublico

          ? normalizarImagen(

              organizacion.portada_url,

              organizacion
                .portada_texto_alternativo

            )

          : null;


      const logo =

        tienePerfilPublico

          ? normalizarImagen(

              organizacion.logo_url,

              organizacion
                .logo_texto_alternativo

            )

          : null;


      // ====================================================
      // RESPUESTA NORMALIZADA
      // ====================================================

      const resultado = {

        // Identificación.

        id_organizacion:
          organizacion.id_organizacion,

        razon_social:
          razonSocial,

        nombre_visible:
          nombreVisible,

        estado_verificacion:
          organizacion.estado_verificacion,


        // Perfil público.

        tiene_perfil_publico:
          tienePerfilPublico,

        slug:

          tienePerfilPublico

            ? normalizarTexto(
                organizacion.slug
              ) || null

            : null,


        // Ubicación.
        // Se conservan los atributos anteriores
        // para mantener la compatibilidad.

        latitud:
          organizacion.latitud ?? null,

        longitud:
          organizacion.longitud ?? null,

        localidad,

        provincia,

        es_aproximada:
          organizacion.es_aproximada ?? null,

        ubicacion_aproximada:
          ubicacionAproximada,


        // Tipos de actividad.

        tipos_actividad:

          Array.isArray(
            organizacion.tipos_actividad
          )

            ? organizacion.tipos_actividad

            : [],


        // Imágenes normalizadas.

        portada,

        logo,


        // Campos planos incorporados en F.4.
        // Se conservan durante la transición.

        portada_url:
          portada?.url ?? null,

        portada_texto_alternativo:
          portada?.texto_alternativo ?? null,

        logo_url:
          logo?.url ?? null,

        logo_texto_alternativo:
          logo?.texto_alternativo ?? null,

      };


      // ====================================================
      // DISTANCIA GEOGRÁFICA
      // ====================================================

      if (usaUbicacion) {

        const distanciaOriginal =
          organizacion.distancia_km;

        const tieneDistancia =

          distanciaOriginal != null &&

          String(distanciaOriginal).trim() !==
            '';


        const distancia =

          tieneDistancia

            ? Number(distanciaOriginal)

            : NaN;


        resultado.distancia_km =

          Number.isFinite(distancia) &&

          distancia >= 0

            ? distancia

            : null;

      }


      return resultado;

    });

  };

// ======================================================
// DETALLE DE ORGANIZACIÓN DISPONIBLE PARA DONACIÓN
// MEJORAS UI/UX - ACTIVIDAD 2.3
// ======================================================

exports.obtenerDetalleDisponibleDonacion =
  async (idOrganizacion) => {

    // ==================================================
    // 1. VALIDAR IDENTIFICADOR
    // ==================================================

    const uuidValido =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;


    if (

      typeof idOrganizacion !== 'string' ||

      !uuidValido.test(idOrganizacion)

    ) {

      const error = new Error(
        'El identificador de la organización no es válido'
      );

      error.status = 400;

      throw error;

    }


    // ==================================================
    // 2. OBTENER FICHA INSTITUCIONAL
    // ==================================================

    let ficha;

    try {

      ficha =
        await perfilPublicoService
          .obtenerFichaInstitucionalPorId(
            idOrganizacion
          );

    }

    catch (error) {

      if (error.status === 404) {

        const errorDisponibilidad =
          new Error(
            'La organización no está disponible para recibir donaciones'
          );

        errorDisponibilidad.status = 404;

        throw errorDisponibilidad;

      }

      throw error;

    }


    // ==================================================
    // 3. EXCLUIR INFORMACIÓN DE OPORTUNIDADES
    // ==================================================

    const {

      oportunidades,

      ...informacionInstitucional

    } = ficha;


    // ==================================================
    // 4. RECUPERAR UBICACIÓN INSTITUCIONAL
    // ==================================================

    const ubicacion =
      ficha.ubicacion_institucional;

    const ubicacionAproximada =
      ficha.ubicacion_aproximada;


    // ==================================================
    // 5. RESPETAR PRIVACIDAD DE LA UBICACIÓN
    // ==================================================

    const ubicacionExacta =

      ubicacion?.es_aproximada === false;


    const mapaDisponible =

      ubicacionExacta &&

      ubicacion?.mapa_disponible === true;


    const direccionPublica =

      ubicacionExacta

        ? ubicacion?.direccion || null

        : null;


    // ==================================================
    // 6. CONSTRUIR RESPUESTA PARA DONACIONES
    // ==================================================

    return {

      ...informacionInstitucional,


      // El servicio institucional solamente
      // devuelve organizaciones verificadas.

      estado_verificacion:
        'VERIFICADA',


      // Compatibilidad con la pantalla anterior.

      localidad:

        ubicacion?.localidad ??

        ubicacionAproximada?.localidad ??

        null,


      provincia:

        ubicacion?.provincia ??

        ubicacionAproximada?.provincia ??

        null,


      direccion:
        direccionPublica,


      es_aproximada:
        ubicacion?.es_aproximada ?? null,


      latitud:

        mapaDisponible

          ? ubicacion.latitud

          : null,


      longitud:

        mapaDisponible

          ? ubicacion.longitud

          : null,


      // Aplicar también la protección a la
      // estructura institucional anidada.

      ubicacion_institucional:

        ubicacion

          ? {

              ...ubicacion,

              direccion:
                direccionPublica,

              latitud:

                mapaDisponible

                  ? ubicacion.latitud

                  : null,

              longitud:

                mapaDisponible

                  ? ubicacion.longitud

                  : null,

              mapa_disponible:
                mapaDisponible,

            }

          : null,

    };

  };