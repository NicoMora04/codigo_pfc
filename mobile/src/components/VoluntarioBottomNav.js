import React from 'react';

import BottomNavigation
  from './navigation/BottomNavigation';


export default function VoluntarioBottomNav({

  opcionActiva,

  onInicio,

  onBuscar,

  onDonar,

  onMisInscripciones,

  onPerfil,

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

      id: 'BUSCAR',

      label: 'Buscar',

      icon: 'search-outline',

      activeIcon: 'search',

      onPress: onBuscar,

    },

    {

      id: 'DONAR',

      label: 'Donar',

      icon: 'heart-outline',

      activeIcon: 'heart',

      onPress: onDonar,

    },

    {

      id: 'INSCRIPCIONES',

      label: 'Inscripciones',

      icon: 'clipboard-outline',

      activeIcon: 'clipboard',

      onPress: onMisInscripciones,

    },

    {

      id: 'PERFIL',

      label: 'Perfil',

      icon: 'person-outline',

      activeIcon: 'person',

      onPress: onPerfil,

    },

  ];


  return (

    <BottomNavigation

      items={items}

      activeItem={opcionActiva}

    />

  );

}