import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const screen = read('src/screens/MiOrganizacionScreen.js');
const app = read('App.js');
const extract = (name, end) => {
  const start = screen.indexOf(`const ${name} =`);
  const stop = screen.indexOf(end, start);
  assert.ok(start >= 0 && stop > start);
  return screen.slice(start, stop);
};
const bind = (name, source, env) => new Function(...Object.keys(env), `${source}\nreturn ${name};`)(...Object.values(env));
const ref = current => ({ current });

test('E7 no muestra el estado de cuenta y conserva ambas etiquetas de verificación', () => {
  assert.doesNotMatch(screen, /label="Estado de cuenta"/);
  assert.match(screen, /estado_verificacion === 'VERIFICADA' \? 'Organización verificada'/);
  assert.match(screen, /estado_verificacion === 'PENDIENTE' \? 'Verificación pendiente'/);
});

test('E7 los tres editores usan animación en línea y controles accesibles del teléfono', () => {
  for (const id of ['actividades','ubicacion','descripcion']) {
    assert.match(screen, new RegExp(`<ScreenTransition transitionKey="editar-${id}-institucional(?:es)?" duration=\\{180\\} direction="up" offset=\\{4\\}>`));
  }
  assert.match(screen, /const accionesEditor = [\s\S]*?styles\.phoneCancelButton[\s\S]*?styles\.phoneSaveButton/);
  assert.match(screen, /maxLength=\{500\}/);
  assert.match(screen, /acces?sibilityState=\{\{ checked: seleccionado/);
  assert.match(screen, /!editandoTelefono && !menuImagen/);
});

test('E7 impide guardar cero áreas y cierra el editor solamente al confirmar el guardado', async () => {
  const source = extract('guardarTiposActividad', '// EDICIÓN DE UBICACIÓN INSTITUCIONAL');
  let error, calls = [], closed = 0;
  const make = (tiposSeleccionados, ok) => bind('guardarTiposActividad', source, {
    guardandoTiposActividad:false, tiposSeleccionados, contextoIdentidad:ref(1),
    onGuardarTiposActividad:async ids=>{calls.push(ids); return ok;},
    setErrorTiposActividad:v=>{error=v;}, setEditandoTiposActividad:()=>closed++, setTiposSeleccionados:()=>{},
  });
  await make([],true)(); assert.match(error,/al menos un tipo/); assert.equal(calls.length,0);
  await make([2,3],false)(); assert.equal(closed,0);
  await make([2,3],true)(); assert.equal(closed,1); assert.deepEqual(calls,[[2,3],[2,3]]);
});

test('E7 una respuesta antigua del catálogo no abre un editor en otro contexto', async () => {
  const source = extract('iniciarEdicionTiposActividad', '// SELECCIONAR O DESELECCIONAR UNA ACTIVIDAD');
  const contextoIdentidad=ref(1); let resolve, opened=0, loading=[];
  const consulta = new Promise(r=>{resolve=r;});
  const iniciar=bind('iniciarEdicionTiposActividad',source,{
    contextoIdentidad, cargandoTiposActividad:false, organizacion:{tipos_actividad:[{id_tipo_actividad:1}]},
    setTiposSeleccionados:()=>{},setErrorTiposActividad:()=>{},setCargandoTiposActividad:v=>loading.push(v),
    obtenerTiposActividad:()=>consulta,setTiposDisponibles:()=>{},setEditandoTiposActividad:()=>opened++,
  });
  const pending=iniciar(); contextoIdentidad.current++; resolve({tiposActividad:[{id_tipo_actividad:1}]}); await pending;
  assert.equal(opened,0); assert.deepEqual(loading,[true]);
});

test('E7 el mapa solo recibe coordenadas finitas y válidas, incluso si una coordenada es cero', () => {
  const source=extract('coordenadasVistaPrevia','// MOD-71: bloquear el swipe');
  const preview=ubicacionSeleccionada=>bind('coordenadasVistaPrevia',source,{
    React:{useMemo:fn=>fn()},ubicacionSeleccionada,organizacion:{razon_social:'Asociación'},
  });
  for (const ubicacion of [null,{latitud:null,longitud:0},{latitud:'',longitud:0},{latitud:true,longitud:0},{latitud:91,longitud:0},{latitud:0,longitud:-181}]) assert.equal(preview(ubicacion),null);
  assert.deepEqual(preview({latitud:'0',longitud:0,nombre:'Dirección'}),{latitud:0,longitud:0,nombre:'Asociación',direccion:'Dirección'});
  assert.match(screen, /<MapaLeaflet ubicacionInstitucional=\{coordenadasVistaPrevia\}/);
});

test('E7 la ubicación conserva el contrato del servicio y no guarda coordenadas inválidas', async () => {
  const source=extract('guardarNuevaUbicacion','// INICIAR EDICIÓN');
  let calls=[], error, closed=0;
  const seleccion={nombre:'Dirección',localidad:'Santa Fe',provincia:'Santa Fe',latitud:'-31.6',longitud:'-60.7'};
  const make=(ubicacionSeleccionada,coordenadasVistaPrevia,ok)=>bind('guardarNuevaUbicacion',source,{
    guardandoUbicacion:false,ubicacionSeleccionada,coordenadasVistaPrevia,contextoIdentidad:ref(1),
    onGuardarUbicacion:async v=>{calls.push(v);return ok;},setErrorUbicacion:v=>error=v,cancelarEdicionUbicacion:()=>closed++,
  });
  await make(null,null,true)(); assert.match(error,/seleccionar/);
  await make({...seleccion,latitud:null},null,true)(); assert.equal(calls.length,0);
  await make(seleccion,{},false)(); assert.equal(closed,0);
  await make(seleccion,{},true)(); assert.equal(closed,1);
  assert.deepEqual(calls[0],{direccion:'Dirección',localidad:'Santa Fe',provincia:'Santa Fe',latitud:-31.6,longitud:-60.7});
});

test('E7 conserva las confirmaciones existentes de las tres operaciones', () => {
  for (const text of ['Los tipos de actividad se actualizaron correctamente.','La descripción institucional se actualizó correctamente.','La ubicación institucional se actualizó correctamente.']) {
    assert.ok(app.includes(text));
  }
});

 test('E7 selección de áreas reproduce las filas de intereses del voluntario', () => {
  const editor = screen.split('transitionKey="editar-actividades-institucionales"')[1].split('</ScreenTransition>')[0];
  assert.match(editor, /getCategoryVisual\(tipo.nombre\)/);
  assert.match(editor, /visual.backgroundColor/);
  assert.match(editor, /name=\{visual.icon\}/);
  assert.match(editor, /seleccionado \? 'checkbox' : 'square-outline'/);
  assert.match(editor, /onPress=\{\(\) => alternarTipoActividad\(id\)\}/);
  assert.match(editor, /accionesEditor\('áreas de actividad', cancelarEdicionTiposActividad, guardarTiposActividad,\s*guardandoTiposActividad, tiposSeleccionados.length === 0\)/);
  assert.doesNotMatch(editor, /<AppButton/);
  assert.match(screen, /activitySelected: \{ borderColor: colors.primary, backgroundColor: colors.primarySoft \}/);
});

 test('E7 descripción reutiliza el texto expandible y conserva el editor completo', () => {
  assert.match(screen, /import ExpandableText from '..\/components\/ui\/ExpandableText'/);
  assert.match(screen, /<ExpandableText text=\{organizacion.descripcion_institucional.trim\(\)\} maxLines=\{4\}/);
  assert.match(screen, /accessibilityName="Descripción institucional"/);
  assert.match(screen, /<AppText variant="body">No se especificó una descripción institucional.<\/AppText>/);
  assert.match(screen, /value=\{descripcionEditable\} onChangeText=\{setDescripcionEditable\}/);
});
