import { colors } from '../../theme';

import { getMapIcon } from './mapIcons';


// ======================================================
// ICONOGRAFÍA DE CONTROLES
// ======================================================

const iconosControles = {

  zoomIn: `
    <path d="M12 5v14"/>
    <path d="M5 12h14"/>
  `,

  zoomOut: `
    <path d="M5 12h14"/>
  `,

  center: `
    <circle cx="12" cy="12" r="7"/>
    <circle cx="12" cy="12" r="2"/>
    <path d="M12 2v3"/>
    <path d="M12 19v3"/>
    <path d="M2 12h3"/>
    <path d="M19 12h3"/>
  `,

  fit: `
    <path d="M8 3H3v5"/>
    <path d="M16 3h5v5"/>
    <path d="M21 16v5h-5"/>
    <path d="M8 21H3v-5"/>
    <rect x="8" y="8" width="8" height="8" rx="1"/>
  `,

};


function crearIconoControl(tipo) {

  return `

    <svg

      xmlns="http://www.w3.org/2000/svg"

      width="22"

      height="22"

      viewBox="0 0 24 24"

      fill="none"

      stroke="${colors.primaryDark}"

      stroke-width="2"

      stroke-linecap="round"

      stroke-linejoin="round"

      aria-hidden="true"

    >

      ${iconosControles[tipo] || ''}

    </svg>

  `;

}


// ======================================================
// CREAR BOTÓN
// ======================================================

function crearBotonControl({

  action,

  label,

  icon,

}) {

  return `

    <button

      type="button"

      class="map-control-button"

      data-map-action="${action}"

      aria-label="${label}"

      title="${label}"

    >

      ${crearIconoControl(icon)}

    </button>

  `;

}


// ======================================================
// CREAR CONTROLES PERSONALIZADOS
// ======================================================

export function crearControlesMapa({

  mostrarZoom = true,

  mostrarCentrado = true,

  mostrarEncuadre = true,

} = {}) {

  const controlesZoom = mostrarZoom

    ? `

      <div class="map-control-group">

        ${crearBotonControl({

          action: 'zoom-in',

          label: 'Acercar mapa',

          icon: 'zoomIn',

        })}

        ${crearBotonControl({

          action: 'zoom-out',

          label: 'Alejar mapa',

          icon: 'zoomOut',

        })}

      </div>

    `

    : '';


  const controlCentrado = mostrarCentrado

    ? `

      <div class="map-control-group">

        ${crearBotonControl({

          action: 'center-location',

          label: 'Centrar ubicación',

          icon: 'center',

        })}

      </div>

    `

    : '';


  const controlEncuadre = mostrarEncuadre

    ? `

      <div class="map-control-group">

        ${crearBotonControl({

          action: 'fit-opportunities',

          label: 'Encuadrar oportunidades',

          icon: 'fit',

        })}

      </div>

    `

    : '';


  return `

    <div class="map-controls-stack">

      ${controlesZoom}

      ${controlCentrado}

      ${controlEncuadre}

    </div>

  `;

}