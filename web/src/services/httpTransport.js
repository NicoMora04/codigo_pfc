import { API_URL } from '../config/env.js'


// ======================================================
// TRANSPORTE HTTP BASE
// AUTH-W05
// ======================================================

async function httpFetch(path, options = {}) {

    if (
        typeof path !== 'string' ||
        !path.trim() ||
        path.startsWith('//') ||
        /^[a-z][a-z\d+.-]*:/i.test(path) ||
        path.includes('\\')
    ) {

        throw new Error(
            'Ruta de API no válida'
        )

    }

    const normalizedPath =
        path.startsWith('/')
            ? path
            : `/${path}`

    return fetch(

        `${API_URL}${normalizedPath}`,

        options

    )

}


export { httpFetch }