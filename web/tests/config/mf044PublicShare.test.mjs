import test from 'node:test'
import assert from 'node:assert/strict'
import { publicShareUrl, sharePublicUrl, copyPublicUrl } from '../../src/utils/publicShare.js'
test('enlaces públicos absolutos conservan la ruta y el origen HTTPS',()=>{
  assert.equal(publicShareUrl('oportunidad','abc','https://192.168.1.8:5173'), 'https://192.168.1.8:5173/oportunidades/abc')
  assert.equal(publicShareUrl('organizacion','asociacion','https://example.org'), 'https://example.org/organizaciones/asociacion')
})
test('rechaza rutas privadas, segmentos y orígenes no autorizados',()=>{
  for(const id of ['..','a/b','a?token=x','a#x','%2e','a b']) assert.equal(publicShareUrl('organizacion',id,'https://example.org'),null)
  for(const base of ['https://example.org/mi-perfil','https://u:p@example.org','javascript:alert(1)','https://example.org/?token=x']) assert.equal(publicShareUrl('organizacion','a',base),null)
  assert.equal(publicShareUrl('editor','a','https://example.org'),null)
})
test('envía URL como campo nativo, no texto Markdown',async()=>{
  let data; assert.equal(await sharePublicUrl({share:async d=>{data=d}},'https://example.org/organizaciones/a','A'),'shared'); assert.deepEqual(data,{title:'A',url:'https://example.org/organizaciones/a'})
})
test('cancelación y fallo dejan enlace disponible sin copiar automáticamente',async()=>{
  assert.equal(await sharePublicUrl({share:async()=>{throw {name:'AbortError'}}},'https://example.org/a','A'),'cancelled')
  assert.equal(await sharePublicUrl({share:async()=>{throw Error('unsupported')}},'https://example.org/a','A'),'link')
  assert.equal(await sharePublicUrl({},'https://example.org/a','A'),'link')
})

test('copia confirmada mediante Clipboard API', async()=>{
  let copied; assert.equal(await copyPublicUrl({clipboard:{writeText:async value=>{copied=value}}},null,'https://example.org/a'),true);assert.equal(copied,'https://example.org/a')
})
test('copia alternativa tras rechazo y limpieza del campo temporal', async()=>{
  let removed=false, focused=false; const field={style:{},focus(){},select(){},setSelectionRange(){},remove(){removed=true}};
  const doc={body:{appendChild(){}},activeElement:{focus(){focused=true}},createElement(){return field},execCommand(command){assert.equal(command,'copy');assert.equal(field.value,'https://example.org/a');return true}};
  assert.equal(await copyPublicUrl({clipboard:{writeText:async()=>{throw Error('denied')}}},doc,'https://example.org/a'),true);assert.equal(removed,true);assert.equal(focused,true)
})
test('no anuncia copia si ambos mecanismos fallan', async()=>{
  assert.equal(await copyPublicUrl({clipboard:{writeText:async()=>{throw Error('denied')}}},null,'https://example.org/a'),false)
})
