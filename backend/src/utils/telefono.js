// ======================================================
// UTILIDADES DE TELEFONOS INTERNACIONALES
// MEJORAS UI/UX - ACTIVIDAD 5.4
// ======================================================

const TELEFONO_INTERNACIONAL_REGEX =
    /^\+[1-9]\d{6,14}$/;


// ======================================================
// NORMALIZAR TELEFONO INTERNACIONAL
// ======================================================

function normalizarTelefonoInternacional(telefono) {

    if (typeof telefono !== 'string') {

        return null;

    }


    const telefonoNormalizado = telefono

        .trim()

        .replace(/[\s()-]/g, '');


    if (
        !TELEFONO_INTERNACIONAL_REGEX.test(
            telefonoNormalizado
        )
    ) {

        return null;

    }


    return telefonoNormalizado;

}


// ======================================================
// NORMALIZAR TELEFONO DE VOLUNTARIO
// COMPATIBILIDAD CON FORMATOS ANTERIORES
// ======================================================

function normalizarTelefonoVoluntario(telefono) {

    if (telefono == null) {

        return null;

    }

    if (typeof telefono !== 'string') {

        return null;

    }

    const valor = telefono.trim();

    if (!valor) {

        return null;

    }


    // FORMATO INTERNACIONAL

    const internacional =
        normalizarTelefonoInternacional(valor);

    if (internacional) {

        return internacional;

    }


    // COMPATIBILIDAD CON NUMEROS ANTERIORES

    if (/^\d{7,15}$/.test(valor)) {

        return valor;

    }


    return null;

}

// ======================================================
// VALIDAR CELULAR ARGENTINO INTERNACIONAL
// ======================================================

function esCelularArgentino(telefono) {

    const normalizado =
        normalizarTelefonoInternacional(telefono);

    return (

        normalizado !== null &&

        /^\+549[1-9]\d{9}$/.test(normalizado)

    );

}
// ======================================================
// EXPORTACIONES
// ======================================================

module.exports = {

    normalizarTelefonoInternacional,

    normalizarTelefonoVoluntario,

    esCelularArgentino,

};