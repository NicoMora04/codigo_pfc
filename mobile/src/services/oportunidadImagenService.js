import axios from './apiClient';
import BASE_URL from '../config/api';
import { photoDataUri, decodePhotoResponse } from '../utils/opportunityPhotoFlow';

const url = id => `${BASE_URL}/oportunidades/${encodeURIComponent(id)}/imagen`;
const auth = token => ({ headers: { Authorization: `Bearer ${token}` } });

export async function consultarImagenOportunidad(token, id) {
  try {
    const respuesta = await axios.get(url(id), { ...auth(token), responseType: 'arraybuffer', transformResponse: [decodePhotoResponse] });
    return photoDataUri(respuesta.data, respuesta.headers?.get?.('content-type') || respuesta.headers?.['content-type']);
  } catch (error) {
    if (error?.response?.status === 404) return null;
    throw error;
  }
}
export async function subirImagenOportunidad(token, id, imagen) {
  const form = new FormData();
  form.append('imagen', { uri: imagen.uri, name: imagen.name, type: imagen.type });
  const respuesta = await axios.post(url(id), form, { ...auth(token), timeout: 45000 });
  return respuesta.data;
}
export async function eliminarImagenOportunidad(token, id) {
  const respuesta = await axios.delete(url(id), auth(token));
  return respuesta.data;
}
