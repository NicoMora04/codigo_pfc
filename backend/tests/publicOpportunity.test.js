const express = require('express');
const request = require('supertest');
jest.mock('../src/config/db', () => ({ query: jest.fn() }));
const pool = require('../src/config/db');
const controller = require('../src/controllers/publicOpportunityController');
const app = express();
app.get('/api/public/oportunidades/destacadas', controller.listarDestacadas);
app.get('/api/public/oportunidades/:id', controller.obtenerPorId);
const id = '11111111-1111-4111-8111-111111111111';
const base = '/api/public/oportunidades';
const row = { id_oportunidad: id, titulo: 'Actividad', cupo_ilimitado: true, cupos_disponibles: null };
beforeEach(() => jest.resetAllMocks());
function comprobarVisibilidad(sql, detalle = false) {
  for (const condition of ["u.estado_cuenta = 'ACTIVA'", "o.estado_verificacion = 'VERIFICADA'", 'NOT EXISTS', 'perfil_moderado.id_organizacion = o.id_organizacion', "perfil_moderado.estado_publicacion = 'OCULTO'", "op.estado = 'PUBLICADA'", 'op.eliminado_en IS NULL', 'op.fecha_fin > NOW()']) expect(sql).toContain(condition);
  expect(sql).not.toMatch(/SELECT\s+op\.\*/i);
  expect(sql).not.toMatch(/\b(?:email|telefono)\b/i);
  if (!detalle) expect(sql).not.toMatch(/\bdireccion\b/i);
  if (!detalle) expect(sql).not.toMatch(/\b(?:latitud|longitud|radio_km)\b/i);
  expect(sql).toContain("AND p.estado_publicacion = 'PUBLICADO'");
  expect(sql).toContain("LEFT JOIN perfil_publico_organizacion");
}
test('OD-01 destacadas sin autenticación: visibilidad, ocupación real y límite estable', async () => {
  pool.query.mockResolvedValue({rows:[row]});
  const res = await request(app).get(`${base}/destacadas`);
  expect(res.status).toBe(200); expect(res.body.oportunidades).toEqual([row]);
  expect(res.headers['cache-control']).toBe('no-store');
  const [sql,params] = pool.query.mock.calls[0];
  comprobarVisibilidad(sql);
  expect(sql).toContain("i.estado IN ('ACEPTADA', 'COMPLETADA', 'AUSENTE')");
  expect(sql).toContain('CASE WHEN op.cupo_total IS NULL THEN NULL');
  expect(sql).toContain('op.cupo_total IS NULL OR op.cupo_total > ocupacion.total');
  expect(sql).toContain('ORDER BY op.fecha_inicio ASC, op.id_oportunidad ASC LIMIT 6');
  expect(params).toEqual([]);
});
test('OD-02 detalle usa la misma visibilidad y acepta actividades completas', async () => {
  pool.query.mockResolvedValue({rows:[{...row,cupo_ilimitado:false,cupos_disponibles:0}]});
  const res = await request(app).get(`${base}/${id}`);
  expect(res.status).toBe(200); expect(res.body.oportunidad.cupos_disponibles).toBe(0);
  const [sql,params] = pool.query.mock.calls[0]; comprobarVisibilidad(sql, true);
  expect(sql).toContain('op.id_oportunidad = $1'); expect(params).toEqual([id]);
  expect(sql).not.toContain('op.cupo_total > ocupacion.total');
});
test('OD-03 detalle sin fila responde 404 genérico', async () => {
  pool.query.mockResolvedValue({rows:[]});
  const res = await request(app).get(`${base}/${id}`);
  expect(res.status).toBe(404); expect(res.body).toEqual({error:'Oportunidad no disponible'});
});
test('OD-04 identificador inválido no consulta PostgreSQL', async () => {
  expect((await request(app).get(`${base}/incorrecto`)).status).toBe(404);
  expect(pool.query).not.toHaveBeenCalled();
});
test('OD-05 ausencia de destacadas es un listado vacío', async () => {
  pool.query.mockResolvedValue({rows:[]});
  expect((await request(app).get(`${base}/destacadas`)).body).toEqual({oportunidades:[]});
});
test('OD-06 errores internos no filtran detalles del servidor', async () => {
  pool.query.mockRejectedValue(new Error('detalle interno'));
  const res = await request(app).get(`${base}/destacadas`);
  expect(res.status).toBe(500); expect(res.body).toEqual({error:'No se pudieron consultar las oportunidades'});
});

const geo = { latitud:'-31.6', longitud:'-60.7', tipo_ubicacion:'EXACTA', es_aproximada:false, radio_km:null };
test('detalle exacto devuelve solo la proyección de la ubicación pública', async () => {
  pool.query.mockResolvedValue({rows:[{...row,...geo}]});
  const res=await request(app).get(`${base}/${id}`);
  expect(res.body.oportunidad).toEqual({...row,ubicacion_publica:{latitud:-31.6,longitud:-60.7,tipo:'EXACTA',radio_km:null}});
  const [sql]=pool.query.mock.calls[0]; comprobarVisibilidad(sql,true);
  expect(sql).toContain('ub.latitud, ub.longitud, ub.es_aproximada, op.tipo_ubicacion, op.radio_km');
});
test('detalle RADIO conserva centro y radio incluso cuando es_aproximada es false', async()=>{
  pool.query.mockResolvedValue({rows:[{...row,...geo,tipo_ubicacion:'RADIO',radio_km:'1.25'}]});
  const res=await request(app).get(`${base}/${id}`);
  expect(res.body.oportunidad).toEqual({...row,ubicacion_publica:{latitud:-31.6,longitud:-60.7,tipo:'RADIO',radio_km:1.25}});
});
test('ubicaciones ambiguas, sin radio o inválidas no devuelven coordenadas', async()=>{
  for(const changes of [{tipo_ubicacion:'RADIO'}, {latitud:null}, {es_aproximada:true}, {tipo_ubicacion:null}, {radio_km:'1000'}, {longitud:181}]) {
    pool.query.mockResolvedValue({rows:[{...row,...geo,...changes}]});
    const res=await request(app).get(`${base}/${id}`);
    expect(res.body.oportunidad).toEqual({...row,ubicacion_publica:null});
  }
});

test('dirección exacta pública, nunca dirección de referencia RADIO o ambigua', async () => {
  for (const [changes, expected] of [[{}, 'Calle 123'], [{tipo_ubicacion:'RADIO', radio_km:2}, undefined], [{es_aproximada:true,radio_km:2}, undefined], [{es_aproximada:null}, undefined], [{latitud:null}, undefined]]) {
    pool.query.mockResolvedValue({rows:[{...row,...geo,...changes,direccion:' Calle 123 '}]});
    const res = await request(app).get(`${base}/${id}`);
    expect(res.status).toBe(200);
    expect(res.body.oportunidad.direccion).toBe(expected);
    if (!expected) expect(JSON.stringify(res.body)).not.toContain('Calle 123');
  }
});

 test('fotografía versionada en destacadas y detalle sin consultas adicionales', async()=>{
 const imagen_version='ae53ba52-5ffc-4b21-a712-ff734bd5d3e0.jpg';
 pool.query.mockResolvedValue({rows:[{...row,imagen_version}]});
 const list=await request(app).get(`${base}/destacadas`);
 const detail=await request(app).get(`${base}/${id}`);
 expect(list.body.oportunidades[0].imagen_version).toBe(imagen_version);
 expect(detail.body.oportunidad.imagen_version).toBe(imagen_version);
 expect(pool.query).toHaveBeenCalledTimes(2);
 for(const [sql] of pool.query.mock.calls) {expect(sql).toContain('im.id_oportunidad = op.id_oportunidad'); expect(sql).toContain('AS imagen_version');}
 });
