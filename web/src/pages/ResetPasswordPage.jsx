import {
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
} from 'react'

import {
    useSearchParams,
} from 'react-router-dom'

import useRetryCooldown from '../hooks/useRetryCooldown.js'

import AuthLayout from '../components/auth/AuthLayout.jsx'
import AuthStatusCard from '../components/auth/AuthStatusCard.jsx'
import AuthButton from '../components/auth/AuthButton.jsx'
import AuthNotice from '../components/auth/AuthNotice.jsx'

import FormInput from '../components/forms/FormInput.jsx'
import PasswordInput from '../components/forms/PasswordInput.jsx'
import PasswordRequirements from '../components/forms/PasswordRequirements.jsx'

import {
    validarPasswordNueva,
} from '../utils/passwordPolicy.js'

import {
    validarEnlaceRecuperacion,
    solicitarRecuperacionPassword,
    restablecerPassword,
} from '../services/passwordRecoveryService.js'


// ======================================================
// CONFIGURACION
// MEJORAS UI/UX - ACTIVIDAD 5.8
// ======================================================

const ESTADOS = Object.freeze({

    VALIDANDO: 'VALIDANDO',

    RESTABLECER: 'RESTABLECER',

    ENLACE_NO_DISPONIBLE: 'ENLACE_NO_DISPONIBLE',

    SOLICITAR: 'SOLICITAR',

    SOLICITUD_ENVIADA: 'SOLICITUD_ENVIADA',

    PASSWORD_ACTUALIZADA: 'PASSWORD_ACTUALIZADA',

    ERROR_VALIDACION: 'ERROR_VALIDACION',

})


const MENSAJE_RESULTADO_INCIERTO =
    'No pudimos confirmar si tu contraseña fue actualizada. Intentá iniciar sesión con tu nueva contraseña antes de solicitar otro enlace.'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/


const MENSAJE_RECUPERACION =

    'Si existe una cuenta asociada al correo, recibirás las instrucciones para recuperar el acceso.'


// ======================================================
// VALIDACIONES
// ======================================================

function validarEmail(email) {

    const correo = email.trim()

    if (!correo) {

        return 'Ingresá tu correo electrónico.'

    }

    if (

        correo.length > 255 ||

        !EMAIL_REGEX.test(correo)

    ) {

        return 'Ingresá un correo electrónico válido.'

    }

    return null

}


function validarConfirmacion(
    password,
    confirmacion
) {

    if (!confirmacion) {

        return 'Confirmá tu nueva contraseña.'

    }

    if (password !== confirmacion) {

        return 'Las contraseñas no coinciden.'

    }

    return null

}


function esResultadoIncierto(error) {

    return (

        [

            'NETWORK_ERROR',

            'TIMEOUT',

            'INVALID_RESPONSE',

            'SERVICE_ERROR',

        ].includes(error?.code)

    )

}


// ======================================================
// COMPONENTE PRINCIPAL
// ======================================================

function ResetPasswordPage() {

    const [searchParams, setSearchParams] =
        useSearchParams()

    const token = searchParams.get('token')


    // ==================================================
    // ESTADO GENERAL
    // ==================================================

    const [estado, setEstado] = useState(

        token !== null

            ? ESTADOS.VALIDANDO

            : ESTADOS.SOLICITAR

    )

    const [tokenVisualizado, setTokenVisualizado] = useState(token)

    const [intentoValidacion, setIntentoValidacion] =
        useState(0)

    const [procesando, setProcesando] =
        useState(false)

    const [errorGeneral, setErrorGeneral] =
        useState('')

    const [errorValidacion, setErrorValidacion] =
        useState(null)
    const [resultadoIncierto, setResultadoIncierto] = useState(false)

    const esperaValidacion = useRetryCooldown()
    const esperaFormulario = useRetryCooldown()
    const iniciarEsperaValidacion = esperaValidacion.iniciarEspera


    // ==================================================
    // FORMULARIO DE RESTABLECIMIENTO
    // ==================================================

    const [password, setPassword] =
        useState('')

    const [confirmacion, setConfirmacion] =
        useState('')

    const [passwordTouched, setPasswordTouched] =
        useState(false)

    const [confirmacionTouched, setConfirmacionTouched] =
        useState(false)


    // ==================================================
    // FORMULARIO DE RECUPERACION
    // ==================================================

    const [email, setEmail] =
        useState('')

    const [emailTouched, setEmailTouched] =
        useState(false)

    const [vigenciaMinutos, setVigenciaMinutos] =
        useState(null)


    // ==================================================
    // REFERENCIAS
    // ==================================================

    const passwordRef = useRef(null)

    const confirmacionRef = useRef(null)

    const emailRef = useRef(null)

    const enviandoRef = useRef(false)

    const solicitudRef = useRef(null)

    const montadoRef = useRef(false)

    const contenedorRef = useRef(null)

    const omitirValidacionRef = useRef(false)
    const tokenActualRef = useRef(token)


    // ==================================================
    // CONTROL DEL CICLO DE VIDA
    // ==================================================

    useEffect(() => {

        montadoRef.current = true

        return () => {

            montadoRef.current = false

            solicitudRef.current?.abort()

        }

    }, [])

    // ======================================================
    // CANCELACION AL CAMBIAR EL ENLACE
// ======================================================

useLayoutEffect(() => {

    if (tokenActualRef.current === token) {

        return

    }

    tokenActualRef.current = token


    // Desvincular la operación anterior antes
    // de cancelar su espera.

    const solicitudAnterior = solicitudRef.current

    solicitudRef.current = null

    enviandoRef.current = false

    solicitudAnterior?.abort()


    const conservarEstado = omitirValidacionRef.current
    const frame = requestAnimationFrame(() => {

        setProcesando(false)
        setTokenVisualizado(token)
        if (!conservarEstado) {
            setEstado(token === null ? ESTADOS.SOLICITAR : ESTADOS.VALIDANDO)
        }

    })


    return () => cancelAnimationFrame(frame)

}, [token])


    // ==================================================
    // VALIDACION ANTICIPADA DEL ENLACE
    // ==================================================

    useEffect(() => {

        // Si eliminamos el token intencionalmente
        // después de una operación, conservamos
        // el estado correspondiente.

        if (token === null) {

            if (omitirValidacionRef.current) {

                omitirValidacionRef.current = false

                return

            }

            const frame = requestAnimationFrame(() => {

                setEstado(ESTADOS.SOLICITAR)

                setErrorGeneral('')
                setResultadoIncierto(false)

            })

            return () => cancelAnimationFrame(frame)

        }


        omitirValidacionRef.current = false

        const controller = new AbortController()

        let vigente = true


        async function verificarEnlace() {

            setEstado(ESTADOS.VALIDANDO)

            setErrorGeneral('')
            setResultadoIncierto(false)

            setErrorValidacion(null)

            setPassword('')

            setConfirmacion('')

            setPasswordTouched(false)

            setConfirmacionTouched(false)


            try {

                const resultado =

                    await validarEnlaceRecuperacion(

                        token,

                        {
                            signal: controller.signal,
                        }

                    )


                if (

                    !vigente || tokenActualRef.current !== token ||

                    controller.signal.aborted

                ) {

                    return

                }


                setEstado(

                    resultado.valido

                        ? ESTADOS.RESTABLECER

                        : ESTADOS.ENLACE_NO_DISPONIBLE

                )

            } catch (error) {

                if (

                    !vigente || tokenActualRef.current !== token ||

                    controller.signal.aborted ||

                    error.code === 'ABORTED'

                ) {

                    return

                }


                if (error.code === 'RATE_LIMIT') {
                    iniciarEsperaValidacion(error.retryAfter)
                }

                setErrorValidacion(error)

                setEstado(ESTADOS.ERROR_VALIDACION)

            }

        }


        const frame = requestAnimationFrame(() => {

            verificarEnlace()

        })


        return () => {

            vigente = false

            cancelAnimationFrame(frame)

            controller.abort()

        }

    }, [token, intentoValidacion, iniciarEsperaValidacion])


    // ==================================================
    // ACCESIBILIDAD AL CAMBIAR DE ESTADO
    // ==================================================

    // El foco se aplica al confirmar el cambio de vista, antes del
    // pintado. No queda un frame pendiente que pueda robar el foco
    // mientras el usuario escribe o corrige un campo.
    const estadoVisible = tokenVisualizado !== token
        ? ESTADOS.VALIDANDO
        : estado

    useLayoutEffect(() => {

        const titulo = contenedorRef.current
            ?.querySelector('#vg-auth-title')

        titulo?.focus({ preventScroll: true })

    }, [estado, estadoVisible])


    // ==================================================
    // ERRORES CONTEXTUALES
    // ==================================================

    const passwordError = passwordTouched

        ? validarPasswordNueva(password)

        : null


    const confirmacionError = confirmacionTouched

        ? validarConfirmacion(password, confirmacion)

        : null


    const emailError = emailTouched

        ? validarEmail(email)

        : null


function solicitudSigueVigente(
    controller,
    tokenOperacion
) {

    return (

        montadoRef.current &&

        solicitudRef.current === controller &&

        !controller.signal.aborted &&

        tokenActualRef.current === tokenOperacion

    )

}

    // ==================================================
    // FUNCIONES AUXILIARES
    // ==================================================

    function limpiarTokenUrl() {

        if (!searchParams.has('token')) {

            return

        }


        omitirValidacionRef.current = true
        setTokenVisualizado(null)


        const nuevosParametros =

            new URLSearchParams(searchParams)


        nuevosParametros.delete('token')


        setSearchParams(

            nuevosParametros,

            {
                replace: true,
            }

        )

    }


    function limpiarFormularioPassword() {

        setPassword('')

        setConfirmacion('')

        setPasswordTouched(false)

        setConfirmacionTouched(false)

    }


    function abrirSolicitudRecuperacion() {

        if (enviandoRef.current) {

            return

        }


        limpiarFormularioPassword()

        setEmail('')

        setEmailTouched(false)

        setErrorGeneral('')

        setErrorValidacion(null)

        setVigenciaMinutos(null)
        setResultadoIncierto(false)

        setEstado(ESTADOS.SOLICITAR)

        limpiarTokenUrl()

    }


    function reintentarValidacion() {
        if (esperaValidacion.bloqueado) return

        setErrorValidacion(null)

        setEstado(ESTADOS.VALIDANDO)

        setIntentoValidacion(

            anterior => anterior + 1

        )

    }


    // ==================================================
    // SOLICITAR NUEVO ENLACE
    // ==================================================

    async function manejarSolicitudRecuperacion(event) {

        event.preventDefault()


        if (enviandoRef.current || esperaFormulario.bloqueado || tokenActualRef.current !== token || estado !== ESTADOS.SOLICITAR) {

            return

        }


        setEmailTouched(true)

        setErrorGeneral('')


        const errorCorreo = validarEmail(email)


        if (errorCorreo) {

            emailRef.current?.focus()

            return

        }


        enviandoRef.current = true

        setProcesando(true)


         const tokenOperacion = token
        const controller = new AbortController()
        solicitudRef.current = controller


        try {

            const resultado =

                await solicitarRecuperacionPassword(

                    email,

                    {
                        signal: controller.signal,
                    }

                )


            if (!solicitudSigueVigente(controller, tokenOperacion)) {

                return

            }


            setVigenciaMinutos(

                resultado.vigenciaMinutos

            )


            setEmail('')

            setEmailTouched(false)

            setEstado(ESTADOS.SOLICITUD_ENVIADA)

            limpiarTokenUrl()

        } catch (error) {

            if (!solicitudSigueVigente(controller, tokenOperacion)) {

                return

            }


            if (error.code === 'RATE_LIMIT') {
                esperaFormulario.iniciarEspera(error.retryAfter)
            }
            setErrorGeneral(error.message)

        } finally {

            if (solicitudRef.current === controller) {

                solicitudRef.current = null

                enviandoRef.current = false


                if (montadoRef.current) {

                    setProcesando(false)

                }

            }

        }

    }


    // ==================================================
    // RESTABLECER CONTRASENA
    // ==================================================

    async function manejarRestablecimiento(event) {

        event.preventDefault()


        if (enviandoRef.current || resultadoIncierto || esperaFormulario.bloqueado || esperaValidacion.bloqueado || tokenActualRef.current !== token || estado !== ESTADOS.RESTABLECER) {

            return

        }


        setPasswordTouched(true)

        setConfirmacionTouched(true)

        setErrorGeneral('')


        if (!token) {

            setEstado(ESTADOS.ENLACE_NO_DISPONIBLE)

            return

        }


        const errorPassword =

            validarPasswordNueva(password)


        const errorConfirmacion =

            validarConfirmacion(

                password,

                confirmacion

            )


        if (errorPassword) {

            passwordRef.current?.focus()

            return

        }


        if (errorConfirmacion) {

            confirmacionRef.current?.focus()

            return

        }


        enviandoRef.current = true

        setProcesando(true)


        const tokenOperacion = token

const controller = new AbortController()

solicitudRef.current = controller


        try {

            await restablecerPassword(

                token,

                password,

                {
                    signal: controller.signal,
                }

            )


      if (!solicitudSigueVigente(controller, tokenOperacion)) {

    return

}


            limpiarFormularioPassword()

            setEstado(ESTADOS.PASSWORD_ACTUALIZADA)

            limpiarTokenUrl()

        } catch (error) {

          if (!solicitudSigueVigente(controller, tokenOperacion)) {

    return

}


            if (error.code === 'RATE_LIMIT') {
                esperaFormulario.iniciarEspera(error.retryAfter)
            }

            if (esResultadoIncierto(error)) {
                setResultadoIncierto(true)
                setErrorGeneral(MENSAJE_RESULTADO_INCIERTO)
                limpiarFormularioPassword()
                return
            }

            // El enlace podría haber expirado,
            // sido utilizado o invalidado después
            // de la validación anticipada.

            if (error.status === 400) {

                try {

                    const resultado =

                        await validarEnlaceRecuperacion(

                            token,

                            {
                                signal: controller.signal,
                            }

                        )


                    if (!solicitudSigueVigente(controller, tokenOperacion)) {

                        return

                    }


                    if (!resultado.valido) {

                        limpiarFormularioPassword()

                        setEstado(

                            ESTADOS.ENLACE_NO_DISPONIBLE

                        )

                        return

                    }

                } catch (errorVerificacion) {

                    if (!solicitudSigueVigente(controller, tokenOperacion)) {

                        return

                    }


                    if (errorVerificacion.code === 'RATE_LIMIT') {
                        esperaValidacion.iniciarEspera(errorVerificacion.retryAfter)
                    }

                    setErrorGeneral(

                        errorVerificacion.message

                    )

                    return

                }

            }


            setErrorGeneral(error.message)

        } finally {

            if (solicitudRef.current === controller) {

                solicitudRef.current = null

                enviandoRef.current = false


                if (montadoRef.current) {

                    setProcesando(false)

                }

            }

        }

    }


    // ==================================================
    // RENDERIZADO DE LOS ESTADOS
    // ==================================================

    function renderizarEstado() {

        switch (estadoVisible) {


            // ==========================================
            // A. VALIDANDO ENLACE
            // ==========================================

            case ESTADOS.VALIDANDO:

                return (

                    <AuthStatusCard

                        title="Validando enlace"

                        description="Estamos verificando tu enlace de recuperación."

                        loading

                    >

                        <p
                            className="vg-auth-support-text"
                            role="status"
                        >

                            Esta comprobación puede tardar unos segundos.

                        </p>

                    </AuthStatusCard>

                )


            // ==========================================
            // B. RESTABLECER CONTRASENA
            // ==========================================

            case ESTADOS.RESTABLECER:

                return (

                    <AuthStatusCard

                        title="Restablecer contraseña"

                        description="Creá una nueva contraseña para recuperar el acceso a tu cuenta."

                        icon="lock"

                    >

                        <form
                            className="vg-auth-form"
                            onSubmit={manejarRestablecimiento}
                            noValidate
                            aria-busy={procesando}
                        >

                            <div className="vg-auth-form__group">

                                <PasswordInput

                                    id="nueva-password"

                                    name="nuevaPassword"

                                    label="Nueva contraseña"

                                    value={password}

                                    placeholder="Ingresá tu nueva contraseña"

                                    inputRef={passwordRef}

                                    error={passwordError}

                                    required

                                    disabled={procesando || resultadoIncierto}

                                    onChange={event => {

                                        setPassword(event.target.value)

                                        setErrorGeneral('')

                                    }}

                                    onBlur={() => {

                                        setPasswordTouched(true)

                                    }}

                                />


                                <PasswordRequirements

                                    password={password}

                                />

                            </div>


                            <PasswordInput

                                id="confirmar-password"

                                name="confirmarPassword"

                                label="Confirmar contraseña"

                                value={confirmacion}

                                placeholder="Repetí tu nueva contraseña"

                                inputRef={confirmacionRef}

                                error={confirmacionError}

                                required

                                disabled={procesando || resultadoIncierto}

                                onChange={event => {

                                    setConfirmacion(event.target.value)

                                    setErrorGeneral('')

                                }}

                                onBlur={() => {

                                    setConfirmacionTouched(true)

                                }}

                            />


                            {confirmacion &&

                                !validarConfirmacion(

                                    password,

                                    confirmacion

                                ) && (

                                    <p
                                        className="vg-password-match"
                                        role="status"
                                    >

                                        Las contraseñas coinciden.

                                    </p>

                                )}


                            {errorGeneral && (

                                <AuthNotice

                                    tone={resultadoIncierto ? 'warning' : 'error'}

                                    title={resultadoIncierto ? 'No pudimos confirmar el resultado' : 'No se pudo restablecer la contraseña'}

                                >

                                    <p>{errorGeneral}</p>

                                </AuthNotice>

                            )}


                            <AuthButton

                                type="submit"

                                icon="arrowRight"

                                loading={procesando}

                                loadingText="Actualizando contraseña..."
                                disabled={resultadoIncierto || esperaFormulario.bloqueado || esperaValidacion.bloqueado}

                            >

                                {esperaFormulario.bloqueado || esperaValidacion.bloqueado
                                    ? `Reintentar en ${Math.max(esperaFormulario.segundosRestantes, esperaValidacion.segundosRestantes)} s`
                                    : 'Restablecer contraseña'}

                            </AuthButton>

                        </form>


                        <p className="vg-auth-support-text">

                            Tu nueva contraseña reemplazará la anterior.

                        </p>

                    </AuthStatusCard>

                )


            // ==========================================
            // C. ENLACE NO DISPONIBLE
            // ==========================================

            case ESTADOS.ENLACE_NO_DISPONIBLE:

                return (

                    <AuthStatusCard

                        title="Enlace no disponible"

                        description="Este enlace de recuperación ya no es válido. Puede haber expirado o haber sido utilizado."

                        icon="alertTriangle"

                        tone="warning"

                        actions={

                            <AuthButton

                                icon="arrowRight"

                                onClick={abrirSolicitudRecuperacion}

                            >

                                Solicitar un nuevo enlace

                            </AuthButton>

                        }

                    >

                        <AuthNotice

                            title="Recuperá el acceso a tu cuenta"

                        >

                            <p>

                                Podés solicitar otro enlace de recuperación utilizando tu correo electrónico.

                            </p>

                        </AuthNotice>

                    </AuthStatusCard>

                )


            // ==========================================
            // D. SOLICITAR RECUPERACION
            // ==========================================

            case ESTADOS.SOLICITAR:

                return (

                    <AuthStatusCard

                        title="Recuperar contraseña"

                        description="Ingresá el correo electrónico asociado a tu cuenta para recibir un enlace de recuperación."

                        icon="mail"

                    >

                        <form

                            className="vg-auth-form"

                            onSubmit={manejarSolicitudRecuperacion}

                            noValidate

                            aria-busy={procesando}

                        >

                            <FormInput

                                id="correo-recuperacion"

                                name="email"

                                label="Correo electrónico"

                                type="email"

                                icon="mail"

                                value={email}

                                inputRef={emailRef}

                                placeholder="nombre@ejemplo.com"

                                autoComplete="email"

                                inputMode="email"

                                error={emailError}

                                required

                                disabled={procesando}

                                onChange={event => {

                                    setEmail(event.target.value)

                                    setErrorGeneral('')

                                }}

                                onBlur={() => {

                                    setEmailTouched(true)

                                }}

                            />


                            {errorGeneral && (

                                <AuthNotice

                                    title="No se pudo enviar la solicitud"

                                    tone="error"

                                >

                                    <p>{errorGeneral}</p>

                                </AuthNotice>

                            )}


                            <AuthButton

                                type="submit"

                                icon="arrowRight"

                                loading={procesando}

                                loadingText="Enviando solicitud..."
                                disabled={esperaFormulario.bloqueado}

                            >

                                {esperaFormulario.bloqueado
                                    ? `Reintentar en ${esperaFormulario.segundosRestantes} s`
                                    : 'Enviar enlace de recuperación'}

                            </AuthButton>

                        </form>


                        <p className="vg-auth-support-text">

                            Utilizá el mismo correo con el que te registraste.

                        </p>

                    </AuthStatusCard>

                )


            // ==========================================
            // E. SOLICITUD ENVIADA
            // ==========================================

            case ESTADOS.SOLICITUD_ENVIADA:

                return (

                    <AuthStatusCard

                        title="¡Solicitud enviada!"

                        description={MENSAJE_RECUPERACION}

                        icon="mail"

                        tone="success"

                        actions={

                            <AuthButton

                                onClick={abrirSolicitudRecuperacion}

                            >

                                Entendido

                            </AuthButton>

                        }

                    >

                        <AuthNotice

                            title="Revisá tu correo electrónico"

                            icon="mail"

                        >

                            <p>

                                No olvides revisar la carpeta de correo no deseado.

                            </p>


                            <div className="vg-auth-expiration">

                                <span

                                    className="vg-auth-expiration__text"

                                >

                                    {vigenciaMinutos !== null

                                        ? `El enlace es válido durante ${vigenciaMinutos} ${vigenciaMinutos === 1 ? 'minuto' : 'minutos'} desde su emisión.`

                                        : 'El enlace tiene una vigencia limitada desde su emisión.'

                                    }

                                </span>

                            </div>

                        </AuthNotice>

                    </AuthStatusCard>

                )


            // ==========================================
            // F. CONTRASENA ACTUALIZADA
            // ==========================================

            case ESTADOS.PASSWORD_ACTUALIZADA:

                return (

                    <AuthStatusCard

                        title="¡Contraseña actualizada!"

                        description="Ya podés volver a iniciar sesión con tu nueva contraseña."

                        icon="check"

                        tone="success"

                    >

                        <AuthNotice

                            title="Volvé a la aplicación"

                            icon="smartphone"

                        >

                            <p>

                                Abrí Voluntariado Geolocalizado e iniciá sesión con tu nueva contraseña.

                            </p>

                        </AuthNotice>


                        <p className="vg-auth-support-text">

                            Ya podés cerrar esta ventana.

                        </p>

                    </AuthStatusCard>

                )


            // ==========================================
            // G. ERROR DE VALIDACION
            // ==========================================

            case ESTADOS.ERROR_VALIDACION:

                return (

                    <AuthStatusCard

                        title={

                            errorValidacion?.code === 'RATE_LIMIT'

                                ? 'Demasiadas solicitudes'

                                : 'No pudimos verificar el enlace'

                        }

                        description={

                            errorValidacion?.message ||

                            'Ocurrió un problema al verificar tu enlace de recuperación.'

                        }

                        icon={

                            errorValidacion?.code === 'RATE_LIMIT'

                                ? 'clock'

                                : 'wifiOff'

                        }

                        tone="error"

                        actions={

                            <AuthButton

                                icon="refresh"

                                onClick={reintentarValidacion}
                                disabled={esperaValidacion.bloqueado}

                            >

                                {esperaValidacion.bloqueado
                                    ? `Reintentar en ${esperaValidacion.segundosRestantes} s`
                                    : 'Reintentar'}

                            </AuthButton>

                        }

                    >

                        <p className="vg-auth-support-text">

                            Este problema no significa necesariamente que tu enlace haya expirado.

                        </p>

                    </AuthStatusCard>

                )


            default:

                return null

        }

    }


    // ==================================================
    // ESTRUCTURA GENERAL
    // ==================================================

    return (

        <AuthLayout>

            <div

                ref={contenedorRef}

                className="vg-auth-state-container"

            >

                <div

                    key={estado}

                    className="vg-auth-state"

                >

                    {renderizarEstado()}

                </div>

            </div>

        </AuthLayout>

    )

}


export default ResetPasswordPage