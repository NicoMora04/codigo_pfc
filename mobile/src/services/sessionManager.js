import {

    BACKEND_URL

} from '../config/api';


import * as authStorage from './authStorage';


import {

    crearTransporteSesiones

} from './sessionTransport';


import {

    crearGestorSesiones

} from './sessionManagerCore';


// ======================================================
// INSTANCIA CENTRAL DEL GESTOR DE SESIONES
// ======================================================

const transport =
    crearTransporteSesiones(
        BACKEND_URL
    );


const sessionManager =
    crearGestorSesiones({

        storage: authStorage,

        transport

    });


export default sessionManager;

// ======================================================
// COMPATIBILIDAD CON COMPONENTES EXISTENTES
// MEJORAS UI/UX - ACTIVIDAD 5.10
// ======================================================

export const obtenerReferenciaSesionActual = async () => {

    return sessionManager.obtenerReferenciaSesion();

};


export const esReferenciaSesionActual = referencia => {

    return (

        typeof referencia === 'string' &&

        referencia !== '' &&

        sessionManager.obtenerReferenciaSesion() ===
            referencia

    );

};