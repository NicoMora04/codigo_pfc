const fs=require('node:fs/promises');
const path=require('node:path');
const nombreValido=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png)$/;
const directorio=path.resolve(__dirname,'../private-media/oportunidades');
async function diagnosticar(pool, dir=directorio, ahora=Date.now()) {
  const {rows}=await pool.query('SELECT nombre_archivo,saneada FROM public.imagen_oportunidad');
  const refs=new Set(rows.map(r=>r.nombre_archivo));
  let entradas=[];
  try { entradas=await fs.readdir(dir,{withFileTypes:true}); } catch(e) {if(e.code!=='ENOENT') throw e;}
  const presentes=new Set(), candidatos=[], recientes=[], ignorados=[];
  for(const e of entradas){
    if(!e.isFile() || !nombreValido.test(e.name)){ignorados.push(e.name);continue;}
    presentes.add(e.name);
    if(refs.has(e.name))continue;
    const stat=await fs.lstat(path.join(dir,e.name));
    if(!stat.isFile()){ignorados.push(e.name);continue;}
    (ahora-stat.mtimeMs>=86400000?candidatos:recientes).push(e.name);
  }
  return {referencias:refs.size,archivos:presentes.size,anterioresSinSanear:rows.filter(r=>!r.saneada).map(r=>r.nombre_archivo),faltantes:[...refs].filter(n=>!presentes.has(n)),posiblesHuerfanos:candidatos,recientesSinReferencia:recientes,ignorados};
}
if(require.main===module){
  const pool=require('../src/config/db');
  diagnosticar(pool).then(r=>console.log(JSON.stringify(r,null,2))).catch(e=>{console.error('Diagnóstico fallido:',e.code||e.message);process.exitCode=1;}).finally(()=>pool.end());
}
module.exports={diagnosticar};
