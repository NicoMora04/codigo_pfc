import { tieneCaracteresControl } from './caracteresControl.js';
const hosts = { instagram: 'www.instagram.com', facebook: 'www.facebook.com', linkedin: 'www.linkedin.com' };
export function normalizarRed(id, valor) {
    if (typeof valor !== 'string')
        return valor == null ? '' : null;
    const x = valor.trim();
    if (!x)
        return '';
    if (!Object.hasOwn(hosts, id) || x.length > 2048 || tieneCaracteresControl(x))
        return null;
    let s = x;
    if (/^@[a-z0-9._-]+$/i.test(s))
        s = `https://${hosts[id]}/${id === 'linkedin' ? 'in/' : ''}${s.slice(1)}`;
    else if (/^(?:[a-z0-9-]+\.)*(?:instagram\.com|facebook\.com|linkedin\.com)\//i.test(s))
        s = 'https://' + s;
    try {
        const u = new URL(s);
        if (u.protocol !== 'https:' || u.username || u.password || u.port || /[\s\\]/.test(s))
            return null;
        const h = u.hostname.toLowerCase().replace(/^www\./, '');
        if (h !== hosts[id].replace(/^www\./, '') && !h.endsWith('.' + hosts[id].replace(/^www\./, '')))
            return null;
        return u.href.length <= 2048 ? u.href : null;
    }
    catch {
        return null;
    }
}
// WhatsApp is an optional public contact channel, not inferred from the phone.
export function normalizarWhatsApp(valor) {
    if (typeof valor !== 'string')
        return valor == null ? '' : null;
    const raw = valor.trim();
    if (!raw)
        return '';
    if (tieneCaracteresControl(raw) || raw.includes("\\") || raw.length > 2048)
        return null;
    let number, text, shortCode;
    if (/^\+?[1-9][0-9 ()-]*$/.test(raw)) {
        number = raw.replace(/[+ ()-]/g, '');
    }
    else {
        let u;
        try {
            u = new URL(/^(?:wa\.me\/|api\.whatsapp\.com\/)/i.test(raw) ? 'https://' + raw : raw);
        }
        catch {
            return null;
        }
        if (u.protocol !== 'https:' || u.username || u.password || u.port || u.hash || /\s/.test(raw))
            return null;
        if (u.hostname === 'wa.me' && /^\/[1-9]\d{6,14}\/?$/.test(u.pathname))
            number = u.pathname.replace(/\//g, '');
        else if (u.hostname === 'wa.me' && /^\/message\/[A-Za-z0-9]{5,64}\/?$/.test(u.pathname))
            shortCode = u.pathname.split('/')[2];
        else if (u.hostname === 'api.whatsapp.com' && /^\/send\/?$/.test(u.pathname) && u.searchParams.getAll('phone').length === 1)
            number = u.searchParams.get('phone');
        else
            return null;
        if (u.searchParams.getAll('text').length > 1)
            return null;
        text = u.searchParams.get('text');
    }
    if (!shortCode && !/^[1-9]\d{6,14}$/.test(number || ''))
        return null;
    const url = new URL('https://wa.me/' + (shortCode ? 'message/' + shortCode : number));
    if (text) {
        if (text.length > 500 || tieneCaracteresControl(text))
            return null;
        url.searchParams.set('text', text);
    }
    return url.href.length <= 2048 ? url.href : null;
}
