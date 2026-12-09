// Sólo consumir datos autorizados y agregados del perfil consultado.
export function prepararReputacionConsultada(perfil) {
  const cantidad = Number(perfil?.cantidad);
  const fuente = perfil?.distribucion;
  let distribucion = null;
  if (fuente && typeof fuente === 'object' && Number.isSafeInteger(cantidad) && cantidad >= 0) {
    const valores = [1, 2, 3, 4, 5].map(n => fuente[n]);
    if (valores.every(v => v != null && v !== '' && Number.isSafeInteger(Number(v)) && Number(v) >= 0)
      && valores.reduce((total, v) => total + Number(v), 0) === cantidad) {
      distribucion = Object.fromEntries(valores.map((v, i) => [i + 1, Number(v)]));
    }
  }
  const valoraciones = (Array.isArray(perfil?.calificaciones) ? perfil.calificaciones : [])
    .filter(c => c && c.puntuacion != null && Number.isInteger(Number(c.puntuacion)) && Number(c.puntuacion) >= 1 && Number(c.puntuacion) <= 5)
    .map(c => ({ authorName: 'Organización anónima', authorIcon: 'business-outline', rating: Number(c.puntuacion), comment: typeof c.comentario === 'string' ? c.comentario : '' }));
  return { distribucion, valoraciones };
}
