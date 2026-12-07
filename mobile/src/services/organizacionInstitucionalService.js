import axios from './apiClient';

import BASE_URL from '../config/api';


// ======================================================
// CONFIGURACIÓN DE SOLICITUDES INSTITUCIONALES
// MEJORAS UI/UX - ACTIVIDAD 5.4
// ======================================================

const INSTITUCIONAL_URL =
    `${BASE_URL}/organizaciones/institucionales`;


const authHeaders = token => ({

    headers: {

        Authorization: `Bearer ${token}`,

    },

});


// ======================================================
// LISTAR ORGANIZACIONES INSTITUCIONALES
// ======================================================

export const listarOrganizacionesInstitucionales =
    async (
        token,
        filtros = {}
    ) => {

        const params = {};


        if (filtros.nombre?.trim()) {

            params.nombre =
                filtros.nombre.trim();

        }


        if (

            filtros.idTipoActividad != null &&

            filtros.idTipoActividad !== ''

        ) {

            params.id_tipo_actividad =
                filtros.idTipoActividad;

        }


        if (filtros.ubicacion?.trim()) {

            params.ubicacion =
                filtros.ubicacion.trim();

        }


        const response = await axios.get(

            INSTITUCIONAL_URL,

            {

                ...authHeaders(token),

                params,

                timeout: 10000,

            }

        );


        const organizaciones =
            response.data?.organizaciones;


        if (!Array.isArray(organizaciones)) {

            throw new Error(

                'La respuesta del directorio institucional no es válida.'

            );

        }


        return organizaciones;

    };


// ======================================================
// OBTENER FICHA INSTITUCIONAL POR IDENTIFICADOR
// ======================================================

export const obtenerFichaInstitucionalOrganizacion =
    async (
        token,
        idOrganizacion
    ) => {

        const response = await axios.get(

            `${INSTITUCIONAL_URL}/${encodeURIComponent(idOrganizacion)}`,

            {

                ...authHeaders(token),

                timeout: 10000,

            }

        );


        return response.data?.organizacion || null;

    };