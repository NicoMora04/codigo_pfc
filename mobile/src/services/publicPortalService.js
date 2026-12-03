import axios from 'axios';

import BASE_URL
  from '../config/api';


const PUBLIC_URL =
  `${BASE_URL}/public`;


// ======================================================
// LISTAR ORGANIZACIONES PÚBLICAS
// ======================================================

export const listarOrganizacionesPublicas =
  async (
    filtros = {}
  ) => {

    const params = {};


    if (
      filtros.nombre
    ) {

      params.nombre =
        filtros.nombre;

    }


    if (
      filtros.idTipoActividad
    ) {

      params.id_tipo_actividad =
        filtros.idTipoActividad;

    }


    if (
      filtros.ubicacion
    ) {

      params.ubicacion =
        filtros.ubicacion;

    }


    const response =
      await axios.get(
        `${PUBLIC_URL}/organizaciones`,
        {
          params
        }
      );


    const organizaciones =
  response.data?.organizaciones;

if (!Array.isArray(organizaciones)) {

  throw new Error(
    'La respuesta del directorio de organizaciones no es válida.'
  );

}

return organizaciones;

  };

// ======================================================
// OBTENER FICHA INSTITUCIONAL POR ID
// ACTIVIDAD 3.5.1
// ======================================================

export const obtenerFichaInstitucionalOrganizacion =
  async (
    idOrganizacion
  ) => {

    const response =
      await axios.get(
        `${PUBLIC_URL}/organizaciones/id/${encodeURIComponent(
          idOrganizacion
        )}`
      );

    return (
      response.data
        ?.organizacion ||
      null
    );

  };  


// ======================================================
// OBTENER PERFIL PÚBLICO POR SLUG
// ======================================================

export const obtenerPerfilPublicoOrganizacion =
  async (
    slug
  ) => {

    const response =
      await axios.get(
        `${PUBLIC_URL}/organizaciones/${encodeURIComponent(
          slug
        )}`
      );


    return (
      response.data
        ?.perfil ||
      null
    );

  };