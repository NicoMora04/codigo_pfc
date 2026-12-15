// Shared between the selector and the public/preview/editor renderer.
export const tipografias = {
  sans: { nombre: 'Moderna', cuerpo: '"DM Sans", Arial, sans-serif', titulo: '"DM Sans", Arial, sans-serif' },
  serif: { nombre: 'Clásica', cuerpo: 'Georgia, serif', titulo: 'Georgia, serif' },
  humanista: { nombre: 'Cercana', cuerpo: 'Verdana, sans-serif', titulo: 'Verdana, sans-serif' },
  editorial: { nombre: 'Editorial', cuerpo: '"DM Sans", Arial, sans-serif', titulo: '"Times New Roman", serif' },
  geometrica: { nombre: 'Geométrica', cuerpo: 'Lato, Arial, sans-serif', titulo: 'Montserrat, Arial, sans-serif' },
  serena: { nombre: 'Serena', cuerpo: 'Merriweather, Georgia, serif', titulo: '"Playfair Display", Georgia, serif' },
  system: { nombre: 'Sistema (anterior)', cuerpo: 'system-ui, sans-serif', titulo: 'system-ui, sans-serif' },
}

export function tipografiaTema(codigo) {
  return Object.hasOwn(tipografias, codigo) ? tipografias[codigo] : tipografias.sans
}
