import {
    describe,
    it,
    expect,
} from 'vitest'

import {
    render,
    screen,
} from '@testing-library/react'

import userEvent from '@testing-library/user-event'

import {
    http,
    HttpResponse,
} from 'msw'

import {
    useState,
} from 'react'

import {
    server,
} from '../mocks/server.js'


// ======================================================
// COMPONENTE AUXILIAR DE PRUEBA
// ======================================================

function Contador() {

    const [cantidad, setCantidad] = useState(0)

    return (

        <button

            type="button"

            onClick={() => {

                setCantidad(anterior => anterior + 1)

            }}

        >

            Cantidad: {cantidad}

        </button>

    )

}


// ======================================================
// VERIFICACION DE INFRAESTRUCTURA
// ======================================================

describe('Infraestructura de pruebas web', () => {

    it('INF-01 - ejecuta correctamente una prueba unitaria', () => {

        expect(2 + 2).toBe(4)

    })


    it('INF-02 - dispone de un entorno DOM', () => {

        expect(document.body).toBeInTheDocument()

    })


    it('INF-03 - renderiza componentes React', () => {

        render(

            <h1>Voluntariado Geolocalizado</h1>

        )

        expect(

            screen.getByRole('heading', {

                name: 'Voluntariado Geolocalizado',

            })

        ).toBeInTheDocument()

    })


    it('INF-04 - permite interactuar con componentes', async () => {

        const user = userEvent.setup()

        render(<Contador />)

        const boton = screen.getByRole('button', {

            name: 'Cantidad: 0',

        })

        await user.click(boton)

        expect(boton).toHaveTextContent('Cantidad: 1')

    })


    it('INF-05 - intercepta solicitudes HTTP con MSW', async () => {

        server.use(

            http.get(

                'http://localhost:9999/api/prueba',

                () => {

                    return HttpResponse.json({

                        estado: 'OK',

                    })

                }

            )

        )

        const respuesta = await fetch(

            'http://localhost:9999/api/prueba'

        )

        expect(respuesta.status).toBe(200)

        expect(await respuesta.json()).toEqual({

            estado: 'OK',

        })

    })


    it('INF-06 - permite simular errores HTTP', async () => {

        server.use(

            http.get(

                'http://localhost:9999/api/error',

                () => {

                    return HttpResponse.json(

                        {

                            error: 'Servicio no disponible',

                        },

                        {

                            status: 503,

                        }

                    )

                }

            )

        )

        const respuesta = await fetch(

            'http://localhost:9999/api/error'

        )

        expect(respuesta.status).toBe(503)

        expect(respuesta.ok).toBe(false)

    })

})