import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const app = read('App.js');
const ref = current => ({ current });
const deferred = () => { let resolve, reject; const promise = new Promise((a,b)=>{resolve=a;reject=b;}); return { promise,resolve,reject }; };
const tick = () => new Promise(resolve => setImmediate(resolve));

function apiMock() {
  const calls = [];
  class Form { append(...args) { this.part = args; } }
  const axios = {
    patch: async (...args) => { calls.push(['PATCH', ...args]); return { data: { ok: true } }; },
    delete: async (...args) => { calls.push(['DELETE', ...args]); return { data: { ok: true } }; },
  };
  const source = read('src/services/organizacionIdentidadService.js').replace(/^import .*;\r?$/gm,'').replace(/export async function/g,'async function');
  return { calls, api: new Function('axios','BASE_URL','FormData',source+'\nreturn {actualizarTelefonoInstitucional,subirImagenInstitucional,eliminarImagenInstitucional};')(axios,'https://backend/api',Form) };
}

test('E2 el teléfono se guarda con el endpoint propio y sin otros datos', async () => {
  const { calls, api } = apiMock();
  await api.actualizarTelefonoInstitucional('sesion', '+5493425551234');
  assert.deepEqual(calls[0], ['PATCH','https://backend/api/organizaciones/mi-organizacion/telefono',{ telefono: '+5493425551234' },{ headers: { Authorization:'Bearer sesion' } }]);
});

test('E3/E4 logo y portada tienen rutas institucionales multipart y eliminación independientes', async () => {
  const { calls, api } = apiMock();
  const foto = { uri:'file:///a.png', name:'perfil.png', type:'image/png' };
  for (const tipo of ['logo','portada']) {
    await api.subirImagenInstitucional('sesion',tipo,foto);
    await api.eliminarImagenInstitucional('sesion',tipo);
  }
  for (const [i,tipo] of [[0,'logo'],[2,'portada']]) {
    const ruta = `https://backend/api/organizaciones/mi-organizacion/imagenes/${tipo}`;
    assert.equal(calls[i][1],ruta);
    assert.deepEqual(calls[i][2].part,['imagen',foto]);
    assert.equal(calls[i][3].headers.Authorization,'Bearer sesion');
    assert.deepEqual(calls[i+1],['DELETE',ruta,{headers:{Authorization:'Bearer sesion'}}]);
  }
  await assert.rejects(api.subirImagenInstitucional('sesion','galeria',foto),/inválido/);
  await assert.rejects(api.eliminarImagenInstitucional('sesion','__proto__'),/inválido/);
  assert.equal(calls.length,4);
});

function runtime() {
  const org = { id_organizacion:'org', estado_verificacion:'PENDIENTE', telefono:'+5493425550000', foto_perfil_url:'logo-1', portada_url:'portada-1' };
  const state = { data:org, loading:false, saving:false, alerts:[], token:'ref', reads:[] };
  const env = {
    datosOrganizacion:org,
    versionSesionRef:ref(1), transicionSesionRef:ref(false), operacionIdentidadOrgRef:ref(null), solicitudDatosOrgRef:ref(0),
    obtenerToken:async()=>state.token, esReferenciaSesionActual:t=>t===state.token,
    esErrorSesionGestionado:e=>Boolean(e.managed),
    setLoadingDatosOrganizacion:v=>{state.loading=v;},
    setGuardandoIdentidadOrganizacion:v=>{state.saving=v;},
    setDatosOrganizacion:v=>{state.data=typeof v==='function'?v(state.data):v;},
    showAlert:(...a)=>state.alerts.push(a),
    obtenerMiOrganizacion:async()=>{const d=deferred();state.reads.push(d);return d.promise;},
    actualizarTelefonoInstitucional:async()=>{throw Error('use direct write simulation');},
    subirImagenInstitucional:async()=>{throw Error('use direct write simulation');},
    eliminarImagenInstitucional:async()=>{throw Error('use direct write simulation');},
  };
  const start = app.indexOf('const ejecutarCambioIdentidadOrganizacion =');
  const end = app.indexOf('const cargarPerfilPublicoOrganizacion =',start);
  assert.ok(start>=0&&end>start);
  const functions = new Function(...Object.keys(env),app.slice(start,end)+'\nreturn {write:ejecutarCambioIdentidadOrganizacion,read:cargarDatosOrganizacion};')(...Object.values(env));
  return { state,env,...functions };
}

test('E3/E4 aplica solo el campo confirmado y conserva los demás atributos institucionales', async () => {
  const r = runtime();
  const ok=await r.write('foto_perfil_url',async()=>({organizacion:{id_organizacion:'org',foto_perfil_url:'logo-2',portada_url:'NO SOBRESCRIBIR'}}));
  assert.equal(ok,true);
  assert.equal(r.state.data.foto_perfil_url,'logo-2');
  assert.equal(r.state.data.portada_url,'portada-1');
  assert.equal(r.state.data.telefono,'+5493425550000');
  assert.equal(r.state.saving,false);
  assert.equal(await r.write('portada_url',async()=>({organizacion:{id_organizacion:'org',portada_url:null}})),true);
  assert.equal(r.state.data.portada_url,null);
});

test('E2/E3/E4 evita escrituras y lecturas simultáneas y descarta una lectura anterior',async()=>{
  const r=runtime(); const readOp=r.read(); await tick();
  const d=deferred(); const writeOp=r.write('telefono',()=>d.promise); await tick();
  assert.equal(r.state.saving,true);
  assert.equal(await r.write('portada_url',async()=>{throw Error('no debe iniciar');}),false);
  assert.equal(await r.read(),false);
  d.resolve({organizacion:{id_organizacion:'org',telefono:'+5493425551234'}});
  assert.equal(await writeOp,true);
  r.state.reads[0].resolve({organizacion:{id_organizacion:'org',telefono:'anterior'}});
  assert.equal(await readOp,false);
  assert.equal(r.state.data.telefono,'+5493425551234');
});

test('E2/E3/E4 descarta respuestas de otra organización, campos faltantes y datos inválidos', async()=>{
  const r=runtime();
  for (const organizacion of [{id_organizacion:'otra',portada_url:'nueva'}, {id_organizacion:'org'}, {id_organizacion:'org',portada_url:23}]) {
    assert.equal(await r.write('portada_url',async()=>({organizacion})),false);
  }
  assert.equal(await r.write('telefono',async()=>({organizacion:{id_organizacion:'org',telefono:null}})),false);
  assert.equal(r.state.data.portada_url,'portada-1');
  assert.equal(r.state.alerts.length,4);
});

test('E2/E3/E4 no aplica cambios ni alertas de una sesión anterior',async()=>{
  const r=runtime(); const d=deferred(); const p=r.write('foto_perfil_url',()=>d.promise); await tick();
  r.env.versionSesionRef.current=2; r.state.token='nueva'; r.state.data={id_organizacion:'otra'};
  d.resolve({organizacion:{id_organizacion:'org',foto_perfil_url:'logo-2'}});
  assert.equal(await p,false); assert.deepEqual(r.state.data,{id_organizacion:'otra'}); assert.equal(r.state.alerts.length,0);
});

test('E2/E3/E4 conserva identidad ante una falla de red y no repite automáticamente la escritura',async()=>{
  const r=runtime();let llamadas=0;
  assert.equal(await r.write('foto_perfil_url',async()=>{llamadas++;throw Error('network');}),false);
  assert.equal(llamadas,1); assert.equal(r.state.data.foto_perfil_url,'logo-1'); assert.equal(r.state.saving,false); assert.equal(r.state.alerts.length,1);
});

test('E3/E4 el perfil propio, las tarjetas y el detalle consumen las imágenes institucionales',()=>{
  const pantalla=read('src/screens/MiOrganizacionScreen.js');
  assert.match(pantalla,/logoUrl = obtenerUrlImagen\(organizacion\?\.foto_perfil_url\)/);
  assert.match(pantalla,/portadaUrl = obtenerUrlImagen\(organizacion\?\.portada_url\)/);
  assert.doesNotMatch(pantalla,/perfilPublico\?\.imagenes/);
  assert.match(pantalla,/avatarAction=\{organizacion\?\.id_organizacion \? botonCamara\('logo'\)/);
  assert.match(pantalla,/coverAction=\{organizacion\?\.id_organizacion \? botonCamara\('portada'\)/);
  assert.match(pantalla,/<FormPhoneInput label="Teléfono institucional"/);
  const cover=read('src/components/profile/ProfileIdentity.js');
  assert.match(cover,/showCoverImage = hasFullCover && !!coverKey && failedCover !== coverKey/);
  assert.match(cover,/currentCover\.current === coverKey/);
  for (const file of ['src/components/cards/OrganizationCard.js','src/components/detail/OrganizationIdentityHeader.js']) {
    const codigo=read(file); assert.match(codigo,/organizacion\??\.foto_perfil_url/); assert.match(codigo,/organizacion\??\.portada_url/);
  }
});

test('E2 confirma el cambio de teléfono solo después de una respuesta válida', async () => {
  const r = runtime();
  assert.equal(await r.write('telefono', async () => ({ organizacion: { id_organizacion: 'org', telefono: '+5493425551234' } })), true);
  assert.deepEqual(r.state.alerts, [['success', 'Teléfono actualizado', 'El número de teléfono institucional se actualizó correctamente.']]);
  await r.write('portada_url', async () => ({ organizacion: { id_organizacion: 'org', portada_url: 'otra' } }));
  assert.equal(r.state.alerts.length, 1);
});

test('E2 el editor institucional reutiliza la transición y el logo tiene esquinas redondeadas sin cambiar el avatar voluntario', () => {
  const pantalla = read('src/screens/MiOrganizacionScreen.js');
  assert.match(pantalla, /<ScreenTransition transitionKey="editar-telefono-institucional" duration=\{180\} direction="up" offset=\{4\}>/);
  assert.match(pantalla, /avatarBorderRadius=\{radius\.xl\}/);
  assert.match(read('src/components/profile/ProfileIdentity.js'), /style=\{avatarBorderRadius == null \? undefined : \{ borderRadius: avatarBorderRadius \}\}/);
  assert.doesNotMatch(read('src/screens/MiPerfilVoluntarioScreen.js'), /avatarBorderRadius=/);
  const inicio = read('src/screens/InicioOrganizacionScreen.js');
  assert.match(inicio, /<View style=\{styles\.avatar\}><AppIcon name="business-outline"/);
  assert.doesNotMatch(inicio, /foto_perfil_url|<Image\b/);
});

test('E5/E6 el detalle usa contacto institucional autorizado y acciones Gmail, teléfono y WhatsApp', () => {
  const detalle = read('src/screens/DetalleOrganizacionPublicaScreen.js');
  assert.match(detalle, /<OrganizationContact\s+useGmailIcon\s+email=\{organizacion\.email_institucional\}\s+telefono=\{organizacion\.telefono_institucional\}/);
  const contacto = read('src/components/detail/OrganizationContact.js');
  assert.match(contacto, /!!correo &&/);
  assert.match(contacto, /!!celular &&/);
  assert.match(contacto, /useGmailIcon=\{useGmailIcon\}/);
  assert.match(contacto, /type="phone"[\s\S]*?allowWhatsApp/);
  const campo = read('src/components/contact/ContactInfoField.js');
  assert.match(campo, /type === 'email' && useGmailIcon \? 'gmail' : type/);
  assert.match(campo, /obtenerUrlTelefono\(texto\)/);
  assert.match(campo, /obtenerUrlWhatsApp\(texto\)/);
});

 test('E5/E6 el logo llena el área rectangular sin deformarse en tarjeta y detalle', () => {
  const card = read('src/components/cards/OrganizationCard.js');
  const detail = read('src/components/detail/OrganizationIdentityHeader.js');
  assert.match(card, /style=\{styles\.logoImage\}\s+resizeMode="cover"/);
  assert.match(detail, /uri=\{logoUrl\}\s+resizeMode="cover"\s+style=\{styles\.logoImage\}/);
  for (const source of [card, detail]) {
    assert.match(source, /logoImage:\s*\{\s*width: '100%',\s*height: '100%'/);
  }
});
