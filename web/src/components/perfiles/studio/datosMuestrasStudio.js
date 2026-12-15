import { useEffect, useState } from 'react';
import { crearDocumento } from '../modular/modelo.js';
import hero from './muestras/hero.jpg';
import food from './muestras/food.jpg';
import nature from './muestras/nature.jpg';
export const fotos = { hero, food, nature };
const ids = { hero: '20000000-0000-4000-8000-000000000001', food: '20000000-0000-4000-8000-000000000002', nature: '20000000-0000-4000-8000-000000000003' };
const proyectos = [{ titulo: 'Barrios verdes', texto: 'Recuperación comunitaria de espacios verdes.', imagen: ids.nature, enlace: '' }, { titulo: 'Red solidaria', texto: 'Organización de jornadas de asistencia.', imagen: ids.food, enlace: '' }, { titulo: 'Encuentros comunitarios', texto: 'Espacios de colaboración y aprendizaje.', imagen: ids.hero, enlace: '' }];
export function documentoMuestra(codigo) {
    const d = crearDocumento(codigo, { nombre_visible: 'Puentes Solidarios · ejemplo', descripcion_publica: 'Organización ficticia para explorar el diseño.' });
    if (codigo === 'libre')
        return d;
    d.imagenes = Object.entries(ids).map(([k, id_recurso], orden) => ({ id_recurso, orden, tipo: 'GALERIA', visible: true, texto_alternativo: 'Fotografía ilustrativa del prototipo: ' + k }));
    d.contacto = { ...d.contacto, email_contacto_publico: 'contacto@ejemplo.invalid', telefono_contacto_publico: '+54 342 000 0000', horario_atencion: { texto: 'Lunes a viernes' } };
    for (const b of d.bloques) {
        const c = b.contenido;
        if (b.tipo === 'PORTADA')
            Object.assign(c, { titulo: { comunidad: 'Juntos podemos cambiar realidades.', impacto: 'Acciones que transforman.', institucional: 'Una trayectoria de compromiso social.' }[codigo], subtitulo: 'Una comunidad que construye oportunidades.', imagen: codigo === 'impacto' ? ids.nature : ids.hero, boton: 'Conocé más', destino: 'contacto' });
        if (['SOBRE_NOSOTROS', 'HISTORIA', 'MISION', 'VISION'].includes(b.tipo)) {
            c.texto = { SOBRE_NOSOTROS: 'Trabajamos juntos para fortalecer la comunidad y generar nuevas oportunidades.', HISTORIA: 'Nuestra trayectoria nace del compromiso colectivo y la participación ciudadana.', MISION: 'Impulsar el desarrollo social mediante la participación.', VISION: 'Construir una sociedad más inclusiva y solidaria.' }[b.tipo];
            if (['SOBRE_NOSOTROS', 'HISTORIA'].includes(b.tipo))
                c.imagen = ids.food;
        }
        if (['PROYECTOS', 'AREAS'].includes(b.tipo))
            c.items = structuredClone(proyectos);
        if (b.tipo === 'IMPACTO')
            c.items = [{ valor: '120', etiqueta: 'Voluntarios', unidad: '' }, { valor: '24', etiqueta: 'Jornadas', unidad: '' }, { valor: '8', etiqueta: 'Proyectos', unidad: '' }];
        if (b.tipo === 'GALERIA')
            c.imagenes = Object.values(ids);
        if (b.tipo === 'EQUIPO')
            c.items = [{ nombre: 'Coordinación general', cargo: 'Gestión institucional', texto: 'Planificación de iniciativas.', imagen: null }, { nombre: 'Área de voluntariado', cargo: 'Participación comunitaria', texto: 'Acompañamiento a voluntarios.', imagen: null }, { nombre: 'Comunicación', cargo: 'Difusión', texto: 'Vinculación con la comunidad.', imagen: null }];
        if (b.tipo === 'ACTUALIDAD')
            c.items = proyectos.map(x => ({ ...x, fecha: '' }));
        if (b.tipo === 'TESTIMONIOS')
            c.items = [{ nombre: 'Voluntariado de ejemplo', cargo: 'Testimonio ficticio', texto: 'Cada jornada nos permite aprender y colaborar.', imagen: null }];
        if (b.tipo === 'CTA')
            Object.assign(c, { texto: 'Conocé las formas de colaboración.', boton: 'Contactar', destino: 'contacto' });
    }
    return d;
}
export function useFotosMuestra(habilitado) {
    const [urls, setUrls] = useState({});
    useEffect(() => {
        if (!habilitado || typeof URL.createObjectURL !== 'function')
            return;
        let activo = true;
        const creadas = [];
        const map = {};
        Promise.allSettled(Object.entries(fotos).map(async ([k, src]) => { const resp = await fetch(src); if (!resp.ok)
            throw Error('Muestra no disponible'); const blob = await resp.blob(); if (!activo)
            return; const url = URL.createObjectURL(blob); creadas.push(url); map[ids[k]] = url; })).then(() => { if (activo)
            setUrls(map); });
        return () => { activo = false; creadas.forEach(x => URL.revokeObjectURL?.(x)); setUrls({}); };
    }, [habilitado]);
    return urls;
}
