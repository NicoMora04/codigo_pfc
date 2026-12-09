import { colors } from '../../theme';

export const mapPopupStyles = `

/* =================================================== */
/* CONTENEDOR LEAFLET                                  */
/* =================================================== */

.opportunity-popup .leaflet-popup-content-wrapper {

  padding: 0;

  border-radius: 18px;

  background: ${colors.white};

  box-shadow:
    0 5px 24px rgba(17, 24, 39, 0.20);

}


.opportunity-popup .leaflet-popup-content {

  margin: 0;

  min-width: 0;

  font-family:
    -apple-system,
    BlinkMacSystemFont,
    "Segoe UI",
    Arial,
    sans-serif;

  font-size: 13px;

  color: ${colors.text};

  line-height: 1.45;

}


.opportunity-popup .leaflet-popup-tip {

  background: ${colors.white};

}


.opportunity-popup .leaflet-popup-close-button {

  top: 3px !important;

  right: 4px !important;

  width: 34px !important;

  height: 34px !important;

  line-height: 34px !important;

  font-size: 23px !important;

  color: ${colors.textSecondary} !important;

  border-radius: 50%;

  z-index: 10;

}


/* =================================================== */
/* TARJETA                                             */
/* =================================================== */

.map-popup-card {

  box-sizing: border-box;
  width: 100%;

  padding: 12px;
  padding-top: 32px;

}

.map-popup-card.compact {

  padding: 12px;

  border: 1px solid ${colors.border};

  border-radius: 13px;

  background: ${colors.white};

}


/* =================================================== */
/* CATEGORÍA                                           */
/* =================================================== */

.map-popup-category {

  display: flex;
  align-items: center;

  gap: 6px;
  padding: 6px 8px;

  border-radius: 8px;

  font-weight: 600;
  font-size: 12px;

  overflow-wrap: anywhere;

}

.map-popup-category svg {

  flex-shrink: 0;

}


/* =================================================== */
/* TÍTULO Y ORGANIZACIÓN                               */
/* =================================================== */

.map-popup-title {

  font-size: 15px;
  line-height: 1.35;
  font-weight: 700;

  color: ${colors.textStrong};

  margin: 9px 0 5px;

  overflow-wrap: anywhere;

  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;

  overflow: hidden;

}

.map-popup-organization {

  display: flex;
  align-items: center;
  gap: 5px;

  font-size: 12px;
  line-height: 1.4;

  color: ${colors.textSecondary};

  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;

}


.map-popup-organization svg {

  flex-shrink: 0;

}


/* =================================================== */
/* URGENCIA                                            */
/* =================================================== */

.map-popup-badge {

  display: inline-flex;

  align-items: center;

  gap: 5px;

  font-weight: 600;

  font-size: 11px;

  padding: 6px 9px;

  margin-top: 0;

  border-radius: 8px;

}


.map-popup-status {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 8px;
}
.map-popup-status:empty { display: none; }
.map-popup-status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
  flex-shrink: 0;
}
.map-popup-organization span {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* =================================================== */
/* METADATOS                                           */
/* =================================================== */

.map-popup-metadata {

  display: flex;

  flex-direction: column;

  gap: 5px;

  margin-top: 8px;

}


.map-popup-metadata:empty {

  display: none;

}


.map-popup-row {

  display: flex;

  align-items: center;

  gap: 7px;

  color: ${colors.textSecondary};

  font-size: 12px;

}


.map-popup-row svg {

  flex-shrink: 0;

}


/* =================================================== */
/* UBICACIÓN                                           */
/* =================================================== */

.map-popup-location {

  display: flex;

  align-items: center;

  gap: 5px;

  margin-top: 8px;

  font-size: 12px;

}


.map-popup-location svg {

  flex-shrink: 0;

}


.map-popup-location.exact {

  color: ${colors.success};

}


.map-popup-location.approximate {

  display: flex;
  align-items: center;

  gap: 6px;

  margin-top: 6px;
  padding: 5px 7px;

  border-radius: 6px;

  font-size: 11px;

  color: ${colors.warning};
  background: ${colors.warningSoft};

}

.map-popup-location.approximate span {

  margin: 0;
  font-size: 11px;

}


.map-popup-location.approximate strong {

  display: block;

  font-weight: 600;

}


.map-popup-location.approximate span {

  display: block;

  font-size: 11px;

  margin-top: 3px;

}


/* =================================================== */
/* BOTÓN PRINCIPAL                                     */
/* =================================================== */

.map-popup-button {

  box-sizing: border-box;

  display: flex;
  align-items: center;
  justify-content: center;

  gap: 6px;

  width: 100%;
  min-height: 48px;

  padding: 8px;
  margin-top: 8px;

  border: none;
  border-radius: 11px;

  background: ${colors.primaryDark};
  color: ${colors.white};

  font-size: 13px;
  font-weight: 600;

  cursor: pointer;
  touch-action: manipulation;

}


.map-popup-button:active {

  background: ${colors.primary};

}


.map-popup-button:focus-visible {

  outline: 2px solid ${colors.primary};

  outline-offset: 2px;

}


/* =================================================== */
/* AGRUPACIONES                                        */
/* =================================================== */

.map-popup-group {

  padding: 12px;

  padding-top: 36px;

}


.map-popup-group-header {

  display: flex;

  align-items: center;

  gap: 10px;

  padding-bottom: 12px;

  margin-bottom: 10px;

  border-bottom: 1px solid ${colors.divider};

}


.map-popup-group-count {

  display: flex;

  align-items: center;

  justify-content: center;

  width: 36px;

  height: 36px;

  flex-shrink: 0;

  border-radius: 50%;

  color: ${colors.white};

  background: ${colors.primaryDark};

  font-size: 16px;

  font-weight: 700;

}


.map-popup-group-heading {

  min-width: 0;

}


.map-popup-group-heading strong {

  display: block;

  color: ${colors.textStrong};

  font-size: 13px;

}


.map-popup-group-heading span {

  display: block;

  color: ${colors.textSecondary};

  font-size: 11px;

}


.map-popup-group-list {

  display: flex;

  flex-direction: column;

  gap: 10px;

}


.map-popup-card.compact .map-popup-title {

  font-size: 15px;

}

`;