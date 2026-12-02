export const mapMotionStyles = `

/* =================================================== */
/* APARICIÓN INICIAL DEL MAPA                          */
/* =================================================== */

#map {

  transition: opacity 220ms ease-out;

}


/* =================================================== */
/* MARCADORES INDIVIDUALES                             */
/* =================================================== */

.opportunity-pin {

  transform-origin: center bottom;

  transition: transform 150ms ease-out;

}


.opportunity-marker.is-selected .opportunity-pin {

  transform: scale(1.12);

}


/* =================================================== */
/* MARCADORES AGRUPADOS                                */
/* =================================================== */

.group-marker {

  transform-origin: center center;

  transition: transform 150ms ease-out;

}


.group-marker-wrapper.is-selected .group-marker {

  transform: scale(1.10);

}


/* =================================================== */
/* APARICIÓN DE TARJETAS EMERGENTES                    */
/* =================================================== */

@keyframes map-popup-enter {

  from {

    opacity: 0;

    transform: translateY(5px);

  }

  to {

    opacity: 1;

    transform: translateY(0);

  }

}


.opportunity-popup .leaflet-popup-content-wrapper {

  animation: map-popup-enter 180ms ease-out both;

}


/* =================================================== */
/* RESPUESTA DE LOS CONTROLES                           */
/* =================================================== */

.map-control-button {

  transition:

    background-color 100ms ease-out,

    opacity 100ms ease-out;

}


.map-control-button svg {

  transition: transform 100ms ease-out;

}


.map-control-button:active:not(:disabled) svg {

  transform: scale(0.88);

}


/* =================================================== */
/* BOTONES DE TARJETAS EMERGENTES                      */
/* =================================================== */

.map-popup-button {

  transition:

    background-color 100ms ease-out,

    transform 100ms ease-out;

}


.map-popup-button:active {

  transform: scale(0.97);

}


/* =================================================== */
/* MOVIMIENTO REDUCIDO                                 */
/* =================================================== */

html.reduce-motion #map,

html.reduce-motion .opportunity-pin,

html.reduce-motion .group-marker,

html.reduce-motion .map-control-button,

html.reduce-motion .map-control-button svg,

html.reduce-motion .map-popup-button {

  transition: none !important;

}


html.reduce-motion
.opportunity-popup
.leaflet-popup-content-wrapper {

  animation: none !important;

}


html.reduce-motion .opportunity-pin,

html.reduce-motion .group-marker,

html.reduce-motion .map-control-button svg,

html.reduce-motion .map-popup-button {

  transform: none !important;

}

`;