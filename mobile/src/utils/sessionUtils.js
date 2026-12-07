// ======================================================
// UTILIDADES DEL SISTEMA DE SESIONES
// MEJORAS UI/UX - ACTIVIDAD 5.10
// ======================================================

export const SESSION_STORAGE_VERSION = 1;

export const ACCESS_TOKEN_REFRESH_MARGIN_MS = 30000;


// ======================================================
// 1. VALIDACIONES
// ======================================================

export function esUuidValido(valor) {

    return (
        typeof valor === 'string' &&
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
            .test(valor)
    );

}


export function esRefreshTokenValido(token) {

    return (
        typeof token === 'string' &&
        /^[a-f0-9]{64}$/.test(token)
    );

}


export function esAccessTokenValido(token) {

    return (
        typeof token === 'string' &&
        /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/
            .test(token)
    );

}


export function esFechaValida(fecha) {

    return (
        typeof fecha === 'string' &&
        Number.isFinite(Date.parse(fecha))
    );

}


export function esUsuarioValido(usuario) {

    return Boolean(

        usuario &&

        esUuidValido(usuario.id) &&

        typeof usuario.email === 'string' &&

        usuario.email.trim() !== '' &&

        [
            'VOLUNTARIO',
            'ORGANIZACION',
            'ADMIN'
        ].includes(usuario.rol)

    );

}


// ======================================================
// 2. VALIDAR INFORMACION DE SESION
// ======================================================

export function esInformacionSesionValida(sesion) {

    if (

        !sesion ||

        !esUuidValido(sesion.id) ||

        !esFechaValida(sesion.expiraEn) ||

        !esFechaValida(sesion.expiraAbsolutaEn)

    ) {

        return false;

    }


    return (

        Date.parse(sesion.expiraEn) <=

        Date.parse(sesion.expiraAbsolutaEn)

    );

}


// ======================================================
// 3. VALIDAR SESION ALMACENADA
// ======================================================

export function esSesionAlmacenadaValida(registro) {

    return Boolean(

        registro &&

        registro.version === SESSION_STORAGE_VERSION &&

        esAccessTokenValido(registro.accessToken) &&

        esRefreshTokenValido(registro.refreshToken) &&

        Number.isSafeInteger(registro.accessTokenExpiresAt) &&

        registro.accessTokenExpiresAt > 0 &&

        esInformacionSesionValida(registro.sesion) &&

        esUsuarioValido(registro.user)

    );

}


// ======================================================
// 4. NORMALIZAR RESPUESTA DEL BACKEND
// ======================================================

export function construirSesionDesdeRespuesta(

    respuesta,

    ahora = Date.now()

) {

    if (

        !respuesta ||

        !Number.isSafeInteger(respuesta.expiresIn) ||

        respuesta.expiresIn <= 0 ||

        respuesta.expiresIn > 3600 ||

        respuesta.tokenType !== 'Bearer'

    ) {

        throw new Error(
            'Respuesta de autenticacion invalida'
        );

    }


    const registro = {

        version:
            SESSION_STORAGE_VERSION,

        accessToken:
            respuesta.token,

        refreshToken:
            respuesta.refreshToken,

        accessTokenExpiresAt:
            ahora + respuesta.expiresIn * 1000,

        sesion: {

            id:
                respuesta.sesion?.id,

            expiraEn:
                respuesta.sesion?.expiraEn,

            expiraAbsolutaEn:
                respuesta.sesion?.expiraAbsolutaEn

        },

        user: {

            id:
                respuesta.user?.id,

            email:
                respuesta.user?.email,

            rol:
                respuesta.user?.rol

        }

    };


    if (!esSesionAlmacenadaValida(registro)) {

        throw new Error(
            'La respuesta contiene datos de sesion invalidos'
        );

    }


    return registro;

}


// ======================================================
// 5. COMPROBAR VIGENCIA
// ======================================================

export function requiereRenovacion(

    registro,

    ahora = Date.now(),

    margenMs = ACCESS_TOKEN_REFRESH_MARGIN_MS

) {

    if (!esSesionAlmacenadaValida(registro)) {

        return true;

    }


    return (

        registro.accessTokenExpiresAt <=

        ahora + margenMs

    );

}


export function esSesionExpirada(

    registro,

    ahora = Date.now()

) {

    if (!esSesionAlmacenadaValida(registro)) {

        return true;

    }


    return (

        Date.parse(registro.sesion.expiraEn) <= ahora ||

        Date.parse(registro.sesion.expiraAbsolutaEn) <= ahora

    );

}


// ======================================================
// 6. COMPARAR IDENTIDAD DE SESION
// ======================================================

export function esMismaSesion(primera, segunda) {

    return Boolean(

        primera?.sesion?.id &&

        segunda?.sesion?.id &&

        primera.sesion.id === segunda.sesion.id &&

        primera.user?.id === segunda.user?.id

    );

}


// ======================================================
// INTERPRETAR RETRY-AFTER
// ======================================================

export function calcularEsperaRetryAfter(

    valor,

    ahora = Date.now(),

    esperaPredeterminada = 60000

) {

    if (

        valor === undefined ||

        valor === null ||

        String(valor).trim() === ''

    ) {

        return esperaPredeterminada;

    }

    const texto =
        String(valor).trim();

    // Formato expresado en segundos.

    if (/^\d+$/.test(texto)) {

        const milisegundos =
            Number(texto) * 1000;

        return Number.isSafeInteger(milisegundos)

            ? Math.max(1000, milisegundos)

            : esperaPredeterminada;

    }

    // Formato expresado como fecha HTTP.

    const fecha =
        Date.parse(texto);

    if (Number.isFinite(fecha)) {

        return Math.max(

            1000,

            fecha - ahora

        );

    }

    return esperaPredeterminada;

}