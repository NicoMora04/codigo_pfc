import { setupServer } from 'msw/node'

import { handlers } from './handlers.js'

// ======================================================
// SERVIDOR HTTP SIMULADO PARA PRUEBAS
// ======================================================

export const server = setupServer(
    ...handlers
)