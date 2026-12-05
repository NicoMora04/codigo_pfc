import {
  useEffect,
  useRef,
  useCallback,
} from 'react';


// ======================================================
// BÚSQUEDA AUTOMÁTICA CON DEBOUNCE
// ======================================================

export default function useDebouncedSearch({

  onSearch,

  delay = 350,

}) {

  const timeoutRef = useRef(null);

  const onSearchRef = useRef(onSearch);


  // Conservar siempre la función más reciente.

  useEffect(() => {

    onSearchRef.current = onSearch;

  }, [onSearch]);


  // ====================================================
  // CANCELAR BÚSQUEDA PENDIENTE
  // ====================================================

  const cancelarBusqueda = useCallback(() => {

    if (timeoutRef.current !== null) {

      clearTimeout(timeoutRef.current);

      timeoutRef.current = null;

    }

  }, []);


  // ====================================================
  // EJECUTAR INMEDIATAMENTE
  // ====================================================

  const buscarAhora = useCallback(valor => {

    cancelarBusqueda();

    return onSearchRef.current?.(valor);

  }, [cancelarBusqueda]);


  // ====================================================
  // PROGRAMAR NUEVA BÚSQUEDA
  // ====================================================

  const programarBusqueda = useCallback(valor => {

    cancelarBusqueda();

    timeoutRef.current = setTimeout(() => {

      timeoutRef.current = null;

      onSearchRef.current?.(valor);

    }, delay);

  }, [

    delay,

    cancelarBusqueda,

  ]);


  // ====================================================
  // LIMPIAR AL DESMONTAR LA PANTALLA
  // ====================================================

  useEffect(() => {

    return cancelarBusqueda;

  }, [cancelarBusqueda]);


  return {

    programarBusqueda,

    buscarAhora,

    cancelarBusqueda,

  };

}