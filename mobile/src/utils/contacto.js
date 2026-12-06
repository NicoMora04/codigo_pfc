import {
    Linking,
} from 'react-native';


// ======================================================
// NORMALIZACIÓN DE TEXTO
// ======================================================

export function normalizarContactoTexto(valor) {

    return typeof valor === 'string'

        ? valor.trim()

        : '';

}


// ======================================================
// CONSTRUIR ENLACE DE CORREO ELECTRÓNICO
// ======================================================

export function obtenerUrlCorreo(valor) {

    const correo =
        normalizarContactoTexto(valor);


    if (
        !/^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(correo)
    ) {

        return null;

    }


    return `mailto:${encodeURIComponent(correo)}`;

}


// ======================================================
// CONSTRUIR ENLACE TELEFÓNICO
// COMPATIBILIDAD CON NÚMEROS ANTERIORES
// ======================================================

export function obtenerUrlTelefono(valor) {

    const telefono =
        normalizarContactoTexto(valor);


    const numero = telefono.replace(
        /[\s().-]/g,
        ''
    );


    if (!/^\+?\d{5,15}$/.test(numero)) {

        return null;

    }


    return `tel:${numero}`;

}


// ======================================================
// CONSTRUIR ENLACE WEB
// ======================================================

export function obtenerUrlWeb(valor) {

    const texto =
        normalizarContactoTexto(valor);


    if (!/^https?:\/\//i.test(texto)) {

        return null;

    }


    try {

        const url = new URL(texto);


        if (!url.hostname) {

            return null;

        }


        return url.href;

    }

    catch {

        return null;

    }

}


// ======================================================
// ABRIR INFORMACIÓN DE CONTACTO
// ======================================================

export async function abrirContacto(

    url,

    onError

) {

    if (!url) {

        onError?.(

            'La información de contacto no es válida.'

        );

        return false;

    }


    try {

        await Linking.openURL(url);

        return true;

    }

    catch {

        onError?.(

            'No encontramos una aplicación disponible para abrir esta información de contacto.'

        );

        return false;

    }

}