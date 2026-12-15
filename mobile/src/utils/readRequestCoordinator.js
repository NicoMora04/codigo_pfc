/**
 * Coordina lecturas de solo consulta para evitar solicitudes duplicadas y
 * cancelar una lectura anterior cuando cambia la clave de consulta.
 * No modifica la navegación ni el estado visual de las pantallas.
 */
export function createReadRequestCoordinator() {
  let current = null;
  let nextId = 0;

  return {
    run(key, operation) {
      if (current?.key === key && current.promise) {
        return current.promise;
      }

      if (current) {
        current.controller?.abort();
      }

      const controller = typeof AbortController === 'function'
        ? new AbortController()
        : null;

      const entry = {
        id: ++nextId,
        key,
        controller,
        promise: null,
      };

      const isCurrent = () => (
        current === entry && !controller?.signal.aborted
      );

      entry.promise = Promise.resolve()
        .then(() => operation({
          signal: controller?.signal,
          isCurrent,
          requestId: entry.id,
        }))
        .finally(() => {
          // Una lectura vieja nunca debe limpiar el registro de una nueva.
          if (current === entry) {
            current = null;
          }
        });

      current = entry;
      return entry.promise;
    },

    cancel() {
      const previous = current;
      current = null;
      previous?.controller?.abort();
    },

    isRunning() {
      return current !== null;
    },
  };
}

export function isCancelledRead(error, signal) {
  return Boolean(
    signal?.aborted ||
    error?.code === 'ERR_CANCELED' ||
    error?.name === 'CanceledError' ||
    error?.name === 'AbortError'
  );
}
