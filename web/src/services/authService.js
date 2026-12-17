import { apiFetch } from './apiClient.js'

import {
  iniciarSesion as iniciarSesionGestionada,
  cerrarSesion as cerrarSesionGestionada,
  obtenerEstadoSesion,
} from './session/sessionManager.js'


// ======================================================
// INICIAR SESION
// AUTH-W06
// ======================================================

async function iniciarSesion(email, password) {

  const user =
    await iniciarSesionGestionada(
      email,
      password
    )

  return { user }

}


// ======================================================
// OBTENER USUARIO AUTENTICADO
// ======================================================

function obtenerUsuario() {

  return obtenerEstadoSesion().usuario

}


// ======================================================
// CERRAR SESION
// ======================================================

async function cerrarSesion() {

  return cerrarSesionGestionada()

}


// ======================================================
// CONSULTAR ESTADO DE AUTENTICACION
// ======================================================

function haySesion() {

  return obtenerEstadoSesion().autenticada

}


// ======================================================
// REGISTRAR VOLUNTARIO DESDE LA WEB
// ACTIVIDAD ORIGINAL
// ======================================================

async function registrarVoluntario({
  email,
  password,
  nombre,
  apellido,
  telefono,
  aceptacion_legal,
}) {

  const response =
    await apiFetch(
      '/auth/register',
      {
        method: 'POST',

        headers: {
          'Content-Type':
            'application/json',
        },

        body:
          JSON.stringify({
            email,
            password,
            rol: 'VOLUNTARIO',
            ...(aceptacion_legal ? {aceptacion_legal} : {}),
            nombre,
            apellido,
            telefono:
              telefono?.trim() || null,
          }),
      }
    )

  let data

  try {

    data =
      await response.json()

  }
  catch {

    data = {}

  }

  if (!response.ok) {

    throw new Error(
      data.error ||
      'No se pudo registrar el voluntario'
    )

  }

  return data

}


// ======================================================
// EXPORTACIONES
// ======================================================

export {
  iniciarSesion,
  registrarVoluntario,
  obtenerUsuario,
  cerrarSesion,
  haySesion,
}