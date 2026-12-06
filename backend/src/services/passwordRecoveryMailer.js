const nodemailer = require('nodemailer');

const config =
    require('../config/passwordRecovery');


// ======================================================
// SERVICIO DE CORREOS DE RECUPERACION
// MEJORAS UI/UX - ACTIVIDAD 5.7
// ======================================================

let transporter = null;


// ======================================================
// CONFIGURACION SMTP
// ======================================================

function obtenerTransportador() {

    if (transporter) {

        return transporter;

    }


    const host = process.env.SMTP_HOST;

    const port = Number(process.env.SMTP_PORT);

    const user = process.env.SMTP_USER;

    const pass = process.env.SMTP_PASS;


    if (

        !host ||

        !Number.isInteger(port) ||

        port <= 0 ||

        port > 65535 ||

        !user ||

        !pass

    ) {

        throw new Error(
            'Configuracion SMTP incompleta'
        );

    }


    transporter = nodemailer.createTransport({

        host,

        port,

        secure: port === 465,

        requireTLS: port !== 465,

        auth: {

            user,

            pass,

        },

        connectionTimeout: 10000,

        greetingTimeout: 10000,

        socketTimeout: 15000,

    });


    return transporter;

}


// ======================================================
// CONSTRUIR ENLACE DE RECUPERACION
// ======================================================

function construirEnlace(token) {

    const webUrl = process.env.WEB_URL;


    if (!webUrl) {

        throw new Error(
            'WEB_URL no configurada'
        );

    }


    const url = new URL(

        `${webUrl.replace(/\/+$/, '')}/restablecer-contrasena`

    );


    if (
        !['http:', 'https:'].includes(url.protocol)
    ) {

        throw new Error(
            'Protocolo WEB_URL no permitido'
        );

    }


    if (

        process.env.NODE_ENV === 'production' &&

        url.protocol !== 'https:'

    ) {

        throw new Error(
            'WEB_URL debe utilizar HTTPS en produccion'
        );

    }


    url.searchParams.set(

        'token',

        token

    );


    return url.toString();

}


// ======================================================
// ESCAPAR ATRIBUTOS HTML
// ======================================================

function escaparHtml(valor) {

    return String(valor)

        .replace(/&/g, '&amp;')

        .replace(/</g, '&lt;')

        .replace(/>/g, '&gt;')

        .replace(/"/g, '&quot;')

        .replace(/'/g, '&#39;');

}


// ======================================================
// ENVIAR CORREO DE RECUPERACION
// ======================================================

async function enviarCorreoRecuperacion(
    envio
) {

    const enlace =
        construirEnlace(envio.token);

    const enlaceHtml =
        escaparHtml(enlace);


    const transportador =
        obtenerTransportador();


    const resultado = await transportador.sendMail({

        from: {

            name: 'Voluntariado Geolocalizado',

            address: process.env.SMTP_USER,

        },

        to: envio.email,

        subject:
            'Recuperá tu contraseña - Voluntariado Geolocalizado',

        text: [

            'Recuperación de contraseña',

            '',

            'Recibimos una solicitud para restablecer la contraseña de tu cuenta.',

            '',

            `El enlace será válido durante ${config.tokenMinutes} minutos desde su generación.`,

            enlace,

            '',

            'Si no solicitaste este cambio, podés ignorar este mensaje.',

            '',

            'Voluntariado Geolocalizado',

        ].join('\n'),

        html: `

            <div style="
                font-family: Arial, sans-serif;
                max-width: 560px;
                margin: 0 auto;
                padding: 24px;
                color: #111827;
            ">

                <div style="
                    text-align: center;
                    padding: 22px;
                    background: #E6F2EF;
                    border-radius: 14px;
                ">

                    <h2 style="
                        color: #164C40;
                        margin: 0;
                    ">
                        Voluntariado Geolocalizado
                    </h2>

                    <p style="
                        color: #1F6F5C;
                        font-size: 14px;
                    ">
                        Pequeñas acciones, grandes cambios.
                    </p>

                </div>

                <h2 style="color: #164C40;">
                    Recuperación de contraseña
                </h2>

                <p>
                    Recibimos una solicitud para restablecer
                    la contraseña de tu cuenta.
                </p>

                <p>
                    Para continuar, utilizá el siguiente botón:
                </p>

                <div style="
                    text-align: center;
                    margin: 28px 0;
                ">

                    <a href="${enlaceHtml}" style="
                        display: inline-block;
                        background: #1F6F5C;
                        color: #FFFFFF;
                        padding: 14px 22px;
                        border-radius: 10px;
                        text-decoration: none;
                        font-weight: bold;
                    ">
                        Restablecer contraseña
                    </a>

                </div>

                <div style="
                    background: #E6F2EF;
                    padding: 16px;
                    border-radius: 10px;
                    color: #164C40;
                ">
                    El enlace será válido durante
                    <strong>${config.tokenMinutes} minutos</strong>
                    desde su generación.
                </div>

                <p style="
                    color: #64748B;
                    font-size: 14px;
                    line-height: 21px;
                ">
                    Si no solicitaste este cambio,
                    podés ignorar este mensaje.
                    Tu contraseña permanecerá sin modificaciones.
                </p>

                <hr style="
                    border: 0;
                    border-top: 1px solid #DDE5E1;
                    margin: 24px 0;
                ">

                <p style="
                    text-align: center;
                    color: #64748B;
                    font-size: 12px;
                ">
                    Este es un mensaje automático. Por favor, no respondas a este correo electrónico.
                </p>

            </div>

        `,

    });


    if (

        !Array.isArray(resultado.accepted) ||

        resultado.accepted.length === 0

    ) {

        throw new Error(
            'El servidor SMTP no acepto el destinatario'
        );

    }


    return true;

}


module.exports = {

    construirEnlace,

    enviarCorreoRecuperacion,

};