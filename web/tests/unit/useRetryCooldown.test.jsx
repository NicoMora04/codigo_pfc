import {
    describe,
    it,
    expect,
    beforeEach,
    vi,
} from 'vitest'

import {
    renderHook,
    act,
} from '@testing-library/react'

import useRetryCooldown from '../../src/hooks/useRetryCooldown.js'


// ======================================================
// CONTROL DE REINTENTOS
// MEJORAS UI/UX - ACTIVIDAD 5.8
// ======================================================

describe('useRetryCooldown', () => {

    beforeEach(() => {

        vi.useFakeTimers()

        vi.setSystemTime(
            new Date('2026-01-01T12:00:00Z')
        )

    })


    it('RC-01 - comienza sin bloqueo ni espera pendiente', () => {

        const { result } = renderHook(
            () => useRetryCooldown()
        )

        expect(
            result.current.segundosRestantes
        ).toBe(0)

        expect(
            result.current.bloqueado
        ).toBe(false)

    })


    it('RC-02 - inicia correctamente una espera', () => {

        const { result } = renderHook(
            () => useRetryCooldown()
        )

        act(() => {

            result.current.iniciarEspera(10)

        })

        expect(
            result.current.segundosRestantes
        ).toBe(10)

        expect(
            result.current.bloqueado
        ).toBe(true)

    })


    it('RC-03 - actualiza la cuenta regresiva', () => {

        const { result } = renderHook(
            () => useRetryCooldown()
        )

        act(() => {

            result.current.iniciarEspera(10)

        })

        act(() => {

            vi.advanceTimersByTime(3000)

        })

        expect(
            result.current.segundosRestantes
        ).toBe(7)

        expect(
            result.current.bloqueado
        ).toBe(true)

    })


    it('RC-04 - desbloquea automáticamente al finalizar la espera', () => {

        const { result } = renderHook(
            () => useRetryCooldown()
        )

        act(() => {

            result.current.iniciarEspera(5)

        })

        act(() => {

            vi.advanceTimersByTime(5000)

        })

        expect(
            result.current.segundosRestantes
        ).toBe(0)

        expect(
            result.current.bloqueado
        ).toBe(false)

    })


    it('RC-05 - no devuelve tiempos negativos', () => {

        const { result } = renderHook(
            () => useRetryCooldown()
        )

        act(() => {

            result.current.iniciarEspera(3)

        })

        act(() => {

            vi.advanceTimersByTime(10000)

        })

        expect(
            result.current.segundosRestantes
        ).toBe(0)

        expect(
            result.current.bloqueado
        ).toBe(false)

    })


    it.each([
        null,
        undefined,
        0,
        -1,
        1.5,
        '10',
        NaN,
        Infinity,
        Number.MAX_SAFE_INTEGER,
    ])(
        'RC-06 - ignora valores de espera inválidos: %j',
        value => {

            const { result } = renderHook(
                () => useRetryCooldown()
            )

            act(() => {

                result.current.iniciarEspera(value)

            })

            expect(
                result.current.segundosRestantes
            ).toBe(0)

            expect(
                result.current.bloqueado
            ).toBe(false)

        }
    )


    it('RC-07 - permite limpiar manualmente una espera', () => {

        const { result } = renderHook(
            () => useRetryCooldown()
        )

        act(() => {

            result.current.iniciarEspera(30)

        })

        expect(
            result.current.bloqueado
        ).toBe(true)

        act(() => {

            result.current.limpiarEspera()

        })

        expect(
            result.current.segundosRestantes
        ).toBe(0)

        expect(
            result.current.bloqueado
        ).toBe(false)

    })


    it('RC-08 - permite reemplazar una espera anterior', () => {

        const { result } = renderHook(
            () => useRetryCooldown()
        )

        act(() => {

            result.current.iniciarEspera(10)

        })

        act(() => {

            vi.advanceTimersByTime(3000)

        })

        expect(
            result.current.segundosRestantes
        ).toBe(7)

        act(() => {

            result.current.iniciarEspera(20)

        })

        expect(
            result.current.segundosRestantes
        ).toBe(20)

        act(() => {

            vi.advanceTimersByTime(5000)

        })

        expect(
            result.current.segundosRestantes
        ).toBe(15)

    })


    it('RC-09 - mantiene independientes dos instancias del hook', () => {

        const primera = renderHook(
            () => useRetryCooldown()
        )

        const segunda = renderHook(
            () => useRetryCooldown()
        )

        act(() => {

            primera.result.current.iniciarEspera(10)

        })

        expect(
            primera.result.current.bloqueado
        ).toBe(true)

        expect(
            segunda.result.current.bloqueado
        ).toBe(false)

        expect(
            segunda.result.current.segundosRestantes
        ).toBe(0)

    })


    it('RC-10 - calcula el tiempo mediante una fecha límite', () => {

        const { result } = renderHook(
            () => useRetryCooldown()
        )

        act(() => {

            result.current.iniciarEspera(60)

        })

        act(() => {

            vi.setSystemTime(
                new Date('2026-01-01T12:00:45Z')
            )

            vi.advanceTimersByTime(250)

        })

        expect(
            result.current.segundosRestantes
        ).toBe(15)

    })


    it('RC-11 - elimina el temporizador al desmontar el componente', () => {

        const cantidadInicial = vi.getTimerCount()

        const {
            result,
            unmount,
        } = renderHook(
            () => useRetryCooldown()
        )

        act(() => {

            result.current.iniciarEspera(30)

        })

        expect(
            vi.getTimerCount()
        ).toBe(cantidadInicial + 1)

        unmount()

        expect(
            vi.getTimerCount()
        ).toBe(cantidadInicial)

    })


    it('RC-12 - elimina el temporizador cuando finaliza la espera', () => {

        const cantidadInicial = vi.getTimerCount()

        const { result } = renderHook(
            () => useRetryCooldown()
        )

        act(() => {

            result.current.iniciarEspera(2)

        })

        act(() => {

            vi.advanceTimersByTime(2000)

        })

        expect(
            result.current.bloqueado
        ).toBe(false)

        expect(
            vi.getTimerCount()
        ).toBe(cantidadInicial)

    })


    it('RC-13 - conserva la identidad de las funciones entre renderizados', () => {

        const {
            result,
            rerender,
        } = renderHook(
            () => useRetryCooldown()
        )

        const iniciarEsperaInicial =
            result.current.iniciarEspera

        const limpiarEsperaInicial =
            result.current.limpiarEspera

        rerender()

        expect(
            result.current.iniciarEspera
        ).toBe(iniciarEsperaInicial)

        expect(
            result.current.limpiarEspera
        ).toBe(limpiarEsperaInicial)

    })

})