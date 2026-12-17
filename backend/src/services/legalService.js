const { createHash } = require('node:crypto');
const VERSION = '2026-12-17.1';
const errorLegal = (status, message) => Object.assign(new Error(message), { status });

function obtenerDocumentos(env = process.env) {
    if (env.LEGAL_ENFORCE !== 'true' && env.LEGAL_PUBLICAR !== 'true') {
        return { habilitado: false, obligatorio: false };
    }
    const responsable = env.LEGAL_RESPONSABLE?.trim();
    const domicilio = env.LEGAL_DOMICILIO?.trim();
    const correo = env.LEGAL_EMAIL?.trim();
    const smtp = env.LEGAL_PROVEEDOR_SMTP?.trim();
    if (!responsable || !domicilio || !correo || !smtp || env.LEGAL_SOLO_ADULTOS !== 'true') {
        throw errorLegal(503, 'La información legal aún no está configurada. Intentalo más tarde.');
    }
    const contacto = responsable + '. Domicilio: ' + domicilio + '. Contacto: ' + correo + '.';
    const terminos = [
        ['Responsables y finalidad', 'GeoVoluntario facilita el contacto entre personas voluntarias y organizaciones para actividades solidarias y donaciones de bienes. Responsables: ' + contacto],
        ['Quién puede registrarse', 'Las cuentas están destinadas a personas de 18 años o más. Las organizaciones deben actuar mediante una persona adulta autorizada. Los menores pueden participar a través de organizaciones y adultos responsables, sin crear una cuenta propia; cada actividad debe cumplir las autorizaciones y medidas de protección aplicables. No declares una identidad o representación falsa.'],
        ['Uso de la cuenta', 'Protegé tus credenciales y mantené tus datos actualizados. No publiques información falsa, contenido ilegal, discriminatorio o que vulnere derechos de terceros. No compartas datos de otras personas, especialmente de menores, sin autorización válida.'],
        ['Oportunidades y donaciones', 'La plataforma facilita la coordinación; no recibe ni procesa pagos ni bienes. La organización y la persona voluntaria deben acordar las condiciones, verificar la oportunidad y adoptar las medidas de seguridad necesarias. El uso de la plataforma no crea una relación laboral ni garantiza la ejecución de una actividad o la aceptación de una donación.'],
        ['Contenido y sitios externos', 'Conservás los derechos sobre tu contenido. Autorizás su almacenamiento, presentación y difusión según las opciones de visibilidad que utilices, para operar la plataforma. Los sitios externos y servicios vinculados tienen condiciones propias.'],
        ['Moderación y continuidad', 'Podemos limitar contenido o cuentas ante abuso, riesgo, incumplimientos o requerimientos legales, de forma proporcional. Podés consultar o solicitar revisión por los canales de contacto. El servicio puede interrumpirse por mantenimiento o causas técnicas; se respetan los derechos y responsabilidades previstos por la ley aplicable.'],
        ['Cambios y consultas', 'Las modificaciones sustanciales se informarán para una nueva aceptación cuando corresponda. Podés dejar de usar la plataforma y solicitar el cierre de tu cuenta. Se aplica la normativa argentina, sin limitar derechos irrenunciables. ' + contacto],
    ];
    const privacidad = [
        ['Responsables y contacto', contacto + ' La presente política explica el tratamiento de datos para el funcionamiento de GeoVoluntario, conforme a la Ley 25.326 de Protección de Datos Personales.'],
        ['Datos que tratamos', 'Datos de registro e identificación (nombre, apellido, email, teléfono cuando corresponda, datos de organización, CUIT y representación), credenciales protegidas mediante hash, sesiones, intereses, inscripciones, donaciones, comunicaciones, calificaciones, imágenes y otros contenidos aportados. También se procesan datos de ubicación y direcciones cuando utilizás esas funciones, datos técnicos de conexión y tokens de notificaciones cuando están habilitadas.'],
        ['Finalidad y carácter de los datos', 'Usamos estos datos para crear y proteger cuentas, gestionar organizaciones, oportunidades, inscripciones, donaciones, mostrar resultados según ubicación, facilitar la coordinación, enviar comunicaciones operativas y atender solicitudes. Los campos obligatorios son necesarios para la función indicada; si no los proporcionás, puede no ser posible crear una cuenta o usar esa función. Los permisos de ubicación, fotos y notificaciones se solicitan cuando corresponden y se pueden gestionar desde el dispositivo. Leer esta política no sustituye los permisos ni los consentimientos específicos que resulten necesarios.'],
        ['Datos visibles para terceros', 'Los perfiles institucionales publicados, oportunidades y datos de contacto configurados como públicos pueden ser consultados por visitantes. Los participantes y organizaciones involucrados en una actividad o donación pueden acceder a información necesaria para su coordinación, según el rol y la funcionalidad. No publiques domicilios, fotos o datos personales de menores ni de terceros sin autorización. Los enlaces públicos pueden ser indexados o compartidos fuera del servicio.'],
        ['Infraestructura y proveedores', 'DonWeb aloja la infraestructura y los datos operativos (base de datos, archivos, registros y respaldos). Geoapify procesa el texto de búsqueda de direcciones para geocodificación. OpenRouteService (HeiGIT) recibe coordenadas de origen y destino para calcular rutas. OpenStreetMap suministra mapas, y unpkg puede suministrar recursos del mapa móvil; al cargar esos recursos pueden recibir la dirección IP, datos técnicos y la región visualizada. Google Fonts suministra tipografías al portal web y puede recibir datos técnicos de la solicitud, como la IP. El sistema operativo y sus servicios de ubicación pueden intervenir en la localización según la configuración del dispositivo.'],
        ['Notificaciones y recuperación de cuenta', 'Expo Push y Firebase Cloud Messaging pueden procesar identificadores o tokens de dispositivos y el contenido de notificaciones operativas para su entrega. Para recuperar una contraseña, el proveedor de correo (' + smtp + ') procesa la dirección destinataria y el mensaje con el enlace de recuperación.'],
        ['Servicios y enlaces externos', 'Cuando elegís reproducir videos de YouTube o Vimeo, o abrir enlaces a sitios institucionales, redes sociales, WhatsApp o servicios de correo, esos terceros pueden tratar datos técnicos y aquellos que les proporciones. Se aplican sus propias políticas; GeoVoluntario no controla sus tratamientos independientes.'],
        ['Transferencias y finalidades', 'Algunos proveedores pueden procesar información fuera de Argentina. Las transferencias deben realizarse con las garantías exigibles por la normativa; los datos se comunican en la medida necesaria para las funciones solicitadas y obligaciones legales. No se ofrece la información para venta ni para publicidad de terceros como finalidad de GeoVoluntario.'],
        ['Conservación y seguridad', 'Los datos se conservan mientras sean necesarios para operar la cuenta y las actividades, gestionar reclamos, cumplir obligaciones y proteger la seguridad del servicio. Al solicitar su eliminación se evalúan las obligaciones de conservación y la eliminación de los datos y copias según los ciclos de respaldo. Aplicamos controles de acceso, autenticación y medidas de seguridad, sin prometer seguridad absoluta.'],
        ['Derechos y reclamos', 'Podés pedir acceso, rectificación, actualización o supresión de tus datos, y revocar consentimientos cuando corresponda, escribiendo a ' + correo + '. Podremos solicitar una verificación proporcional de identidad. El derecho de acceso puede ejercerse gratuitamente en los términos del artículo 14 de la Ley 25.326; la rectificación, actualización o supresión se atiende conforme al artículo 16. La Agencia de Acceso a la Información Pública (AAIP), www.argentina.gob.ar/aaip, recibe denuncias y reclamos sobre protección de datos personales.'],
        ['Menores y actualizaciones', 'No ofrecemos cuentas propias para menores de 18 años en esta versión. Solicitá asistencia si advertís datos de menores publicados indebidamente. Si cambiamos la política, informaremos la nueva versión y solicitaremos la aceptación o consentimiento que corresponda.'],
    ];
    function documento(titulo, secciones) {
        const version = VERSION + '-' + createHash('sha256').update(JSON.stringify([titulo,secciones])).digest('hex').slice(0,16);
        return { titulo, version, secciones: secciones.map(([titulo,texto]) => ({titulo,texto})) };
    }
    return { habilitado: true, obligatorio: env.LEGAL_ENFORCE === 'true',
        terminos: documento('Términos y condiciones de uso', terminos),
        privacidad: documento('Política de privacidad', privacidad) };
}

function validarAceptacion(datos, documentos) {
    if (!documentos.obligatorio) return false;
    if (!datos || datos.acepta_terminos !== true || datos.lee_privacidad !== true || datos.mayor_de_edad !== true)
        throw errorLegal(400, 'Leé y aceptá los términos, confirmá la lectura de privacidad y declarate mayor de edad.');
    if (datos.version_terminos !== documentos.terminos.version || datos.version_privacidad !== documentos.privacidad.version)
        throw errorLegal(409, 'Los documentos legales cambiaron. Volvé a cargarlos y revisalos.');
    return true;
}

async function guardarAceptacion(db, id, documentos) {
    await db.query(`INSERT INTO public.usuario_aceptacion_legal
        (id_usuario, version_terminos, version_privacidad, mayor_de_edad_declarado, documentos)
        VALUES ($1,$2,$3,true,$4::jsonb)
        ON CONFLICT (id_usuario, version_terminos, version_privacidad) DO NOTHING`,
        [id, documentos.terminos.version, documentos.privacidad.version,
            JSON.stringify({terminos: documentos.terminos, privacidad: documentos.privacidad})]);
}
async function tieneAceptacion(db, id, documentos) {
    if (!documentos.obligatorio) return true;
    const result = await db.query(`SELECT 1 FROM public.usuario_aceptacion_legal
        WHERE id_usuario=$1 AND version_terminos=$2 AND version_privacidad=$3`,
        [id, documentos.terminos.version, documentos.privacidad.version]);
    return result.rows.length > 0;
}
module.exports = { obtenerDocumentos, validarAceptacion, guardarAceptacion, tieneAceptacion };
