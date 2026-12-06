import '@testing-library/jest-dom/vitest'

import {
    afterAll,
    afterEach,
    beforeAll,
    vi,
} from 'vitest'

import {
    cleanup,
} from '@testing-library/react'

import {
    server,
} from './mocks/server.js'

// ======================================================
// CONFIGURACION GENERAL DE PRUEBAS
// MEJORAS UI/UX - ACTIVIDAD 5.8
// ======================================================

beforeAll(() => {

    server.listen({

        onUnhandledRequest: 'error',

    })

})


afterEach(() => {

    cleanup()

    server.resetHandlers()

    vi.useRealTimers()

})


afterAll(() => {

    server.close()

})