import {
    BACKEND_URL
} from '../config/api';

import sessionManager from './sessionManager';

import {
    crearClienteApi
} from './apiClientFactory';


// ======================================================
// CLIENTE HTTP DE LA APLICACION MOVIL
// ======================================================

const apiClient = crearClienteApi({

    gestor: sessionManager,

    baseURL: BACKEND_URL

});

export default apiClient;