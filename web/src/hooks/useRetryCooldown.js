import {
    useCallback,
    useEffect,
    useState,
} from 'react'

// ======================================================
// CONTROL REUTILIZABLE DE REINTENTOS
// MEJORAS UI/UX - ACTIVIDAD 5.8
// ======================================================

export default function useRetryCooldown() {

    const [fechaLimite, setFechaLimite] =
        useState(null)

    const [segundosRestantes, setSegundosRestantes] =
        useState(0)


    const iniciarEspera = useCallback(segundos => {

        if (
            !Number.isSafeInteger(segundos) ||
            segundos <= 0
        ) {
            return
        }

        const limite = Date.now() + segundos * 1000

        if (!Number.isSafeInteger(limite)) {
            return
        }

        setFechaLimite(limite)

        setSegundosRestantes(segundos)

    }, [])


    const limpiarEspera = useCallback(() => {

        setFechaLimite(null)

        setSegundosRestantes(0)

    }, [])


    useEffect(() => {

        if (fechaLimite === null) {
            return
        }

        const intervalo = setInterval(() => {

            const restante = Math.max(
                0,
                Math.ceil(
                    (fechaLimite - Date.now()) / 1000
                )
            )

            setSegundosRestantes(restante)

            if (restante === 0) {

                setFechaLimite(null)

            }

        }, 250)


        return () => clearInterval(intervalo)

    }, [fechaLimite])


    return {

        segundosRestantes,

        bloqueado: segundosRestantes > 0,

        iniciarEspera,

        limpiarEspera,

    }

}