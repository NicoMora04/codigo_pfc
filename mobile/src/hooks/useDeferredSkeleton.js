import { useEffect, useState } from 'react';
import useTabActive from '../components/navigation/TabActivityContext';

/**
 * Retrasa la aparición del skeleton para evitar parpadeos en cargas rápidas.
 * En pestañas retenidas, el temporizador sólo corre mientras la pestaña está
 * activa. Si se abandona antes de que venza, se cancela y se reanuda al volver.
 * Una vez visible, el skeleton conserva ese estado mientras la carga continúa.
 */
export default function useDeferredSkeleton(delayMs = 0) {
  const active = useTabActive();
  const [visible, setVisible] = useState(delayMs <= 0);

  useEffect(() => {
    if (!active) return undefined;

    if (delayMs <= 0) {
      setVisible(true);
      return undefined;
    }

    if (visible) return undefined;

    const timer = setTimeout(() => setVisible(true), delayMs);
    return () => clearTimeout(timer);
  }, [active, delayMs, visible]);

  return visible;
}
