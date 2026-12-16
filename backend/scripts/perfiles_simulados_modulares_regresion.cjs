'use strict';

// node --test scripts/perfiles_simulados_modulares_regresion.cjs
// Pruebas sin dependencias ni conexión a PostgreSQL; el cliente de abajo
// simula las operaciones de la reparación y registra COMMIT/ROLLBACK.
const test = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { ORGANIZACIONES, crearPerfilPublico } = require('./seed_produccion_simulada.cjs');
const { crearDocumentoSimulado, planificarReparacion } = require('./perfiles_simulados_modulares.cjs');
const { reparar, modoDeArgumentos } = require('./reparar_perfiles_simulados_modulares.cjs');
const M = require('../src/services/perfilModularDocumento');
const P = require('../src/services/perfilModularProyeccion');

function legadoDe(item) {
  const d = crearDocumentoSimulado(item);
  return {
    formato: 'LEGADO', version_esquema: 1,
    plantilla: { id_plantilla: randomUUID(), codigo: item.plantilla, version: 1 },
    identidad: d.identidad, contacto: d.contacto, tema: {}, imagenes: [],
    bloques: d.bloques.filter(b => ['SOBRE_NOSOTROS', 'MISION', 'IMPACTO'].includes(b.tipo))
      .map((b, orden) => ({ ...b, orden, contenido: { texto: b.contenido.texto } }))
  };
}

function caso(item = ORGANIZACIONES[1]) {
  const l = legadoDe(item);
  return { estado: 'PUBLICADO', borrador: structuredClone(l), revisionBorrador: '1',
    publicado: structuredClone(l), revisionOrigen: '1', legado: l };
}

test('las cinco organizaciones nuevas nacen modulares con el contenido institucional original', () => {
  assert.equal(ORGANIZACIONES.length, 5);
  assert.equal(new Set(ORGANIZACIONES.map(x => x.email)).size, 5);
  for (const item of ORGANIZACIONES) {
    const d = crearDocumentoSimulado(item);
    assert.equal(d.formato, 'MODULAR');
    assert.equal(d.version_esquema, 2);
    assert.equal(d.plantilla.codigo, item.plantilla === 'clasica' ? 'institucional' : 'comunidad');
    assert.equal(d.identidad.nombre_visible, item.razon);
    assert.equal(d.contacto.email_contacto_publico, item.email);
    assert.equal(d.contacto.telefono_contacto_publico, item.telefono);
    assert.deepEqual(d.bloques.map(x => x.tipo), ['PORTADA','SOBRE_NOSOTROS','MISION','IMPACTO','OPORTUNIDADES','CONTACTO']);
    assert.equal(d.bloques.find(x => x.tipo === 'MISION').contenido.texto, item.mision);
    assert.equal(d.bloques.find(x => x.tipo === 'IMPACTO').contenido.texto, item.impacto);
    assert.deepEqual(M.consolidar(d, []), d);
  }
});

test('convierte legado y mantiene identidad, contacto, secciones e IDs originales', () => {
  const a = caso();
  const r = planificarReparacion(a);
  assert.equal(r.accion, 'CONVERTIR_Y_PUBLICAR');
  assert.deepEqual(r.documento.identidad, a.publicado.identidad);
  assert.deepEqual(r.documento.contacto, a.publicado.contacto);
  for (const b of a.publicado.bloques) {
    const n = r.documento.bloques.find(x => x.id === b.id);
    assert.equal(n.titulo, b.titulo);
    assert.equal(n.contenido.texto, b.contenido.texto);
  }
  assert.equal(a.borrador.formato, 'LEGADO');
});

test('Red Comunitaria: publica su conversión previa sin reemplazar los bloques', () => {
  const a = caso();
  a.borrador = M.convertirLegado(a.publicado);
  a.revisionBorrador = '2';
  const r = planificarReparacion(a);
  assert.equal(r.accion, 'PUBLICAR_CONVERSION_EXISTENTE');
  assert.deepEqual(r.documento, a.borrador);
  const original = structuredClone(a.borrador);
  a.borrador.bloques[1].contenido.texto = 'Edición privada';
  assert.throws(() => planificarReparacion(a), /cambios privados/);
  a.borrador = original; a.revisionBorrador = '3';
  assert.throws(() => planificarReparacion(a), /conversión pura/);
});

test('rechaza edición privada legada, perfil oculto, imágenes y proyección divergente', () => {
  const a = caso();
  a.borrador.identidad.nombre_visible = 'Edición no pública';
  assert.throws(() => planificarReparacion(a), /cambios privados/);
  assert.throws(() => planificarReparacion({ ...caso(), estado: 'OCULTO' }), /visibilidad/);
  const b = caso();
  b.legado.identidad.nombre_visible = 'Otro nombre';
  assert.throws(() => planificarReparacion(b), /proyección pública/);
  const c = caso();
  const imagen = {id_recurso: randomUUID(), tipo: 'LOGO', orden: 0, visible: true, texto_alternativo: null};
  for (const d of [c.borrador, c.publicado, c.legado]) d.imagenes.push(imagen);
  assert.throws(() => planificarReparacion(c), /imágenes/);
});

test('la operación es idempotente para un perfil modular sincronizado', () => {
  const a = caso();
  const d = M.convertirLegado(a.publicado);
  const x = { estado: 'PUBLICADO', borrador: d, revisionBorrador: '2', publicado: M.consolidar(d, []),
    revisionOrigen: '2', legado: P.proyeccion(d, a.legado.plantilla) };
  assert.equal(planificarReparacion(x).accion, 'YA_MODULAR');
  assert.throws(() => planificarReparacion({ ...x, revisionBorrador: '3' }), /cambios pendientes/);
});

test('compatibilidad 476bda2: conserva un video publicado y rechaza un video agregado al borrador convertido', () => {
  const a = caso();
  const d = M.convertirLegado(a.publicado);
  const id = randomUUID();
  d.imagenes.push({id_recurso: id, tipo: 'VIDEO', orden: 0, visible: true, texto_alternativo: 'Video institucional'});
  const bloque = M.nuevoBloque('VIDEO', d.bloques.length);
  bloque.contenido.archivo = id;
  d.bloques.push(bloque);
  // En el commit actualizado los videos existen sólo en el documento versionado,
  // no en la proyección de imágenes legada.
  const publicado = M.consolidar(d, [id]);
  const legado = P.proyeccion(publicado, a.legado.plantilla);
  assert.equal(legado.imagenes.length, 0);
  assert.equal(publicado.imagenes[0].id_recurso, id);
  assert.equal(planificarReparacion({ estado: 'PUBLICADO', borrador: d,
    revisionBorrador: '3', publicado, revisionOrigen: '3', legado }).accion, 'YA_MODULAR');
  assert.throws(() => planificarReparacion({ ...a, borrador: d, revisionBorrador: '2' }), /videos/);
});

// Doble de cliente transaccional que comprueba los parámetros y las versiones.
function fixture() {
  const estado = ORGANIZACIONES.map((item, i) => {
    const l = legadoDe(item);
    return { id_perfil_publico: randomUUID(), slug: item.slug, estado_publicacion: 'PUBLICADO',
      revision_publicada: '1', cuit: item.cuit, razon_social: item.razon, estado_verificacion: 'VERIFICADA',
      email: item.email, rol: 'ORGANIZACION', estado_cuenta: 'ACTIVA', legado: l,
      b: { revision: i === 1 ? '2' : '1', documento: i === 1 ? M.convertirLegado(l) : structuredClone(l) },
      versiones: [{ revision: '1', revision_borrador: '1', documento: structuredClone(l) }] };
  });
  // Simula una organización real que jamás debe pasar por la selección cerrada.
  estado.push({ email: 'real@example.invalid', slug: 'real', id_perfil_publico: randomUUID() });
  let persistido = structuredClone(estado), actual = structuredClone(persistido);
  const historial = [];
  const respuesta = (rows = [], rowCount = rows.length) => ({ rows: structuredClone(rows), rowCount });
  const cliente = { async query(sql, params = []) {
    const s = sql.replace(/\s+/g, ' ').trim();
    historial.push(s);
    if (s === 'BEGIN') { actual = structuredClone(persistido); return respuesta(); }
    if (s === 'COMMIT') { persistido = structuredClone(actual); return respuesta(); }
    if (s === 'ROLLBACK') { actual = structuredClone(persistido); return respuesta(); }
    if (s.startsWith('SET ') || s.startsWith('SELECT pg_advisory')) return respuesta();
    if (s.startsWith('SELECT current_database')) return respuesta([{ base: 'prueba' }]);
    if (s.includes('FROM usuario u JOIN organizacion')) return respuesta(actual.filter(x => params[0].includes(x.email)));
    const p = actual.find(x => x.id_perfil_publico === params[0]);
    assert.ok(p && p.email !== 'real@example.invalid', `SQL fuera del alcance: ${s}`);
    if (s.startsWith('SELECT revision::text,documento FROM perfil_publico_borrador')) return respuesta([p.b]);
    if (s.startsWith('SELECT revision::text,revision_borrador::text,documento')) return respuesta(p.versiones.filter(v => v.revision === params[1]));
    if (s.startsWith('SELECT documento_perfil_legacy') && s.includes('AS visible')) return respuesta([{ visible: p.legado, completo: p.legado }]);
    if (s.startsWith('SELECT id_recurso,revision_version::text')) return respuesta();
    if (s.startsWith('UPDATE perfil_publico_borrador')) {
      assert.equal(p.b.revision, params[2]);
      p.b = { revision: String(BigInt(p.b.revision) + 1n), documento: structuredClone(params[1]) };
      return respuesta([{ revision: p.b.revision }]);
    }
    if (s.startsWith('SELECT EXISTS')) return respuesta([{ borrador: false, proyeccion: false }]);
    if (s.startsWith('INSERT INTO perfil_publico_version')) {
      assert.equal(params[1], p.b.revision);
      const revision = String(BigInt(p.versiones.at(-1).revision) + 1n);
      p.versiones.push({ revision, revision_borrador: params[1], documento: structuredClone(params[2]) });
      return respuesta([{ revision }]);
    }
    if (s.startsWith('DELETE FROM seccion_perfil_organizacion')) { p.legado.bloques = []; return respuesta(); }
    if (s.startsWith('UPDATE perfil_publico_organizacion')) { p.revision_publicada = params[1]; return respuesta([], 1); }
    if (s.startsWith('SELECT documento_perfil_legacy')) return respuesta([{ documento: p.legado }]);
    throw new Error(`SQL no simulado: ${s}`);
  } };
  return { cliente, historial, leer: () => structuredClone(persistido), editar: fn => fn(persistido) };
}

test('dry-run de las cinco cuentas revierte todo; apply sincroniza y conserva el historial; reejecución no escribe', async () => {
  const f = fixture();
  const antes = f.leer();
  const r = await reparar(f.cliente, 'dry-run', 'prueba');
  assert.equal(r.resumen.filter(x => x.accion === 'CONVERTIR_Y_PUBLICAR').length, 4);
  assert.equal(r.resumen.find(x => x.perfil === ORGANIZACIONES[1].slug).accion, 'PUBLICAR_CONVERSION_EXISTENTE');
  assert.deepEqual(f.leer(), antes);
  assert.equal(f.historial.at(-1), 'ROLLBACK');
  assert.ok(f.historial.includes('SET CONSTRAINTS ALL IMMEDIATE'));
  await reparar(f.cliente, 'apply', 'prueba');
  assert.equal(f.historial.at(-1), 'COMMIT');
  const despues = f.leer();
  for (let i = 0; i < 5; i++) {
    const p = despues[i];
    assert.equal(p.b.documento.formato, 'MODULAR');
    assert.equal(p.b.revision, '2');
    assert.equal(p.revision_publicada, '2');
    assert.equal(p.versiones.length, 2);
    assert.deepEqual(p.versiones[0], antes[i].versiones[0]);
    assert.deepEqual(p.versiones[1].documento, p.b.documento);
  }
  assert.deepEqual(despues[1].b, antes[1].b);
  assert.deepEqual(despues[5], antes[5]);
  f.historial.length = 0;
  const repetido = await reparar(f.cliente, 'apply', 'prueba');
  assert.ok(repetido.resumen.every(x => x.accion === 'YA_MODULAR'));
  assert.ok(!f.historial.some(s => /^(UPDATE|INSERT|DELETE) /i.test(s)));
  assert.deepEqual(f.leer(), despues);
  await reparar(f.cliente, 'verify', 'prueba');
});

test('preflight bloquea toda la reparación si falta una cuenta, cambia el CUIT o existe una edición privada', async () => {
  for (const editar of [
    xs => xs.splice(0, 1),
    xs => { xs[0].cuit = 'otro'; },
    xs => { xs[1].b.documento.identidad.nombre_visible = 'Privado'; },
    xs => { xs[0].estado_publicacion = 'OCULTO'; }
  ]) {
    const f = fixture(); f.editar(editar);
    const antes = f.leer();
    await assert.rejects(reparar(f.cliente, 'apply', 'prueba'));
    assert.ok(!f.historial.some(s => /^(INSERT|UPDATE|DELETE) /i.test(s)));
    assert.equal(f.historial.at(-1), 'ROLLBACK');
    assert.deepEqual(f.leer(), antes);
  }
  const f = fixture();
  await assert.rejects(reparar(f.cliente, 'apply', 'otra'), /no coincide/);
  await assert.rejects(reparar(f.cliente, 'verify', 'prueba'), /Todavía/);
});

test('fallo durante la segunda publicación revierte incluso la primera', async () => {
  const f = fixture(); const original = f.cliente.query;
  const antes = f.leer(); let publicaciones = 0;
  f.cliente.query = async (s, p) => {
    if (s.includes('INSERT INTO perfil_publico_version') && ++publicaciones === 2) throw new Error('Fallo de prueba');
    return original(s, p);
  };
  await assert.rejects(reparar(f.cliente, 'apply', 'prueba'), /Fallo de prueba/);
  assert.equal(f.historial.at(-1), 'ROLLBACK');
  assert.deepEqual(f.leer(), antes);
});

test('la primera escritura de una carga futura contiene MODULAR tanto en borrador como en versión', async () => {
  for (const item of ORGANIZACIONES) {
    const id = randomUUID(), plantilla = { id_plantilla: randomUUID(), codigo: item.plantilla, version: 1 };
    let b, v;
    const cliente = { async query(s, p) {
      if (s.includes('INSERT INTO perfil_publico_organizacion')) return { rows: [{ id_perfil_publico: id }] };
      if (s.includes('INSERT INTO perfil_publico_borrador')) { b = p[1]; return { rows: [], rowCount: 1 }; }
      if (s.includes('SELECT') && s.includes('AS borrador')) return { rows: [{ borrador: false, proyeccion: false }] };
      if (s.includes('INSERT INTO perfil_publico_version')) { assert.equal(p[1], '1'); v = p[2]; return { rows: [{ revision: '1' }] }; }
      if (s.includes('UPDATE perfil_publico_organizacion')) return { rowCount: 1 };
      if (s.includes('SELECT documento_perfil_legacy')) return { rows: [{ documento: P.proyeccion(v, plantilla) }] };
      throw new Error('El seed intentó escribir fuera del flujo modular: ' + s);
    } };
    await crearPerfilPublico(cliente, item, randomUUID(), plantilla.id_plantilla);
    assert.equal(b.formato, 'MODULAR');
    assert.deepEqual(b, v);
  }
});

test('sin opción explícita no se puede confirmar una reparación', () => {
  assert.equal(modoDeArgumentos([]), 'dry-run');
  assert.equal(modoDeArgumentos(['--apply']), 'apply');
  assert.equal(modoDeArgumentos(['--verify']), 'verify');
  assert.throws(() => modoDeArgumentos(['--aply']));
  assert.throws(() => modoDeArgumentos(['--apply', '--dry-run']));
});
