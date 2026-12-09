import { describe, it, expect } from 'vitest'
import {
  oportunidadPublicaVigente,
  oportunidadPublicaEnCurso,
  oportunidadPublicaSinCupos,
} from '../../src/utils/publicOpportunityAvailability.js'

const ahora = Date.parse('2026-12-08T12:00:00Z')
const base = {
  estado: 'PUBLICADA',
  fecha_inicio: '2026-12-08T11:00:00Z',
  fecha_fin: '2026-12-08T13:00:00Z',
  cupos_disponibles: 0,
}

describe('Disponibilidad pública de oportunidades', () => {
  it('mantiene una oportunidad vigente aun sin cupos', () => {
    expect(oportunidadPublicaVigente(base, ahora)).toBe(true)
    expect(oportunidadPublicaSinCupos(base)).toBe(true)
  })
  it('identifica actividades en curso y el límite exacto de inicio', () => {
    expect(oportunidadPublicaEnCurso(base, ahora)).toBe(true)
    expect(oportunidadPublicaEnCurso({ ...base, fecha_inicio: new Date(ahora).toISOString() }, ahora)).toBe(true)
    expect(oportunidadPublicaEnCurso({ ...base, fecha_inicio: base.fecha_fin }, ahora)).toBe(false)
  })
  it('excluye fechas vencidas, iguales al instante actual o inválidas', () => {
    for (const fecha_fin of [base.fecha_inicio, new Date(ahora).toISOString(), null, 'inválida']) {
      expect(oportunidadPublicaVigente({ ...base, fecha_fin }, ahora)).toBe(false)
    }
  })
  it('excluye estados no publicados y oportunidades eliminadas', () => {
    for (const estado of ['CERRADA', 'CANCELADA', 'FINALIZADA', 'BORRADOR']) {
      expect(oportunidadPublicaVigente({ ...base, estado }, ahora)).toBe(false)
    }
    expect(oportunidadPublicaVigente({ ...base, eliminado_en: base.fecha_inicio }, ahora)).toBe(false)
  })
  it('no confunde capacidad desconocida con cupo completo', () => {
    for (const cupos_disponibles of [null, undefined, '', ' ', 3, '3', 'x', false]) {
      expect(oportunidadPublicaSinCupos({ ...base, cupos_disponibles })).toBe(false)
    }
    expect(oportunidadPublicaSinCupos({ ...base, cupos_disponibles: '0' })).toBe(true)
  })
})


describe('MF-01: cupos ilimitados', () => {
  it('no los confunde con cupo completo y conserva vigencia', () => {
    const ilimitada = {...base, cupo_total:null, cupo_ilimitado:true, cupos_disponibles:null}
    expect(oportunidadPublicaSinCupos(ilimitada)).toBe(false)
    expect(oportunidadPublicaVigente(ilimitada, ahora)).toBe(true)
    expect(oportunidadPublicaVigente({...ilimitada,estado:'CERRADA'}, ahora)).toBe(false)
    expect(oportunidadPublicaVigente(ilimitada, Date.parse(ilimitada.fecha_fin))).toBe(false)
  })
})
