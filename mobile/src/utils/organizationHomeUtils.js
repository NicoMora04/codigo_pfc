export const ORGANIZATION_STATES = [
  { value: 'PUBLICADA', label: 'Publicadas', color: '#1F6F5C' },
  { value: 'BORRADOR', label: 'Borradores', color: '#64748B' },
  { value: 'CERRADA', label: 'Cerradas', color: '#B45309' },
  { value: 'FINALIZADA', label: 'Finalizadas', color: '#80B8A0' },
  { value: 'CANCELADA', label: 'Canceladas', color: '#C62828' },
];
export function summarizeOrganization(opportunities = [], now = Date.now()) {
  const metrics = ORGANIZATION_STATES.map(state => ({ ...state, count: opportunities.filter(o => o.estado === state.value).length }));
  const other = opportunities.length - metrics.reduce((sum, m) => sum + m.count, 0);
  if (other > 0) metrics.push({ value: 'TODAS', label: 'Otros', color: '#94A3B8', count: other });
  const pending = opportunities.reduce((sum, o) => sum + Math.max(0, Number(o.inscripciones_pendientes) || 0), 0);
  const upcoming = opportunities.filter(o => o.estado === 'PUBLICADA' && o.fecha_inicio && new Date(o.fecha_inicio).getTime() > now)
    .sort((a,b) => new Date(a.fecha_inicio) - new Date(b.fecha_inicio));
  const availableCapacity = upcoming.reduce((sum, o) => {
    const total = Number(o.cupo_total), occupied = Number(o.cupos_ocupados);
    return sum + (Number.isFinite(total) && total > 0 && Number.isFinite(occupied) ? Math.max(0, total - Math.max(0, occupied)) : 0);
  }, 0);
  const capacityKnown = upcoming.every(o => o.cupo_total != null && o.cupos_ocupados != null && Number.isFinite(Number(o.cupo_total)) && Number(o.cupo_total) > 0 && Number.isFinite(Number(o.cupos_ocupados)));
  return { metrics, total: opportunities.length, pending, upcoming: upcoming.slice(0,3), upcomingCount: upcoming.length, upcomingAvailableCapacity: capacityKnown ? availableCapacity : null };
}
export function capacityProgress(occupied, total) {
  const n = Number(total), used = Number(occupied);
  return Number.isFinite(n) && n > 0 && Number.isFinite(used) ? Math.max(0, Math.min(1, used/n)) : 0;
}

// Only institutional photo URLs are accepted. Never import the public web logo.
export function resolveInstitutionalPhoto(value, backendUrl) {
  if (typeof value !== 'string') return null;
  const url = value.trim();
  if (/^https?:\/\/[^\s]+$/i.test(url)) return url;
  if (/^\/?uploads\/[^\s]+$/i.test(url) && typeof backendUrl === 'string' && /^https?:\/\//i.test(backendUrl)) {
    return `${backendUrl.replace(/\/+$/, '')}/${url.replace(/^\/+/, '')}`;
  }
  return null;
}
export function planningCardData(summary) {
  const next = summary?.upcoming?.[0];
  if (!next) return null;
  const occupied = next.cupos_ocupados == null ? null : Number(next.cupos_ocupados);
  const capacity = next.cupo_total == null ? null : Number(next.cupo_total);
  const capacityKnown = next.cupos_ocupados != null && next.cupo_total != null && Number.isFinite(occupied) && occupied >= 0 && Number.isFinite(capacity) && capacity > 0;
  return {
    date: new Date(next.fecha_inicio).toLocaleDateString('es-AR',{day:'numeric',month:'short'}).toUpperCase(),
    title: next.titulo,
    location: [
  next.direccion,
  next.localidad,
  next.provincia,
].filter(Boolean).join(', '),
    ilimitado: next.cupo_ilimitado === true, capacityKnown, occupied, capacity, progress: capacityKnown ? capacityProgress(occupied, capacity) : 0,
    additionalCount: Math.max(0, summary.upcomingCount - 1),
  };
}
