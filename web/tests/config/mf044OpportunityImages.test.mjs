import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { opportunityImage } from '../../src/components/home/opportunityImages.js'
import { getCategoryVisual } from '../../src/components/ui/categoryVisuals.js'
import { publicImageUrl } from '../../src/components/ui/portalPresentation.js'
import { publicMapLocation } from '../../src/components/map/publicMapLocation.js'
test('las dos fotografías se conservan como recursos para pruebas, no se asignan automáticamente', () => {
  for (const [category,file] of [['Medio ambiente','medio-ambiente'],['Alimentos y donaciones','alimentos']]) {
    assert.equal(opportunityImage({tipo_actividad:category}),null)
    const bytes=readFileSync(new URL(`../../public/images/oportunidades/${file}.webp`,import.meta.url)); assert.equal(bytes.toString('ascii',8,12),'WEBP')
  }
})
test('imagen propia tiene prioridad; sin imagen se utiliza categoría', () => {
  assert.equal(opportunityImage({tipo_actividad:'Salud'}),null)
  const imagen={url:'/uploads/propia.webp',texto_alternativo:'Actividad'}
  assert.equal(opportunityImage({tipo_actividad:'Medio ambiente',imagen}),imagen)
  assert.equal(publicImageUrl('/images/oportunidades/desconocida.webp'),null)
})
test('siete iconos y colores de la app, categoría desconocida segura',()=>{
  const categories=[['Asistencia social','people-outline','#6D28D9','#EDE9FE'],[' Educación ','book-outline','#2563A6','#DBEAFE'],['Salud','medkit-outline','#C62828','#FEE2E2'],['Medio ambiente','leaf-outline','#15803D','#DCFCE7'],['Animales','paw-outline','#B45309','#FFF6E5'],['Eventos solidarios','calendar-outline','#BE185D','#FCE7F3'],['Alimentos y donaciones','basket-outline','#C2410C','#FFEDD5']]
  for(const [name,icon,iconColor,backgroundColor] of categories) assert.deepEqual([getCategoryVisual(name).icon,getCategoryVisual(name).iconColor,getCategoryVisual(name).backgroundColor],[icon,iconColor,backgroundColor])
  assert.equal(getCategoryVisual('__proto__').icon,'grid-outline')
})
test('ubicación exacta y radio en metros sin redondeo de las coordenadas',()=>{
  assert.deepEqual(publicMapLocation({tipo:'EXACTA',latitud:'-31.6',longitud:'-60.7',radio_km:null}),{lat:-31.6,lng:-60.7,radius:null})
  assert.deepEqual(publicMapLocation({tipo:'RADIO',latitud:-31.6,longitud:-60.7,radio_km:1.25}),{lat:-31.6,lng:-60.7,radius:1250})
})
test('coordenadas o radios inválidos no fabrican un mapa',()=>{
  for(const v of [null,{tipo:'EXACTA',latitud:null,longitud:0,radio_km:null},{tipo:'RADIO',latitud:0,longitud:0,radio_km:0},{tipo:'RADIO',latitud:91,longitud:0,radio_km:1},{tipo:'RADIO',latitud:0,longitud:0,radio_km:1000},{tipo:'EXACTA',latitud:0,longitud:0,radio_km:2},{tipo:'DESCONOCIDA',latitud:0,longitud:0,radio_km:null}]) assert.equal(publicMapLocation(v),null)
})
