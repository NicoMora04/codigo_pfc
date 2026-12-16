import axios from './apiClient';
import BASE_URL from '../config/api';

const base = `${BASE_URL}/organizaciones/mi-organizacion`;
const authHeaders = token => ({ headers: { Authorization: `Bearer ${token}` } });
const urlImagen = tipo => {
  if (!['logo', 'portada'].includes(tipo)) throw new Error('Tipo de imagen institucional inválido');
  return `${base}/imagenes/${tipo}`;
};

export async function actualizarTelefonoInstitucional(token, telefono) {
  const respuesta = await axios.patch(`${base}/telefono`, { telefono }, authHeaders(token));
  return respuesta.data;
}

export async function actualizarSitioWebInstitucional(token, sitio_web_externo) {
  const respuesta = await axios.patch(`${base}/sitio-web`, { sitio_web_externo }, authHeaders(token));
  return respuesta.data;
}

export async function subirImagenInstitucional(token, tipo, imagen) {
  const url = urlImagen(tipo);
  const form = new FormData();
  form.append('imagen', { uri: imagen.uri, name: imagen.name, type: imagen.type });
  const respuesta = await axios.patch(url, form, { ...authHeaders(token), timeout: 45000 });
  return respuesta.data;
}

export async function eliminarImagenInstitucional(token, tipo) {
  const respuesta = await axios.delete(urlImagen(tipo), authHeaders(token));
  return respuesta.data;
}
