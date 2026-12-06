import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// ======================================================
// CONFIGURACION VITE Y VITEST
// MEJORAS UI/UX - ACTIVIDAD 5.8
// ======================================================

export default defineConfig({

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

})