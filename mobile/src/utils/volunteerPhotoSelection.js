// Android ImagePicker assets may omit MIME or filename. Never relabel an
// explicitly unsupported image as JPEG; the backend is the final validator.
export function prepararFotoVoluntario(asset) {
  if (typeof asset?.uri !== 'string' || !asset.uri.trim()) throw new Error('No pudimos recuperar la imagen.');
  if (asset.fileSize != null && asset.fileSize > 5 * 1024 * 1024) throw new Error('La imagen no puede superar los 5 MB.');
  const extension = /\.(jpe?g|png)$/i.exec(asset.fileName || asset.uri.split('?')[0])?.[1]?.toLowerCase();
  const type = asset.mimeType?.toLowerCase() || (extension === 'png' ? 'image/png' : extension ? 'image/jpeg' : null);
  if (!['image/jpeg', 'image/png'].includes(type)) throw new Error('Seleccioná una imagen JPG o PNG.');
  return { uri: asset.uri, type, name: type === 'image/png' ? 'perfil.png' : 'perfil.jpg' };
}
