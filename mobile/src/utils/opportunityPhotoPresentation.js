export function opportunityPhotoKey(session, id, version) {
  if (typeof session !== 'string' || !session || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id || '') || !/^[0-9a-f-]{36}\.(jpg|png)$/.test(version || '')) return null;
  return JSON.stringify([session,id,version]);
}
