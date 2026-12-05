import axios from 'axios';
import BASE_URL from '../config/api';

const authHeaders = (token) => ({
  headers: {
    Authorization: `Bearer ${token}`,
  },
});


// ======================================================
// OBTENER ORGANIZACIONES PENDIENTES
// ======================================================

export const obtenerOrganizacionesPendientes =
  async (token) => {

    const response =
      await axios.get(
        `${BASE_URL}/admin/organizaciones/pendientes`,
        authHeaders(token)
      );

    return response.data;

  };

  // ======================================================
// OBTENER TODAS LAS ORGANIZACIONES - ADMIN
// MEJORAS UI/UX - ACTIVIDAD 4.3
// ======================================================

export const obtenerOrganizacionesAdmin =
  async (token) => {

    const response =

      await axios.get(

        `${BASE_URL}/admin/organizaciones`,

        authHeaders(token)

      );

    return response.data;

  };


// ======================================================
// APROBAR ORGANIZACIÓN
// ======================================================

export const aprobarOrganizacion =
  async (
    token,
    idOrganizacion
  ) => {

    const response =
      await axios.patch(
        `${BASE_URL}/admin/organizaciones/${idOrganizacion}/aprobar`,
        {},
        authHeaders(token)
      );

    return response.data;

  };


// ======================================================
// RECHAZAR SOLICITUD DE REGISTRO
// MEJORAS UI/UX - ACTIVIDADES 4.5 Y 4.6
// ======================================================

export const rechazarOrganizacion =
  async (
    token,
    idOrganizacion
  ) => {

    const response =
      await axios.patch(
        `${BASE_URL}/admin/organizaciones/${idOrganizacion}/rechazar`,
        {},
        authHeaders(token)
      );

    return response.data;

  };


  // ======================================================
// OBTENER VOLUNTARIOS - ADMIN
// MEJORAS UI/UX - ACTIVIDAD 4.7
// ======================================================

export const obtenerVoluntariosAdmin =
  async (token) => {

    const response =
      await axios.get(

        `${BASE_URL}/admin/voluntarios`,

        authHeaders(token)

      );

    return response.data;

  };


// ======================================================
// BLOQUEAR USUARIO
// ======================================================

export const bloquearUsuario =
  async (
    token,
    idUsuario,
    motivo
  ) => {

    const response =
      await axios.patch(
        `${BASE_URL}/admin/usuarios/${idUsuario}/bloquear`,
        {
          motivo
        },
        authHeaders(token)
      );

    return response.data;

  };


// ======================================================
// REHABILITAR USUARIO
// ======================================================

export const rehabilitarUsuario =
  async (
    token,
    idUsuario
  ) => {

    const response =
      await axios.patch(
        `${BASE_URL}/admin/usuarios/${idUsuario}/rehabilitar`,
        {},
        authHeaders(token)
      );

    return response.data;

  };




export const ocultarPerfilPublicoAdmin =
  async (
    token,
    idPerfilPublico,
    motivo
  ) => {

    const response =
      await axios.patch(
        `${BASE_URL}/admin/perfiles/${idPerfilPublico}/ocultar`,
        {
          motivo
        },
        authHeaders(token)
      );


    return response.data;

  };


export const rehabilitarPerfilPublicoAdmin =
  async (
    token,
    idPerfilPublico
  ) => {

    const response =
      await axios.patch(
        `${BASE_URL}/admin/perfiles/${idPerfilPublico}/rehabilitar`,
        {},
        authHeaders(token)
      );


    return response.data;

  };


 