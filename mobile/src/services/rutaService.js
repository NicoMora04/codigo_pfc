import axios from 'axios';
import BASE_URL from '../config/api';
import { obtenerToken } from './authStorage';

export const obtenerRuta = async (origen, destino, perfil = 'driving-car') => {
  const token = await obtenerToken();
  if (!token) throw new Error('Tu sesión no es válida. Iniciá sesión nuevamente.');
  try {
    const response = await axios.post(`${BASE_URL}/rutas`, { origen: { latitud: origen?.latitud, longitud: origen?.longitud }, destino: { latitud: destino?.latitud, longitud: destino?.longitud }, perfil }, {
      headers: { Authorization: `Bearer ${token}` }, timeout: 15000,
    });
    const r = response.data;
    if (!Array.isArray(r?.coordenadas) || r.coordenadas.length < 2 || !Number.isFinite(r.distanciaKm) || !Number.isFinite(r.duracionMin)) throw new Error('El servicio de rutas devolvió una respuesta incompleta.');
    return r;
  } catch (e) {
    if (e.code === 'ECONNABORTED' || e.code === 'ETIMEDOUT') throw new Error('El servicio de rutas tardó demasiado en responder.');
    if (e.response?.status === 401) throw new Error('Tu sesión venció. Iniciá sesión nuevamente.');
    if (e.response?.status === 403) throw new Error('Tu cuenta no está habilitada para calcular rutas.');
    if (e.response) throw new Error(typeof e.response.data?.error === 'string' ? e.response.data.error : 'El servicio de rutas no pudo calcular el recorrido.');
    if (e.request) throw new Error('No fue posible conectarse con el servicio de rutas.');
    throw e;
  }
};
