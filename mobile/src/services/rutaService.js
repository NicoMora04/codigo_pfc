import axios from './apiClient';

import BASE_URL from '../config/api';

import {
    obtenerReferenciaSesionActual as obtenerToken
} from './sessionManager';

import {
    MobileSessionError
} from '../utils/sessionErrors';


export const obtenerRuta = async (

    origen,

    destino,

    perfil = 'driving-car'

) => {

    const token = await obtenerToken();

    if (!token) {

        throw new MobileSessionError(

            'SIN_SESION',

            'No existe una sesión activa.'

        );

    }

    try {

        const response = await axios.post(

            `${BASE_URL}/rutas`,

            {

                origen: {

                    latitud: origen?.latitud,

                    longitud: origen?.longitud

                },

                destino: {

                    latitud: destino?.latitud,

                    longitud: destino?.longitud

                },

                perfil

            },

            {

                headers: {

                    Authorization: `Bearer ${token}`

                },

                timeout: 15000

            }

        );

        const r = response.data;

        if (

            !Array.isArray(r?.coordenadas) ||

            r.coordenadas.length < 2 ||

            !Number.isFinite(r.distanciaKm) ||

            !Number.isFinite(r.duracionMin)

        ) {

            throw new Error(

                'El servicio de rutas devolvió una respuesta incompleta.'

            );

        }

        return r;

    }

    catch (error) {

        // Preservar los errores del gestor central.

        if (error instanceof MobileSessionError) {

            throw error;

        }

        if (

            error.code === 'ECONNABORTED' ||

            error.code === 'ETIMEDOUT'

        ) {

            throw new Error(

                'El servicio de rutas tardó demasiado en responder.'

            );

        }

        if (error.response?.status === 401) {

            throw new Error(

                'No fue posible autorizar el cálculo del recorrido.'

            );

        }

        if (error.response?.status === 403) {

            throw new Error(

                'Tu cuenta no está habilitada para calcular rutas.'

            );

        }

        if (error.response) {

            throw new Error(

                typeof error.response.data?.error === 'string'

                    ? error.response.data.error

                    : 'El servicio de rutas no pudo calcular el recorrido.'

            );

        }

        if (error.request) {

            throw new Error(

                'No fue posible conectarse con el servicio de rutas.'

            );

        }

        throw error;

    }

};