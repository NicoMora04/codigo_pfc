import {
  colors,
} from '../../theme';

import {
  getCategoryVisual,
} from '../../theme/categoryVisuals';

import {
  getMapIcon,
} from './mapIcons';

import {
  esUbicacionAproximada,
} from './mapLocationUtils';

import {
  escaparHTML,
} from './mapPopupUtils';



// ======================================================
// BOTÓN VER OPORTUNIDAD
// ======================================================

function crearBotonDetalle(
  oportunidad,
  mostrarBotonDetalle
) {

  const id = oportunidad?.id_oportunidad;

  if (
    !mostrarBotonDetalle ||
    id == null ||
    String(id).trim() === ''
  ) {
    return '';
  }

  return `

    <button

      type="button"

      class="map-popup-button"

      data-oportunidad-id="${escaparHTML(id)}"

    >

      <span>Ver oportunidad</span>

      ${getMapIcon('arrow-forward-outline', {
        color: colors.white,
        size: 18,
      })}

    </button>

  `;

}


// ======================================================
// REPRESENTACIÓN DE LA UBICACIÓN
// ======================================================

function crearInformacionUbicacion(oportunidad) {

  if (!esUbicacionAproximada(oportunidad)) {
    return '';
  }

  return `

    <div class="map-popup-location approximate">

      ${getMapIcon('information-circle-outline', {
        color: colors.warning,
        size: 16,
      })}

      <span>Ubicación aproximada</span>

    </div>

  `;

}

// ======================================================
// CREAR TARJETA INDIVIDUAL
// ======================================================

export function crearPopupOportunidad(

  oportunidad,

  {
    mostrarBotonDetalle = true,
    compact = false,
  } = {}

) {

  const categoria =
    oportunidad?.tipo_actividad || 'Voluntariado';

  const visual =
    getCategoryVisual(categoria);

  const titulo =
    oportunidad?.titulo || 'Oportunidad';

  const organizacion =
    oportunidad?.organizacion ||
    'Organización no especificada';


  return `

    <article class="map-popup-card ${compact ? 'compact' : ''}">

      <div

        class="map-popup-category"

        style="
          background-color: ${visual.backgroundColor};
          color: ${visual.iconColor};
        "

      >

        ${getMapIcon(visual.icon, {
          color: visual.iconColor,
          size: 18,
        })}

        <span>
          ${escaparHTML(categoria)}
        </span>

      </div>


      <h3 class="map-popup-title">

        ${escaparHTML(titulo)}

      </h3>


      <div class="map-popup-organization">

        <span>
          ${escaparHTML(organizacion)}
        </span>

      </div>


      ${crearInformacionUbicacion(oportunidad)}


      ${crearBotonDetalle(
        oportunidad,
        mostrarBotonDetalle
      )}

    </article>

  `;

}


// ======================================================
// CREAR POPUP DE OPORTUNIDADES AGRUPADAS
// ======================================================

export function crearPopupAgrupado(

  oportunidades = [],

  {
    mostrarBotonDetalle = true,
  } = {}

) {

  const cantidad = oportunidades.length;


  const tarjetas = oportunidades

    .map(oportunidad =>

      crearPopupOportunidad(

        oportunidad,

        {
          mostrarBotonDetalle,
          compact: true,
        }

      )

    )

    .join('');


  return `

    <section class="map-popup-group">

      <div class="map-popup-group-header">

        <div class="map-popup-group-count">

          ${cantidad}

        </div>

        <div class="map-popup-group-heading">

          <strong>
            Oportunidades agrupadas
          </strong>

          <span>
            En esta misma ubicación
          </span>

        </div>

      </div>


      <div class="map-popup-group-list">

        ${tarjetas}

      </div>

    </section>

  `;

}