import axios from './apiClient';

import BASE_URL from '../config/api';


// ======================================================
// OBTENER MIS NOTIFICACIONES
// ACTIVIDAD 3.3.1
// ======================================================

export const obtenerMisNotificaciones = async (

  token,

  {
    limite = 30,
    offset = 0,
  } = {}

) => {

  const response = await axios.get(

    `${BASE_URL}/notificaciones`,

    {

      params: {

        limite,

        offset,

      },

      headers: {

        Authorization: `Bearer ${token}`,

      },

    }

  );

  return response.data;

};


// ======================================================
// CONTAR NOTIFICACIONES NO LEÍDAS
// ======================================================

export const obtenerCantidadNoLeidas = async (
  token
) => {

  const response = await axios.get(

    `${BASE_URL}/notificaciones/no-leidas`,

    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }

  );

  return response.data;

};


// ======================================================
// MARCAR NOTIFICACIÓN COMO LEÍDA
// ======================================================

export const marcarNotificacionLeida = async (
  token,
  idNotificacion
) => {

  const response = await axios.patch(

    `${BASE_URL}/notificaciones/${idNotificacion}/leida`,

    {},

    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }

  );

  return response.data;

};

// ======================================================
// EJECUTAR OPERACIÓN SOBRE NOTIFICACIONES
// ======================================================

const ejecutarOperacionNotificacion = async (
  token,
  ruta
) => {

  const response = await axios.patch(

    `${BASE_URL}/notificaciones/${ruta}`,

    {},

    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }

  );

  return response.data;

};


// ======================================================
// OCULTAR NOTIFICACIÓN
// ======================================================

export const ocultarNotificacion = async (
  token,
  idNotificacion
) => {

  return ejecutarOperacionNotificacion(

    token,

    `${idNotificacion}/ocultar`

  );

};




// ======================================================
// MARCAR TODAS COMO LEÍDAS
// ======================================================

export const marcarTodasNotificacionesLeidas =
  async token => {

    return ejecutarOperacionNotificacion(

      token,

      'leer-todas'

    );

  };


// ======================================================
// OCULTAR NOTIFICACIONES LEÍDAS
// ======================================================

export const ocultarNotificacionesLeidas =
  async token => {

    return ejecutarOperacionNotificacion(

      token,

      'ocultar-leidas'

    );

  };


// ======================================================
// OCULTAR TODAS LAS NOTIFICACIONES
// ======================================================

export const ocultarTodasLasNotificaciones =
  async token => {

    return ejecutarOperacionNotificacion(

      token,

      'ocultar-todas'

    );

  };