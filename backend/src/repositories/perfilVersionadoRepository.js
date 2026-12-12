'use strict';
const { isDeepStrictEqual } = require('node:util');
const D = require('../services/perfilVersionadoDocumento');
// Núcleo interno; NO conectar a rutas hasta desactivar las escrituras legadas.
// pool inyectable: permite probar transacciones sin credenciales.
function crearRepositorio(pool) {
  async function transaccion(idOrganizacion, accion) {
    if (!D.uuid(idOrganizacion)) throw D.error(400,'Organización inválida');
    const c = await pool.connect();
    let falloRollback;
    try {
      await c.query('BEGIN');
      const {rows:[p]} = await c.query(`SELECT p.id_perfil_publico,p.estado_publicacion,p.slug,p.revision_publicada::text,
        o.estado_verificacion,u.estado_cuenta
        FROM perfil_publico_organizacion p JOIN organizacion o USING(id_organizacion)
        JOIN usuario u ON u.id_usuario=o.id_usuario WHERE p.id_organizacion=$1 FOR UPDATE OF p,o,u`,[idOrganizacion]);
      if (!p) throw D.error(404,'Perfil inexistente');
      if (p.estado_verificacion!=='VERIFICADA'||p.estado_cuenta!=='ACTIVA') throw D.error(403,'Organización no habilitada');
      const id=p.id_perfil_publico;
      const {rows:[l]}=await c.query('SELECT documento_perfil_legacy($1,false) AS completo, documento_perfil_legacy($1,true) AS visible',[id]);
      D.validarLegado(l.completo);
      let {rows:[b]}=await c.query('SELECT revision::text,documento FROM perfil_publico_borrador WHERE id_perfil_publico=$1 FOR UPDATE',[id]);
      let v=null;
      if(p.revision_publicada!==null){
        ({rows:[v]}=await c.query('SELECT revision::text,revision_borrador::text,documento FROM perfil_publico_version WHERE id_perfil_publico=$1 AND revision=$2',[id,p.revision_publicada]));
        if(!v||!isDeepStrictEqual(v.documento,l.visible)) throw D.error(409,'Contenido legado divergente; requiere conciliación');
      } else if(p.estado_publicacion==='PUBLICADO') throw D.error(409,'Falta versión publicada');
      if(!b){
        if(p.estado_publicacion!=='BORRADOR'||v) throw D.error(409,'Falta borrador migrado');
        // Solo inicialización de un perfil nuevo vacío. Los recursos legados
        // agregados por rutas antiguas requieren conciliación explícita.
        if(l.completo.imagenes.length) throw D.error(409,'Recursos legados sin migrar');
        ({rows:[b]}=await c.query('INSERT INTO perfil_publico_borrador(id_perfil_publico,documento) VALUES($1,$2) RETURNING revision::text,documento',[id,l.completo]));
      }
      if(!D.equivalentesSinIdentidad(b.documento,l.completo)) throw D.error(409,'Estructura legada divergente; requiere conciliación');
      if(!v && p.estado_publicacion!=='BORRADOR' && p.estado_publicacion!=='NO_PUBLICADO') throw D.error(409,'Estado incompatible');
      // Verificar que las referencias y metadatos originales no cambiaron.
      const {rows:[r]}=await c.query(`SELECT NOT EXISTS (
        SELECT 1 FROM imagen_perfil_organizacion i LEFT JOIN recurso_perfil_publico r
        ON r.id_recurso=i.id_imagen AND r.id_perfil_publico=i.id_perfil_publico
        WHERE i.id_perfil_publico=$1 AND (r.id_recurso IS NULL OR r.url_legacy IS DISTINCT FROM i.url
        OR r.mime_type IS DISTINCT FROM i.mime_type OR r.tamano_bytes IS DISTINCT FROM i.tamano_bytes)
      ) AND NOT EXISTS (
        (SELECT id_imagen FROM imagen_perfil_organizacion WHERE id_perfil_publico=$1
         EXCEPT SELECT id_recurso FROM perfil_publico_recurso WHERE id_perfil_publico=$1 AND revision_version IS NULL)
        UNION ALL
        (SELECT id_recurso FROM perfil_publico_recurso WHERE id_perfil_publico=$1 AND revision_version IS NULL
         EXCEPT SELECT id_imagen FROM imagen_perfil_organizacion WHERE id_perfil_publico=$1)
      ) AS correcta`,[id]);
      if(!r.correcta) throw D.error(409,'Referencias legadas divergentes; requiere conciliación');
      const resultado=await accion(c,p,b,v,l);
      await c.query('COMMIT');
      return resultado;
    } catch(e){try{await c.query('ROLLBACK');}catch(rollbackError){falloRollback=rollbackError;}throw e;}
    finally {c.release(falloRollback);}
  }
  // Garantizar una única liberación, incluso si falla ROLLBACK.
  async function ejecutar(id,fn){return transaccion(id,fn);}
  function estado(p,b,v){return {id_perfil_publico:p.id_perfil_publico,estado_publicacion:p.estado_publicacion,revision_borrador:b.revision,revision_publicada:v?.revision??null,cambios_pendientes:!v||b.revision!==v.revision_borrador,documento:b.documento};}
  return {
    obtener(id){return ejecutar(id,async(c,p,b,v)=>estado(p,b,v));},
    guardarIdentidad(id,revisionEsperada,parche){
      const rev=D.revision(revisionEsperada), datos=D.validarParche(parche);
      return ejecutar(id,async(c,p,b,v)=>{
        if(b.revision!==rev) throw D.error(409,'Revisión desactualizada');
        const documento=D.aplicarParche(b.documento,datos);
        if(isDeepStrictEqual(documento,b.documento)) return estado(p,b,v);
        const {rows:[nuevo]}=await c.query('UPDATE perfil_publico_borrador SET documento=$2,revision=revision+1,actualizado_en=now() WHERE id_perfil_publico=$1 AND revision=$3 RETURNING revision::text,documento',[p.id_perfil_publico,documento,rev]);
        if(!nuevo) throw D.error(409,'Revisión desactualizada');
        return estado(p,nuevo,v);
      });
    },
    publicar(id,revisionEsperada){
      const rev=D.revision(revisionEsperada);
      return ejecutar(id,async(c,p,b,v)=>{
        if(b.revision!==rev) throw D.error(409,'Revisión desactualizada');
        if(p.estado_publicacion==='OCULTO') throw D.error(409,'Perfil ocultado por administración');
        if(!p.slug) throw D.error(400,'Falta slug público');
        if(p.estado_publicacion==='PUBLICADO'&&v&&v.revision_borrador===rev) return estado(p,b,v);
        const documento=D.consolidar(b.documento);
        // En LEGADO la cabecera institucional es implícita. Los mínimos del
        // constructor modular se validarán con su propio esquema.
        D.validarParche({nombre_visible:documento.identidad.nombre_visible,descripcion_publica:documento.identidad.descripcion_publica});
        const {rows:[n]}=await c.query(`INSERT INTO perfil_publico_version(id_perfil_publico,revision,revision_borrador,documento,publicado_en,origen)
          SELECT $1,COALESCE(MAX(revision),0)+1,$2,$3,now(),'PUBLICACION' FROM perfil_publico_version WHERE id_perfil_publico=$1
          RETURNING revision::text,revision_borrador::text,documento`,[p.id_perfil_publico,rev,documento]);
        await c.query(`INSERT INTO perfil_publico_recurso(id_perfil_publico,id_recurso,revision_version)
          SELECT $1, id_recurso,$2 FROM perfil_publico_recurso WHERE id_perfil_publico=$1 AND revision_version IS NULL AND id_recurso=ANY($3::uuid[])`,[p.id_perfil_publico,n.revision,documento.imagenes.map(i=>i.id_recurso)]);
        await c.query(`UPDATE perfil_publico_organizacion SET nombre_visible=$2,descripcion_publica=$3,revision_publicada=$4,
          estado_publicacion='PUBLICADO',publicado_en=now(),retirado_en=NULL,actualizado_en=now() WHERE id_perfil_publico=$1`,[p.id_perfil_publico,documento.identidad.nombre_visible,documento.identidad.descripcion_publica,n.revision]);
        // La proyección debe representar exactamente la versión recién creada.
        const {rows:[check]}=await c.query('SELECT documento_perfil_legacy($1,true) AS documento',[p.id_perfil_publico]);
        if(!isDeepStrictEqual(check.documento,documento)) throw D.error(409,'Proyección pública inconsistente');
        return estado({...p,estado_publicacion:'PUBLICADO'},b,n);
      });
    }
  };
}
module.exports={crearRepositorio};
