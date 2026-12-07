import axios from 'axios';

import {
    crearControladoresApi
} from './apiClientCore.js';


// ======================================================
// FABRICA DEL CLIENTE HTTP CENTRALIZADO
// ======================================================

export function crearClienteApi({

    gestor,

    baseURL,

    adapter

}) {

    const configuracion = {

        baseURL,

        timeout: 20000

    };

    // Permite utilizar un transporte controlado
    // durante las pruebas automatizadas.

    if (adapter) {

        configuracion.adapter = adapter;

    }

    const cliente =
        axios.create(configuracion);

    const controladores =
        crearControladoresApi({

            gestor,

            baseURL,

            reenviarSolicitud: config => {

                return cliente.request(config);

            }

        });

    cliente.interceptors.request.use(

        controladores.prepararSolicitud,

        error => Promise.reject(error)

    );

    cliente.interceptors.response.use(

        controladores.procesarRespuesta,

        controladores.procesarError

    );

    return cliente;

}