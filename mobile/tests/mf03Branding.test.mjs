import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = p => readFileSync(new URL('../'+p, import.meta.url));
const config = JSON.parse(read('app.json')).expo;
function dimensions(p) { const b=read(p); assert.equal(b.subarray(1,4).toString(),'PNG'); return [b.readUInt32BE(16),b.readUInt32BE(20)]; }
test('MF03-01 nombre e identidad técnica conservada',()=>{assert.equal(config.name,'GeoVoluntario');assert.equal(config.android.package,'com.nicomora04.voluntariado');assert.equal(config.slug,'mobile');assert.equal(config.android.googleServicesFile,'./google-services.json');assert.equal(config.extra.eas.projectId,'a00c6af2-2c49-499b-ba50-3cf8211b7f38');});
test('MF03-02 recursos nativos cuadrados',()=>{for(const p of [config.icon,config.android.adaptiveIcon.foregroundImage,config.splash.image]) assert.deepEqual(dimensions(p),[1024,1024]);});
test('MF03-03 icono push registrado y PNG 96x96',()=>{const n=config.plugins.find(x=>Array.isArray(x)&&x[0]==='expo-notifications');assert.ok(n);assert.deepEqual(dimensions(n[1].icon),[96,96]);assert.equal(n[1].color,'#1F6F5C');});
test('MF03-04 identidad interna y pantalla de carga',()=>{for(const p of ['src/components/branding/BrandIdentity.js','src/components/branding/StartupScreen.js','src/components/home/VolunteerHomeHeader.js']) assert.match(read(p).toString(),/GeoVoluntario/);assert.match(read('App.js').toString(),/!startupFinished && \(\s*<View style=\{styles.startupOverlay\}>\s*<StartupScreen onMinimumElapsed=\{setStartupMinimumElapsed\} \/>/);assert.deepEqual(dimensions('assets/startup-background.png'),[1080,2400]);});

test('MF03-05 autenticación muestra solo GeoVoluntario y conserva eslogan',()=>{const s=read('src/components/branding/BrandIdentity.js').toString();assert.doesNotMatch(s,/Voluntariado geolocalizado/i);assert.match(s,/Pequeñas acciones, grandes cambios\./);});
test('MF03-06 administrador comparte marca y conserva cierre de sesión',()=>{const s=read('src/components/home/AdminHomeHeader.js').toString();assert.match(s,/<BrandLogo size=\{34\} inverse/);assert.match(s,/GeoVoluntario/);assert.match(s,/ADMINISTRACIÓN/);assert.match(s,/onPress=\{onLogout\}/);});
test('MF03-07 duración mínima y limpieza del temporizador',()=>{const s=read('src/components/branding/StartupScreen.js').toString();assert.match(s,/STARTUP_MINIMUM_MS = 1200/);assert.match(s,/setTimeout\(\(\) => onMinimumElapsed\(true\), STARTUP_MINIMUM_MS\)/);assert.match(s,/clearTimeout\(timer\)/);});


test('MF03-08 mantiene raíz estable y monta destino detrás de la carga',()=>{
  const s=read('App.js').toString();
  assert.doesNotMatch(s,/return\s*<StartupScreen/);
  assert.match(s,/<SafeAreaProvider initialMetrics=\{initialWindowMetrics\}>/);
  assert.match(s,/startupFontsReady && \(\s*<View\s*style=\{styles.startupContent\}/);
  assert.match(s,/onLayout=\{\(\) => setStartupContentLaidOut\(true\)\}/);
  assert.match(s,/startupOverlay: \{ \.\.\.StyleSheet.absoluteFillObject/);
  assert.match(s,/pointerEvents=\{startupFinished \? 'auto' : 'none'\}/);
});
test('MF03-09 espera mínimo, fuentes, layout e identidad; cancela frames pendientes',()=>{
  const s=read('App.js').toString();
  assert.match(s,/if \(startupFinished \|\| !startupMinimumElapsed \|\| !startupFontsReady \|\| !startupContentLaidOut \|\| !startupSessionResolved\) return/);
  assert.match(s,/const firstFrame = requestAnimationFrame\(\(\) => \{\s*secondFrame = requestAnimationFrame\(\(\) => setStartupFinished\(true\)\)/);
  assert.match(s,/cancelAnimationFrame\(firstFrame\)/);
  assert.match(s,/cancelAnimationFrame\(secondFrame\)/);
});

 test('MF03-10 resuelve arranque al elegir el destino sin esperar precargas',()=>{
  const s=read('App.js').toString();
  const restore=s.slice(s.indexOf('const verificarSesionGuardada = async'),s.indexOf('// CONFIRMACIÓN DE REGISTRO EXITOSO'));
  for(const role of ['VOLUNTARIO_INICIO','ORGANIZACION_INICIO','ADMIN_HOME']) {
    assert.match(restore,new RegExp("setCurrentScreen\\(\\s*'"+role+"'\\s*\\);\\s*setStartupSessionResolved\\(true\\);"));
  }
  assert.match(restore,/\.finally\(\(\) => \{[\s\S]*?restauracionInicialEnCursoRef.current = false;\s*setStartupSessionResolved\(true\);/);
  assert.match(s,/\[startupFinished, startupMinimumElapsed, startupFontsReady, startupContentLaidOut, startupSessionResolved\]/);
});
