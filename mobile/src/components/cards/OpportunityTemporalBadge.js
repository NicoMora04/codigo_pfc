import React from 'react';

import {
  AppBadge,
} from '../ui';

import {
  obtenerSituacionTemporal,
  esOportunidadPublicadaVigente,
} from '../../utils/opportunityAvailability';


// ======================================================
// INDICADOR TEMPORAL DE OPORTUNIDAD
// F3.C.17
// ======================================================

export default function OpportunityTemporalBadge({

  oportunidad,

  style,

  textStyle,

}) {

  const ahora = new Date();

  const situacion =
    obtenerSituacionTemporal(
      oportunidad,
      ahora
    );

  if (
    situacion !== 'EN_CURSO' ||
    !esOportunidadPublicadaVigente(
      oportunidad,
      ahora
    )
  ) {

    return null;

  }

  return (

    <AppBadge

      label="En curso"

      variant="success"

      style={style}

      textStyle={textStyle}

    />

  );

}