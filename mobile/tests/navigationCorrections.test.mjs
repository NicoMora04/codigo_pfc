// MOD-79 V3: ejecución aislada de callbacks de App y verificación de su enlace
// con las ramas JSX. No sustituye el renderizado nativo en Android.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const source = file =>
  readFileSync(
    new URL('../' + file, import.meta.url),
    'utf8'
  ).replace(/\r\n/g, '\n');
const app = source('App.js');
function slice(start,end){const a=app.indexOf(start),b=app.indexOf(end,a+start.length);assert.ok(a>=0&&b>a);return app.slice(a,b);}
function evaluate(code,env,result){return new Function(...Object.keys(env),code+'\nreturn '+result)(...Object.values(env));}
function formRuntime(screen='ORGANIZACION_INICIO') {
  const calls=[];
  const env={versionSesionRef:{current:4},navegacionEpochRef:{current:8},pantallaAdminRef:{current:screen},transicionSesionRef:{current:false},
    origenFormularioOportunidadRef:{current:null},scrollInicioOrganizacionRef:{current:115},scrollYOrganizacion:260,
    restauracionScrollVoluntario:{current:null},setOportunidadEditando:v=>calls.push(['edit',v]),setCurrentScreen:v=>calls.push(['screen',v])};
  const helpers=slice('  const capturarOrigenFormularioOportunidad =','  React.useLayoutEffect(() => {\n    if (pantallaAdminRef.current');
  const back=slice('const volverNativo_OPORTUNIDAD_FORM =','const volverNativo_ORGANIZACION_NOTIFICACIONES');
  return {env,calls,...evaluate(helpers+back,env,'{capture:capturarOrigenFormularioOportunidad,confirm:confirmarOrigenFormularioOportunidad,back:volverNativo_OPORTUNIDAD_FORM}')};
}
for(const [screen,y] of [['ORGANIZACION_INICIO',115],['ORGANIZACION_HOME',260]]) test('cancelación del formulario conserva origen '+screen,()=>{
  const r=formRuntime(screen);assert.equal(r.confirm(r.capture(screen)),true);r.env.pantallaAdminRef.current='OPORTUNIDAD_FORM';r.back();
  assert.deepEqual(r.calls,[['edit',null],['screen',screen]]);assert.deepEqual(r.env.restauracionScrollVoluntario.current,{pantalla:screen,posicion:y});
  assert.equal(r.env.origenFormularioOportunidadRef.current,null);
});
test('formulario pendiente no abre tras cambiar de pantalla o sesión',()=>{
  const r=formRuntime(),context=r.capture('ORGANIZACION_INICIO');r.env.navegacionEpochRef.current++;assert.equal(r.confirm(context),false);
  r.env.navegacionEpochRef.current--;r.env.versionSesionRef.current++;assert.equal(r.confirm(context),false);
  assert.equal(r.env.origenFormularioOportunidadRef.current,null);
});
test('formulario no vuelve a la sesión anterior',()=>{
  const r=formRuntime();r.confirm(r.capture('ORGANIZACION_INICIO'));r.env.versionSesionRef.current++;r.env.pantallaAdminRef.current='OPORTUNIDAD_FORM';r.back();assert.deepEqual(r.calls,[]);
});
test('tres accesos al formulario registran el origen antes de navegar',()=>{
  assert.equal((app.match(/const contextoOrigen = capturarOrigenFormularioOportunidad\(currentScreen\)/g)||[]).length,3);
  assert.equal((app.match(/if \(!confirmarOrigenFormularioOportunidad\(contextoOrigen\)\) return;/g)||[]).length,3);
});
function adminRuntime(active='ADMIN_HOME'){
  const calls=[];const env={contextoAdminVigente:()=>true,pantallaAdminRef:{current:active},scrollComunidadAdminRef:{current:{ADMIN_ORGANIZACIONES:120,ADMIN_VOLUNTARIOS:205}},restauracionScrollVoluntario:{current:null},
    setFiltroInicialOrganizacionesAdmin:v=>calls.push(['filter',v]),setBusquedaOrganizacionesAdmin:v=>calls.push(['search',v]),
    scrollRef:{current:{scrollTo:v=>calls.push(['scroll',v])}},setCurrentScreen:v=>calls.push(['screen',v]),
    cargarOrganizacionesPendientes:async()=>{calls.push(['load','org']);return true},cargarVoluntariosAdmin:async()=>{calls.push(['load','vol']);return true}};
  return {env,calls,go:evaluate(slice('const navegarComunidadAdmin =','  const pantallasConEncabezadoVerde ='),env,'navegarComunidadAdmin')};
}
test('volver a Comunidad Organizaciones conserva filtros, búsqueda y posición',async()=>{
  const r=adminRuntime();await r.go('ADMIN_ORGANIZACIONES');assert.deepEqual(r.calls,[['screen','ADMIN_ORGANIZACIONES'],['load','org']]);
  assert.deepEqual(r.env.restauracionScrollVoluntario.current,{pantalla:'ADMIN_ORGANIZACIONES',posicion:120});
});
test('volver a Comunidad Voluntarios conserva filtros, búsqueda y posición',async()=>{
  const r=adminRuntime();await r.go('ADMIN_VOLUNTARIOS');assert.deepEqual(r.calls,[['screen','ADMIN_VOLUNTARIOS'],['load','vol']]);
  assert.deepEqual(r.env.restauracionScrollVoluntario.current,{pantalla:'ADMIN_VOLUNTARIOS',posicion:205});
});
test('dashboard puede solicitar explícitamente pendientes y reiniciar búsqueda',async()=>{
  const r=adminRuntime();await r.go('ADMIN_ORGANIZACIONES','PENDIENTE');assert.deepEqual(r.calls,[['filter','PENDIENTE'],['search',''],['screen','ADMIN_ORGANIZACIONES'],['load','org']]);
  assert.deepEqual(r.env.restauracionScrollVoluntario.current,{pantalla:'ADMIN_ORGANIZACIONES',posicion:0});
});
test('pulsar Comunidad activa no reinicia scroll o filtros',async()=>{
  const r=adminRuntime('ADMIN_ORGANIZACIONES');await r.go('ADMIN_ORGANIZACIONES');assert.deepEqual(r.calls,[['screen','ADMIN_ORGANIZACIONES'],['load','org']]);assert.equal(r.env.restauracionScrollVoluntario.current,null);
});
test('Comunidad rechaza destinos de otros roles',async()=>{const r=adminRuntime();assert.equal(await r.go('VOLUNTARIO_HOME'),false);assert.deepEqual(r.calls,[]);});
test('acción compartida de Comunidad recupera la subvista elegida',()=>{
  const code=slice('  ADMIN_ORGANIZACIONES: () => navegarComunidadAdmin','  ADMIN_ESTADISTICAS: () => {');
  const calls=[];const actions=evaluate('const actions={'+code+'};',{subvistaComunidadAdmin:'ADMIN_VOLUNTARIOS',navegarComunidadAdmin:s=>calls.push(s)},'actions');
  actions.ADMIN_ORGANIZACIONES();actions.ADMIN_VOLUNTARIOS();assert.deepEqual(calls,['ADMIN_VOLUNTARIOS','ADMIN_VOLUNTARIOS']);
});
test('ambas pantallas administrativas reciben sus filtros y búsquedas controlados por App',()=>{
  const org=source('src/screens/OrganizacionesPendientesScreen.js'),vol=source('src/screens/VoluntariosAdminScreen.js');
  for(const s of [org,vol]){assert.match(s,/const setBusqueda = onCambiarBusqueda/);assert.match(s,/const setFiltroActivo = onCambiarFiltro/);assert.doesNotMatch(s,/setFiltroActivo\(filtroInicial\)/);}
  assert.match(app,/filtroActivo=\{filtroInicialOrganizacionesAdmin\}/);assert.match(app,/filtroActivo=\{filtroVoluntariosAdmin\}/);
  assert.match(app,/busqueda=\{busquedaOrganizacionesAdmin\}/);assert.match(app,/busqueda=\{busquedaVoluntariosAdmin\}/);
});
test('cierre de contexto limpia filtros, subvista, scroll y origen del formulario',()=>{
  const reset=slice('const limpiarContextoAdmin =','// Limpiar listado de voluntarios.');
  for(const x of ["setFiltroInicialOrganizacionesAdmin('TODAS')","setBusquedaOrganizacionesAdmin('')","setFiltroVoluntariosAdmin('TODOS')","setBusquedaVoluntariosAdmin('')","setSubvistaComunidadAdmin('ADMIN_ORGANIZACIONES')",'origenFormularioOportunidadRef.current = null','scrollComunidadAdminRef.current =']) assert.ok(reset.includes(x),x);
});
test('rama secundaria se monta fuera del contenedor animado',()=>{
  const branch=slice('          {deck ? (','          {(\n            currentScreen ===');
  assert.equal((branch.match(/<SwipeScreenContainer/g)||[]).length,1);
  assert.match(branch,/<\/SwipeScreenContainer>\s*\) : \(\s*<RetainedTabDeck[^>]*deck=\{null\}/);
  assert.match(branch,/key=\{`deck:\$\{versionSesionRef.current\}:\$\{deck.group\[0\]\}:\$\{deck.width\}:\$\{revisionPista\}`\}/);
});
function donationRuntime(origin){
  const calls=[];const env={origenFormularioDonacion:{current:origin},invalidarAperturaOrganizacionDonacion:()=>calls.push('invalidate'),restauracionScrollVoluntario:{current:null},scrollYDonacion:135,setCurrentScreen:s=>calls.push(s)};
  const go=evaluate(slice('const volverDesdeFormularioDonacion =','  const handleRegistrarDonacion ='),env,'volverDesdeFormularioDonacion');return {env,calls,go};
}
test('donación desde tarjeta vuelve al listado y restaura scroll',()=>{const r=donationRuntime('VOLUNTARIO_DONAR');r.go();assert.deepEqual(r.calls,['invalidate','VOLUNTARIO_DONAR']);assert.deepEqual(r.env.restauracionScrollVoluntario.current,{pantalla:'VOLUNTARIO_DONAR',posicion:135});});
test('donación desde detalle vuelve a la ficha institucional',()=>{const r=donationRuntime('DETALLE_ORGANIZACION_DONACION');r.go();assert.deepEqual(r.calls,['DETALLE_ORGANIZACION_DONACION']);assert.equal(r.env.restauracionScrollVoluntario.current,null);});
for(const [name,next,dest,posKey,pos] of [
 ['ORGANIZACION_DONACION_DETALLE','GESTION_INSCRIPCIONES','ORGANIZACION_DONACIONES','scrollYDonacionesRecibidas',175],
 ['GESTION_INSCRIPCIONES','PERFIL_VOLUNTARIO_ORGANIZACION','ORGANIZACION_HOME','scrollYOrganizacionGuardado',95],
 ['PERFIL_VOLUNTARIO_ORGANIZACION','OPORTUNIDAD_FORM','GESTION_INSCRIPCIONES','unused',0],
])test('retorno de '+name+' restaura únicamente el destino esperado',()=>{
  const calls=[];const env={restauracionScrollVoluntario:{current:null},setCurrentScreen:s=>calls.push(s),[posKey]:pos,setInscripcionesOrganizacion:()=>{},setOportunidadGestionando:()=>{},setPerfilVoluntarioOrganizacion:()=>{},origenInscripcionesOrgRef:{current:null},detalleOportunidadOrgRef:{current:null},versionSesionRef:{current:4},origenPerfilConsultadoRef:{current:{origen:"GESTION_INSCRIPCIONES",session:4,vista:{}}},transicionSesionRef:{current:false},setLoadingPerfilVoluntarioOrganizacion:()=>{}};
  if(name==='PERFIL_VOLUNTARIO_ORGANIZACION') env.origenInscripcionesOrgRef.current={session:4};
  const nameFn='volverNativo_'+name;const go=evaluate(slice('const '+nameFn+' =','const volverNativo_'+next+' ='),env,nameFn);go();assert.deepEqual(calls,[dest]);assert.deepEqual(env.restauracionScrollVoluntario.current,{pantalla:dest,posicion:pos});
});

test('retroceso nativo de Mi organización reinicia pista y restaura Inicio por destino',()=>{
  const calls=[];const env={currentScreen:'ORGANIZACION_PERFIL',destino:'ORGANIZACION_INICIO',setRevisionPista:fn=>calls.push(['revision',fn(0)]),restauracionScrollVoluntario:{current:null},setCurrentScreen:s=>calls.push(['screen',s])};
  const branch=slice("      else if (currentScreen === 'ORGANIZACION_PERFIL' && destino === 'ORGANIZACION_INICIO') {"," else { setCurrentScreen(destino); requestAnimationFrame");
  evaluate('const go=()=>{if(false){} '+branch+'};',env,'go')();
  assert.deepEqual(calls,[['revision',1],['screen','ORGANIZACION_INICIO']]);assert.deepEqual(env.restauracionScrollVoluntario.current,{pantalla:'ORGANIZACION_INICIO',posicion:0});
  assert.match(app,/resetKey: revisionPista/);
});

test('perfil desde Participación restaura pestaña y posición de la misma sesión',()=>{
 const calls=[]; const env={origenPerfilConsultadoRef:{current:{origen:'ORGANIZACION_OPORTUNIDAD_DETALLE',session:4,vista:{posicion:230}}},detalleOportunidadOrgRef:{current:{session:4,id:'op'}},versionSesionRef:{current:4},transicionSesionRef:{current:false},setPerfilVoluntarioOrganizacion:()=>{},setLoadingPerfilVoluntarioOrganizacion:()=>{},restauracionScrollVoluntario:{current:null},setCurrentScreen:s=>calls.push(s)};
 const go=evaluate(slice('const volverNativo_PERFIL_VOLUNTARIO_ORGANIZACION =','const volverNativo_OPORTUNIDAD_FORM ='),env,'volverNativo_PERFIL_VOLUNTARIO_ORGANIZACION');go();assert.deepEqual(calls,['ORGANIZACION_OPORTUNIDAD_DETALLE']);assert.equal(env.detalleOportunidadOrgRef.current.tab,'PARTICIPACION');assert.equal(env.detalleOportunidadOrgRef.current.posicionPerfil,230);assert.equal(env.origenPerfilConsultadoRef.current,null);go();assert.equal(calls.length,1);
});
test('retorno del perfil no cruza sesiones',()=>{
 const env={origenPerfilConsultadoRef:{current:{origen:'GESTION_INSCRIPCIONES',session:3,vista:{}}},versionSesionRef:{current:4},transicionSesionRef:{current:false},setPerfilVoluntarioOrganizacion:()=>{},setLoadingPerfilVoluntarioOrganizacion:()=>{},setCurrentScreen:()=>assert.fail('navegación de sesión anterior')};evaluate(slice('const volverNativo_PERFIL_VOLUNTARIO_ORGANIZACION =','const volverNativo_OPORTUNIDAD_FORM ='),env,'volverNativo_PERFIL_VOLUNTARIO_ORGANIZACION')();assert.equal(env.origenPerfilConsultadoRef.current,null);
});

test('retorno a gestión conserva filtro búsqueda y desplazamiento',()=>{
 const calls=[];const env={origenPerfilConsultadoRef:{current:{origen:'GESTION_INSCRIPCIONES',session:4,vista:{filtro:'ACEPTADA',busqueda:'Jose',posicion:180}}},origenInscripcionesOrgRef:{current:{session:4,origen:'ORGANIZACION_HOME'}},versionSesionRef:{current:4},transicionSesionRef:{current:false},setPerfilVoluntarioOrganizacion:()=>{},setLoadingPerfilVoluntarioOrganizacion:()=>{},restauracionScrollVoluntario:{current:null},setCurrentScreen:s=>calls.push(s)};evaluate(slice('const volverNativo_PERFIL_VOLUNTARIO_ORGANIZACION =','const volverNativo_OPORTUNIDAD_FORM ='),env,'volverNativo_PERFIL_VOLUNTARIO_ORGANIZACION')();assert.deepEqual(calls,['GESTION_INSCRIPCIONES']);assert.deepEqual(env.origenInscripcionesOrgRef.current,{session:4,origen:'ORGANIZACION_HOME',filtroInicial:'ACEPTADA',busquedaPerfil:'Jose',posicionPerfil:180});
});


function volunteerTabActionsRuntime({ currentScreen = 'VOLUNTARIO_HOME', allowRead = true } = {}) {
  const calls = [];
  const env = {
    prepararScrollPestana: screen => calls.push(['prepare-scroll', screen]),
    setCurrentScreen: screen => calls.push(['screen', screen]),
    esperarLecturaPestana: async (screen, revisions) => {
      calls.push(['wait-read', screen, revisions.length]);
      return allowRead;
    },
    solicitudOrganizacionesDonacion: { current: 0 },
    cargarOrganizacionesDonacion: async filters => {
      calls.push(['load-donations', filters]);
      return true;
    },
    filtrosDonacion: { nombre: 'Asociación' },
  };
  const code = slice('  const accionesPestanasSwipe = {', '  // ======================================================\n  // ABRIR SELECCIÓN DE ROL');
  const actions = evaluate(code, env, 'accionesPestanasSwipe');
  return { calls, actions };
}

test('Donar conserva su destino y difiere la lectura hasta activar la pestaña', async () => {
  const runtime = volunteerTabActionsRuntime();
  await runtime.actions.VOLUNTARIO_DONAR();
  assert.deepEqual(runtime.calls, [
    ['prepare-scroll', 'VOLUNTARIO_DONAR'],
    ['screen', 'VOLUNTARIO_DONAR'],
    ['wait-read', 'VOLUNTARIO_DONAR', 1],
    ['load-donations', { nombre: 'Asociación' }],
  ]);
});

test('Donar descarta la lectura diferida si otra pestaña quedó activa', async () => {
  const runtime = volunteerTabActionsRuntime({ allowRead: false });
  await runtime.actions.VOLUNTARIO_DONAR();
  assert.deepEqual(runtime.calls, [
    ['prepare-scroll', 'VOLUNTARIO_DONAR'],
    ['screen', 'VOLUNTARIO_DONAR'],
    ['wait-read', 'VOLUNTARIO_DONAR', 1],
  ]);
  assert.equal(runtime.calls.some(call => call[0] === 'load-donations'), false);
});
