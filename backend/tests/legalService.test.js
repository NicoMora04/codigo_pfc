const legal = require('../src/services/legalService');
const env={LEGAL_ENFORCE:'true',LEGAL_SOLO_ADULTOS:'true',LEGAL_RESPONSABLE:'Responsable ficticio de pruebas',LEGAL_DOMICILIO:'Domicilio ficticio',LEGAL_EMAIL:'prueba@example.org',LEGAL_PROVEEDOR_SMTP:'SMTP de pruebas'};
const payload=d=>({acepta_terminos:true,lee_privacidad:true,mayor_de_edad:true,version_terminos:d.terminos.version,version_privacidad:d.privacidad.version});
test('desactivado, publicación previa y configuración incompleta',()=>{
 expect(legal.obtenerDocumentos({})).toEqual({habilitado:false,obligatorio:false});
 expect(legal.obtenerDocumentos({...env,LEGAL_ENFORCE:'false',LEGAL_PUBLICAR:'true'}).obligatorio).toBe(false);
 expect(()=>legal.obtenerDocumentos({LEGAL_ENFORCE:'true'})).toThrow(/configurada/);
});
test('documentos incluyen proveedores, cambian versión si cambia contenido',()=>{
 const d=legal.obtenerDocumentos(env);
 expect(d).toEqual(legal.obtenerDocumentos(env));
 for(const word of ['Geoapify','OpenRouteService','OpenStreetMap','Google Fonts','Expo Push','Firebase','YouTube','Vimeo','DonWeb','unpkg','SMTP de pruebas'])expect(JSON.stringify(d.privacidad)).toContain(word);
 expect(legal.obtenerDocumentos({...env,LEGAL_EMAIL:'otro@example.org'}).privacidad.version).not.toBe(d.privacidad.version);
});
test('rechaza ausencia, banderas no booleanas, minoría, versión anterior',()=>{
 const d=legal.obtenerDocumentos(env),p=payload(d);
 expect(legal.validarAceptacion(p,d)).toBe(true);
 for(const invalid of [null,{...p,acepta_terminos:'true'},{...p,lee_privacidad:false},{...p,mayor_de_edad:false},{...p,version_terminos:'vieja'}]) expect(()=>legal.validarAceptacion(invalid,d)).toThrow();
});
test('persistencia usa ID autenticado, versiones exactas, fecha del servidor e idempotencia',async()=>{
 const d=legal.obtenerDocumentos(env), db={query:jest.fn().mockResolvedValue({rows:[]})};
 await legal.guardarAceptacion(db,'id-prueba',d);
 expect(db.query.mock.calls[0][0]).toContain('ON CONFLICT');
 expect(db.query.mock.calls[0][1]).toEqual(['id-prueba',d.terminos.version,d.privacidad.version,JSON.stringify({terminos:d.terminos,privacidad:d.privacidad})]);
 expect(await legal.tieneAceptacion(db,'id-prueba',d)).toBe(false);
 db.query.mockResolvedValue({rows:[{}]});
 expect(await legal.tieneAceptacion(db,'id-prueba',d)).toBe(true);
});
