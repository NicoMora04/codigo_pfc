import { useEffect, useState } from 'react';

import { AppState } from 'react-native';
import useTabActive from '../components/navigation/TabActivityContext';


// ======================================================
// ACTUALIZACIÓN TEMPORAL DE OPORTUNIDADES
// F3.C.17
// ======================================================

export default function useOpportunityClock(

  activo = true,

  intervalo = 15000

) {

  const tabActive = useTabActive();
  const relojActivo = activo && tabActive;

  const [ahora, setAhora] = useState(
    () => Date.now()
  );


  useEffect(() => {

    if (!relojActivo) {
      return;
    }


    const actualizar = () => {

      setAhora(Date.now());

    };


    actualizar();


    const timer = setInterval(() => {

      if (AppState.currentState === 'active') {

        actualizar();

      }

    }, intervalo);


    const suscripcion = AppState.addEventListener(

      'change',

      estado => {

        if (estado === 'active') {

          actualizar();

        }

      }

    );


    return () => {

      clearInterval(timer);

      suscripcion.remove();

    };

  }, [relojActivo, intervalo]);


  return ahora;

}