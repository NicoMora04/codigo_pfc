import React from 'react';

import BottomNavigation
  from './navigation/BottomNavigation';


// ======================================================
// NAVEGACIÓN INFERIOR ADMINISTRATIVA
// MEJORAS UI/UX - ACTIVIDAD 4.2
// ======================================================

export default function AdminBottomNav({

  opcionActiva,

  onInicio,

  onComunidad,

  onEstadisticas,

}) {

  const items = [

    {

      id: 'INICIO',

      label: 'Inicio',

      icon: 'home-outline',

      activeIcon: 'home',

      onPress: onInicio,

    },

    {

      id: 'COMUNIDAD',

      label: 'Comunidad',

      icon: 'people-outline',

      activeIcon: 'people',

      onPress: onComunidad,

    },

    {

      id: 'ESTADISTICAS',

      label: 'Estadísticas',

      icon: 'bar-chart-outline',

      activeIcon: 'bar-chart',

      onPress: onEstadisticas,

    },

  ];


  return (

    <BottomNavigation

      items={items}

      activeItem={opcionActiva}

    />

  );

}