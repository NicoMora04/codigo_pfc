import axios from 'axios';
import BASE_URL from '../config/api';
import sessionManager from './sessionManager';
import apiClient from './apiClient';

export const login = async (email, password) => {
  const response = await axios.post(
    `${BASE_URL}/auth/login`,
    {
      email,
      password,
    }
  );

  return response.data;
};


// ======================================================
// INICIO DE SESION CON ROTACION DE CREDENCIALES
// MEJORAS UI/UX - ACTIVIDAD 5.10
// ======================================================

// ======================================================
// INICIO DE SESION PERSISTENTE
// MEJORAS UI/UX - ACTIVIDAD 5.10
// ======================================================

export const iniciarSesionPersistente = async (
    email,
    password
) => {

    const estado =
        await sessionManager.iniciarSesion({

            email,

            password,

            dispositivo: 'Aplicacion movil Android'

        });


    const referencia =
        sessionManager.obtenerReferenciaSesion();


    if (!referencia) {

        throw new Error(
            'No se pudo inicializar la referencia de sesion'
        );

    }


    return {

        token: referencia,

        user: estado.user,

        idSesion: estado.idSesion

    };

};

export const registrarUsuario = async (data) => {
  const response = await axios.post(
    `${BASE_URL}/auth/register`,
    data
  );

  return response.data;
};

export const recuperarPassword = async (email) => {

    const response = await axios.post(

        `${BASE_URL}/auth/forgot-password`,

        {

            email,

        },

        {

            timeout: 20000,

        }

    );


    return response.data;

};

export const obtenerPerfilProtegido = async (token) => {
  const response = await apiClient.get(
    `${BASE_URL}/auth/perfil-protegido`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

export const obtenerMiOrganizacion =
  async (
    token
  ) => {

    const response =
      await apiClient.get(

        `${BASE_URL}/auth/mi-organizacion`,

        {
          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }

      );


    return response.data;

  };

  // ======================================================
// ACTUALIZAR DESCRIPCIÓN INSTITUCIONAL
// ACTIVIDAD 3.5.1
// ======================================================

export const actualizarDescripcionInstitucional =
  async (
    token,
    descripcion
  ) => {

    const response =
      await apiClient.patch(

        `${BASE_URL}/organizaciones/mi-organizacion/descripcion`,

        {
          descripcion
        },

        {
          headers: {
            Authorization:
              `Bearer ${token}`
          }
        }

      );

    return response.data;

  };

  // ======================================================
// ACTUALIZAR TIPOS DE ACTIVIDAD INSTITUCIONALES
// ACTIVIDAD 3.5.1
// ======================================================

export const actualizarTiposActividadInstitucional =
  async (
    token,
    idsTiposActividad
  ) => {

    const response =
      await apiClient.patch(

        `${BASE_URL}/organizaciones/mi-organizacion/tipos-actividad`,

        {
          idsTiposActividad
        },

        {
          headers: {
            Authorization:
              `Bearer ${token}`
          }
        }

      );

    return response.data;

  };
  // ======================================================
// ACTUALIZAR UBICACIÓN INSTITUCIONAL
// ACTIVIDAD 3.5.1
// ======================================================

export const actualizarUbicacionInstitucional =
  async (
    token,
    ubicacion
  ) => {

    const response =
      await apiClient.patch(

        `${BASE_URL}/organizaciones/mi-organizacion/ubicacion`,

        {
          latitud: ubicacion.latitud,
          longitud: ubicacion.longitud,
          direccion: ubicacion.direccion,
          localidad: ubicacion.localidad,
          provincia: ubicacion.provincia
        },

        {
          headers: {
            Authorization:
              `Bearer ${token}`
          }
        }

      );

    return response.data;

  };

  // ======================================================
// OBTENER MI PERFIL DE VOLUNTARIO
// ACTIVIDAD 3.2.1
// ======================================================

export const obtenerMiVoluntario = async (token) => {

  const response = await apiClient.get(
    `${BASE_URL}/auth/mi-voluntario`,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );

  return response.data;

};



// ======================================================
// RESTAURAR SESION PERSISTENTE
// ======================================================

export const restaurarSesionPersistente = async () => {

    return sessionManager.restaurarSesion();

};


// ======================================================
// CERRAR SESION PERSISTENTE
// ======================================================

export const cerrarSesionPersistente = async () => {

    return sessionManager.cerrarSesion();

};


// ======================================================
// CONSULTAR ESTADO DE SESION
// ======================================================

export const obtenerEstadoSesion = () => {

    return sessionManager.obtenerEstado();

};


// ======================================================
// SUSCRIBIRSE A CAMBIOS DE SESION
// ======================================================

export const suscribirCambiosSesion = callback => {

    return sessionManager.suscribir(callback);

};