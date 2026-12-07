import axios from 'axios';


// ======================================================
// TRANSPORTE DEL SISTEMA DE SESIONES
// MEJORAS UI/UX - ACTIVIDAD 5.10
// ======================================================

export function crearTransporteSesiones(baseURL) {

    const http = axios.create({

        baseURL,

        timeout: 15000,

        headers: {

            'Content-Type': 'application/json',

            Accept: 'application/json'

        }

    });


    // ==================================================
    // INICIAR SESION
    // ==================================================

    async function iniciarSesion({

        email,

        password,

        dispositivo = 'Android'

    }) {

        const respuesta = await http.post(

            '/api/auth/login',

            {

                email,

                password,

                dispositivo,


            }

        );


        return respuesta.data;

    }


    // ==================================================
    // RENOVAR SESION
    // ==================================================

    async function renovarSesion(refreshToken) {

        const respuesta = await http.post(

            '/api/auth/refresh',

            {

                refreshToken

            }

        );


        return respuesta.data;

    }


    // ==================================================
    // CERRAR SESION
    // ==================================================

    async function cerrarSesion(refreshToken) {

        const respuesta = await http.post(

            '/api/auth/logout',

            {

                refreshToken

            }

        );


        return respuesta.data;

    }


    return Object.freeze({

        iniciarSesion,

        renovarSesion,

        cerrarSesion

    });

}