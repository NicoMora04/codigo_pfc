import {
  useState,
  useRef,
  useMemo,
} from 'react';


// ======================================================
// UTILIDADES DEL FORMULARIO DE DATOS PERSONALES
// ======================================================

const obtenerDatosIniciales = voluntario => ({

  nombre: String(voluntario?.nombre ?? ''),

  apellido: String(voluntario?.apellido ?? ''),

  telefono: String(voluntario?.telefono ?? ''),

});


const normalizarDatos = datos => ({

  nombre: datos.nombre.trim(),

  apellido: datos.apellido.trim(),

  telefono: datos.telefono.trim(),

});


const validarDatos = datos => {

  const errores = {};


  if (!datos.nombre) {

    errores.nombre = 'Ingresá tu nombre.';

  } else if (datos.nombre.length > 100) {

    errores.nombre =
      'El nombre no puede superar los 100 caracteres.';

  }


  if (!datos.apellido) {

    errores.apellido = 'Ingresá tu apellido.';

  } else if (datos.apellido.length > 100) {

    errores.apellido =
      'El apellido no puede superar los 100 caracteres.';

  }


  if (

    datos.telefono &&

    !/^\d{7,15}$/.test(datos.telefono)

  ) {

    errores.telefono =
      'Ingresá entre 7 y 15 dígitos numéricos.';

  }


  return errores;

};


// ======================================================
// HOOK DEL FORMULARIO DE EDICIÓN PERSONAL
// ======================================================

export default function usePersonalDataForm({

  onGuardar,

  guardando = false,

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


  // ====================================================
  // DETECTAR CAMBIOS
  // ====================================================

  const hayCambios = useMemo(() => {

    const actuales =
      normalizarDatos(datos);

    const originales =
      normalizarDatos(datosIniciales);


    return (

      actuales.nombre !== originales.nombre ||

      actuales.apellido !== originales.apellido ||

      actuales.telefono !== originales.telefono

    );

  }, [
    datos,
    datosIniciales,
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

      !['nombre', 'apellido', 'telefono'].includes(campo)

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
      validarDatos(valores);


    setErrores(erroresValidacion);

    setErrorGeneral(null);


    if (Object.keys(erroresValidacion).length > 0) {

      return false;

    }


    guardadoEnCurso.current = true;

    setProcesando(true);


    try {

      const actualizado = await onGuardar({

        nombre: valores.nombre,

        apellido: valores.apellido,

        telefono: valores.telefono || null,

      });


      if (actualizado !== true) {

        setErrorGeneral(
          'No se pudieron guardar los cambios. Intentá nuevamente.'
        );

        return false;

      }


      setDatos(valores);

      setDatosIniciales(valores);

      setErrores({});

      return true;

    }

    catch (error) {

      setErrorGeneral(

        error.response?.data?.mensaje ||

        error.response?.data?.error ||

        'Ocurrió un inconveniente al actualizar tus datos.'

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