'use strict';
const D=require('../services/perfilVersionadoDocumento');
const E=require('../services/perfilVersionadoEdicion');
const M=require('../services/perfilVersionadoMedia');
function cabeceras(res){res.set('Cache-Control','private, no-store');res.set('X-Content-Type-Options','nosniff');}
function responderError(res,e){cabeceras(res);const s=[400,401,403,404,409,413,503].includes(e.status)?e.status:500;if(s===500)console.error('MF046A integración:',e.code||e.name);return res.status(s).json({error:s===500?'No se pudo completar la operación':e.message,...(s===400&&e.contexto?{contexto:e.contexto}:{})});}
function enviarImagen(req,res,r){
 cabeceras(res);
 if(r.mime==='video/mp4'){
  res.set('Accept-Ranges','bytes');res.type(r.mime);
  const total=r.buffer.length, rango=req.headers.range;
  if(rango){
   const m=/^bytes=(\d*)-(\d*)$/.exec(rango);
   let inicio=0,fin=total-1;
   if(m&&(m[1]||m[2])){
    if(!m[1])inicio=Math.max(0,total-Number(m[2]));
    else {inicio=Number(m[1]);if(m[2])fin=Math.min(fin,Number(m[2]));}
    if(Number.isSafeInteger(inicio)&&Number.isSafeInteger(fin)&&inicio>=0&&inicio<=fin&&inicio<total){
     res.set('Content-Range',`bytes ${inicio}-${fin}/${total}`);return res.status(206).send(r.buffer.subarray(inicio,fin+1));
    }
   }
   return res.set('Content-Range',`bytes */${total}`).status(416).end();
  }
 }
 return res.type(r.mime).send(r.buffer);
}
function crearRutas({express,multer,pool,repo,consultar,autenticar,rol,verificada,habilitarModular=false}){
 const privadas=express.Router(),publicas=express.Router();
 privadas.use((req,res,next)=>{cabeceras(res);next();},autenticar,rol,verificada);
 const oid=req=>req.organizacion.id_organizacion;
 const wrap=fn=>async(req,res)=>{try{return res.json(await fn(req));}catch(e){return responderError(res,e);}};
 const rev=req=>D.revision(req.body?.revision);
 privadas.get('/',wrap(async req=>({...await repo.obtener(oid(req)),editor_modular_habilitado:habilitarModular===true})));
 const exigirModular=(req,res,next)=>habilitarModular?next():responderError(res,D.error(409,'Constructor modular aún no habilitado en esta base'));
 const exigirSincronizacion=(req,res,next)=>require('../services/perfilSincronizacionInstitucional').disponible()?next():responderError(res,D.error(409,'Sincronización no habilitada en este entorno'));
 privadas.get('/modular/sincronizar',exigirModular,exigirSincronizacion,wrap(req=>repo.prepararSincronizacion(oid(req))));
 privadas.post('/modular/sincronizar',exigirModular,exigirSincronizacion,wrap(req=>repo.sincronizar(oid(req),req.body)));
 privadas.post('/modular/crear',exigirModular,async(req,res)=>{try{E.campos(req.body,['codigo']);return res.status(201).json(await repo.crearModular(oid(req),req.body.codigo));}catch(e){return responderError(res,e);}});
 privadas.post('/modular/convertir',exigirModular,wrap(req=>{E.campos(req.body,['revision']);return repo.convertir(oid(req),rev(req));}));
 privadas.put('/modular',exigirModular,wrap(req=>{E.campos(req.body,['revision','documento']);return repo.guardarModular(oid(req),rev(req),req.body.documento);}));
 privadas.patch('/identidad',wrap(req=>{E.campos(req.body,['revision','datos']);return repo.identidad(oid(req),rev(req),req.body.datos);}));
 privadas.patch('/plantilla',wrap(req=>{E.campos(req.body,['revision','codigo']);return repo.plantilla(oid(req),rev(req),req.body.codigo);}));
 privadas.patch('/secciones/:tipo',wrap(req=>{E.campos(req.body,['revision','datos']);return repo.seccion(oid(req),rev(req),req.params.tipo,req.body.datos);}));
 privadas.patch('/orden',wrap(req=>{E.campos(req.body,['revision','ids']);return repo.ordenar(oid(req),rev(req),req.body.ids);}));
 const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:5*1024*1024,files:1,fields:2,fieldSize:1024,parts:4}}).single('imagen');
 privadas.post('/imagenes/:tipo',(req,res,next)=>upload(req,res,e=>e?responderError(res,D.error(e.code==='LIMIT_FILE_SIZE'?413:400,'Carga de imagen inválida')):next()),wrap(req=>{E.campos(req.body,['revision','texto_alternativo']);return repo.subir(oid(req),rev(req),req.params.tipo,req.file,req.body.texto_alternativo);}));
 const uploadVideo=multer({storage:multer.memoryStorage(),limits:{fileSize:require('../services/perfilVideoArchivo').MAX_VIDEO,files:1,fields:1,fieldSize:1024,parts:3}}).single('video');
 privadas.post('/videos',exigirModular,(req,res,next)=>uploadVideo(req,res,e=>e?responderError(res,D.error(e.code==='LIMIT_FILE_SIZE'?413:400,'Carga de video inválida')):next()),wrap(req=>{E.campos(req.body,['revision']);return repo.subirVideo(oid(req),rev(req),req.file);}));
 privadas.delete('/imagenes/:id',wrap(req=>{E.campos(req.body,['revision']);return repo.quitar(oid(req),rev(req),req.params.id);}));
 privadas.patch('/publicar',wrap(req=>{E.campos(req.body,['revision']);return repo.publicar(oid(req),rev(req));}));
 privadas.patch('/retirar',wrap(req=>{E.campos(req.body,['revision']);return repo.retirar(oid(req),rev(req));}));
 privadas.get('/recursos/:id',async(req,res)=>{try{return enviarImagen(req,res,await consultar(req.params.id,{tipo:'organizacion',usuario:req.user.id}));}catch(e){return responderError(res,e);}});
 publicas.get('/recursos/:id',async(req,res)=>{try{return enviarImagen(req,res,await consultar(req.params.id,{tipo:'publico'}));}catch(e){return responderError(res,e);}});
 // Las rutas anteriores no deben escribir sobre la proyección mientras se usa el modelo versionado.
 const bloquearLegado=(req,res,next)=>{if(['GET','HEAD','OPTIONS'].includes(req.method))return next();const p=req.path.replace(/\/+$/,'').toLowerCase();if((req.method==='POST'&&p==='')||(req.method==='PATCH'&&['/tipos-actividad','/ubicacion'].includes(p)))return next();return responderError(res,D.error(409,'Edición legada deshabilitada durante la integración versionada'));};
 // El montaje en /uploads intercepta variantes de mayúsculas y codificación;
 // no entrega archivos de perfil legado por express.static. Los institucionales
 // tienen prefijo independiente y conservan su comportamiento anterior.
 const protegerUploads=async(req,res,next)=>{let p;try{p=decodeURIComponent(req.path);}catch{return responderError(res,D.error(404,'Imagen no disponible'));}if(/[\\%\0]/.test(p)||p.split('/').some(x=>x==='.'||x==='..')||p.includes('//'))return responderError(res,D.error(404,'Imagen no disponible'));
  // Bloquear alias de Windows (espacios y puntos al final de segmentos).
  if(p.split('/').some(x=>/[. ]$/.test(x)))return responderError(res,D.error(404,'Imagen no disponible'));
  if(!/^\/perfiles(?:\/|$)/i.test(p))return next();
  if(/^\/perfiles\/institucional-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|jpeg|png)$/i.test(p))return next();
  if(!['GET','HEAD'].includes(req.method)||!M.nombreLegacy('/uploads'+p))return responderError(res,D.error(404,'Imagen no disponible'));
  try{const {rows}=await pool.query('SELECT id_recurso FROM recurso_perfil_publico WHERE lower(url_legacy)=lower($1)',['/uploads'+p]);if(rows.length!==1)throw D.error(404,'Imagen no disponible');return enviarImagen(req,res,await consultar(rows[0].id_recurso,{tipo:'publico'}));}catch(e){return responderError(res,e);}
 };
 return {privadas,publicas,bloquearLegado,protegerUploads};
}
module.exports={crearRutas,responderError};
