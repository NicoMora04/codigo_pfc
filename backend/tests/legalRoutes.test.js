const {configurarAutenticacionPruebas,generarTokenPrueba,crearEstadoAutenticacionPrueba}=require('./helpers/sessionTestHelper');
configurarAutenticacionPruebas();
jest.mock('../src/config/db',()=>({query:jest.fn(),connect:jest.fn()}));
jest.mock('../src/repositories/sessionRepository',()=>({consultarEstadoAutenticacion:jest.fn()}));
jest.mock('bcrypt',()=>({hash:jest.fn().mockResolvedValue('hash'),compare:jest.fn()}));
const request=require('supertest');
const app=require('../src/index');
const db=require('../src/config/db');
const session=require('../src/repositories/sessionRepository');
const legal=require('../src/services/legalService');
const ID='11111111-1111-4111-8111-111111111111';
const env={LEGAL_ENFORCE:'true',LEGAL_SOLO_ADULTOS:'true',LEGAL_RESPONSABLE:'Responsable de prueba',LEGAL_DOMICILIO:'Domicilio de prueba',LEGAL_EMAIL:'prueba@example.org',LEGAL_PROVEEDOR_SMTP:'SMTP de prueba'};
const orig={...process.env};
const registro={email:'ana@example.org',password:'Clave123',rol:'VOLUNTARIO',nombre:'Ana',apellido:'Perez'};
function payload(){const d=legal.obtenerDocumentos();return {acepta_terminos:true,lee_privacidad:true,mayor_de_edad:true,version_terminos:d.terminos.version,version_privacidad:d.privacidad.version};}
beforeEach(()=>{Object.assign(process.env,env);jest.clearAllMocks();});
afterAll(()=>{for(const k of Object.keys(env)){if(orig[k]===undefined)delete process.env[k];else process.env[k]=orig[k];}});
test('documentos públicos no cacheados; no existe aceptación fuera del registro',async()=>{
 const r=await request(app).get('/api/auth/legal');expect(r.status).toBe(200);expect(r.headers['cache-control']).toBe('no-store');expect(r.body.obligatorio).toBe(true);
 expect((await request(app).post('/api/auth/legal/aceptacion').send(payload())).status).toBe(404);
});
test('registro de ambos roles sin aceptación se rechaza antes de conectar a DB',async()=>{
 for(const rol of ['VOLUNTARIO','ORGANIZACION'])expect((await request(app).post('/api/auth/register').send({...registro,rol})).status).toBe(400);
 expect(db.connect).not.toHaveBeenCalled();
});
test('registro con versión obsoleta no escribe en base',async()=>{
 const r=await request(app).post('/api/auth/register').send({...registro,aceptacion_legal:{...payload(),version_terminos:'anterior'}});
 expect(r.status).toBe(409);expect(db.connect).not.toHaveBeenCalled();
});
test('registro voluntario almacena aceptación en la misma transacción',async()=>{
 const client={query:jest.fn(async sql=>sql.includes('INSERT INTO usuario\n')?{rows:[{id_usuario:ID}]}:{rows:[]}),release:jest.fn()};
 db.connect.mockResolvedValue(client);
 const r=await request(app).post('/api/auth/register').send({...registro,aceptacion_legal:payload()});
 expect(r.status).toBe(201);
 const calls=client.query.mock.calls;
 const i=calls.findIndex(([sql])=>sql.includes('INSERT INTO public.usuario_aceptacion_legal'));
 expect(i).toBeGreaterThan(0);expect(calls[i][1][0]).toBe(ID);expect(calls[i+1][0]).toBe('COMMIT');
});
test('si falla la aceptación, se revierte la creación de la cuenta',async()=>{
 const client={query:jest.fn(async sql=>{if(sql.includes('INSERT INTO public.usuario_aceptacion_legal'))throw new Error('fallo de prueba');return sql.includes('INSERT INTO usuario\n')?{rows:[{id_usuario:ID}]}:{rows:[]};}),release:jest.fn()};
 db.connect.mockResolvedValue(client);
 const r=await request(app).post('/api/auth/register').send({...registro,aceptacion_legal:payload()});
 expect(r.status).toBe(500);expect(client.query.mock.calls.map(c=>c[0])).toContain('ROLLBACK');expect(client.query.mock.calls.map(c=>c[0])).not.toContain('COMMIT');
});
test('una cuenta autenticada tampoco puede crear aceptaciones retrospectivas',async()=>{
 const sid='22222222-2222-4222-8222-222222222222';
 const token=generarTokenPrueba({id:ID,idSesion:sid,rol:'VOLUNTARIO'});
 session.consultarEstadoAutenticacion.mockResolvedValue(crearEstadoAutenticacionPrueba({idUsuario:ID,idSesion:sid,rol:'VOLUNTARIO'}));
 const state=await request(app).get('/api/auth/legal/aceptacion').set('Authorization','Bearer '+token);
 expect(state.status).toBe(404);
 const res=await request(app).post('/api/auth/legal/aceptacion').set('Authorization','Bearer '+token).send(payload());
 expect(res.status).toBe(404);
 expect(db.query).not.toHaveBeenCalled();
});
