import { BACKEND_URL } from '../config/api';

export function resolverFotoVoluntario(ruta) {

  if (typeof ruta !== 'string') {
    return null;
  }

  const valor = ruta.trim();

  if (!valor) {
    return null;
  }

  if (!valor.startsWith('/uploads/perfiles/')) {
    return null;
  }

  return `${BACKEND_URL.replace(/\/+$/, '')}${valor}`;

}