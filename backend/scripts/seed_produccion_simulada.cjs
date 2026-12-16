'use strict';

const bcrypt = require('bcrypt');
const { randomUUID } = require('node:crypto');

const DAY = 24 * 60 * 60 * 1000;
const SIM_DOMAIN = 'simulacion.geovoluntario.com';

const ORGANIZACIONES = [
  {
    clave: 'puentes', email: `puentes.educativos@${SIM_DOMAIN}`,
    razon: 'Puentes Educativos del Litoral [SIMULACIÓN]', cuit: '30999999001',
    telefono: '+5493426001001', descripcion: 'Acompañamos trayectorias educativas y promovemos oportunidades de aprendizaje comunitario en Santa Fe.',
    slug: 'puentes-educativos-simulacion', plantilla: 'clasica',
    direccion: 'San Martín 2145', localidad: 'Santa Fe', provincia: 'Santa Fe', latitud: -31.638900, longitud: -60.697300,
    tipos: ['Educación', 'Asistencia social'],
    mision: 'Fortalecer la inclusión educativa mediante tutorías, alfabetización digital y acompañamiento cercano.',
    impacto: 'Más espacios de aprendizaje y acompañamiento para niñas, niños, jóvenes y personas adultas.'
  },
  {
    clave: 'red', email: `red.comunitaria@${SIM_DOMAIN}`,
    razon: 'Red Comunitaria Santa Fe [SIMULACIÓN]', cuit: '30999999002',
    telefono: '+5493426001002', descripcion: 'Articulamos campañas solidarias, asistencia barrial y distribución responsable de donaciones.',
    slug: 'red-comunitaria-simulacion', plantilla: 'comunidad',
    direccion: 'General Paz 4630', localidad: 'Santa Fe', provincia: 'Santa Fe', latitud: -31.624800, longitud: -60.683100,
    tipos: ['Asistencia social', 'Alimentos y donaciones', 'Eventos solidarios'],
    mision: 'Conectar recursos comunitarios con familias que atraviesan situaciones de vulnerabilidad.',
    impacto: 'Campañas coordinadas y redes vecinales activas durante todo el año.'
  },
  {
    clave: 'eco', email: `ecoaccion.rio@${SIM_DOMAIN}`,
    razon: 'EcoAcción del Río [SIMULACIÓN]', cuit: '30999999003',
    telefono: '+5493426001003', descripcion: 'Impulsamos jornadas de limpieza, reciclaje y educación ambiental en espacios costeros.',
    slug: 'ecoaccion-del-rio-simulacion', plantilla: 'comunidad',
    direccion: 'Costanera Este 120', localidad: 'Santa Fe', provincia: 'Santa Fe', latitud: -31.637200, longitud: -60.668600,
    tipos: ['Medio ambiente', 'Eventos solidarios'],
    mision: 'Cuidar el ambiente mediante acciones participativas y educación para hábitos sostenibles.',
    impacto: 'Voluntariado ambiental abierto a escuelas, familias y organizaciones de la región.'
  },
  {
    clave: 'huellas', email: `huellas.solidarias@${SIM_DOMAIN}`,
    razon: 'Huellas Solidarias [SIMULACIÓN]', cuit: '30999999004',
    telefono: '+5493426001004', descripcion: 'Brindamos apoyo comunitario para el cuidado responsable y la socialización de animales rescatados.',
    slug: 'huellas-solidarias-simulacion', plantilla: 'clasica',
    direccion: '25 de Mayo 1840', localidad: 'Santo Tomé', provincia: 'Santa Fe', latitud: -31.662000, longitud: -60.765500,
    tipos: ['Animales', 'Alimentos y donaciones'],
    mision: 'Mejorar el bienestar de animales rescatados y promover la tenencia responsable.',
    impacto: 'Red de hogares de tránsito, paseos solidarios y campañas de recolección de insumos.'
  },
  {
    clave: 'salud', email: `salud.cerca@${SIM_DOMAIN}`,
    razon: 'Salud Cerca [SIMULACIÓN]', cuit: '30999999005',
    telefono: '+5493426001005', descripcion: 'Organizamos actividades de promoción de la salud y acompañamiento a personas mayores.',
    slug: 'salud-cerca-simulacion', plantilla: 'clasica',
    direccion: 'Av. Freyre 2850', localidad: 'Santa Fe', provincia: 'Santa Fe', latitud: -31.647600, longitud: -60.718300,
    tipos: ['Salud', 'Asistencia social'],
    mision: 'Acercar información confiable, prevención y acompañamiento humano a la comunidad.',
    impacto: 'Jornadas barriales de prevención y redes de acompañamiento para personas mayores.'
  }
];

const VOLUNTARIOS = [
  ['voluntario01', 'Lucía', 'Fernández', '+5493426102001', 'Estudiante interesada en educación y acompañamiento comunitario.', ['Educación', 'Asistencia social'], -31.640200, -60.704100],
  ['voluntario02', 'Mateo', 'Gómez', '+5493426102002', 'Participa en campañas ambientales y actividades al aire libre.', ['Medio ambiente', 'Eventos solidarios'], -31.632100, -60.689400],
  ['voluntario03', 'Sofía', 'Martínez', '+5493426102003', 'Colabora en colectas y clasificación de donaciones.', ['Alimentos y donaciones', 'Asistencia social'], -31.651100, -60.710900],
  ['voluntario04', 'Tomás', 'López', '+5493426102004', 'Tiene experiencia en cuidado y paseo de animales.', ['Animales', 'Eventos solidarios'], -31.662400, -60.760300],
  ['voluntario05', 'Valentina', 'Rodríguez', '+5493426102005', 'Estudiante del área de salud con vocación comunitaria.', ['Salud', 'Asistencia social'], -31.645000, -60.721000],
  ['voluntario06', 'Joaquín', 'Pérez', '+5493426102006', 'Ayuda en apoyo escolar y alfabetización digital.', ['Educación', 'Eventos solidarios'], -31.629300, -60.696700],
  ['voluntario07', 'Camila', 'Sánchez', '+5493426102007', 'Interesada en reciclaje, huertas y cuidado de espacios públicos.', ['Medio ambiente', 'Alimentos y donaciones'], -31.637800, -60.675900],
  ['voluntario08', 'Benjamín', 'Romero', '+5493426102008', 'Colabora en campañas de alimentos y logística solidaria.', ['Alimentos y donaciones', 'Eventos solidarios'], -31.656500, -60.711300],
  ['voluntario09', 'Martina', 'Díaz', '+5493426102009', 'Disfruta acompañar a personas mayores y promover hábitos saludables.', ['Salud', 'Asistencia social'], -31.648200, -60.700500],
  ['voluntario10', 'Franco', 'Alvarez', '+5493426102010', 'Voluntario en refugios y jornadas comunitarias.', ['Animales', 'Medio ambiente'], -31.659200, -60.747000]
].map(([clave, nombre, apellido, telefono, biografia, tipos, latitud, longitud]) => ({
  clave, email: `${clave}@${SIM_DOMAIN}`, nombre, apellido, telefono, biografia, tipos, latitud, longitud
}));

const OPORTUNIDADES = [
  ['apoyo-escolar', 'puentes', 'Educación', 'Apoyo escolar en el barrio', 'Acompañamiento en lectura, matemática y organización del estudio para estudiantes de nivel primario.', 'Paciencia, compromiso y disponibilidad durante toda la jornada.', 12, 3, 3, 'MEDIA', 'PUBLICADA'],
  ['alfabetizacion-digital', 'puentes', 'Educación', 'Taller de alfabetización digital', 'Taller introductorio sobre uso seguro del teléfono, trámites y comunicación digital para personas adultas.', 'Conocimientos básicos de herramientas digitales.', 8, 8, 2, 'BAJA', 'PUBLICADA'],
  ['clasificar-alimentos', 'red', 'Alimentos y donaciones', 'Clasificación de alimentos para merenderos', 'Recepción, control y armado de módulos de alimentos no perecederos destinados a merenderos barriales.', 'Ropa cómoda y puntualidad.', 15, 2, 1, 'ALTA', 'PUBLICADA'],
  ['colecta-solidaria', 'red', 'Eventos solidarios', 'Colecta solidaria de verano', 'Jornada abierta de recepción y organización de ropa, útiles escolares y elementos de higiene.', 'Buen trato con el público.', null, 11, 1, 'MEDIA', 'PUBLICADA'],
  ['limpieza-costanera', 'eco', 'Medio ambiente', 'Limpieza comunitaria de la costanera', 'Recorrido en equipos para recolectar y separar residuos en un sector de la costanera santafesina.', 'Llevar gorra y botella reutilizable.', 25, 4, 1, 'ALTA', 'PUBLICADA'],
  ['taller-reciclaje', 'eco', 'Medio ambiente', 'Taller barrial de separación de residuos', 'Actividad práctica para enseñar separación en origen y reutilización de materiales cotidianos.', 'No requiere experiencia previa.', 20, 13, 2, 'BAJA', 'PUBLICADA'],
  ['paseos-refugio', 'huellas', 'Animales', 'Paseos y socialización de perros rescatados', 'Turno acompañado para paseo, juego y socialización de perros alojados temporalmente.', 'Ser mayor de edad y seguir las indicaciones del refugio.', 10, 5, 1, 'MEDIA', 'PUBLICADA'],
  ['insumos-refugio', 'huellas', 'Alimentos y donaciones', 'Organización de insumos del refugio', 'Clasificación de alimento balanceado, mantas y elementos de limpieza recibidos durante la campaña.', 'Disponibilidad para tareas de organización.', 10, 9, 1, 'MEDIA', 'PUBLICADA'],
  ['promocion-salud', 'salud', 'Salud', 'Jornada de promoción de hábitos saludables', 'Puesto comunitario con material informativo, orientación y actividades de prevención.', 'Preferentemente estudiantes o personas con interés en salud.', 14, 6, 1, 'ALTA', 'PUBLICADA'],
  ['acompanar-mayores', 'salud', 'Asistencia social', 'Acompañamiento recreativo a personas mayores', 'Tarde de conversación, lectura, juegos de mesa y actividades recreativas en un centro barrial.', 'Escucha respetuosa y trato cordial.', 10, 15, 1, 'MEDIA', 'PUBLICADA'],
  ['jornada-historica', 'puentes', 'Educación', 'Jornada histórica de apoyo educativo', 'Actividad finalizada incluida para probar cierres, asistencia y calificaciones.', 'Actividad histórica de simulación.', 10, -20, 1, 'BAJA', 'FINALIZADA'],
  ['campana-finalizada', 'red', 'Alimentos y donaciones', 'Campaña finalizada de alimentos', 'Campaña histórica incluida para probar donaciones, asistencia y reputación.', 'Actividad histórica de simulación.', 12, -12, 1, 'MEDIA', 'FINALIZADA']
].map(([clave, organizacion, tipo, titulo, descripcion, requisitos, cupo, inicioDias, duracionDias, urgencia, estado]) => ({
  clave, organizacion, tipo, titulo, descripcion, requisitos, cupo, inicioDias, duracionDias, urgencia, estado
}));

const INSCRIPCIONES = [
  ['apoyo-escolar', 'voluntario01', 'ACEPTADA'], ['apoyo-escolar', 'voluntario06', 'PENDIENTE'],
  ['alfabetizacion-digital', 'voluntario01', 'PENDIENTE'], ['alfabetizacion-digital', 'voluntario06', 'ACEPTADA'],
  ['clasificar-alimentos', 'voluntario03', 'ACEPTADA'], ['clasificar-alimentos', 'voluntario08', 'PENDIENTE'],
  ['colecta-solidaria', 'voluntario03', 'PENDIENTE'], ['colecta-solidaria', 'voluntario08', 'ACEPTADA'],
  ['limpieza-costanera', 'voluntario02', 'ACEPTADA'], ['limpieza-costanera', 'voluntario07', 'PENDIENTE'],
  ['taller-reciclaje', 'voluntario02', 'RECHAZADA'], ['taller-reciclaje', 'voluntario10', 'ACEPTADA'],
  ['paseos-refugio', 'voluntario04', 'ACEPTADA'], ['paseos-refugio', 'voluntario10', 'PENDIENTE'],
  ['insumos-refugio', 'voluntario04', 'CANCELADA'], ['insumos-refugio', 'voluntario08', 'ACEPTADA'],
  ['promocion-salud', 'voluntario05', 'ACEPTADA'], ['promocion-salud', 'voluntario09', 'PENDIENTE'],
  ['acompanar-mayores', 'voluntario05', 'PENDIENTE'], ['acompanar-mayores', 'voluntario09', 'ACEPTADA'],
  ['jornada-historica', 'voluntario01', 'COMPLETADA'], ['jornada-historica', 'voluntario06', 'AUSENTE'],
  ['campana-finalizada', 'voluntario03', 'COMPLETADA'], ['campana-finalizada', 'voluntario08', 'COMPLETADA']
].map(([oportunidad, voluntario, estado]) => ({ oportunidad, voluntario, estado }));

const DONACIONES = [
  ['voluntario03', 'red', 'Alimentos', '12 paquetes de fideos y arroz', 12, 'paquetes', 'Nuevo', 'PENDIENTE'],
  ['voluntario08', 'red', 'Ropa', 'Ropa de abrigo para personas adultas', 18, 'prendas', 'Muy buen estado', 'ACEPTADA'],
  ['voluntario01', 'puentes', 'Insumos', 'Cuadernos y útiles escolares', 20, 'unidades', 'Nuevo', 'RECIBIDA'],
  ['voluntario06', 'puentes', 'Muebles', 'Escritorio pequeño para espacio educativo', 1, 'unidad', 'Buen estado', 'PENDIENTE'],
  ['voluntario04', 'huellas', 'Insumos', 'Mantas lavables para animales', 8, 'unidades', 'Buen estado', 'ACEPTADA'],
  ['voluntario10', 'huellas', 'Alimentos', 'Bolsas de alimento balanceado', 3, 'bolsas', 'Nuevo', 'RECIBIDA'],
  ['voluntario02', 'eco', 'Insumos', 'Guantes reutilizables para jornadas', 15, 'pares', 'Nuevo', 'RECHAZADA'],
  ['voluntario07', 'eco', 'Muebles', 'Estantería para punto verde', 1, 'unidad', 'Buen estado', 'PENDIENTE'],
  ['voluntario05', 'salud', 'Insumos', 'Alcohol, gasas y elementos de higiene', 10, 'kits', 'Nuevo', 'ACEPTADA'],
  ['voluntario09', 'salud', 'Ropa', 'Abrigos clasificados por talle', 14, 'prendas', 'Muy buen estado', 'RECHAZADA']
].map(([voluntario, organizacion, categoria, descripcion, cantidad, unidad, condicion, estado]) => ({
  voluntario, organizacion, categoria, descripcion, cantidad, unidad, condicion, estado
}));

function validarConfiguracion() {
  const simPassword = process.env.SIM_PASSWORD;
  const adminPassword = process.env.ADMIN_PASSWORD;
  const adminEmails = (process.env.ADMIN_EMAILS || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean);
  if (!simPassword || simPassword.length < 6) throw new Error('SIM_PASSWORD debe tener al menos 6 caracteres');
  if (!adminPassword || adminPassword.length < 6) throw new Error('ADMIN_PASSWORD debe tener al menos 6 caracteres');
  if (adminEmails.length !== 2 || adminEmails.some(x => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x))) {
    throw new Error('ADMIN_EMAILS debe contener exactamente dos correos válidos separados por coma');
  }
  if (new Set(adminEmails).size !== 2) throw new Error('Los correos administrativos deben ser diferentes');
  return { simPassword, adminPassword, adminEmails, dryRun: process.env.SEED_DRY_RUN === 'true' };
}

const indexar = (rows, campo = 'nombre') => new Map(rows.map(row => [row[campo], row]));
const fecha = (base, dias, horas = 10) => new Date(base.getTime() + dias * DAY + horas * 60 * 60 * 1000);

async function crearPerfilPublico(client, organizacion, idOrganizacion, idPlantilla) {
  const { rows: [perfil] } = await client.query(`
    INSERT INTO perfil_publico_organizacion (
      id_organizacion, id_plantilla, slug, nombre_visible, descripcion_publica,
      email_contacto_publico, telefono_contacto_publico, horario_atencion,
      estado_publicacion, publicado_en
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'PUBLICADO',now())
    RETURNING id_perfil_publico
  `, [
    idOrganizacion, idPlantilla, organizacion.slug, organizacion.razon,
    organizacion.descripcion, organizacion.email, organizacion.telefono,
    { texto: 'Lunes a viernes de 9:00 a 17:00' }
  ]);

  const secciones = [
    ['SOBRE_NOSOTROS', 'Sobre nosotros', { texto: organizacion.descripcion }, 0],
    ['MISION', 'Nuestra misión', { texto: organizacion.mision }, 1],
    ['IMPACTO', 'Nuestro impacto', { texto: organizacion.impacto }, 2]
  ];
  for (const [tipo, titulo, contenido, orden] of secciones) {
    await client.query(`INSERT INTO seccion_perfil_organizacion
      (id_perfil_publico,tipo_seccion,titulo,contenido,orden,visible)
      VALUES($1,$2,$3,$4,$5,true)`, [perfil.id_perfil_publico, tipo, titulo, contenido, orden]);
  }
  await client.query(`INSERT INTO perfil_publico_borrador(id_perfil_publico,revision,documento)
    VALUES($1,1,documento_perfil_legacy($1,false))`, [perfil.id_perfil_publico]);
  await client.query(`INSERT INTO perfil_publico_version
    (id_perfil_publico,revision,revision_borrador,documento,publicado_en,origen)
    VALUES($1,1,1,documento_perfil_legacy($1,true),now(),'LEGADO_RECONSTRUIDO')`, [perfil.id_perfil_publico]);
  await client.query(`UPDATE perfil_publico_organizacion SET revision_publicada=1
    WHERE id_perfil_publico=$1`, [perfil.id_perfil_publico]);
}

async function sembrar(client, configuracion) {
  const ahora = new Date();
  await client.query('SELECT pg_advisory_xact_lock($1)', [20261216]);

  const { rows: existentes } = await client.query(`SELECT email FROM usuario
    WHERE email LIKE $1`, [`%@${SIM_DOMAIN}`]);
  if (existentes.length) throw new Error(`Ya existen ${existentes.length} cuentas de simulación. Ejecutá primero el script de limpieza.`);

  const hashSimulacion = await bcrypt.hash(configuracion.simPassword, 10);
  const hashAdmin = await bcrypt.hash(configuracion.adminPassword, 10);

  for (const email of configuracion.adminEmails) {
    const { rows: [existente] } = await client.query('SELECT rol FROM usuario WHERE lower(email)=lower($1)', [email]);
    if (existente && existente.rol !== 'ADMIN') throw new Error(`El correo ${email} ya pertenece a una cuenta no administrativa`);
    if (!existente) {
      await client.query(`INSERT INTO usuario(email,password_hash,rol,estado_cuenta)
        VALUES($1,$2,'ADMIN','ACTIVA')`, [email, hashAdmin]);
    }
  }

  const { rows: tiposRows } = await client.query('SELECT id_tipo_actividad,nombre FROM tipo_actividad');
  const tipos = indexar(tiposRows);
  const requeridos = new Set([...ORGANIZACIONES.flatMap(x => x.tipos), ...VOLUNTARIOS.flatMap(x => x.tipos), ...OPORTUNIDADES.map(x => x.tipo)]);
  for (const nombre of requeridos) if (!tipos.has(nombre)) throw new Error(`Falta el tipo de actividad: ${nombre}`);
  const { rows: categoriasRows } = await client.query('SELECT id_categoria_donacion,nombre FROM categoria_donacion');
  const categorias = indexar(categoriasRows);
  for (const nombre of new Set(DONACIONES.map(x => x.categoria))) if (!categorias.has(nombre)) throw new Error(`Falta la categoría de donación: ${nombre}`);
  const { rows: plantillasRows } = await client.query(`SELECT id_plantilla,codigo FROM plantilla_perfil
    WHERE activo=true AND codigo=ANY($1::text[])`, [['clasica', 'comunidad']]);
  const plantillas = indexar(plantillasRows, 'codigo');
  if (plantillas.size !== 2) throw new Error('No están activas las plantillas Clásica y Comunidad');

  const organizaciones = new Map();
  for (const item of ORGANIZACIONES) {
    const { rows: [usuario] } = await client.query(`INSERT INTO usuario(email,password_hash,rol,estado_cuenta)
      VALUES($1,$2,'ORGANIZACION','ACTIVA') RETURNING id_usuario`, [item.email, hashSimulacion]);
    const { rows: [ubicacion] } = await client.query(`INSERT INTO ubicacion
      (latitud,longitud,direccion,localidad,provincia,es_aproximada)
      VALUES($1,$2,$3,$4,$5,false) RETURNING id_ubicacion`,
    [item.latitud, item.longitud, `${item.direccion} [SIMULACIÓN]`, item.localidad, item.provincia]);
    const { rows: [organizacion] } = await client.query(`INSERT INTO organizacion
      (id_usuario,razon_social,cuit,telefono,descripcion,id_ubicacion,estado_verificacion,contacto_institucional_visible)
      VALUES($1,$2,$3,$4,$5,$6,'VERIFICADA',true) RETURNING id_organizacion`,
    [usuario.id_usuario, item.razon, item.cuit, item.telefono, item.descripcion, ubicacion.id_ubicacion]);
    for (const nombre of item.tipos) await client.query(`INSERT INTO organizacion_tipo_actividad
      (id_organizacion,id_tipo_actividad) VALUES($1,$2)`, [organizacion.id_organizacion, tipos.get(nombre).id_tipo_actividad]);
    await crearPerfilPublico(client, item, organizacion.id_organizacion, plantillas.get(item.plantilla).id_plantilla);
    organizaciones.set(item.clave, { ...item, ...organizacion, id_usuario: usuario.id_usuario, id_ubicacion: ubicacion.id_ubicacion });
  }

  const voluntarios = new Map();
  for (const item of VOLUNTARIOS) {
    const { rows: [usuario] } = await client.query(`INSERT INTO usuario(email,password_hash,rol,estado_cuenta)
      VALUES($1,$2,'VOLUNTARIO','ACTIVA') RETURNING id_usuario`, [item.email, hashSimulacion]);
    const { rows: [ubicacion] } = await client.query(`INSERT INTO ubicacion
      (latitud,longitud,localidad,provincia,es_aproximada)
      VALUES($1,$2,'Santa Fe','Santa Fe',true) RETURNING id_ubicacion`, [item.latitud, item.longitud]);
    await client.query(`INSERT INTO perfil_voluntario
      (id_usuario,nombre,apellido,telefono,biografia,consentimiento_ubicacion,id_ubicacion)
      VALUES($1,$2,$3,$4,$5,true,$6)`,
    [usuario.id_usuario, item.nombre, item.apellido, item.telefono, item.biografia, ubicacion.id_ubicacion]);
    for (const nombre of item.tipos) await client.query(`INSERT INTO voluntario_tipo_actividad
      (id_voluntario,id_tipo_actividad) VALUES($1,$2)`, [usuario.id_usuario, tipos.get(nombre).id_tipo_actividad]);
    voluntarios.set(item.clave, { ...item, id_usuario: usuario.id_usuario, id_ubicacion: ubicacion.id_ubicacion });
  }

  const oportunidades = new Map();
  for (const item of OPORTUNIDADES) {
    const org = organizaciones.get(item.organizacion);
    const inicio = fecha(ahora, item.inicioDias);
    const fin = new Date(inicio.getTime() + item.duracionDias * DAY);
    const finalizada = item.estado === 'FINALIZADA';
    const { rows: [oportunidad] } = await client.query(`INSERT INTO oportunidad
      (id_organizacion,id_tipo_actividad,id_ubicacion,titulo,descripcion,requisitos,cupo_total,
       fecha_inicio,fecha_fin,urgencia,estado,tipo_ubicacion,radio_km,finalizado_en)
      VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'EXACTA',NULL,$12)
      RETURNING id_oportunidad`, [
      org.id_organizacion, tipos.get(item.tipo).id_tipo_actividad, org.id_ubicacion,
      `${item.titulo} [SIMULACIÓN]`, item.descripcion, item.requisitos, item.cupo,
      inicio, fin, item.urgencia, item.estado, finalizada ? fin : null
    ]);
    oportunidades.set(item.clave, { ...item, ...oportunidad });
  }

  const inscripciones = [];
  for (const item of INSCRIPCIONES) {
    const respondida = item.estado === 'PENDIENTE' ? null : ahora;
    const { rows: [inscripcion] } = await client.query(`INSERT INTO inscripcion
      (id_oportunidad,id_voluntario,estado,respondida_en)
      VALUES($1,$2,$3,$4) RETURNING id_inscripcion`, [
      oportunidades.get(item.oportunidad).id_oportunidad,
      voluntarios.get(item.voluntario).id_usuario, item.estado, respondida
    ]);
    inscripciones.push({ ...item, ...inscripcion });
  }

  const completadas = inscripciones.filter(x => x.estado === 'COMPLETADA');
  const comentarios = [
    ['VOLUNTARIO', 5, 'La actividad estuvo bien organizada y la coordinación fue clara.'],
    ['ORGANIZACION', 5, 'Participación responsable, puntual y comprometida.'],
    ['VOLUNTARIO', 4, 'Buena experiencia y objetivos claros durante toda la jornada.'],
    ['ORGANIZACION', 4, 'Muy buena colaboración y disposición para el trabajo en equipo.']
  ];
  for (let i = 0; i < completadas.length; i++) {
    for (const [autor, puntuacion, comentario] of comentarios.slice((i % 2) * 2, (i % 2) * 2 + 2)) {
      await client.query(`INSERT INTO calificacion(id_inscripcion,autor_rol,puntuacion,comentario)
        VALUES($1,$2,$3,$4)`, [completadas[i].id_inscripcion, autor, puntuacion, comentario]);
    }
  }

  for (const item of DONACIONES) {
    const voluntario = voluntarios.get(item.voluntario);
    const org = organizaciones.get(item.organizacion);
    const coordinada = ['ACEPTADA', 'RECIBIDA'].includes(item.estado);
    const detalle = coordinada ? `Entrega coordinada en la sede de ${org.razon.replace(' [SIMULACIÓN]', '')}, de 10:00 a 16:00.` : null;
    const telefono = coordinada ? org.telefono : null;
    const { rows: [donacion] } = await client.query(`INSERT INTO donacion
      (id_voluntario,id_organizacion,id_categoria_donacion,id_ubicacion,descripcion,cantidad,unidad,
       condicion_bien,disponible_desde,estado,idempotency_key,detalle_coordinacion,telefono_contacto)
      VALUES($1,$2,$3,$4,$5,$6,$7,$8,current_date,$9,$10,$11,$12) RETURNING id_donacion`, [
      voluntario.id_usuario, org.id_organizacion, categorias.get(item.categoria).id_categoria_donacion,
      voluntario.id_ubicacion, `${item.descripcion} [SIMULACIÓN]`, item.cantidad, item.unidad,
      item.condicion, item.estado, randomUUID(), detalle, telefono
    ]);
    await client.query(`INSERT INTO historial_estado_donacion
      (id_donacion,cambiado_por,estado,observacion,cambiado_en)
      VALUES($1,$2,'PENDIENTE','Donación simulada registrada por el voluntario',now()-interval '2 days')`,
    [donacion.id_donacion, voluntario.id_usuario]);
    if (item.estado !== 'PENDIENTE') {
      if (item.estado === 'RECIBIDA') {
        await client.query(`INSERT INTO historial_estado_donacion
          (id_donacion,cambiado_por,estado,observacion,cambiado_en)
          VALUES($1,$2,'ACEPTADA','Entrega coordinada con el voluntario',now()-interval '1 day')`,
        [donacion.id_donacion, org.id_usuario]);
      }
      await client.query(`INSERT INTO historial_estado_donacion
        (id_donacion,cambiado_por,estado,observacion)
        VALUES($1,$2,$3,$4)`, [
        donacion.id_donacion, org.id_usuario, item.estado,
        item.estado === 'RECHAZADA' ? 'La organización no requiere este elemento actualmente' :
          item.estado === 'RECIBIDA' ? 'Donación recibida correctamente' : 'Donación aceptada y coordinada'
      ]);
    }
  }

  return {
    administradores: configuracion.adminEmails.length,
    organizaciones: organizaciones.size,
    voluntarios: voluntarios.size,
    oportunidades: oportunidades.size,
    inscripciones: inscripciones.length,
    calificaciones: completadas.length * 2,
    donaciones: DONACIONES.length
  };
}

async function main() {
  const configuracion = validarConfiguracion();
  require('dotenv').config({ quiet: true });
  const pool = require('../src/config/db');
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const resumen = await sembrar(client, configuracion);
    if (configuracion.dryRun) {
      await client.query('ROLLBACK');
      console.log('Simulación validada; se revirtieron todos los cambios (SEED_DRY_RUN=true).');
    } else {
      await client.query('COMMIT');
      console.log('Carga simulada confirmada.');
    }
    console.table(resumen);
  } catch (error) {
    try { await client.query('ROLLBACK'); } catch {}
    console.error('No se pudo cargar la simulación:', error.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

if (require.main === module) main();

module.exports = {
  SIM_DOMAIN, ORGANIZACIONES, VOLUNTARIOS, OPORTUNIDADES,
  INSCRIPCIONES, DONACIONES, validarConfiguracion, sembrar
};
