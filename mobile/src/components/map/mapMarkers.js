import {
  getCategoryVisual,
} from '../../theme/categoryVisuals';

import {
  getMapIcon,
} from './mapIcons';

import { colors } from '../../theme';
import {
  esUbicacionAproximada,
} from './mapLocationUtils';


// ======================================================
// DIMENSIONES DEL MARCADOR INDIVIDUAL
// ======================================================

export const individualMarkerSize = {

  width: 40,

  height: 48,

};


// ======================================================
// CREAR MARCADOR SVG SEGÚN CATEGORÍA
// ======================================================

export function crearMarcadorIndividual(
  oportunidad
) {

  const categoria =
    oportunidad?.tipo_actividad ?? '';

  const visual =
    getCategoryVisual(categoria);



  const color =
    visual.iconColor;

  const icono =
    getMapIcon(visual.icon);

  const aproximada =
    esUbicacionAproximada(oportunidad);


  return `

    <div class="opportunity-pin">

      <svg

        class="opportunity-pin-shape"

        xmlns="http://www.w3.org/2000/svg"

        width="40"

        height="48"

        viewBox="0 0 40 48"

        aria-hidden="true"

      >

        <path

          d="
            M20 2
            C10 2 2 10 2 20
            C2 30 12 39 20 46
            C28 39 38 30 38 20
            C38 10 30 2 20 2
            Z
          "

          fill="${color}"

          stroke="#FFFFFF"

          stroke-width="2.5"

          stroke-linejoin="round"

        />

      </svg>


      <div class="opportunity-pin-icon">

        ${icono}

      </div>


      ${aproximada ? `

        <div

          class="approximate-pin-badge"

          aria-hidden="true"

        >

          <svg

            xmlns="http://www.w3.org/2000/svg"

            width="12"

            height="12"

            viewBox="0 0 24 24"

            fill="none"

            stroke="${colors.primaryDark}"

            stroke-width="2.5"

          >

            <circle cx="12" cy="12" r="8"/>

            <circle
              cx="12"
              cy="12"
              r="2.5"
              fill="${colors.primaryDark}"
              stroke="none"
            />

          </svg>

        </div>

      ` : ''}

    </div>

  `;

}

// ======================================================
// DIMENSIONES DEL MARCADOR AGRUPADO
// ======================================================

export function obtenerDimensionesMarcadorAgrupado(
  cantidad
) {

  if (cantidad >= 100) {

    return {
      size: 60,
      fontSize: 18,
    };

  }

  if (cantidad >= 20) {

    return {
      size: 54,
      fontSize: 20,
    };

  }

  if (cantidad >= 10) {

    return {
      size: 48,
      fontSize: 18,
    };

  }

  return {
    size: 42,
    fontSize: 16,
  };

}


// ======================================================
// CREAR MARCADOR AGRUPADO
// ======================================================

export function crearMarcadorAgrupado(
  cantidad
) {

  const {
    size,
    fontSize,
  } = obtenerDimensionesMarcadorAgrupado(
    cantidad
  );

  return `

    <div

      class="group-marker"

      style="
        width: ${size}px;
        height: ${size}px;
        font-size: ${fontSize}px;
        background-color: ${colors.primaryDark};
      "

      aria-hidden="true"

    >

      <span class="group-marker-count">

        ${cantidad}

      </span>

    </div>

  `;

}

// ======================================================
// CALCULAR DISTANCIA GEOGRÁFICA EN KILÓMETROS
// ======================================================

export function calcularDistanciaGeograficaKm(
  origen,
  destino
) {

  if (

    !tieneCoordenadasValidas(origen) ||

    !tieneCoordenadasValidas(destino)

  ) {

    return null;

  }


  const radioTierraKm = 6371;


  const convertirARadianes = grados =>

    grados * Math.PI / 180;


  const latitud1 = Number(origen.latitud);

  const longitud1 = Number(origen.longitud);

  const latitud2 = Number(destino.latitud);

  const longitud2 = Number(destino.longitud);


  const diferenciaLatitud =

    convertirARadianes(
      latitud2 - latitud1
    );


  const diferenciaLongitud =

    convertirARadianes(
      longitud2 - longitud1
    );


  const latitud1Rad =

    convertirARadianes(latitud1);


  const latitud2Rad =

    convertirARadianes(latitud2);


  const a =

    Math.sin(diferenciaLatitud / 2) ** 2 +

    Math.cos(latitud1Rad) *

    Math.cos(latitud2Rad) *

    Math.sin(diferenciaLongitud / 2) ** 2;


  // Evitar errores numéricos de punto flotante.

  const aNormalizado =

    Math.min(1, Math.max(0, a));


  const c =

    2 * Math.atan2(

      Math.sqrt(aNormalizado),

      Math.sqrt(1 - aNormalizado)

    );


  return radioTierraKm * c;

}

// ======================================================
// FORMATEAR DISTANCIA GEOGRÁFICA
// ======================================================

export function formatearDistanciaKm(valor) {

  if (

    valor == null ||

    (
      typeof valor === 'string' &&
      valor.trim() === ''
    ) ||

    (
      typeof valor !== 'number' &&
      typeof valor !== 'string'
    )

  ) {

    return null;

  }


  const distancia = Number(valor);


  if (

    !Number.isFinite(distancia) ||

    distancia < 0

  ) {

    return null;

  }


  const metros = Math.round(
    distancia * 1000
  );


  if (metros < 1000) {

    return `${metros.toLocaleString('es-AR')} m`;

  }


  const kilometros = distancia.toLocaleString(

    'es-AR',

    {

      minimumFractionDigits: 0,

      maximumFractionDigits: 1,

    }

  );


  return `${kilometros} km`;

}