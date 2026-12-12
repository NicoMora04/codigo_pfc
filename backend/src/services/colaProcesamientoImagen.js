'use strict';
// Una cola FIFO compartida, acotada por cantidad y tiempo de espera.
function crearCola({ concurrencia=2, maxPendientes=16, esperaMs=15000 }={}) {
  let activos=0;
  const pendientes=[];
  const ocupado=()=>Object.assign(new Error('Procesamiento ocupado. Intentá nuevamente'),{status:503});
  function avanzar(){
    while(activos<concurrencia && pendientes.length){
      const item=pendientes.shift();
      clearTimeout(item.timer);
      iniciar(item);
    }
  }
  function iniciar(item){
    activos++;
    Promise.resolve().then(item.tarea).then(item.resolve,item.reject).finally(()=>{
      activos--;
      avanzar();
    });
  }
  return tarea=>new Promise((resolve,reject)=>{
    const item={tarea,resolve,reject};
    if(activos<concurrencia && pendientes.length===0){iniciar(item);return;}
    if(pendientes.length>=maxPendientes){reject(ocupado());return;}
    item.timer=setTimeout(()=>{
      const i=pendientes.indexOf(item);
      if(i!==-1){pendientes.splice(i,1);reject(ocupado());}
    },esperaMs);
    pendientes.push(item);
  });
}
module.exports={crearCola};
