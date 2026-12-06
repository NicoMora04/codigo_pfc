import useTabActive, { useTabActivityRef } from '../components/navigation/TabActivityContext';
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

  const active = useTabActive();
  const activity = useTabActivityRef();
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

    if (!activity.current.active) return;
    return onSearchRef.current?.(valor);

  }, [cancelarBusqueda, activity]);


  // ====================================================
  // PROGRAMAR NUEVA BÚSQUEDA
  // ====================================================

  const programarBusqueda = useCallback(valor => {

    cancelarBusqueda();

    if (!activity.current.active) return;
    const generation = activity.current.generation;
    timeoutRef.current = setTimeout(() => {

      timeoutRef.current = null;

      if (activity.current.active && activity.current.generation === generation) onSearchRef.current?.(valor);

    }, delay);

  }, [

    delay,
    activity,

    cancelarBusqueda,

  ]);


  // ====================================================
  // LIMPIAR AL DESMONTAR LA PANTALLA
  // ====================================================

  useEffect(() => {
    if (!active) cancelarBusqueda();
    return cancelarBusqueda;

  }, [cancelarBusqueda, active]);


  return {

    programarBusqueda,

    buscarAhora,

    cancelarBusqueda,

  };

}