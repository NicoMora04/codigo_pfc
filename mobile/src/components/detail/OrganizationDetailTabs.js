import React from 'react';

import OpportunityDetailTabs
  from './OpportunityDetailTabs';


// ======================================================
// PESTAÑAS INSTITUCIONALES
// MEJORAS UI/UX - ACTIVIDAD 2.2
// ======================================================

export const ORGANIZATION_TABS = Object.freeze({

  INFORMACION: 'INFORMACION',

  OPORTUNIDADES: 'OPORTUNIDADES',

  CONTACTO: 'CONTACTO',

});


// ======================================================
// CONFIGURACIÓN VISUAL
// ======================================================

const TAB_OPTIONS = [

  {

    id: ORGANIZATION_TABS.INFORMACION,

    label: 'Información',

    icon: 'information-circle-outline',

    activeIcon: 'information-circle',

  },

  {

    id: ORGANIZATION_TABS.OPORTUNIDADES,

    label: 'Oportunidades',

    icon: 'heart-outline',

    activeIcon: 'heart',

  },

  {

    id: ORGANIZATION_TABS.CONTACTO,

    label: 'Contacto',

    icon: 'call-outline',

    activeIcon: 'call',

  },

];


// ======================================================
// COMPONENTE PRINCIPAL
// ======================================================

export default function OrganizationDetailTabs({

  value = ORGANIZATION_TABS.INFORMACION,

  onChange,

  style,

}) {

  return (

    <OpportunityDetailTabs

      value={value}

      onChange={onChange}

      opciones={TAB_OPTIONS}

      style={style}

    />

  );

}