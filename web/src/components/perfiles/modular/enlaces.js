import { tieneCaracteresControl } from './caracteresControl.js';
// Canonical HTTPS destinations shared by the canvas and the property editor.
export function enlaceHttps(v) {
    if (typeof v !== 'string' || v.length > 2048 || /[\s\\]/.test(v) || tieneCaracteresControl(v))
        return null;
    try {
        const u = new URL(v);
        return u.protocol === 'https:' && !u.username && !u.password && !u.port && u.href.length <= 2048 ? u.href : null;
    }
    catch {
        return null;
    }
}
// Links are intentional controls; clicking ordinary content still selects its block.
// Internal CTA anchors are scoped to this canvas, never change the editor's route.
export function clickBloqueEdicion(e, id, onSeleccionar) {
    e.stopPropagation();
    const a = e.target.closest?.('a[href]');
    if (!a) {
        onSeleccionar?.(id);
        return;
    }
    const href = a.getAttribute('href');
    if (href?.startsWith('#mp-')) {
        e.preventDefault();
        const root = e.currentTarget.closest('.mp-root');
        const target = Array.from(root?.querySelectorAll('[id]') || []).find(x => x.id === href.slice(1));
        target?.scrollIntoView?.({ block: 'nearest' });
    }
}
export function enlaceCorreo(v) { const x = typeof v === 'string' ? v.trim() : ''; if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x) || tieneCaracteresControl(x))
    return null; return `mailto:${encodeURIComponent(x).replace('%40', '@')}`; }
export function enlaceTelefono(v) { const x = typeof v === 'string' ? v.trim() : ''; if (!/^[0-9+\-\s()]{7,30}$/.test(x) || tieneCaracteresControl(x))
    return null; const n = x.replace(/[\s()-]/g, ''); return /^\+?\d{7,30}$/.test(n) ? `tel:${n}` : null; }
// Explicit webmail alternative; never assume a local mailto handler is installed.
export function enlaceGmail(v) { if (!enlaceCorreo(v))
    return null; const u = new URL('https://mail.google.com/mail/'); u.searchParams.set('view', 'cm'); u.searchParams.set('fs', '1'); u.searchParams.set('to', v.trim()); return u.href; }
