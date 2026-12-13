'use strict';
const {randomUUID} = require('node:crypto');
const D = require('../services/perfilVersionadoDocumento');
const M = require('../services/perfilModularDocumento');

function slugBase(nombre) {
  return nombre.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
    .replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,90).replace(/-+$/,'') || 'organizacion';
}
function documentoInicial(codigo, organizacion) {
  if (typeof codigo !== 'string' || !Object.hasOwn(M.catalogo.plantillas,codigo)) throw D.error(400,'Elegí un diseño disponible');
  const identidad = D.validarParche({nombre_visible:organizacion.razon_social,descripcion_publica:organizacion.descripcion ?? null});
  // Solo información institucional existente; no copiar email de acceso ni fotos sin autorización.
  return M.crearDocumento(codigo,identidad);
}
async function crearPerfilModular(pool, oid, codigo, importar) {
  if (!D.uuid(oid)) throw D.error(400,'Organización inválida');
  if (typeof codigo !== 'string' || !Object.hasOwn(M.catalogo.plantillas,codigo)) throw D.error(400,'Elegí un diseño disponible');
  const c=await pool.connect();let rollback;
  try {
    await c.query('BEGIN');
    const {rows:[o]}=await c.query(`SELECT o.razon_social,o.descripcion,o.estado_verificacion,u.estado_cuenta FROM organizacion o JOIN usuario u ON u.id_usuario=o.id_usuario WHERE o.id_organizacion=$1 FOR UPDATE OF o,u`,[oid]);
    if(!o)throw D.error(404,'Organización no encontrada');
    if(o.estado_verificacion!=='VERIFICADA'||o.estado_cuenta!=='ACTIVA')throw D.error(403,'Organización no habilitada');
    const existente=await c.query('SELECT id_perfil_publico FROM perfil_publico_organizacion WHERE id_organizacion=$1',[oid]);
    if(existente.rows.length)throw D.error(409,'La organización ya posee un perfil. Recuperá el perfil existente.');
    let documento=documentoInicial(codigo,o);
    const base=slugBase(documento.identidad.nombre_visible);
    let p;
    // La restricción UNIQUE protege tanto el slug como la organización, incluso ante una creación legada concurrente.
    for(let intento=0;intento<8&&!p;intento++){
      const slug=intento===0?base:`${base.slice(0,90)}-${randomUUID().slice(0,8)}`;
      ({rows:[p]}=await c.query(`INSERT INTO perfil_publico_organizacion(id_organizacion,id_plantilla,nombre_visible,slug,estado_publicacion)
        SELECT $1,id_plantilla,$2,$3,'BORRADOR' FROM plantilla_perfil WHERE codigo='clasica' AND activo ORDER BY id_plantilla LIMIT 1
        ON CONFLICT DO NOTHING RETURNING id_perfil_publico,slug`,[oid,documento.identidad.nombre_visible,slug]));
      if(!p){const r=await c.query('SELECT id_perfil_publico FROM perfil_publico_organizacion WHERE id_organizacion=$1',[oid]);if(r.rows.length)throw D.error(409,'La organización ya posee un perfil. Recuperá el perfil existente.');}
    }
    if(!p)throw D.error(503,'No se pudo reservar un perfil. Reintentá más tarde.');
    if(importar)documento=await importar(c,p,documento);
    const {rows:[b]}=await c.query('INSERT INTO perfil_publico_borrador(id_perfil_publico,documento) VALUES($1,$2) RETURNING revision::text,documento',[p.id_perfil_publico,documento]);
    await c.query('COMMIT');
    return {...p,estado_publicacion:'BORRADOR',revision_borrador:b.revision,revision_publicada:null,cambios_pendientes:true,documento:b.documento,editor_modular_habilitado:true,recursos_legacy:[]};
  } catch(e) {try{await c.query('ROLLBACK');}catch(x){rollback=x;}throw e;} finally {c.release(rollback);}
}
module.exports={crearPerfilModular,documentoInicial,slugBase};
