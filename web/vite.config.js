import process from 'node:process'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { loadEnv } from 'vite'
import { crearConfiguracionServidorLocal } from './config/localServer.mjs'

// ======================================================
// CONFIGURACION VITE Y VITEST
// MEJORAS UI/UX - ACTIVIDAD 5.8
// ======================================================

export default defineConfig(({ mode }) => ({

    server: crearConfiguracionServidorLocal(
        loadEnv(mode, process.cwd(), 'GEOVOLUNTEER_')
    ),

    plugins: [
        react(),
    ],

    test: {

        environment: 'jsdom',

        globals: false,

        setupFiles: [
            './tests/setup.js',
        ],

        include: [
            'tests/**/*.test.{js,jsx}',
        ],

        clearMocks: true,

        restoreMocks: true,

        unstubGlobals: true,

        unstubEnvs: true,

        testTimeout: 10000,

    },

}))
