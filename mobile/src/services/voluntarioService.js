import axios from './apiClient';
import BASE_URL from '../config/api';


const authHeaders = (
  token
) => ({
  headers: {
    Authorization:
      `Bearer ${token}`
  }
});


// ======================================================
// OBTENER INTERESES DEL VOLUNTARIO
// ======================================================

export const obtenerInteresesVoluntario =
  async (
    token
  ) => {

    const response =
      await axios.get(
        `${BASE_URL}/voluntarios/intereses`,
        authHeaders(token)
      );


    return response.data;

  };


// ======================================================
// ACTUALIZAR INTERESES DEL VOLUNTARIO
// ======================================================

export const actualizarInteresesVoluntario =
  async (
    token,
    intereses
  ) => {

    const response =
      await axios.put(
        `${BASE_URL}/voluntarios/intereses`,
        {
          intereses
        },
        authHeaders(token)
      );


    return response.data;

  };

  // ======================================================
// ACTUALIZAR TELÉFONO DEL VOLUNTARIO
// ACTIVIDAD 3.5.1
// ======================================================

export const actualizarDatosPersonalesVoluntario =
  async (
    token,
    datos
  ) => {

    const response = await axios.put(

      `${BASE_URL}/voluntarios/perfil`,

      Object.fromEntries(['nombre', 'apellido', 'telefono'].filter(campo => Object.prototype.hasOwnProperty.call(datos, campo)).map(campo => [campo, datos[campo]])),

      authHeaders(token)

    );

    return response.data;

  };

// ======================================================
// OBTENER RECOMENDACIONES
// ======================================================

export const obtenerRecomendacionesVoluntario =
  async (
    token,
    ubicacion = null
  ) => {

    const params = {};


    if (
      ubicacion?.latitud != null &&
      ubicacion?.longitud != null
    ) {

      params.latitud =
        ubicacion.latitud;

      params.longitud =
        ubicacion.longitud;

      params.radioKm =
        ubicacion.radioKm ?? 25;

    }


    const response =
      await axios.get(
        `${BASE_URL}/voluntarios/recomendaciones`,
        {
          ...authHeaders(token),
          params
        }
      );


    return response.data;

  };

export async function subirFotoVoluntario(token, imagen) {
  const form = new FormData();
  form.append('imagen', { uri: imagen.uri, name: imagen.name, type: imagen.type });
  const respuesta = await axios.post(`${BASE_URL}/voluntarios/perfil/foto`, form, {
    ...authHeaders(token), timeout: 45000,
  });
  return respuesta.data;
}

export async function eliminarFotoVoluntario(token) {
  const respuesta = await axios.delete(`${BASE_URL}/voluntarios/perfil/foto`, authHeaders(token));
  return respuesta.data;
}
