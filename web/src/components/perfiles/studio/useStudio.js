import { errorOperacion } from './erroresStudio.js';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { limpiarEncuadres } from '../modular/encuadres.js';
import { copia, operar, cambiar } from './edicionStudio.js';
import { guardarBorradorModular, subirRecursoVersionado, subirVideoVersionado, versionado, obtenerBlobPrivado } from '../../../services/perfilVersionadoWebService.js';
export function useStudio(inicial, { demo, persistencia }) {
    const [doc, setDoc] = useState(() => copia(inicial)), [hist, setHist] = useState({ pasado: [], futuro: [] }), [guardado, setGuardado] = useState(() => JSON.stringify(inicial)), [revision, setRevision] = useState(persistencia?.revision), [estado, setEstado] = useState(persistencia?.estado), [pendientes, setPendientes] = useState(!!persistencia?.pendientes), [fallo, setFallo] = useState(null), [ocupado, setOcupado] = useState(false), [auto, setAuto] = useState(false), [urls, setUrls] = useState({});
    const error = fallo?.mensaje || '';
    function setError(mensaje, contexto = null) { setFallo(mensaje ? { mensaje, contexto } : null); }
    function informar(e, contexto = null) { setFallo(errorOperacion(e, contexto)); }
    const lock = useRef(false), blobs = useRef([]), activo = useRef(true);
    const editable = demo || !!persistencia?.habilitado, dirty = JSON.stringify(doc) !== guardado;
    useEffect(() => {
        activo.current = true;
        const recursos = blobs.current;
        return () => {
            activo.current = false;
            recursos.forEach(url => URL.revokeObjectURL(url));
            recursos.length = 0;
        };
    }, []);
    function actualizar(n, { marcarGuardado = false } = {}) { limpiarEncuadres(n.bloques); if (!editable || lock.current || JSON.stringify(n) === JSON.stringify(doc))
        return; setHist(h => ({ pasado: [...h.pasado.slice(-39), doc], futuro: [] })); setDoc(n); if (marcarGuardado)
        setGuardado(JSON.stringify(n)); setError(''); }
    function edit(fn, contexto = null) { try {
        const n = copia(doc);
        fn(n);
        actualizar(n);
    }
    catch (e) {
        informar(e, contexto);
    } }
    function op(o) { try {
        const r = operar(doc, o);
        actualizar(r.documento);
        return r.seleccionado;
    }
    catch (e) {
        informar(e, { bloque: o.id || o.padre, panel: 'contenido' });
        return undefined;
    } }
    function editarBloque(id, fn) { try {
        actualizar(cambiar(doc, id, fn));
    }
    catch (e) {
        informar(e, { bloque: id, panel: 'contenido' });
    } }
    function undo() { if (lock.current || !hist.pasado.length)
        return; setDoc(hist.pasado.at(-1)); setHist({ pasado: hist.pasado.slice(0, -1), futuro: [doc, ...hist.futuro] }); setError(''); }
    function redo() { if (lock.current || !hist.futuro.length)
        return; setDoc(hist.futuro[0]); setHist({ pasado: [...hist.pasado, doc], futuro: hist.futuro.slice(1) }); setError(''); }
    async function ejecutar(fn, contexto = null) { if (lock.current)
        return false; lock.current = true; setOcupado(true); setError(''); try {
        await fn();
        return true;
    }
    catch (e) {
        informar(e, contexto);
        return false;
    }
    finally {
        lock.current = false;
        if (activo.current)
            setOcupado(false);
    } }
    async function persistir() { if (demo) {
        setGuardado(JSON.stringify(doc));
        return { revision_borrador: revision };
    } if (!persistencia?.habilitado)
        throw Error('Editor no habilitado'); if (!dirty)
        return { revision_borrador: revision }; let r; try { r = await guardarBorradorModular(revision, doc); } catch (e) { throw Object.assign(e, { sinContexto: true }); } if (JSON.parse(guardado).imagenes.some(i => !r.documento.imagenes.some(x => x.id_recurso === i.id_recurso)))
        setHist({ pasado: [], futuro: [] }); setRevision(r.revision_borrador); setGuardado(JSON.stringify(r.documento)); setDoc(r.documento); setEstado(r.estado_publicacion); setPendientes(r.cambios_pendientes ?? true); return r; }
    // Recuperar la miniatura desde el endpoint privado, sin modificar el documento.
    async function recargarImagen(id) {
        if (demo || !persistencia?.habilitado || !doc.imagenes.some(i => i.id_recurso === id))
            return false;
        return ejecutar(async () => {
            const b = await obtenerBlobPrivado(`/api/organizaciones/mi-perfil/versionado/recursos/${id}`);
            if (!activo.current)
                return;
            const url = URL.createObjectURL(b);
            blobs.current.push(url);
            setUrls(u => ({ ...u, [id]: url }));
        });
    }
    const guardar = () => ejecutar(persistir);
    async function publicar() { if (demo || !persistencia?.habilitado || estado === 'OCULTO')
        return false; return ejecutar(async () => { const r = await persistir(); const p = await versionado('/publicar', 'PATCH', { revision: r.revision_borrador }); setEstado(p.estado_publicacion); setPendientes(p.cambios_pendientes ?? false); setRevision(p.revision_borrador); setGuardado(JSON.stringify(p.documento)); setDoc(p.documento); }); }
    async function sincronizar(s) { if (demo || !persistencia?.habilitado || dirty || String(s.revision) !== String(revision))
        return false; let resultado; const ok = await ejecutar(async () => { const r = await versionado('/modular/sincronizar', 'POST', s); setDoc(r.documento); setGuardado(JSON.stringify(r.documento)); setRevision(r.revision_borrador); setEstado(r.estado_publicacion); setPendientes(r.cambios_pendientes ?? true); setHist({ pasado: [], futuro: [] }); resultado = r; for (const i of r.documento.imagenes.filter(i => !doc.imagenes.some(x => x.id_recurso === i.id_recurso))) {
        try {
            const b = await obtenerBlobPrivado(`/api/organizaciones/mi-perfil/versionado/recursos/${i.id_recurso}`);
            const url = URL.createObjectURL(b);
            blobs.current.push(url);
            setUrls(u => ({ ...u, [i.id_recurso]: url }));
        }
        catch {
            setError('El borrador se sincronizó. Reabrí el editor para recuperar la miniatura.');
        }
    } }); return ok ? resultado : false; }
    async function retirar() { if (demo || !persistencia?.habilitado || estado !== 'PUBLICADO')
        return false; return ejecutar(async () => { const r = await versionado('/retirar', 'PATCH', { revision }); setEstado(r.estado_publicacion); setPendientes(r.cambios_pendientes ?? true); setRevision(r.revision_borrador); }); }
    async function subir(file, alt, asociar, esVideo = false, contexto = { panel: 'media' }) {
    const tipo = esVideo ? 'VIDEO' : 'GALERIA';
    if (!file || !(esVideo ? file.type === 'video/mp4' && /\.mp4$/i.test(file.name) : ['image/jpeg', 'image/png'].includes(file.type)) || !file.size || file.size > (esVideo ? 25 : 5) * 1024 * 1024) {
        setError(esVideo ? 'Elegí un MP4 de hasta 25 MB' : 'Elegí una imagen PNG o JPEG de hasta 5 MB', contexto);
        return false;
    } if (esVideo && doc.imagenes.filter(i => i.tipo === tipo).length >= 5) {
        setError('Máximo de 5 videos por perfil', contexto);
        return false;
    } if (doc.imagenes.length >= 64) {
        setError('Máximo de 64 imágenes', contexto);
        return false;
    } if (asociar) {
        try {
            const temporal = copia(doc), id = crypto.randomUUID();
            temporal.imagenes.push({ id_recurso: id, tipo, texto_alternativo: alt, orden: Math.max(-1, ...temporal.imagenes.map(i => i.orden)) + 1, visible: true });
            asociar(temporal, id);
        }
        catch (e) {
            informar(e, contexto);
            return false;
        }
    } return ejecutar(async () => { if (demo) {
        const id = crypto.randomUUID(), url = URL.createObjectURL(file);
        blobs.current.push(url);
        setUrls(u => ({ ...u, [id]: url }));
        const n = copia(doc);
        n.imagenes.push({ id_recurso: id, tipo, texto_alternativo: alt, orden: Math.max(-1, ...n.imagenes.map(i => i.orden)) + 1, visible: true });
        if (asociar)
            asociar(n, id);
        limpiarEncuadres(n.bloques);
        setDoc(n);
        setHist(h => ({ pasado: [...h.pasado.slice(-39), doc], futuro: [] }));
        return;
    } const saved = await persistir(); const r = await (esVideo ? subirVideoVersionado(file, saved.revision_borrador) : subirRecursoVersionado('GALERIA', file, alt, saved.revision_borrador)); const id = r.documento.imagenes.find(i => !doc.imagenes.some(j => j.id_recurso === i.id_recurso))?.id_recurso; setDoc(r.documento); setPendientes(r.cambios_pendientes ?? true); setRevision(r.revision_borrador); setGuardado(JSON.stringify(r.documento)); setHist({ pasado: [], futuro: [] }); if (id && asociar) {
        const n = copia(r.documento);
        asociar(n, id);
        limpiarEncuadres(n.bloques);
        setDoc(n);
        setHist({ pasado: [r.documento], futuro: [] });
    } if (id) {
        try {
            const b = await obtenerBlobPrivado(`/api/organizaciones/mi-perfil/versionado/recursos/${id}`);
            const url = URL.createObjectURL(b);
            blobs.current.push(url);
            setUrls(u => ({ ...u, [id]: url }));
        }
        catch {
            setError('El recurso se guardó, pero no pudo cargarse la vista previa. Reabrí el editor.', contexto);
        }
    } }, contexto); }
    const habilitado = Boolean(persistencia?.habilitado);
    const guardarAutomaticamente = useEffectEvent(() => {
        if (auto && dirty && !ocupado && !demo && habilitado && !error) {
            void guardar();
        }
    });
    useEffect(() => {
        if (!auto || !dirty || ocupado || demo || !habilitado || error)
            return;
        const timer = setTimeout(() => guardarAutomaticamente(), 1800);
        return () => clearTimeout(timer);
    }, [auto, dirty, doc, ocupado, error, revision, demo, habilitado]);
    return { doc, revision, sincronizar, recargarImagen, editable, dirty, error, fallo, setError, ocupado, estado, pendientes, auto, setAuto, urls, actualizar, edit, op, editarBloque, undo, redo, canUndo: !!hist.pasado.length, canRedo: !!hist.futuro.length, guardar, publicar, retirar, subir, subirVideo: (file, asociar, contexto) => subir(file, 'Video institucional', asociar, true, contexto) };
}
