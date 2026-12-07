import { httpFetch } from './httpTransport.js'

import gestorSesion
    from './session/sessionManager.js'

import {
    crearClienteHttp,
} from './apiClientCore.js'


// ======================================================
// SOLICITUDES PUBLICAS
// ======================================================

async function apiFetch(path, options = {}) {

    return httpFetch(

        path,

        options

    )

}


// ======================================================
// SOLICITUDES AUTENTICADAS
// ======================================================

const clienteAutenticado =
    crearClienteHttp({

        transporte: httpFetch,

        gestorSesion,

    })


const apiFetchAutenticado =

    clienteAutenticado.apiFetchAutenticado


export {

    apiFetch,

    apiFetchAutenticado,

}