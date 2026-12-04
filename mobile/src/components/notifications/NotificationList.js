import React, {
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import NotificationCard from './NotificationCard';


// ======================================================
// LISTADO DE NOTIFICACIONES
// MEJORAS UI/UX - ACTIVIDAD 2.13
// ======================================================

export default function NotificationList({

  notificaciones = [],

  getAction,

  getStatus,

  onMarkRead,

  onHide,

  processingIds = [],

  processingAll = false,

  style,

}) {

  // ====================================================
  // ACTUALIZACIÓN DE FECHAS RELATIVAS
  // ====================================================

  const [ahora, setAhora] =
    useState(() => new Date());


  useEffect(() => {

    const intervalo = setInterval(() => {

      setAhora(new Date());

    }, 60000);

    return () => {

      clearInterval(intervalo);

    };

  }, []);


  // ====================================================
  // NORMALIZAR LISTADO
  // ====================================================

  const lista = Array.isArray(notificaciones)

    ? notificaciones.filter(Boolean)

    : [];


  // ====================================================
  // IDENTIFICAR OPERACIONES EN CURSO
  // ====================================================

  const idsProcesando = useMemo(() => {

    return new Set(
      Array.isArray(processingIds)
        ? processingIds
        : []
    );

  }, [processingIds]);


  // ====================================================
  // PRESENTACIÓN
  // ====================================================

  return (

    <View style={[styles.container, style]}>

      {lista.map(notificacion => {

        const accion =

          typeof getAction === 'function'

            ? getAction(notificacion)

            : null;


        const estado =

          typeof getStatus === 'function'

            ? getStatus(notificacion)

            : null;


        const procesando =

          idsProcesando.has(
            notificacion.id_notificacion
          );


        return (

          <NotificationCard

            key={notificacion.id_notificacion}

            notificacion={notificacion}

            actionLabel={accion?.label}

            onAction={accion?.onPress}

            statusLabel={estado?.label}

            statusAvailable={estado?.available}

            onMarkRead={onMarkRead}

            onHide={onHide}

            processing={procesando}

            disabled={processingAll}

            ahora={ahora}

          />

        );

      })}

    </View>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  container: {

    width: '100%',

  },

});