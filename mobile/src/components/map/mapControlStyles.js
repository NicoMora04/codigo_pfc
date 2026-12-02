import { colors } from '../../theme';

export const mapControlStyles = `

/* =================================================== */
/* CONTENEDOR DE CONTROLES                              */
/* =================================================== */

.map-custom-controls {

  background: transparent;

  border: none;

}


.map-controls-stack {

  display: flex;

  flex-direction: column;

  align-items: flex-end;

  gap: 10px;

}


/* =================================================== */
/* GRUPOS DE BOTONES                                   */
/* =================================================== */

.map-control-group {

  background: ${colors.white};

  border: 1px solid ${colors.border};

  border-radius: 11px;

  overflow: hidden;

  box-shadow:

    0 2px 8px rgba(17, 24, 39, 0.18);

}


/* =================================================== */
/* BOTONES                                             */
/* =================================================== */

.map-control-button {

  box-sizing: border-box;

  display: flex;

  align-items: center;

  justify-content: center;

  width: 44px;

  height: 44px;

  padding: 0;

  margin: 0;

  background: ${colors.white};

  color: ${colors.primaryDark};

  border: none;

  cursor: pointer;

  touch-action: manipulation;

  -webkit-tap-highlight-color: transparent;

}


.map-control-button + .map-control-button {

  border-top: 1px solid ${colors.divider};

}


.map-control-button svg {

  display: block;

  flex-shrink: 0;

}


.map-control-button:active:not(:disabled) {

  background: ${colors.primarySoft};

}


.map-control-button:focus-visible {

  outline: 2px solid ${colors.primary};

  outline-offset: -3px;

}


.map-control-button:disabled {

  opacity: 0.4;

  cursor: default;

}


/* =================================================== */
/* ATRIBUCIÓN                                          */
/* =================================================== */

.leaflet-control-attribution {

  font-size: 10px;

  background: rgba(255, 255, 255, 0.92) !important;

  color: ${colors.textSecondary};

}


.leaflet-control-attribution a {

  color: ${colors.primaryDark};

}

`;