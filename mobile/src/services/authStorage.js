import * as SecureStore from 'expo-secure-store';
import {
    esSesionAlmacenadaValida
} from '../utils/sessionUtils';


const TOKEN_KEY = 'auth_token';

export const guardarToken = async (token) => {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
};

export const obtenerToken = async () => {
  return await SecureStore.getItemAsync(TOKEN_KEY);
};

export const eliminarToken = async () => {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
};


// ======================================================
// ALMACENAMIENTO DEL NUEVO SISTEMA DE SESIONES
// MEJORAS UI/UX - ACTIVIDAD 5.10
// ======================================================

const SESSION_STORAGE_KEY = 'auth_session_v1';


// ======================================================
// 1. GUARDAR SESION COMPLETA
// ======================================================

export async function guardarSesion(registro) {

    if (!esSesionAlmacenadaValida(registro)) {

        throw new Error(
            'No se puede almacenar una sesion invalida'
        );

    }


    await SecureStore.setItemAsync(

        SESSION_STORAGE_KEY,

        JSON.stringify(registro)

    );

}


// ======================================================
// 2. OBTENER SESION
// ======================================================

export async function obtenerSesion() {

    const contenido = await SecureStore.getItemAsync(

        SESSION_STORAGE_KEY

    );


    if (contenido === null) {

        return null;

    }


    let registro;


    try {

        registro = JSON.parse(contenido);

    }

    catch {

        throw new Error(
            'El registro de sesion almacenado esta dañado'
        );

    }


    if (!esSesionAlmacenadaValida(registro)) {

        throw new Error(
            'El registro de sesion almacenado no es valido'
        );

    }


    return registro;

}


// ======================================================
// 3. ELIMINAR SESION
// ======================================================

export async function eliminarSesion() {

    await SecureStore.deleteItemAsync(

        SESSION_STORAGE_KEY

    );

}


// ======================================================
// 4. ELIMINAR CREDENCIALES DEL MECANISMO ANTERIOR
// ======================================================

export async function eliminarCredencialesLegacy() {

    await eliminarToken();

}


// ======================================================
// MARCA PREVENTIVA DE RENOVACION
// MEJORAS UI/UX - ACTIVIDAD 5.10
// ======================================================

const SESSION_PENDING_REFRESH_KEY =
    'auth_session_pending_refresh_v1';


// ======================================================
// 1. MARCAR RENOVACION EN CURSO
// ======================================================

export async function marcarRenovacionPendiente(idSesion) {

    if (
        typeof idSesion !== 'string' ||
        idSesion.trim() === ''
    ) {

        throw new Error(
            'Identificador de sesion invalido'
        );

    }


    await SecureStore.setItemAsync(

        SESSION_PENDING_REFRESH_KEY,

        idSesion

    );

}


// ======================================================
// 2. CONSULTAR RENOVACION PENDIENTE
// ======================================================

export async function obtenerRenovacionPendiente() {

    return SecureStore.getItemAsync(

        SESSION_PENDING_REFRESH_KEY

    );

}


// ======================================================
// 3. ELIMINAR MARCA DE RENOVACION
// ======================================================

export async function eliminarRenovacionPendiente() {

    await SecureStore.deleteItemAsync(

        SESSION_PENDING_REFRESH_KEY

    );

}