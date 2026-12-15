import { disenoBloque } from '../modular/disenos.js';
export function estiloAplicable(b, plantilla, k) {
    if (!b)
        return true;
    const tipo = b.tipo, layout = disenoBloque(b, plantilla);
    if (tipo === 'ESPACIO')
        return k === 'color_fondo';
    if (tipo === 'SEPARADOR')
        return ['color_fondo', 'color_primario', 'espaciado', 'ancho', ...(b.contenido.variante === 'decorativa' ? ['color_acento'] : [])].includes(k);
    if (tipo === 'COLUMNAS')
        return ['color_fondo', 'espaciado', 'ancho'].includes(k);
    if (k === 'color_secundario' && ((layout === 'directorio' && ['AREAS', 'PROYECTOS', 'EQUIPO', 'ACTUALIDAD', 'IMPACTO', 'ENLACES'].includes(tipo)) || (tipo === 'DONACIONES' && layout === 'vertical') || (tipo === 'FAQ' && layout === 'vertical')))
        return false;
    if (k === 'color_secundario')
        return !['TEXTO', 'SOBRE_NOSOTROS', 'HISTORIA', 'MISION', 'VISION', 'IMAGEN_TEXTO', 'CTA'].includes(tipo) && !(tipo === 'PORTADA' && layout !== 'vertical') && !(tipo === 'REDES_SOCIALES' && layout !== 'cuadricula');
    if (k === 'color_acento')
        return ['PORTADA', 'SOBRE_NOSOTROS', 'HISTORIA', 'MISION', 'VISION', 'TEXTO', 'AREAS', 'PROYECTOS', 'OPORTUNIDADES', 'IMPACTO', 'DONACIONES', 'CTA'].includes(tipo) || (['EQUIPO', 'ACTUALIDAD', 'TESTIMONIOS', 'VALORES'].includes(tipo) && ['destacado', 'directorio'].includes(layout));
    if (k === 'radio')
        return !['TEXTO', 'SEPARADOR', 'ESPACIO'].includes(tipo);
    if (k === 'color_fondo' && tipo === 'PORTADA')
        return ['editorial', 'centrada'].includes(layout);
    if (k === 'color_texto' && ((tipo === 'PORTADA' && !['editorial', 'centrada', 'vertical'].includes(layout)) || tipo === 'CTA'))
        return false;
    if (k === 'tamano_titulo' && tipo === 'IMAGEN' && !b.titulo)
        return false;
    return true;
}
export const paletasGuiadas = {
    comunidad: { fondos: [['Blanco', '#FFFFFF'], ['Marfil', '#F8F2E7'], ['Menta', '#E1F1E8'], ['Cielo', '#E5EFF7'], ['Lavanda', '#EEE8F6'], ['Arena', '#EADCC8']], tarjetas: [['Salvia', '#C7DEC9'], ['Celeste', '#C8E0F1'], ['Durazno', '#F6D9C6'], ['Lila', '#DED3F0'], ['Maíz', '#F8E5AD'], ['Menta suave', '#E6F2EF']], principales: [['Bosque', '#164C40'], ['Esmeralda', '#1F6F5C'], ['Océano', '#245477'], ['Ciruela', '#694675'], ['Terracota', '#934B37'], ['Grafito', '#35434A']], acentos: [['Dorado', '#F4B942'], ['Coral', '#EE9B82'], ['Turquesa', '#85D6C1'], ['Azul', '#98C8ED'], ['Orquídea', '#CFB4EA'], ['Oliva', '#C7D785']] },
    impacto: { fondos: [['Blanco', '#FFFFFF'], ['Lino', '#F5EDD9'], ['Niebla azul', '#E6EDF4'], ['Verde agua', '#DCEBE5'], ['Arcilla clara', '#F4E2D9'], ['Piedra', '#E3E6E8']], tarjetas: [['Olivo', '#D1E2B6'], ['Trigo', '#F1D89A'], ['Agua', '#BADED9'], ['Acero', '#C8D7E8'], ['Arcilla', '#EBC4B4'], ['Menta suave', '#E6F2EF']], principales: [['Pino', '#164C40'], ['Petróleo', '#21566B'], ['Oliva', '#4E602C'], ['Ladrillo', '#963F32'], ['Índigo', '#444777'], ['Carbón', '#283238']], acentos: [['Ámbar', '#F4B942'], ['Naranja', '#F2A45B'], ['Lima', '#C4D975'], ['Aguamarina', '#73CFCA'], ['Rosa', '#ECA8C3'], ['Azul cielo', '#9DC7F4']] },
    institucional: { fondos: [['Blanco', '#FFFFFF'], ['Papel', '#F6F3E9'], ['Hielo', '#E5EEF2'], ['Salvia pálida', '#E1EAE3'], ['Rosa mineral', '#F1E4E5'], ['Gris claro', '#E8E8EA']], tarjetas: [['Arena', '#E5D5B9'], ['Azul niebla', '#C9D9E5'], ['Eucalipto', '#C6D9CA'], ['Malva', '#E3D0DD'], ['Bruma', '#E8F0EF'], ['Vainilla', '#F4E7B9']], principales: [['Pizarra', '#294B55'], ['Marino', '#233E65'], ['Verde clásico', '#345849'], ['Borgoña', '#743E50'], ['Café', '#70543C'], ['Antracita', '#383B43']], acentos: [['Oro', '#F4B942'], ['Bronce', '#D4AE79'], ['Verde jade', '#A3CBB0'], ['Azul acero', '#A1BED9'], ['Malva', '#D2B5CF'], ['Salmón', '#E8AD99']] }
};
