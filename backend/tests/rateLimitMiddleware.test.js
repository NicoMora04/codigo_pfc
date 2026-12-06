const {

    crearRateLimit,

} = require('../src/middleware/rateLimitMiddleware');


// ======================================================
// PRUEBAS DEL LIMITADOR DE SOLICITUDES
// ======================================================

describe('Limitador de solicitudes en memoria', () => {

    let tiempo;

    let middleware;


    function ejecutar(ip = '192.168.1.10') {

        const req = { ip };

        const res = {

            set: jest.fn(),

            status: jest.fn().mockReturnThis(),

            json: jest.fn().mockReturnThis(),

        };

        const next = jest.fn();


        middleware(req, res, next);


        return {

            req,

            res,

            next,

        };

    }


    beforeEach(() => {

        tiempo = 0;


        middleware = crearRateLimit({

            maxSolicitudes: 3,

            ventanaMs: 60000,

            maxIdentificadores: 2,

            obtenerIdentificador: req => req.ip,

            ahora: () => tiempo,

        });

    });


    // RL-01

    test('permite solicitudes dentro del límite', () => {

        for (let n = 0; n < 3; n++) {

            const { next } = ejecutar();

            expect(next).toHaveBeenCalledTimes(1);

        }

    });


    // RL-02

    test('rechaza solicitudes adicionales con HTTP 429', () => {

        for (let n = 0; n < 3; n++) {

            ejecutar();

        }


        const { res, next } = ejecutar();


        expect(res.status).toHaveBeenCalledWith(429);

        expect(next).not.toHaveBeenCalled();

        expect(res.json).toHaveBeenCalledWith({

            error:
                'Demasiadas solicitudes. Intentá nuevamente más tarde.',

        });

    });


    // RL-03

    test('informa el tiempo restante mediante Retry-After', () => {

        for (let n = 0; n < 3; n++) {

            ejecutar();

        }


        tiempo = 25000;


        const { res } = ejecutar();


        expect(res.set).toHaveBeenCalledWith(

            'Retry-After',

            '35'

        );

    });


    // RL-04

    test('renueva la cuota al finalizar la ventana', () => {

        for (let n = 0; n < 3; n++) {

            ejecutar();

        }


        tiempo = 60000;


        const { next } = ejecutar();


        expect(next).toHaveBeenCalledTimes(1);

    });


    // RL-05

    test('mantiene contadores independientes por identificador', () => {

        for (let n = 0; n < 3; n++) {

            ejecutar('192.168.1.10');

        }


        const { next } = ejecutar('192.168.1.11');


        expect(next).toHaveBeenCalledTimes(1);

    });


    // RL-06

    test('impide superar la capacidad máxima de almacenamiento', () => {

        ejecutar('192.168.1.10');

        ejecutar('192.168.1.11');


        const { res, next } =

            ejecutar('192.168.1.12');


        expect(res.status).toHaveBeenCalledWith(429);

        expect(next).not.toHaveBeenCalled();

    });


    // RL-07

    test('conserva el acceso de identificadores existentes al alcanzar la capacidad', () => {

        ejecutar('192.168.1.10');

        ejecutar('192.168.1.11');


        const { next } = ejecutar('192.168.1.10');


        expect(next).toHaveBeenCalledTimes(1);

    });


    // RL-08

    test('libera identificadores al renovar la ventana', () => {

        ejecutar('192.168.1.10');

        ejecutar('192.168.1.11');


        tiempo = 60000;


        const { next } = ejecutar('192.168.1.12');


        expect(next).toHaveBeenCalledTimes(1);

    });


    // RL-09

    test('rechaza solicitudes sin identificador válido', () => {

        const { res, next } = ejecutar(null);


        expect(res.status).toHaveBeenCalledWith(503);

        expect(next).not.toHaveBeenCalled();

    });


    // RL-10

    test('controla errores de identificación', () => {

        middleware = crearRateLimit({

            obtenerIdentificador: () => {

                throw new Error('Error simulado');

            },

        });


        const { res, next } = ejecutar();


        expect(res.status).toHaveBeenCalledWith(503);

        expect(next).not.toHaveBeenCalled();

    });


    // RL-11

    test('impide almacenar respuestas en caché', () => {

        const { res } = ejecutar();


        expect(res.set).toHaveBeenCalledWith(

            'Cache-Control',

            'no-store'

        );

    });


    // RL-12

    test('rechaza configuraciones inválidas', () => {

        expect(() => crearRateLimit({

            maxSolicitudes: 0,

            obtenerIdentificador: req => req.ip,

        })).toThrow(

            'Configuración inválida'

        );

    });


    // RL-13

    test('los intentos rechazados no prolongan la ventana', () => {

        for (let n = 0; n < 3; n++) {

            ejecutar();

        }


        tiempo = 59000;


        ejecutar();

        ejecutar();


        tiempo = 60000;


        const { next } = ejecutar();


        expect(next).toHaveBeenCalledTimes(1);

    });

});