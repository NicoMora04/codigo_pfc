// ======================================================
// UTILIDADES DE TELEFONOS INTERNACIONALES
// MEJORAS UI/UX - ACTIVIDAD 5.4
// ======================================================

const TELEFONO_INTERNACIONAL_REGEX =
    /^\+[1-9]\d{6,14}$/;


// ======================================================
// NORMALIZAR TELEFONO INTERNACIONAL
// ======================================================

export function normalizarTelefonoInternacional(telefono) {

    if (typeof telefono !== 'string') {

        return null;

    }

    const normalizado = telefono

        .trim()

        .replace(/[\s()-]/g, '');


    return TELEFONO_INTERNACIONAL_REGEX.test(normalizado)

        ? normalizado

        : null;

}


// ======================================================
// CONSTRUIR TELEFONO INTERNACIONAL
// ======================================================

export function construirTelefonoInternacional(

    codigoPais,

    numero

) {

    if (

        typeof codigoPais !== 'string' ||

        typeof numero !== 'string' ||

        !numero.trim()

    ) {

        return null;

    }


    return normalizarTelefonoInternacional(

        `${codigoPais}${numero}`

    );

}



// ======================================================
// VALIDAR NUMERO CELULAR ARGENTINO SIN PREFIJO
// ======================================================

export function validarTelefonoArgentina(numero) {

    if (typeof numero !== 'string') {

        return false;

    }

    return /^[1-9]\d{9}$/.test(
        numero.trim()
    );

}

// ======================================================
// CONSTRUIR ENLACE DE WHATSAPP
// ======================================================

export function obtenerUrlWhatsApp(telefono) {

    const normalizado =
        normalizarTelefonoInternacional(telefono);


    if (!normalizado) {

        return null;

    }


    const digits = normalizado.replace(/\D/g, '');


    return `https://wa.me/${digits}`;

}


// ======================================================
// CONSTRUIR ENLACE DE LLAMADA
// ======================================================

export function obtenerUrlLlamada(telefono) {

    const normalizado =
        normalizarTelefonoInternacional(telefono);


    if (!normalizado) {

        return null;

    }


    return `tel:${normalizado}`;

}

// ======================================================
// OBTENER NUMERO EDITABLE DE CELULAR ARGENTINO
// ======================================================

export function obtenerCelularArgentinaEditable(telefono) {

    if (typeof telefono !== 'string') {

        return '';

    }

    const valor = telefono.trim();

    const internacional =
        normalizarTelefonoInternacional(valor);


    // FORMATO INTERNACIONAL ACTUAL

    if (
        internacional &&
        /^\+549[1-9]\d{9}$/.test(internacional)
    ) {

        return internacional.slice(4);

    }


    // CONSERVAR FORMATOS ANTERIORES PARA SU CORRECCION

    return valor;

}
// ======================================================
// FORMATEAR CELULAR PARA VISUALIZACION
// ======================================================

export function formatearCelularArgentina(telefono) {

    if (typeof telefono !== 'string') {

        return '';

    }

    const valor = telefono.trim();

    const internacional =
        normalizarTelefonoInternacional(valor);


    if (
        internacional &&
        /^\+549[1-9]\d{9}$/.test(internacional)
    ) {

        return `+54 9 ${internacional.slice(4)}`;

    }


    // NO ALTERAR NUMEROS ANTERIORES

    return valor;

}