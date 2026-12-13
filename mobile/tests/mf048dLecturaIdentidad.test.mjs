import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL(`../src/${p}`,import.meta.url),'utf8');
const paths=[['components/cards/OrganizationCard.js','resolverImagen'],['components/detail/OrganizationIdentityHeader.js','resolverUrlImagen']];
const id='11111111-1111-4111-8111-111111111111',publica='/api/public/perfiles/recursos/'+id;
for(const [path,fn] of paths){
 const s=read(path);const code=s.match(new RegExp(`const ${fn} = imagen => \\{[\\s\\S]*?\\n\\};`))?.[0];assert.ok(code,path);
 const resolver=new Function('BACKEND_URL','normalizarTexto',code+`\nreturn ${fn};`)('http://10.0.0.1:3001',v=>typeof v==='string'?v.trim():'');
 test(`${path}: resuelve rutas públicas de versión y mantiene uploads`,()=>{assert.equal(resolver(publica),'http://10.0.0.1:3001'+publica);assert.equal(resolver('/uploads/perfiles/logo.jpg'),'http://10.0.0.1:3001/uploads/perfiles/logo.jpg');});
 test(`${path}: no admite rutas privadas, recursos inválidos o subrutas`,()=>{for(const x of ['/api/organizaciones/mi-perfil/versionado/recursos/'+id,'/api/public/perfiles/recursos/no-uuid',publica+'/extra',publica+'?x=1',null])assert.equal(resolver(x),null);});
 test(`${path}: usa nombre publicado cuando el backend confirma la proyección`,()=>assert.match(s,/identidad_publicada[^\n]+nombre_visible[^\n]+razon_social/));
}
test('ambos detalles presentan contacto y redes publicados',()=>{for(const p of ['screens/DetalleOrganizacionPublicaScreen.js','screens/DetalleOrganizacionDonacionScreen.js']){const s=read(p);assert.match(s,/sitioWeb=\{organizacion\.sitio_web_url\}/);assert.match(s,/whatsapp=\{organizacion\.redes_sociales\?\.whatsapp\}/);assert.match(s,/OrganizationSocialLinks redesSociales=\{organizacion\.redes_sociales\}/);}});
test('contacto publicado no infiere WhatsApp del teléfono',()=>{const s=read('components/detail/OrganizationContact.js');assert.match(s,/allowWhatsApp=\{!identidadPublicada\}/);assert.match(s,/label="WhatsApp publicado" value=\{whatsapp\}/);});
