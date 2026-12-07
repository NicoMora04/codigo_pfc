const express = require('express');

const request = require('supertest');

const {

    obtenerIdentificadorIp,

    limitarRenovacionSesion,

    limitarCierreSesion

} = require('../src/middleware/sessionRateLimitMiddleware');


// ======================================================
// PRUEBAS DE LIMITACION DE SOLICITUDES DE SESION
// ======================================================

describe('Limitadores de solicitudes de sesion', () => {

    test('obtiene la IP de la solicitud', () => {

        expect(

            obtenerIdentificadorIp({

                ip: '127.0.0.1'

            })

        ).toBe('127.0.0.1');

    });


    test('normaliza espacios de la IP', () => {

        expect(

            obtenerIdentificadorIp({

                ip: ' 127.0.0.1 '

            })

        ).toBe('127.0.0.1');

    });


    test.each([

        undefined,

        null,

        '',

        '   ',

        123

    ])(

        'rechaza identificador invalido: %s',

        ip => {

            expect(

                () => obtenerIdentificadorIp({ ip })

            ).toThrow();

        }

    );


    test('no confia directamente en X-Forwarded-For', () => {

        const identificador =
            obtenerIdentificadorIp({

                ip: '127.0.0.1',

                headers: {

                    'x-forwarded-for':
                        '203.0.113.10'

                }

            });


        expect(identificador)
            .toBe('127.0.0.1');

    });


    test('limita renovaciones y mantiene independiente el cierre de sesion', async () => {

        const app = express();

        const controladorRefresh = jest.fn(

            (req, res) => {

                res.status(200).json({

                    ok: true

                });

            }

        );


        const controladorLogout = jest.fn(

            (req, res) => {

                res.status(200).json({

                    cerrada: true

                });

            }

        );


        app.post(

            '/refresh',

            limitarRenovacionSesion,

            controladorRefresh

        );


        app.post(

            '/logout',

            limitarCierreSesion,

            controladorLogout

        );


        // ==============================================
        // 60 SOLICITUDES DE RENOVACION PERMITIDAS
        // ==============================================

        for (let i = 0; i < 60; i++) {

            const response =
                await request(app)
                    .post('/refresh');


            expect(response.status)
                .toBe(200);

        }


        // ==============================================
        // SOLICITUD NUMERO 61 RECHAZADA
        // ==============================================

        const excedida =
            await request(app)
                .post('/refresh');


        expect(excedida.status)
            .toBe(429);


        expect(

            Number(
                excedida.headers['retry-after']
            )

        ).toBeGreaterThan(0);


        expect(

            excedida.headers['cache-control']

        ).toContain('no-store');


        expect(controladorRefresh)
            .toHaveBeenCalledTimes(60);


        // ==============================================
        // EL CIERRE DE SESION NO DEBE VERSE AFECTADO
        // ==============================================

        const logout =
            await request(app)
                .post('/logout');


        expect(logout.status)
            .toBe(200);


        expect(controladorLogout)
            .toHaveBeenCalledTimes(1);


        // ==============================================
        // COMPLETAR LA CUOTA DE CIERRE
        // ==============================================

        for (let i = 1; i < 60; i++) {

            const response =
                await request(app)
                    .post('/logout');


            expect(response.status)
                .toBe(200);

        }


        const logoutExcedido =
            await request(app)
                .post('/logout');


        expect(logoutExcedido.status)
            .toBe(429);


        expect(controladorLogout)
            .toHaveBeenCalledTimes(60);

    }, 30000);

});