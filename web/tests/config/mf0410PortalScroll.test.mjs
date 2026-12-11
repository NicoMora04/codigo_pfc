import test from 'node:test'
import assert from 'node:assert/strict'
import { savePortalPosition, getPortalPosition, shouldAlignPortalAnchor, markPortalAnchor, portalScrollTarget } from '../../src/utils/portalScroll.js'
const entry = (key, pathname='/', search='', hash='') => ({key,pathname,search,hash})
const storage = () => {const map=new Map();return {sessionStorage:{getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)}}}
test('cada entrada conserva su posición, no hereda el pie de otra página',()=>{
  const env=storage(),home=entry('s1'),directory=entry('s2','/organizaciones'),detail=entry('s3','/oportunidades/1')
  savePortalPosition(home,1200,env);savePortalPosition(directory,350,env);savePortalPosition(detail,2600,env)
  assert.equal(portalScrollTarget(home,detail,'POP',env),1200)
  assert.equal(portalScrollTarget(directory,home,'POP',env),350)
  assert.equal(portalScrollTarget(entry('s4','/organizaciones'),home,'PUSH',env),0)
})
test('filtros conservan desplazamiento y el historial recupera cada búsqueda',()=>{
  const env=storage(),a=entry('s5','/organizaciones'),b=entry('s6','/organizaciones','?nombre=Cruz')
  savePortalPosition(a,450,env);assert.equal(portalScrollTarget(b,a,'PUSH',env),null)
  savePortalPosition(b,160,env);assert.equal(portalScrollTarget(a,b,'POP',env),450);assert.equal(portalScrollTarget(b,a,'POP',env),160)
})
test('ancla explícita solo se alinea al entrar, retorno recupera posición real',()=>{
  const env=storage(),a=entry('s7','/','','#gv-home-app'),b=entry('s8','/','','#gv-home-faq')
  assert.equal(shouldAlignPortalAnchor(a,'PUSH',env),true);assert.equal(shouldAlignPortalAnchor(a,'POP',env),true)
  markPortalAnchor(a,env);savePortalPosition(a,200,env)
  assert.equal(shouldAlignPortalAnchor(a,'POP',env),false);assert.equal(portalScrollTarget(a,b,'POP',env),200)
  assert.equal(shouldAlignPortalAnchor(b,'PUSH',env),true);assert.equal(portalScrollTarget(b,a,'PUSH',env),null)
})
test('recarga conserva la posición; ancla consumida no vuelve a alinear',async()=>{
  const env=storage(),a=entry('s9','/','','#gv-app-download');markPortalAnchor(a,env);savePortalPosition(a,75,env)
  const fresh=await import('../../src/utils/portalScroll.js?reload')
  assert.equal(fresh.shouldAlignPortalAnchor(a,'POP',env),false);assert.equal(fresh.portalScrollTarget(a,null,'POP',env),75)
  assert.equal(fresh.portalScrollTarget(entry('s10','/organizaciones'),null,'POP',env),0)
})
test('almacenamiento bloqueado o posición inválida mantiene alternativa en memoria',()=>{
  const env={get sessionStorage(){throw new Error('blocked')}},a=entry('s11','/organizaciones')
  savePortalPosition(a,80,env);savePortalPosition(a,NaN,env);savePortalPosition(a,-1,env)
  assert.equal(getPortalPosition(a,env),80);assert.equal(portalScrollTarget(a,null,'POP',env),80)
})
