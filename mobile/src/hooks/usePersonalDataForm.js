import {
  useState,
  useRef,
  useMemo,
} from 'react';

import {

    obtenerCelularArgentinaEditable,

    construirTelefonoInternacional,

    validarTelefonoArgentina,

} from '../utils/telefono';

// ======================================================
// UTILIDADES DEL FORMULARIO DE DATOS PERSONALES
// ======================================================
const obtenerDatosIniciales = voluntario => ({

    nombre: String(voluntario?.nombre ?? ''),

    apellido: String(voluntario?.apellido ?? ''),

    telefono: obtenerCelularArgentinaEditable(
        voluntario?.telefono
    ),

});

const normalizarDatos = datos => ({

  nombre: datos.nombre.trim(),

  apellido: datos.apellido.trim(),

  telefono: datos.telefono.trim(),

});


const validarDatos = (
  datos,
  phoneOnly = false,
  nameOnly = false
) => {

  const errores = {};


  // ==================================================
  // VALIDAR IDENTIDAD
  // ==================================================

  if (!phoneOnly) {

    if (!datos.nombre) {

      errores.nombre =
        'Ingresá tu nombre.';

    } else if (datos.nombre.length > 100) {

      errores.nombre =
        'El nombre no puede superar los 100 caracteres.';

    }


    if (!datos.apellido) {

      errores.apellido =
        'Ingresá tu apellido.';

    } else if (datos.apellido.length > 100) {

      errores.apellido =
        'El apellido no puede superar los 100 caracteres.';

    }

  }


// ==================================================
// VALIDAR CELULAR
// ==================================================

if (

    !nameOnly && datos.telefono &&

    !validarTelefonoArgentina(datos.telefono)

) {

    errores.telefono =

        'Ingresá los 10 dígitos de tu celular, incluyendo el código de área.';

}

  return errores;

};

// ======================================================
// HOOK DEL FORMULARIO DE EDICIÓN PERSONAL
// ======================================================

export default function usePersonalDataForm({

  onGuardar,

  guardando = false,

  phoneOnly = false,
  nameOnly = false,

} = {}) {

  const [datos, setDatos] =
    useState(obtenerDatosIniciales(null));


  const [datosIniciales, setDatosIniciales] =
    useState(obtenerDatosIniciales(null));


  const [errores, setErrores] =
    useState({});


  const [errorGeneral, setErrorGeneral] =
    useState(null);


  const [procesando, setProcesando] =
    useState(false);


  const guardadoEnCurso =
    useRef(false);

const telefonoOriginalRef = useRef('');

  // ====================================================
  // DETECTAR CAMBIOS
  // ====================================================

  const hayCambios = useMemo(() => {

    const actuales =
      normalizarDatos(datos);

    const originales =
      normalizarDatos(datosIniciales);


if (phoneOnly) {

    const requiereNormalizacion =

        validarTelefonoArgentina(actuales.telefono) &&

        construirTelefonoInternacional(
            '+549',
            actuales.telefono
        ) !== telefonoOriginalRef.current;


    return (

        actuales.telefono !== originales.telefono ||

        requiereNormalizacion

    );

}
return (

  actuales.nombre !== originales.nombre ||

  actuales.apellido !== originales.apellido ||

  (!nameOnly && actuales.telefono !== originales.telefono)

);

  }, [
    datos,
    datosIniciales,
    phoneOnly, nameOnly
  ]);


  const estaGuardando =
    guardando || procesando;


  // ====================================================
  // INICIALIZAR FORMULARIO
  // ====================================================

  const iniciar = voluntario => {

    if (guardadoEnCurso.current) {

      return;

    }


    const valores =
      obtenerDatosIniciales(voluntario);

    telefonoOriginalRef.current =
    String(voluntario?.telefono ?? '').trim();

    setDatos(valores);

    setDatosIniciales(valores);

    setErrores({});

    setErrorGeneral(null);

  };


  // ====================================================
  // ACTUALIZAR CAMPO
  // ====================================================

  const actualizarCampo = (campo, valor) => {

    if (

      guardadoEnCurso.current ||

      estaGuardando ||

      !(

  phoneOnly

    ? ['telefono']

    : nameOnly ? ['nombre', 'apellido'] : ['nombre', 'apellido', 'telefono']

).includes(campo)

    ) {

      return;

    }


    setDatos(actuales => ({

      ...actuales,

      [campo]: valor,

    }));


    setErrores(actuales => ({

      ...actuales,

      [campo]: null,

    }));


    setErrorGeneral(null);

  };


  // ====================================================
  // RESTABLECER FORMULARIO
  // ====================================================

  const restablecer = () => {

    if (guardadoEnCurso.current) {

      return;

    }


    setDatos({
      ...datosIniciales,
    });

    setErrores({});

    setErrorGeneral(null);

  };


  // ====================================================
  // GUARDAR DATOS
  // ====================================================

  const guardar = async () => {

    if (

      guardadoEnCurso.current ||

      estaGuardando ||

      !hayCambios ||

      typeof onGuardar !== 'function'

    ) {

      return false;

    }


    const valores =
      normalizarDatos(datos);


    const erroresValidacion =
  validarDatos(valores, phoneOnly, nameOnly);


    setErrores(erroresValidacion);

    setErrorGeneral(null);


    if (Object.keys(erroresValidacion).length > 0) {

      return false;

    }


    guardadoEnCurso.current = true;

    setProcesando(true);


    try {

const telefonoInternacional = valores.telefono

    ? construirTelefonoInternacional(

        '+549',

        valores.telefono

    )

    : null;


const datosEnviar = phoneOnly

    ? {

        telefono: telefonoInternacional,

    }

    : nameOnly ? { nombre: valores.nombre, apellido: valores.apellido } : {

        nombre: valores.nombre,

        apellido: valores.apellido,

        telefono: telefonoInternacional,

    };

const actualizado =
  await onGuardar(datosEnviar);


      if (actualizado !== true) {

        setErrorGeneral(
          'No se pudieron guardar los cambios. Intentá nuevamente.'
        );

        return false;

      }
      telefonoOriginalRef.current =
    telefonoInternacional || '';

      setDatos(valores);

      setDatosIniciales(valores);

      setErrores({});

      return true;

    }

    catch (error) {

      setErrorGeneral(

        error.response?.data?.mensaje ||

        error.response?.data?.error ||

        (
  phoneOnly

    ? 'Ocurrió un inconveniente al actualizar tu teléfono.'

    : 'Ocurrió un inconveniente al actualizar tus datos.'

)

      );

      return false;

    }

    finally {

      guardadoEnCurso.current = false;

      setProcesando(false);

    }

  };


  return {

    datos,

    errores,

    errorGeneral,

    hayCambios,

    estaGuardando,

    iniciar,

    actualizarCampo,

    restablecer,

    guardar,

  };

}