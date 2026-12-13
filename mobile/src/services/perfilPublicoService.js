import axios from './apiClient';

import BASE_URL
  from '../config/api';


// ======================================================
// OBTENER PERFIL PÚBLICO PROPIO
// ACTIVIDAD 3.6.1
// ======================================================

export const obtenerMiPerfilPublico =
  async (
    token
  ) => {

    const response =
      await axios.get(

        `${BASE_URL}/organizaciones/mi-perfil`,

        {
          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }

      );


    return response.data;

  };
// MF-04.8.D: los datos se recuperan del servidor; nunca se envían imágenes ni datos arbitrarios.
export async function sincronizacionInstitucional(token, solicitud) {
  const url = `${BASE_URL}/organizaciones/mi-perfil/versionado/modular/sincronizar`;
  const config = { headers: { Authorization: `Bearer ${token}` } };
  const response = solicitud === undefined ? await axios.get(url, config) : await axios.post(url, solicitud, config);
  return response.data;
}
