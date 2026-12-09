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

import { obtenerPresentacionPopup } from './mapOpportunityPresentation';



// ======================================================
// BOTÓN VER OPORTUNIDAD
// ======================================================

function crearBotonDetalle(
  oportunidad,
  mostrarBotonDetalle,
  rol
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

      <span>${rol === 'ORGANIZACION' ? 'Gestionar' : 'Ver oportunidad'}</span>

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
    rol = 'VOLUNTARIO',
    ahora = new Date(),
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

  const presentacion = obtenerPresentacionPopup(oportunidad, rol, ahora);
  const crearBadge = badge => badge ? `
    <span class="map-popup-badge" style="color:${colors[badge.variant]};background:${colors[`${badge.variant}Soft`]}">
      <span class="map-popup-status-dot"></span>${escaparHTML(badge.label)}
    </span>` : '';
  const crearFila = (icon, valor) => valor ? `
    <div class="map-popup-row">${getMapIcon(icon, { color: colors.primary, size: 15 })}
      <span>${escaparHTML(valor)}</span>
    </div>` : '';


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


      ${rol !== 'ORGANIZACION' ? `<div class="map-popup-organization">
        ${getMapIcon('business-outline', { color: colors.textSecondary, size: 15 })}

        <span>
          ${escaparHTML(organizacion)}
        </span>

      </div>` : ''}

      ${mostrarBotonDetalle ? `
        <div class="map-popup-status">${crearBadge(presentacion.estado)}${crearBadge(presentacion.inscripcion)}</div>
        ${presentacion.fechaTexto || presentacion.cuposTexto ? `<div class="map-popup-metadata">
          ${crearFila('calendar-outline', presentacion.fechaTexto)}
          ${crearFila('people-outline', presentacion.cuposTexto)}
        </div>` : ''}` : ''}

      ${crearInformacionUbicacion(oportunidad)}


      ${crearBotonDetalle(
        oportunidad,
        mostrarBotonDetalle,
        rol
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
    rol = 'VOLUNTARIO',
    ahora = new Date(),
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
          rol,
          ahora,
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