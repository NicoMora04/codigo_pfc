import { useEffect,useState } from 'react'
import { obtenerPerfilOrganizacion } from '../services/publicPortalService.js'

// The editor consumes the same public projection as a visitor, never private
// opportunities or unpublished data. When unavailable, show an explicit notice.
export function useOportunidadesPerfil(slug, habilitado=true){
 const [estado,setEstado]=useState({slug:null,lista:[],disponibles:false});
 useEffect(()=>{
  if(!slug||!habilitado)return;
  const controller=new AbortController();let activo=true,ocupado=false;
  setEstado({slug,lista:[],disponibles:false});
  async function cargar(){
   if(!activo||ocupado)return;ocupado=true;
   try{
    const respuesta=await obtenerPerfilOrganizacion(slug,{signal:controller.signal});
    const lista=respuesta?.perfil?.oportunidades??respuesta?.oportunidades;
    if(activo)setEstado({slug,lista:Array.isArray(lista)?lista:[],disponibles:Array.isArray(lista)});
   }catch{if(activo)setEstado({slug,lista:[],disponibles:false})}
   finally{ocupado=false}
  }
  cargar();const timer=setInterval(()=>{if(document.visibilityState!=='hidden')cargar()},30000);
  window.addEventListener('focus',cargar);
  return()=>{activo=false;controller.abort();clearInterval(timer);window.removeEventListener('focus',cargar)};
 },[slug,habilitado]);
 return habilitado&&estado.slug===slug?estado:{lista:[],disponibles:false};
}
