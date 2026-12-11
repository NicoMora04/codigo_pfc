import test from 'node:test';
import assert from 'node:assert/strict';
import { opportunityImage } from '../../src/components/home/opportunityImages.js';
import { publicImageUrl } from '../../src/components/ui/portalPresentation.js';
const id='d9f2e148-7b0f-4bc6-a448-c4f023f7ce3d', v='ae53ba52-5ffc-4b21-a712-ff734bd5d3e0.jpg';
test('imagen pública versionada y mismo origen',()=>{const url=opportunityImage({id_oportunidad:id,imagen_version:v}).url;assert.equal(publicImageUrl(url,'http://localhost:3000'),url);assert.match(url,/^\/api\/public\/oportunidades\//);});
test('sin imagen y rutas privadas no habilitan fotografía',()=>{assert.equal(opportunityImage({id_oportunidad:id}),null);assert.equal(publicImageUrl('/api/oportunidades/'+id+'/imagen?v='+v),null);});
