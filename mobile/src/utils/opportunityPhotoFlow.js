// Shared by the form and its tests. Keep the existing photo unless the user
// explicitly replaces/removes it; an unavailable preview is not a deletion.
export function photoDataUri(bytes, mime) {
  const type = String(mime || '').split(';')[0].trim().toLowerCase();
  if (!['image/jpeg', 'image/png'].includes(type)) throw new Error('Formato de imagen no admitido.');
  if (!(bytes instanceof ArrayBuffer) || !bytes.byteLength || bytes.byteLength > 5 * 1024 * 1024) throw new Error('Imagen no disponible.');
  const source = new Uint8Array(bytes);
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const chunks = [];
  let chunk = '';
  for (let i = 0; i < source.length; i += 3) {
    const a = source[i], b = source[i+1] || 0, c = source[i+2] || 0;
    chunk += alphabet[a >> 2] + alphabet[((a & 3) << 4) | (b >> 4)] +
      (i+1 < source.length ? alphabet[((b & 15) << 2) | (c >> 6)] : '=') +
      (i+2 < source.length ? alphabet[c & 63] : '=');
    if (chunk.length >= 16384) { chunks.push(chunk); chunk = ''; }
  }
  chunks.push(chunk);
  return `data:${type};base64,${chunks.join('')}`;
}

// Preserve structured session errors even when Axios uses arraybuffer for images.
export function decodePhotoResponse(data, headers) {
  const mime = headers?.get?.('content-type') || headers?.['content-type'] || '';
  if (!String(mime).toLowerCase().includes('json') || !(data instanceof ArrayBuffer) || data.byteLength > 65536) return data;
  try {
    const bytes = new Uint8Array(data);
    const encoded = Array.from(bytes, b => '%' + b.toString(16).padStart(2, '0')).join('');
    return JSON.parse(decodeURIComponent(encoded));
  } catch { return data; }
}

export function photoPreview(intent, original) {
  return intent.kind === 'replace' ? intent.file.uri : intent.kind === 'remove' ? null : original;
}

// `checkpoint` belongs to one mounted form/session, not to the application.
// An unknown creation/publication outcome must be reconciled, never retried
// automatically. A confirmed draft can be edited and retried by its ID.
export async function persistOpportunityPhotoFlow({mode, payload, intent, checkpoint, active, api, onPhotoSaved}) {
  if (!active()) return false;
  const edit = Boolean(checkpoint.id);
  checkpoint.phase = edit ? 'update' : 'create';
  if (edit) {
    await api.update(checkpoint.id, payload);
    if (!active()) return false;
  } else {
    const result = await api.create(payload);
    if (!active()) return false;
    const id = result?.oportunidad?.id_oportunidad;
    if (typeof id !== 'string' || !id.trim()) throw new Error('No se confirmó el identificador del borrador.');
    checkpoint.id = id;
  }
  checkpoint.dataSaved = true;
  if (intent.kind !== 'keep') {
    checkpoint.phase = 'photo';
    if (intent.kind === 'replace') {
      const result = await api.upload(checkpoint.id, intent.file);
      if (!active()) return false;
      if (typeof result?.imagen?.version !== 'string' || !result.imagen.version) throw new Error('No se confirmó la fotografía.');
    } else {
      const result = await api.remove(checkpoint.id);
      if (!active()) return false;
      if (result?.imagen !== null) throw new Error('No se confirmó la eliminación.');
    }
    onPhotoSaved?.(intent);
  }
  if (!active()) return false;
  if (mode === 'PUBLISH') {
    checkpoint.phase = 'publish';
    await api.publish(checkpoint.id);
    if (!active()) return false;
  }
  checkpoint.phase = 'done';
  return true;
}
