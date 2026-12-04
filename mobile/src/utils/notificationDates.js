// ======================================================
// UTILIDADES DE FECHAS PARA NOTIFICACIONES
// MEJORAS UI/UX - ACTIVIDAD 2.13
// ======================================================

const MINUTO_MS = 60 * 1000;

const HORA_MS = 60 * MINUTO_MS;


// ======================================================
// VALIDAR FECHA
// ======================================================

const obtenerFechaValida = valor => {

  if (!valor) {

    return null;

  }

  const fecha = new Date(valor);

  return Number.isNaN(fecha.getTime())

    ? null

    : fecha;

};


// ======================================================
// COMPARAR DÍAS CALENDARIO
// ======================================================

const mismoDia = (fechaA, fechaB) => (

  fechaA.getFullYear() === fechaB.getFullYear() &&

  fechaA.getMonth() === fechaB.getMonth() &&

  fechaA.getDate() === fechaB.getDate()

);


// ======================================================
// FORMATEAR HORA
// ======================================================

const formatearHora = fecha => (

  fecha.toLocaleTimeString('es-AR', {

    hour: '2-digit',

    minute: '2-digit',

    hour12: false,

  })

);


// ======================================================
// FORMATEAR FECHA RELATIVA
// ======================================================

export const formatNotificationDate = (

  valor,

  ahora = new Date()

) => {

  const fecha = obtenerFechaValida(valor);


  if (!fecha) {

    return 'Fecha no disponible';

  }


  const diferencia =

    ahora.getTime() - fecha.getTime();


  const ayer = new Date(ahora);

  ayer.setDate(ayer.getDate() - 1);


  // ====================================================
  // NOTIFICACIONES DE HOY
  // ====================================================

  if (

    mismoDia(fecha, ahora) &&

    diferencia >= 0

  ) {

    if (diferencia < MINUTO_MS) {

      return 'Ahora';

    }


    if (diferencia < HORA_MS) {

      const minutos = Math.floor(

        diferencia / MINUTO_MS

      );


      return minutos === 1

        ? 'Hace 1 minuto'

        : `Hace ${minutos} minutos`;

    }


    const horas = Math.floor(

      diferencia / HORA_MS

    );


    return horas === 1

      ? 'Hace 1 hora'

      : `Hace ${horas} horas`;

  }


  // ====================================================
  // NOTIFICACIONES DE AYER
  // ====================================================

  if (mismoDia(fecha, ayer)) {

    return `Ayer · ${formatearHora(fecha)}`;

  }


  // ====================================================
  // NOTIFICACIONES ANTERIORES
  // ====================================================

  const opciones = {

    day: 'numeric',

    month: 'long',

  };


  if (

    fecha.getFullYear() !==

    ahora.getFullYear()

  ) {

    opciones.year = 'numeric';

  }


  const fechaFormateada =

    fecha.toLocaleDateString(

      'es-AR',

      opciones

    );


  return (

    `${fechaFormateada} · ` +

    formatearHora(fecha)

  );

};



