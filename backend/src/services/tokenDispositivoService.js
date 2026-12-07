const tokenDispositivoRepository =
    require('../repositories/tokenDispositivoRepository');


// ======================================================
// VALIDACIONES
// ======================================================

const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const expoTokenRegex =
    /^Expo(?:nent)?PushToken\[[^\]\s]{8,}\]$/;


const crearError = (
    mensaje,
    status,
    codigo = null
) => {

    const error = new Error(mensaje);

    error.status = status;

    if (codigo) {
        error.codigo = codigo;
    }

    return error;

};


// ======================================================
// VALIDAR IDENTIDAD
// ======================================================

const validarUsuario = idUsuario => {

    if (
        typeof idUsuario !== 'string' ||
        !uuidRegex.test(idUsuario)
    ) {

        throw crearError(
            'El identificador de usuario no es válido',
            400
        );

    }

};


const validarSesion = idSesion => {

    if (
        typeof idSesion !== 'string' ||
        !uuidRegex.test(idSesion)
    ) {

        throw crearError(
            'Se requiere una sesión válida para gestionar dispositivos',
            403,
            'SESION_DISPOSITIVO_REQUERIDA'
        );

    }

};


// ======================================================
// VALIDAR TOKEN
// ======================================================

const validarToken = token => {

    if (
        typeof token !== 'string' ||
        token.length > 512 ||
        !expoTokenRegex.test(token)
    ) {

        throw crearError(
            'El token de dispositivo no es válido',
            400
        );

    }

};


// ======================================================
// REGISTRAR TOKEN ASOCIADO A SESION
// ======================================================

const registrarToken = async ({
    idUsuario,
    idSesion,
    token,
    plataforma
}) => {

    validarUsuario(idUsuario);

    validarSesion(idSesion);

    validarToken(token);


    if (typeof plataforma !== 'string') {

        throw crearError(
            'La plataforma no es válida',
            400
        );

    }

    const plataformaNormalizada =
        plataforma.trim().toUpperCase();

    if (
        !['ANDROID', 'IOS'].includes(
            plataformaNormalizada
        )
    ) {

        throw crearError(
            'La plataforma debe ser ANDROID o IOS',
            400
        );

    }

    const dispositivo =
        await tokenDispositivoRepository.registrar(
            idUsuario,
            token,
            plataformaNormalizada,
            idSesion
        );

    if (!dispositivo) {

        throw crearError(
            'No fue posible asociar el dispositivo a la sesión actual',
            409,
            'ASOCIACION_DISPOSITIVO_NO_DISPONIBLE'
        );

    }

    return dispositivo;

};


// ======================================================
// DESACTIVAR TOKEN DE LA SESION
// ======================================================

const desactivarToken = async ({
    idUsuario,
    idSesion,
    token
}) => {

    validarUsuario(idUsuario);

    validarSesion(idSesion);

    validarToken(token);

    return tokenDispositivoRepository.desactivar(
        idUsuario,
        token,
        idSesion
    );

};


// ======================================================
// EXPORTACIONES
// ======================================================

module.exports = {
    registrarToken,
    desactivarToken
};