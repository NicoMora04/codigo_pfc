import { useEffect, useState } from 'react';

import { AccessibilityInfo } from 'react-native';

/**
 * Detecta las preferencias de movimiento reducido
 * configuradas por el usuario.
 */

export default function useReducedMotion(
  initialValue = true
) {

  const [reduceMotion, setReduceMotion] =
    useState(initialValue);

  useEffect(() => {

    let mounted = true;
    let eventReceived = false;

    const subscription =
      AccessibilityInfo.addEventListener(
        'reduceMotionChanged',
        (enabled) => {

          eventReceived = true;

          if (mounted) {
            setReduceMotion(enabled);
          }

        }
      );

    AccessibilityInfo.isReduceMotionEnabled()

      .then((enabled) => {

        if (mounted && !eventReceived) {
          setReduceMotion(enabled);
        }

      })

      .catch(() => {

       if (mounted && !eventReceived) {

          setReduceMotion(true);

        }

      });

    return () => {

      mounted = false;

      subscription.remove();

    };

  }, []);

  return reduceMotion;

}