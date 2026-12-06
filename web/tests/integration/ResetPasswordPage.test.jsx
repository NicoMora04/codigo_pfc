import { StrictMode } from 'react'

import {
    describe,
    it,
    expect,
    vi,
} from 'vitest'

import {
    act,
    fireEvent,
    render,
    screen,
    waitFor,
} from '@testing-library/react'

import userEvent from '@testing-library/user-event'

import {
    MemoryRouter,
    useLocation,
    useNavigate,
} from 'react-router-dom'

import {
    http,
    HttpResponse,
} from 'msw'

import { server } from '../mocks/server.js'

import ResetPasswordPage from '../../src/pages/ResetPasswordPage.jsx'


// ======================================================
// PRUEBAS DE INTEGRACION DE RECUPERACION DE CONTRASENA
// MEJORAS UI/UX - ACTIVIDAD 5.8
// MOD-147.17
// ======================================================

// Todas las cuentas, contraseñas y tokens son ficticios.

const A = 'a'.repeat(64)

const B = 'b'.repeat(64)

const EMAIL = 'prueba@example.com'

const PASSWORD = 'Prueba123'

const VALIDATE = '*/auth/validate-reset-token'

const FORGOT = '*/auth/forgot-password'

const RESET = '*/auth/reset-password'

const PATH = '/restablecer-contrasena'

const GENERIC =
    'Si existe una cuenta asociada al correo, recibirás las instrucciones para recuperar el acceso.'

const SUCCESS =
    'Contraseña actualizada correctamente'


const TITLES = {

    validating: 'Validando enlace',

    request: 'Recuperar contraseña',

    reset: 'Restablecer contraseña',

    invalid: 'Enlace no disponible',

    sent: '¡Solicitud enviada!',

    success: '¡Contraseña actualizada!',

    error: 'No pudimos verificar el enlace',

    limit: 'Demasiadas solicitudes',

}


// ======================================================
// COMPONENTE AUXILIAR PARA VERIFICAR NAVEGACION
// ======================================================

function RouterProbe() {

    const location = useLocation()

    const navigate = useNavigate()

    return (

        <>

            <output data-testid="ruta-actual">

                {location.pathname}{location.search}

            </output>

            <button

                type="button"

                onClick={() => navigate(`${PATH}?token=${B}`)}

            >

                Cambiar token de prueba

            </button>

        </>

    )

}


// ======================================================
// FUNCIONES AUXILIARES
// ======================================================

function abrir(token = null, strict = false) {

    const ruta = token === null

        ? PATH

        : `${PATH}?token=${encodeURIComponent(token)}`


    const app = (

        <MemoryRouter initialEntries={[ruta]}>

            <ResetPasswordPage />

            <RouterProbe />

        </MemoryRouter>

    )


    return {

        ...render(

            strict

                ? <StrictMode>{app}</StrictMode>

                : app

        ),

        user: userEvent.setup(),

    }

}


function titulo(estado) {

    return screen.findByRole('heading', {

        level: 1,

        name: TITLES[estado],

    })

}


function boton(name) {

    return screen.getByRole('button', { name })

}


function correo() {

    return screen.getByRole('textbox', {

        name: 'Correo electrónico',

    })

}


// Los campos password no tienen rol textbox implícito.
// Se contempla el asterisco decorativo de los campos
// obligatorios para evitar errores en getByLabelText.

function nueva() {

    return screen.getByLabelText(

        /^Nueva contraseña\s*\*?$/,

        { selector: 'input' }

    )

}


function confirmacion() {

    return screen.getByLabelText(

        /^Confirmar contraseña\s*\*?$/,

        { selector: 'input' }

    )

}


function rutaActual() {

    return screen.getByTestId('ruta-actual')

}


function enviarRecuperacion() {

    return boton('Enviar enlace de recuperación')

}


function enviarPassword() {

    return boton('Restablecer contraseña')

}


function responder(
    url,
    data,
    status = 200,
    headers = {}
) {

    const handler = vi.fn(() => {

        return HttpResponse.json(data, {

            status,

            headers,

        })

    })


    server.use(

        http.post(url, handler)

    )


    return handler

}


function enlaceValido() {

    return responder(VALIDATE, {

        valido: true,

    })

}


function solicitudOk(minutos = 15) {

    return responder(FORGOT, {

        message: GENERIC,

        vigencia_minutos: minutos,

    })

}


function cambioOk() {

    return responder(RESET, {

        message: SUCCESS,

    })

}


function diferida() {

    let resolver

    const promise = new Promise(resolve => {

        resolver = resolve

    })


    return {

        promise,

        resolver,

    }

}


function respuestaPendiente(url) {

    const puerta = diferida()


    const handler = vi.fn(async () => {

        return await puerta.promise

    })


    server.use(

        http.post(url, handler)

    )


    return {

        handler,

        resolver: puerta.resolver,

    }

}


async function abrirValido(strict = false) {

    enlaceValido()

    const vista = abrir(A, strict)

    const encabezado = await titulo('reset')

    await waitFor(() => {

        expect(encabezado).toHaveFocus()

        expect(nueva()).toBeEnabled()

        expect(confirmacion()).toBeEnabled()

    })

    return vista

}
async function enviarSolicitud(
    user,
    email = EMAIL
) {

    const encabezado = await titulo('request')

    await waitFor(() => {

        expect(encabezado).toHaveFocus()

        expect(correo()).toBeEnabled()

    })


    const campoCorreo = correo()

    await user.clear(campoCorreo)

    if (email) {

        await user.type(campoCorreo, email)

    }

    expect(campoCorreo).toHaveValue(email)

    await user.click(enviarRecuperacion())

}

async function completarPassword(
    user,
    password = PASSWORD,
    repetir = password
) {

    const campoPassword = nueva()

    const campoConfirmacion = confirmacion()

    await user.clear(campoPassword)

    if (password) {

        await user.type(campoPassword, password)

    }

    expect(campoPassword).toHaveValue(password)


    await user.clear(campoConfirmacion)

    if (repetir) {

        await user.type(campoConfirmacion, repetir)

    }

    expect(campoConfirmacion).toHaveValue(repetir)

}

async function confirmarCambio(user) {

    await completarPassword(user)

    await user.click(enviarPassword())

}


// ======================================================
// A. VALIDACION ANTICIPADA DEL ENLACE
// ======================================================

describe('A - Validación anticipada del enlace', () => {

    it('IR-01 - presenta el formulario sin token', async () => {

        abrir()

        expect(

            await titulo('request')

        ).toBeInTheDocument()

        expect(correo()).toBeEnabled()

    })


    it('IR-02 - presenta el estado de espera mientras valida', async () => {

        const pendiente = respuestaPendiente(VALIDATE)

        abrir(A)


        try {

            expect(

                await titulo('validating')

            ).toBeInTheDocument()


            await waitFor(() => {

                expect(

                    pendiente.handler

                ).toHaveBeenCalledTimes(1)

            })


            expect(

                screen.queryByRole('heading', {

                    name: TITLES.reset,

                })

            ).not.toBeInTheDocument()

        } finally {

            pendiente.resolver(

                HttpResponse.json({

                    valido: true,

                })

            )

        }


        expect(

            await titulo('reset')

        ).toBeInTheDocument()

    })


    it('IR-03 - presenta el formulario para un enlace válido', async () => {

        await abrirValido()

        expect(nueva()).toBeEnabled()

        expect(confirmacion()).toBeEnabled()

        expect(enviarPassword()).toBeEnabled()

    })


    it('IR-04 - presenta enlace no disponible ante HTTP 400 válido', async () => {

        responder(

            VALIDATE,

            { valido: false },

            400

        )

        abrir(A)

        expect(

            await titulo('invalid')

        ).toBeInTheDocument()

    })


    it('IR-05 - rechaza localmente un token incorrecto', async () => {

        const fetchSpy = vi.spyOn(globalThis, 'fetch')

        abrir('incorrecto')

        expect(

            await titulo('invalid')

        ).toBeInTheDocument()

        expect(fetchSpy).not.toHaveBeenCalled()

    })


    it('IR-06 - permite solicitar otro enlace', async () => {

        responder(

            VALIDATE,

            { valido: false },

            400

        )

        const { user } = abrir(A)

        await titulo('invalid')

        await user.click(

            boton('Solicitar un nuevo enlace')

        )

        expect(

            await titulo('request')

        ).toBeInTheDocument()

        expect(correo()).toHaveValue('')

    })


    it('IR-07 - elimina el token al solicitar otro enlace', async () => {

        responder(

            VALIDATE,

            { valido: false },

            400

        )

        const { user } = abrir(A)

        await titulo('invalid')

        await user.click(

            boton('Solicitar un nuevo enlace')

        )

        await titulo('request')

        expect(rutaActual()).toHaveTextContent(PATH)

        expect(

            rutaActual().textContent

        ).not.toContain('token=')

    })

})


// ======================================================
// B. SOLICITUD DE RECUPERACION
// ======================================================

describe('B - Solicitud de recuperación', () => {

    it('IR-08 - rechaza un correo vacío sin enviar HTTP', async () => {

        const fetchSpy = vi.spyOn(globalThis, 'fetch')

        const { user } = abrir()

        await user.click(enviarRecuperacion())

        expect(

            screen.getByText(

                'Ingresá tu correo electrónico.'

            )

        ).toBeInTheDocument()

        expect(correo()).toHaveFocus()

        expect(fetchSpy).not.toHaveBeenCalled()

    })


    it('IR-44 - conserva el foco del correo inválido ante el foco diferido del título', () => {

        // Controlar solo los frames; el resto de los temporizadores
        // conserva su comportamiento habitual.
        vi.useFakeTimers({
            toFake: ['requestAnimationFrame', 'cancelAnimationFrame'],
        })

        const fetchSpy = vi.spyOn(globalThis, 'fetch')
        let vista

        try {

            vista = abrir()

            const encabezado = screen.getByRole('heading', {
                level: 1,
                name: TITLES.request,
            })
            const campo = correo()

            // El foco inicial debe estar resuelto antes de avanzar
            // cualquier frame o permitir interacciones del usuario.
            expect(encabezado).toHaveFocus()

            fireEvent.submit(campo.closest('form'))

            expect(screen.getByText('Ingresá tu correo electrónico.'))
                .toBeInTheDocument()
            expect(campo).toHaveFocus()

            act(() => {
                vi.advanceTimersByTime(100)
            })

            expect(campo).toHaveFocus()
            expect(fetchSpy).not.toHaveBeenCalled()

        } finally {

            vista?.unmount()
            fetchSpy.mockRestore()
            vi.useRealTimers()

        }

    })


    it('IR-09 - rechaza un correo incorrecto', async () => {

        const fetchSpy = vi.spyOn(globalThis, 'fetch')

        const { user } = abrir()

        await enviarSolicitud(

            user,

            'correo-invalido'

        )

        expect(

            screen.getByText(

                'Ingresá un correo electrónico válido.'

            )

        ).toBeInTheDocument()

        expect(fetchSpy).not.toHaveBeenCalled()

    })


    it('IR-10 - envía correctamente el correo ingresado', async () => {

        const handler = vi.fn(async ({ request }) => {

            expect(

                await request.json()

            ).toEqual({

                email: EMAIL,

            })


            return HttpResponse.json({

                message: GENERIC,

                vigencia_minutos: 15,

            })

        })


        server.use(

            http.post(FORGOT, handler)

        )


        const { user } = abrir()

        await enviarSolicitud(user)

        await titulo('sent')

        expect(handler).toHaveBeenCalledTimes(1)

    })


    it('IR-11 - presenta la confirmación genérica', async () => {

        solicitudOk()

        const { user } = abrir()

        await enviarSolicitud(user)

        await titulo('sent')

        expect(

            screen.getByText(GENERIC)

        ).toBeInTheDocument()

        expect(

            screen.getByText(

                /carpeta de correo no deseado/

            )

        ).toBeInTheDocument()

    })


    it('IR-12 - informa la vigencia recibida del servidor', async () => {

        solicitudOk(20)

        const { user } = abrir()

        await enviarSolicitud(user)

        await titulo('sent')

        expect(

            screen.getByText(

                /válido durante 20 minutos/

            )

        ).toBeInTheDocument()

    })


    it('IR-13 - informa vigencia limitada sin duración explícita', async () => {

        responder(FORGOT, {

            message: GENERIC,

        })

        const { user } = abrir()

        await enviarSolicitud(user)

        await titulo('sent')

        expect(

            screen.getByText(

                /vigencia limitada desde su emisión/

            )

        ).toBeInTheDocument()

    })


    it('IR-14 - regresa al formulario mediante Entendido', async () => {

        solicitudOk()

        const { user } = abrir()

        await enviarSolicitud(user)

        await titulo('sent')

        await user.click(boton('Entendido'))

        await titulo('request')

        expect(correo()).toHaveValue('')

    })


    it('IR-15 - evita solicitudes duplicadas mientras procesa', async () => {

        const pendiente = respuestaPendiente(FORGOT)

        const { user } = abrir()


        try {

            await user.type(correo(), EMAIL)

            const form = correo().closest('form')

            await user.click(enviarRecuperacion())


            await waitFor(() => {

                expect(

                    pendiente.handler

                ).toHaveBeenCalledTimes(1)

            })


            expect(

                boton('Enviando solicitud...')

            ).toBeDisabled()


            fireEvent.submit(form)

            fireEvent.submit(form)

        } finally {

            pendiente.resolver(

                HttpResponse.json({

                    message: GENERIC,

                })

            )

        }


        await titulo('sent')

        expect(

            pendiente.handler

        ).toHaveBeenCalledTimes(1)

    })


    it('IR-16 - conserva el correo ante una falla de conexión', async () => {

        server.use(

            http.post(FORGOT, () => {

                return HttpResponse.error()

            })

        )


        const { user } = abrir()

        await enviarSolicitud(user)


        expect(

            await screen.findByText(

                /No se pudo conectar con el servicio/

            )

        ).toBeInTheDocument()


        expect(correo()).toHaveValue(EMAIL)

        expect(enviarRecuperacion()).toBeEnabled()

    })

})


// ======================================================
// C. RESTABLECIMIENTO DE CONTRASENA
// ======================================================

describe('C - Restablecimiento de contraseña', () => {

    it('IR-17 - rechaza contraseña vacía y enfoca el campo', async () => {

        const { user } = await abrirValido()

        const fetchSpy = vi.spyOn(globalThis, 'fetch')

        await user.click(enviarPassword())


        expect(

            screen.getByText(

                'Ingresá una contraseña.'

            )

        ).toBeInTheDocument()


        expect(nueva()).toHaveFocus()

        expect(fetchSpy).not.toHaveBeenCalled()

    })


    it('IR-18 - rechaza menos de seis caracteres', async () => {

        const { user } = await abrirValido()

        const fetchSpy = vi.spyOn(globalThis, 'fetch')

        await completarPassword(user, '12345')

        await user.click(enviarPassword())


        expect(

            screen.getByText(

                'La contraseña debe tener al menos 6 caracteres.'

            )

        ).toBeInTheDocument()


        expect(fetchSpy).not.toHaveBeenCalled()

    })


    it('IR-19 - rechaza más de 72 bytes', async () => {

        const { user } = await abrirValido()

        const fetchSpy = vi.spyOn(globalThis, 'fetch')


        fireEvent.change(nueva(), {

            target: {

                value: 'á'.repeat(37),

            },

        })


        fireEvent.change(confirmacion(), {

            target: {

                value: 'á'.repeat(37),

            },

        })


        await user.click(enviarPassword())


        expect(

            screen.getByText(

                'La contraseña es demasiado larga. Reducí su longitud.'

            )

        ).toBeInTheDocument()


        expect(fetchSpy).not.toHaveBeenCalled()

    })


    it('IR-20 - rechaza una confirmación vacía', async () => {

        const { user } = await abrirValido()

        const fetchSpy = vi.spyOn(globalThis, 'fetch')

        await completarPassword(

            user,

            PASSWORD,

            ''

        )

        await user.click(enviarPassword())


        expect(

            screen.getByText(

                'Confirmá tu nueva contraseña.'

            )

        ).toBeInTheDocument()


        expect(confirmacion()).toHaveFocus()

        expect(fetchSpy).not.toHaveBeenCalled()

    })


    it('IR-21 - rechaza contraseñas diferentes', async () => {

        const { user } = await abrirValido()

        const fetchSpy = vi.spyOn(globalThis, 'fetch')


        await completarPassword(

            user,

            PASSWORD,

            'Distinta123'

        )

        await user.click(enviarPassword())


        expect(

            screen.getByText(

                'Las contraseñas no coinciden.'

            )

        ).toBeInTheDocument()


        expect(fetchSpy).not.toHaveBeenCalled()

    })


    it('IR-22 - restablece una contraseña válida', async () => {

        const handler = vi.fn(async ({ request }) => {

            expect(

                await request.json()

            ).toEqual({

                token: A,

                nuevaPassword: PASSWORD,

            })


            return HttpResponse.json({

                message: SUCCESS,

            })

        })


        server.use(

            http.post(RESET, handler)

        )


        const { user } = await abrirValido()

        await confirmarCambio(user)


        expect(

            await titulo('success')

        ).toBeInTheDocument()


        expect(handler).toHaveBeenCalledTimes(1)

    })


    it('IR-23 - elimina el token de la URL después del éxito', async () => {

        cambioOk()

        const { user } = await abrirValido()

        await confirmarCambio(user)

        await titulo('success')


        expect(

            rutaActual().textContent

        ).toBe(PATH)


        expect(

            screen.queryByLabelText(

                /^Nueva contraseña\s*\*?$/,

                { selector: 'input' }

            )

        ).not.toBeInTheDocument()

    })


    it('IR-24 - presenta indicaciones para volver a la aplicación móvil', async () => {

        cambioOk()

        const { user } = await abrirValido()

        await confirmarCambio(user)

        await titulo('success')


        expect(

            screen.getByText(

                'Volvé a la aplicación'

            )

        ).toBeInTheDocument()


        expect(

            screen.getByText(

                /Abrí Voluntariado Geolocalizado e iniciá sesión/

            )

        ).toBeInTheDocument()

    })


    it('IR-25 - bloquea controles mientras procesa el cambio', async () => {

        const pendiente = respuestaPendiente(RESET)

        const { user } = await abrirValido()


        try {

            await confirmarCambio(user)


            await waitFor(() => {

                expect(

                    pendiente.handler

                ).toHaveBeenCalledTimes(1)

            })


            expect(nueva()).toBeDisabled()

            expect(confirmacion()).toBeDisabled()


            expect(

                boton('Mostrar nueva contraseña')

            ).toBeDisabled()


            expect(

                boton('Mostrar confirmar contraseña')

            ).toBeDisabled()


            expect(

                boton('Actualizando contraseña...')

            ).toBeDisabled()


            expect(

                nueva().closest('form')

            ).toHaveAttribute(

                'aria-busy',

                'true'

            )

        } finally {

            pendiente.resolver(

                HttpResponse.json({

                    message: SUCCESS,

                })

            )

        }


        await titulo('success')

    })


    it('IR-26 - evita restablecimientos duplicados', async () => {

        const pendiente = respuestaPendiente(RESET)

        const { user } = await abrirValido()


        try {

            await completarPassword(user)

            const form = nueva().closest('form')

            await user.click(enviarPassword())


            await waitFor(() => {

                expect(

                    pendiente.handler

                ).toHaveBeenCalledTimes(1)

            })


            fireEvent.submit(form)

            fireEvent.submit(form)

        } finally {

            pendiente.resolver(

                HttpResponse.json({

                    message: SUCCESS,

                })

            )

        }


        await titulo('success')


        expect(

            pendiente.handler

        ).toHaveBeenCalledTimes(1)

    })


    it('IR-27 - revalida el enlace rechazado durante el restablecimiento', async () => {

        const { user } = await abrirValido()


        responder(

            RESET,

            { error: 'Enlace expirado' },

            400

        )


        const revalidacion = responder(

            VALIDATE,

            { valido: false },

            400

        )


        await confirmarCambio(user)


        expect(

            await titulo('invalid')

        ).toBeInTheDocument()


        expect(

            revalidacion

        ).toHaveBeenCalledTimes(1)

    })

})


// ======================================================
// D. CONECTIVIDAD Y ERRORES
// ======================================================

describe('D - Conectividad y errores', () => {

    it('IR-28 - distingue falla de conexión de enlace inválido', async () => {

        server.use(

            http.post(VALIDATE, () => {

                return HttpResponse.error()

            })

        )


        abrir(A)


        expect(

            await titulo('error')

        ).toBeInTheDocument()


        expect(

            boton('Reintentar')

        ).toBeEnabled()


        expect(

            screen.queryByRole('heading', {

                name: TITLES.invalid,

            })

        ).not.toBeInTheDocument()

    })


    it('IR-29 - permite reintentar una validación fallida', async () => {

        server.use(

            http.post(VALIDATE, () => {

                return HttpResponse.error()

            })

        )


        const { user } = abrir(A)

        await titulo('error')

        enlaceValido()

        await user.click(boton('Reintentar'))


        expect(

            await titulo('reset')

        ).toBeInTheDocument()

    })


    it('IR-30 - muestra el error de disponibilidad ante HTTP 500', async () => {

        responder(VALIDATE, {}, 500)

        abrir(A)

        await titulo('error')


        expect(

            screen.getByText(

                /El servicio no está disponible/

            )

        ).toBeInTheDocument()

    })


    it('IR-31 - conserva el formulario de solicitud ante HTTP 503', async () => {

        responder(FORGOT, {}, 503)

        const { user } = abrir()

        await enviarSolicitud(user)


        expect(

            await screen.findByRole('alert')

        ).toHaveTextContent(

            /El servicio no está disponible/

        )


        expect(correo()).toHaveValue(EMAIL)

        expect(enviarRecuperacion()).toBeEnabled()

    })


 it('IR-32 - no confirma una solicitud con respuesta inesperada', async () => {

    const handler = responder(FORGOT, {

        success: true,

    })


    const { user } = abrir()

    await enviarSolicitud(user)


    expect(

        await screen.findByText(

            /No se pudo confirmar el procesamiento/

        )

    ).toBeInTheDocument()


    expect(handler).toHaveBeenCalledTimes(1)


    expect(

        screen.queryByRole('heading', {

            name: TITLES.sent,

        })

    ).not.toBeInTheDocument()

})


    it('IR-33 - presenta aviso de resultado incierto ante falla de red', async () => {

        server.use(

            http.post(RESET, () => {

                return HttpResponse.error()

            })

        )


        const { user } = await abrirValido()

        await confirmarCambio(user)


        expect(

            await screen.findByText(

                'No pudimos confirmar el resultado'

            )

        ).toBeInTheDocument()


        expect(

            screen.getByText(

                /Intentá iniciar sesión con tu nueva contraseña/

            )

        ).toBeInTheDocument()

    })


    it('IR-34 - limpia y bloquea contraseñas ante resultado incierto', async () => {

        responder(RESET, {}, 500)

        const { user } = await abrirValido()

        await confirmarCambio(user)


        await screen.findByText(

            'No pudimos confirmar el resultado'

        )


        expect(nueva()).toHaveValue('')

        expect(confirmacion()).toHaveValue('')

        expect(nueva()).toBeDisabled()

        expect(confirmacion()).toBeDisabled()

        expect(enviarPassword()).toBeDisabled()

    })


 it('IR-35 - no confirma falsamente un cambio con JSON inesperado', async () => {

    const handler = responder(RESET, {

        success: true,

    })


    const { user } = await abrirValido()

    await confirmarCambio(user)


    await waitFor(() => {

        expect(handler).toHaveBeenCalledTimes(1)

    })


    expect(

        await screen.findByText(

            'No pudimos confirmar el resultado',

            {},

            { timeout: 3000 }

        )

    ).toBeInTheDocument()


    expect(

        screen.queryByRole('heading', {

            name: TITLES.success,

        })

    ).not.toBeInTheDocument()


    expect(

        rutaActual()

    ).toHaveTextContent(`token=${A}`)


    expect(nueva()).toBeDisabled()

    expect(confirmacion()).toBeDisabled()

    expect(enviarPassword()).toBeDisabled()

})
})


// ======================================================
// E. LIMITACION, CANCELACION Y CONCURRENCIA
// ======================================================

describe('E - Limitación y concurrencia', () => {

    it('IR-36 - presenta cuenta regresiva ante HTTP 429', async () => {

        responder(

            VALIDATE,

            {},

            429,

            { 'Retry-After': '30' }

        )


        abrir(A)

        await titulo('limit')


        expect(

            boton(/^Reintentar en \d+ s$/)

        ).toBeDisabled()

    })


    it('IR-37 - impide reintentos mientras existe bloqueo', async () => {

        const handler = responder(

            VALIDATE,

            {},

            429,

            { 'Retry-After': '30' }

        )


        const { user } = abrir(A)

        await titulo('limit')


        await user.click(

            boton(/^Reintentar en \d+ s$/)

        )


        expect(handler).toHaveBeenCalledTimes(1)

    })


    it('IR-38 - habilita el reintento al finalizar la espera', async () => {

        responder(

            VALIDATE,

            {},

            429,

            { 'Retry-After': '1' }

        )


        const { user } = abrir(A)

        await titulo('limit')


        await waitFor(() => {

            expect(

                boton('Reintentar')

            ).toBeEnabled()

        }, {

            timeout: 3000,

        })


        enlaceValido()

        await user.click(boton('Reintentar'))

        await titulo('reset')

    })


    it('IR-39 - no ejecuta reintentos automáticamente', async () => {

        const handler = responder(

            VALIDATE,

            {},

            429,

            { 'Retry-After': '1' }

        )


        abrir(A)

        await titulo('limit')


        await waitFor(() => {

            expect(

                boton('Reintentar')

            ).toBeEnabled()

        }, {

            timeout: 3000,

        })


        expect(handler).toHaveBeenCalledTimes(1)

    })


    it('IR-40 - cancela la solicitud al desmontar la página', async () => {

        const pendiente = respuestaPendiente(FORGOT)

        const fetchSpy = vi.spyOn(globalThis, 'fetch')

        const { user, unmount } = abrir()


        try {

            await enviarSolicitud(user)


            await waitFor(() => {

                expect(

                    pendiente.handler

                ).toHaveBeenCalledTimes(1)

            })


            const signal = fetchSpy.mock.calls.find(

                ([url]) => String(url).endsWith(

                    '/auth/forgot-password'

                )

            )[1].signal


            expect(signal.aborted).toBe(false)

            unmount()

            expect(signal.aborted).toBe(true)

        } finally {

            pendiente.resolver(

                HttpResponse.json({

                    message: GENERIC,

                })

            )

        }

    })


    it('IR-41 - ignora el resultado obsoleto al cambiar el token sin desmontar', async () => {

        // Transporte deliberadamente no cooperativo.
        // Responde incluso después de ser cancelado.
        // Permite comprobar la protección del estado,
        // además de la cancelación de solicitudes.

        const anterior = diferida()

        let signalAnterior


        const fetchSpy = vi.spyOn(

            globalThis,

            'fetch'

        ).mockImplementation(

            (_url, options) => {

                const { token } = JSON.parse(options.body)


                if (token === A) {

                    signalAnterior = options.signal

                    return anterior.promise

                }


                return Promise.resolve(

                    new Response(

                        JSON.stringify({

                            valido: false,

                        }),

                        {

                            status: 400,

                            headers: {

                                'Content-Type': 'application/json',

                            },

                        }

                    )

                )

            }

        )


        const { user } = abrir(A)


        try {

            await waitFor(() => {

                expect(

                    fetchSpy

                ).toHaveBeenCalledTimes(1)

            })


            await user.click(

                boton('Cambiar token de prueba')

            )


            await titulo('invalid')


            expect(

                signalAnterior.aborted

            ).toBe(true)

        } finally {

            await act(async () => {

                anterior.resolver(

                    new Response(

                        JSON.stringify({

                            valido: true,

                        }),

                        {

                            headers: {

                                'Content-Type': 'application/json',

                            },

                        }

                    )

                )


                await anterior.promise

            })

        }


        expect(

            await titulo('invalid')

        ).toBeInTheDocument()


        expect(

            rutaActual()

        ).toHaveTextContent(`token=${B}`)


        expect(

            screen.queryByRole('heading', {

                name: TITLES.reset,

            })

        ).not.toBeInTheDocument()

    })


    it('IR-42 - funciona bajo Strict Mode sin duplicar la validación ni el cambio', async () => {

        const validar = enlaceValido()

        const cambiar = cambioOk()

        const { user } = abrir(A, true)


        await titulo('reset')


        expect(

            validar

        ).toHaveBeenCalledTimes(1)


        await confirmarCambio(user)

        await titulo('success')


        expect(

            cambiar

        ).toHaveBeenCalledTimes(1)


        expect(

            rutaActual().textContent

        ).toBe(PATH)

    })


    it('IR-43 - conserva incertidumbre si se pierde la respuesta tras un cambio simulado', async () => {

        // Estado exclusivamente en memoria.
        // No modifica PostgreSQL ni cuentas reales.

        let passwordSimulada = 'Anterior123'

        let usado = false


        const handler = vi.fn(async ({ request }) => {

            const body = await request.json()

            passwordSimulada = body.nuevaPassword

            usado = true

            return HttpResponse.error()

        })


        server.use(

            http.post(RESET, handler)

        )


        const { user } = await abrirValido()

        await confirmarCambio(user)


        await screen.findByText(

            'No pudimos confirmar el resultado'

        )


        expect(passwordSimulada).toBe(PASSWORD)

        expect(usado).toBe(true)

        expect(handler).toHaveBeenCalledTimes(1)

        expect(enviarPassword()).toBeDisabled()


        expect(

            screen.queryByRole('heading', {

                name: TITLES.success,

            })

        ).not.toBeInTheDocument()

    })

})