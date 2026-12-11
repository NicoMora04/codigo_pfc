const multer=require('multer');
const service=require('../services/oportunidadImagenService');
const {TAMANO_MAXIMO_BYTES}=require('../services/imageStorageService');
const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:TAMANO_MAXIMO_BYTES,files:1,fields:0,parts:2}}).single('imagen');
function responderError(res,e){ if(!e.status) console.error('[imagen oportunidad]',e.code||e.name); return res.status(e.status||500).json({error:e.status?e.message:'No se pudo procesar la imagen'}); }
exports.recibir=(req,res,next)=>upload(req,res,e=>{if(e) return res.status(e.code==='LIMIT_FILE_SIZE'?413:400).json({error:'Archivo inválido o superior a 5 MB'});next();});
exports.guardar=async(req,res)=>{try{return res.json({imagen:await service.modificar(req.params.id,req.organizacion.id_organizacion,req.file)});}catch(e){return responderError(res,e);}};
exports.eliminar=async(req,res)=>{try{return res.json({imagen:await service.modificar(req.params.id,req.organizacion.id_organizacion,null,true)});}catch(e){return responderError(res,e);}};
const consultar=acceso=>async(req,res)=>{res.set('Cache-Control','private, no-store');try{const dato=await service.consultar(req.params.id,acceso(req));res.set('X-Content-Type-Options','nosniff');return res.type(dato.mime).send(dato.buffer);}catch(e){return responderError(res,e);}};
exports.publica=consultar(()=>({tipo:'publico'}));
exports.privada=consultar(req=>({tipo:req.user.rol==='ORGANIZACION'?'organizacion':req.user.rol==='VOLUNTARIO'?'voluntario':'denegado',usuario:req.user.id}));
