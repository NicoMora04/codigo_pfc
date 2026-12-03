import React, {
  useMemo,
  useCallback,
  useState,
  useEffect,
  useRef,
} from 'react';
import {
  View,
  StyleSheet,
  Linking,
} from 'react-native';

import SkeletonLoader
  from './feedback/SkeletonLoader';

import ErrorState
  from './feedback/ErrorState';

import {
  obtenerRadioAproximado,
  esUbicacionAproximada,
  tieneCoordenadasValidas,
  obtenerOportunidadesGeolocalizadas,
  agruparPorCoordenadas,
} from './map/mapLocationUtils';

import {
  mapMotionStyles,
} from './map/mapMotionStyles';

import useReducedMotion
  from '../hooks/useReducedMotion';

import { colors } from '../theme';

import {
  crearControlesMapa,
} from './map/mapControls';

import {
  mapControlStyles,
} from './map/mapControlStyles';

import {
  WebView
} from 'react-native-webview';

import {
  crearMarcadorIndividual,
  individualMarkerSize,
  crearMarcadorAgrupado,
  obtenerDimensionesMarcadorAgrupado,
} from './map/mapMarkers';

import {
  crearPopupOportunidad,
  crearPopupAgrupado,
} from './map/mapPopups';

import {
  serializarParaScript,
} from './map/mapPopupUtils';

import {
  mapPopupStyles,
} from './map/mapPopupStyles';

// ======================================================
// VALORES PREDETERMINADOS ESTABLES
// ======================================================

const ARRAY_VACIO = Object.freeze([]);
const ORIGENES_WEBVIEW = Object.freeze(['*']);

function MapaLeaflet({
   oportunidades = ARRAY_VACIO,

  zoom = 13,

  onVerDetalle,

  mostrarBotonDetalle = true,

  ubicacionUsuario = null,

  tipoUbicacionUsuario = null,

  rutaCoordenadas = ARRAY_VACIO,

  height = 400,

  borderRadius = 0,
  mostrarZoom = true,

mostrarControlCentrado = true,

mostrarControlEncuadre = true,
memoriaVistaMapa = null,

}) {

const reduceMotion = useReducedMotion();
// ======================================================
// ESTADO DE INICIALIZACIÓN DEL MAPA
// ======================================================

const [estadoMapa, setEstadoMapa] =
  useState('CARGANDO');

const [intentoMapa, setIntentoMapa] =
  useState(0);

const temporizadorMapa = useRef(null);
  // =====================================================
  // OPORTUNIDADES CON COORDENADAS VÁLIDAS
  // =====================================================

 const oportunidadesValidas = useMemo(

  () => obtenerOportunidadesGeolocalizadas(
    oportunidades
  ),

  [oportunidades]

);

  // =====================================================
  // UBICACIÓN DEL USUARIO VÁLIDA
  // =====================================================

const ubicacionUsuarioValida =

  tieneCoordenadasValidas(
    ubicacionUsuario
  );

  // =====================================================
  // CENTRO INICIAL
  // =====================================================

  /*
    Siempre damos una vista inicial a Leaflet.

    Esto evita que el WebView quede gris mientras espera
    que se ejecute fitBounds().
  */

  const centroLatitud =

    ubicacionUsuarioValida

      ? Number(
          ubicacionUsuario.latitud
        )

      : oportunidadesValidas.length > 0

        ? Number(
            oportunidadesValidas[0]
              .latitud
          )

        : -31.6333;


  const centroLongitud =

    ubicacionUsuarioValida

      ? Number(
          ubicacionUsuario.longitud
        )

      : oportunidadesValidas.length > 0

        ? Number(
            oportunidadesValidas[0]
              .longitud
          )

        : -60.7000;


  // =====================================================
  // CLAVE DINÁMICA
  // =====================================================

  const claveMapa =
    JSON.stringify({

      oportunidades:
        oportunidadesValidas.map(
          (oportunidad) => ({

            id:
              oportunidad.id_oportunidad,

            latitud:
              Number(
                oportunidad.latitud
              ),

            longitud:
              Number(
                oportunidad.longitud
              ),

            radioKm:
              Number(
                oportunidad.radio_km
              ) || 0,

          })
        ),

      ubicacionUsuario:
        ubicacionUsuarioValida
          ? {

              latitud:
                Number(
                  ubicacionUsuario.latitud
                ),

              longitud:
                Number(
                  ubicacionUsuario.longitud
                ),

              tipo:
                tipoUbicacionUsuario,

            }
          : null,

      ruta:
        Array.isArray(
          rutaCoordenadas
        )
          ? rutaCoordenadas
          : [],

    });

// ======================================================
// RECUPERAR CONTEXTO GEOGRÁFICO GUARDADO
// ======================================================

const vistaInicialGuardada = useMemo(() => {

  const contexto = memoriaVistaMapa?.current;

  if (!contexto) {
    return null;
  }

  if (contexto.claveMapa !== claveMapa) {
    return null;
  }

  const vista = contexto.vista;

  if (
    !vista ||
    !tieneCoordenadasValidas(vista)
  ) {
    return null;
  }

  if (
    !Number.isFinite(vista.zoom) ||
    vista.zoom < 0 ||
    vista.zoom > 19
  ) {
    return null;
  }

  return {

    latitud: Number(vista.latitud),

    longitud: Number(vista.longitud),

    zoom: vista.zoom,

  };

}, [

  memoriaVistaMapa,

  claveMapa,

  reduceMotion,

]);

  // =====================================================
  // ZONAS APROXIMADAS
  // =====================================================

  /*
    Se dibujan normalmente, pero NO se agregan al fitBounds.

    El encuadre usa el centro de cada oportunidad.
  */

  const zonasAproximadas =

    oportunidadesValidas

      .filter(esUbicacionAproximada)

      .map(
        (
          oportunidad,
          indice
        ) => {

          const latitud =
            Number(
              oportunidad.latitud
            );


          const longitud =
            Number(
              oportunidad.longitud
            );


          const radioKm =
          obtenerRadioAproximado(oportunidad);


          const radioMetros =
            radioKm *
            1000;

          const contenidoPopup = crearPopupOportunidad(

              oportunidad,

              {
                mostrarBotonDetalle,
              }

            );
          
         return `

          L.circle(

            [
              ${latitud},
              ${longitud}
            ],

            {

              radius:
                ${radioMetros},

              color:
                '${colors.mapApproximate}',

              fillColor:
                '${colors.accent}',

              fillOpacity:
                0.35,

              opacity:
                0.90,

              weight:
                2,

              dashArray:
                '7 5',

              lineCap:
                'round',

              lineJoin:
                'round',

              className:
                'approximate-area'

            }

          )

          .addTo(map)

          .bindPopup(

            ${serializarParaScript(
              contenidoPopup
            )},

            {

              className: 'opportunity-popup',

              minWidth: 180,

              maxWidth: 250,

              maxHeight: 240,

              autoPan: true,

              autoPanPadding: [8, 8],

            }

          );

        `;

        }
      )

      .join('\n');


  // =====================================================
  // AGRUPAR OPORTUNIDADES
  // =====================================================

 const oportunidadesAgrupadas = useMemo(

  () => agruparPorCoordenadas(
    oportunidadesValidas
  ),

  [oportunidadesValidas]

);

  // =====================================================
  // MARCADORES
  // =====================================================

  const marcadores =

  oportunidadesAgrupadas

    .map(
        (grupo) => {

          const primera =
            grupo[0];


          const latitud =
            Number(
              primera.latitud
            );


          const longitud =
            Number(
              primera.longitud
            );


          // ===============================================
          // VARIAS OPORTUNIDADES EN EL MISMO PUNTO
          // ===============================================

          if (
            grupo.length > 1
          ) {

          const contenidoPopup = crearPopupAgrupado(

            grupo,

            {
              mostrarBotonDetalle,
            }

          );

            const iconoAgrupado =
  crearMarcadorAgrupado(
    grupo.length
  );


const dimensionesAgrupacion =
  obtenerDimensionesMarcadorAgrupado(
    grupo.length
  );

    return `

  L.marker(

    [
      ${latitud},
      ${longitud}
    ],

    {

      title:
        ${JSON.stringify(
          `${grupo.length} oportunidades en esta ubicación`
        )},

      icon: L.divIcon({

        className:
          'group-marker-wrapper',

        html:
          ${JSON.stringify(
            iconoAgrupado
          )},

        iconSize: [

          ${dimensionesAgrupacion.size},

          ${dimensionesAgrupacion.size}

        ],

        iconAnchor: [

          ${dimensionesAgrupacion.size / 2},

          ${dimensionesAgrupacion.size / 2}

        ],

        popupAnchor: [

          0,

          -${dimensionesAgrupacion.size / 2}

        ],

      }),

    }

  )

  .addTo(map)

  .bindPopup(

  ${serializarParaScript(
    contenidoPopup
  )},

  {

    className: 'opportunity-popup',

    minWidth: 180,

    maxWidth: 250,

    maxHeight: 240,

    autoPan: true,

    autoPanPadding: [8, 8],

  }

);

`;

          }


          // ===============================================
          // UNA SOLA OPORTUNIDAD
          // ===============================================

          const oportunidad = primera;


const iconoIndividual =

  crearMarcadorIndividual(
    oportunidad
  );


const titulo =

  oportunidad.titulo ||

  'Oportunidad';


const tituloMarcador =

  esUbicacionAproximada(oportunidad)

    ? `${titulo} — Ubicación aproximada`

    : `${titulo} — Ubicación exacta`;


const contenidoPopup = crearPopupOportunidad(

  oportunidad,

  {
    mostrarBotonDetalle,
  }

);


return `

  L.marker(

    [
      ${latitud},
      ${longitud}
    ],

    {

      title:
        ${serializarParaScript(tituloMarcador)},

      icon: L.divIcon({

        className:
          'opportunity-marker',

        html:
          ${serializarParaScript(
            iconoIndividual
          )},

        iconSize: [

          ${individualMarkerSize.width},

          ${individualMarkerSize.height}

        ],

        iconAnchor: [

          ${individualMarkerSize.width / 2},

          ${individualMarkerSize.height}

        ],

        popupAnchor: [

          0,

          -${individualMarkerSize.height - 6}

        ],

      })

    }

  )

  .addTo(map)

  .bindPopup(

    ${serializarParaScript(
      contenidoPopup
    )},

    {

      className: 'opportunity-popup',

      minWidth: 180,

      maxWidth: 250,

      maxHeight: 210,

      autoPan: true,

      autoPanPadding: [8, 8],

    }

  );

`;

        }
      )

      .join('\n');


  // =====================================================
  // MARCADOR DEL USUARIO
  // =====================================================

  const textoUbicacionUsuario =

    tipoUbicacionUsuario ===
      'MANUAL'

      ? 'Ubicación seleccionada'

      : 'Tu ubicación actual';


  const marcadorUsuario =

    ubicacionUsuarioValida

      ? `
        const iconoUsuario =
          L.divIcon({

            className:
              '',

            html:
              \`
                <div
                  style="
                    width: 14px;
                    height: 14px;

                    border-radius: 50%;

                    background-color: #2563EB;

                    border: 3px solid white;

                    box-shadow:
                      0 2px 7px
                      rgba(0,0,0,0.4);
                  "
                >
                </div>
              \`,

            iconSize:
              [14, 14],

            iconAnchor:
              [7, 7]

          });


        L.marker(
          [
            ${Number(
              ubicacionUsuario.latitud
            )},

            ${Number(
              ubicacionUsuario.longitud
            )}
          ],
          {
            icon:
              iconoUsuario,

            zIndexOffset:
              1000
          }
        )
        .addTo(map)
        .bindPopup(
          ${JSON.stringify(
            `<strong>${textoUbicacionUsuario}</strong>`
          )}
        );
      `

      : '';


  // =====================================================
  // RUTA OPENROUTESERVICE
  // =====================================================

 const rutaLeaflet = useMemo(() => {

  if (
    !Array.isArray(rutaCoordenadas) ||
    rutaCoordenadas.length < 2
  ) {
    return ARRAY_VACIO;
  }

  return rutaCoordenadas

    .filter(coordenada =>

      Array.isArray(coordenada) &&

      coordenada.length >= 2 &&

      coordenada[0] != null &&

      coordenada[1] != null &&

      String(coordenada[0]).trim() !== '' &&

      String(coordenada[1]).trim() !== ''

    )

    .map(coordenada => [

      Number(coordenada[1]),

      Number(coordenada[0]),

    ])

    .filter(([latitud, longitud]) =>

      tieneCoordenadasValidas({
        latitud,
        longitud,
      })

    );

}, [rutaCoordenadas]);

  // =====================================================
  // POLYLINE
  // =====================================================

  const rutaHtml =

    rutaLeaflet.length > 1

      ? `
        L.polyline(
          ${JSON.stringify(
            rutaLeaflet
          )},
          {
            color:
  '${colors.mapRoute}',

            weight:
              5,

            opacity:
              0.85
          }
        )
        .addTo(map);
      `

      : '';


  // =====================================================
  // PUNTOS PARA EL ENCUADRE
  // =====================================================

  /*
    La regla es simple:

    oportunidades
    +
    ubicación del usuario si existe
    +
    ruta si existe
  */

  const puntosEncuadre = [

    ...oportunidadesValidas.map(
      (oportunidad) => [

        Number(
          oportunidad.latitud
        ),

        Number(
          oportunidad.longitud
        )

      ]
    ),


    ...(ubicacionUsuarioValida

      ? [[

          Number(
            ubicacionUsuario.latitud
          ),

          Number(
            ubicacionUsuario.longitud
          )

        ]]

      : []),


    ...rutaLeaflet,

  ];


  const puntosEncuadreValidos =
    puntosEncuadre.filter(
      (
        [
          latitud,
          longitud
        ]
      ) =>

        Number.isFinite(
          latitud
        ) &&

        Number.isFinite(
          longitud
        )
    );
    // ======================================================
// CONTROLES PERSONALIZADOS
// ======================================================

const controlesMapaHtml = crearControlesMapa({

  mostrarZoom,

  mostrarCentrado:

    mostrarControlCentrado &&
    Boolean(ubicacionUsuarioValida),

  mostrarEncuadre:

    mostrarControlEncuadre &&
    puntosEncuadreValidos.length > 0,

});


const coordenadasCentrado = ubicacionUsuarioValida

  ? [

      Number(ubicacionUsuario.latitud),

      Number(ubicacionUsuario.longitud),

    ]

  : null;


  // =====================================================
  // HTML
  // =====================================================

  const html = `

  <!DOCTYPE html>

  <html

    lang="es"

    class="${reduceMotion ? 'reduce-motion' : ''}"

  >

      <head>

        <meta
          name="viewport"
          content="
            width=device-width,
            initial-scale=1.0,
            maximum-scale=1.0,
            user-scalable=no
          "
        />


        <link
          rel="stylesheet"
          href="
            https://unpkg.com/leaflet@1.9.4/dist/leaflet.css
          "
        />


        <style>

          html,
          body,
          #map {

            height: 100%;
            width: 100%;

            margin: 0;
            padding: 0;

          }

          #map {

            opacity: 0;

          }


        


          button {

            cursor:
              pointer;

          }
          /* =================================================== */
          /* MARCADORES INDIVIDUALES                             */
          /* =================================================== */

          .opportunity-marker {

            background: transparent;

            border: none;

          }


          .opportunity-pin {

            position: relative;

            width: 40px;

            height: 48px;

            display: block;

          }


          .opportunity-pin-shape {

            position: absolute;

            top: 0;

            left: 0;

            overflow: visible;

            filter: drop-shadow(
              0 3px 3px rgba(17, 24, 39, 0.28)
            );

          }


          .opportunity-pin-icon {

            position: absolute;

            top: 10px;

            left: 0;

            width: 40px;

            height: 21px;

            display: flex;

            align-items: center;

            justify-content: center;

            pointer-events: none;

          }


          .opportunity-pin-icon svg {

            display: block;

          }    
          
          /* =================================================== */
            /* MARCADORES AGRUPADOS                                */
            /* =================================================== */

            .group-marker-wrapper {

              background: transparent;

              border: none;

            }


            .group-marker {

              box-sizing: border-box;

              position: relative;

              display: flex;

              align-items: center;

              justify-content: center;

              border-radius: 50%;

              border: 3px solid #FFFFFF;

              color: #FFFFFF;

              font-family:
                -apple-system,
                BlinkMacSystemFont,
                "Segoe UI",
                Arial,
                sans-serif;

              font-weight: 700;

              box-shadow:
                0 0 0 4px rgba(31, 111, 92, 0.22),
                0 3px 8px rgba(17, 24, 39, 0.28);

            }


            .group-marker-count {

              position: relative;

              line-height: 1;

              text-align: center;

              pointer-events: none;

            }

            /* =================================================== */
            /* DISTINTIVO DE UBICACIÓN APROXIMADA                  */
            /* =================================================== */

            .approximate-pin-badge {

              position: absolute;

              top: 0;

              right: 0;

              width: 18px;

              height: 18px;

              box-sizing: border-box;

              border-radius: 50%;

              background-color: ${colors.accent};

              border: 2px solid #FFFFFF;

              display: flex;

              align-items: center;

              justify-content: center;

              box-shadow:
                0 2px 4px rgba(17, 24, 39, 0.20);

              pointer-events: none;

            }


            .approximate-pin-badge svg {

              display: block;

            }
            ${mapPopupStyles}  
            ${mapControlStyles}
            ${mapMotionStyles}

        </style>

      </head>


      <body>

        <div id="map"></div>

        <script>

  window.notificarEstadoMapa = function(tipo) {

    if (
      window.ReactNativeWebView &&
      window.ReactNativeWebView.postMessage
    ) {

      window.ReactNativeWebView.postMessage(

        JSON.stringify({
          tipo: tipo
        })

      );

    }

  };


  window.addEventListener('error', function(event) {

    if (event instanceof ErrorEvent) {

      console.error(
        'Error interno del mapa:',
        event.message
      );

      if (!window.mapaInicializado) {

        window.notificarEstadoMapa(
          'MAPA_ERROR'
        );

      }

    }

  });


  window.addEventListener(
    'unhandledrejection',
    function(event) {

      console.error(
        'Error asincrónico del mapa:',
        event.reason
      );

      if (!window.mapaInicializado) {

        window.notificarEstadoMapa(
          'MAPA_ERROR'
        );

      }

    }
  );

</script>


<script

  src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"

  onerror="window.notificarEstadoMapa('MAPA_ERROR')"

></script>

<script>

  // ==============================================
  // ICONOS PREDETERMINADOS DE LEAFLET
  // ==============================================

  delete L.Icon.Default.prototype._getIconUrl;

  L.Icon.Default.mergeOptions({

    iconRetinaUrl:
      'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',

    iconUrl:
      'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',

    shadowUrl:
      'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png'

  });

          // ==============================================
          // VER DETALLE
          // ==============================================

          function verDetalle(
            idOportunidad
          ) {
            enviarVistaActual();

            if (
              window.ReactNativeWebView &&
              window.ReactNativeWebView
                .postMessage
            ) {

              window
                .ReactNativeWebView
                .postMessage(

                  JSON.stringify({

                    tipo:
                      'VER_DETALLE',

                    idOportunidad:
                      idOportunidad

                  })

                );

            }

          }

          // ==============================================
// ACCIONES DE LAS TARJETAS EMERGENTES
// ==============================================

document.addEventListener(

  'click',

  function(event) {

    const elemento = event.target;

    const boton =

      elemento &&
      typeof elemento.closest === 'function'

        ? elemento.closest(
            '.map-popup-button'
          )

        : null;


    if (!boton) {
      return;
    }


    const idOportunidad =
      boton.getAttribute(
        'data-oportunidad-id'
      );


    if (!idOportunidad) {
      return;
    }


    event.preventDefault();

    event.stopPropagation();


    verDetalle(idOportunidad);

  }

);


          // ==============================================
              // CREACIÓN DEL MAPA
              // ==============================================

              /*
                Leaflet recibe una vista de respaldo para poder
                inicializar correctamente el mapa.

                El mapa permanece oculto hasta calcular el
                encuadre definitivo.
              */

              const map =
              L.map(
                'map',
                {
                  zoomControl:
                    false,

                  dragging:
                    true,

                  touchZoom:
                    true,

                  doubleClickZoom:
                    true,

                  zoomAnimation:
                    false,

                  fadeAnimation:
                    false,

                  markerZoomAnimation:
                    false
                }
              )
                .setView(
                  [
                    ${centroLatitud},
                    ${centroLongitud}
                  ],
                  ${zoom},
                  {
                    animate:
                      false
                  }
                );


              // ==============================================
              // PUNTOS DE ENCUADRE
              // ==============================================

              const puntosEncuadre =
                ${JSON.stringify(
                  puntosEncuadreValidos
                )};

             

             


          // ==============================================
          // OPENSTREETMAP
          // ==============================================

          L.tileLayer(

            'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',

            {

              maxZoom:
                19,

              attribution:
                '&copy; OpenStreetMap contributors'

            }

          )
          .addTo(
            map
          );


          // ==============================================
          // ELEMENTOS
          // ==============================================

          ${zonasAproximadas}

          ${marcadores}

          ${marcadorUsuario}

          ${rutaHtml}

          // ==============================================
// ESTADO VISUAL DEL MARCADOR SELECCIONADO
// ==============================================

let marcadorSeleccionado = null;


function limpiarMarcadorSeleccionado() {

  if (marcadorSeleccionado) {

    marcadorSeleccionado.classList.remove(
      'is-selected'
    );

    marcadorSeleccionado = null;

  }

}


// ==============================================
// APERTURA DE POPUP
// ==============================================

map.on('popupopen', function(event) {

  limpiarMarcadorSeleccionado();


  const popup = event.popup;


  const origen = popup._source;


  if (!(origen instanceof L.Marker)) {

    return;

  }


  const elemento = origen.getElement();


  if (!elemento) {

    return;

  }


  const esMarcadorOportunidad =

    elemento.classList.contains(
      'opportunity-marker'
    ) ||

    elemento.classList.contains(
      'group-marker-wrapper'
    );


  if (!esMarcadorOportunidad) {

    return;

  }


  elemento.classList.add(
    'is-selected'
  );


  marcadorSeleccionado = elemento;

});


// ==============================================
// CIERRE DE POPUP
// ==============================================

map.on('popupclose', function() {

  limpiarMarcadorSeleccionado();

});

const movimientoReducido = ${JSON.stringify(
  Boolean(reduceMotion)
)};

// ==============================================
// PERSISTENCIA DE LA VISTA GEOGRÁFICA
// ==============================================

const persistirVista = ${JSON.stringify(
  Boolean(memoriaVistaMapa)
)};


const vistaGuardada = ${serializarParaScript(
  vistaInicialGuardada
)};


let vistaMapaInicializada = false;


function enviarVistaActual() {

  if (
    !persistirVista ||
    !vistaMapaInicializada
  ) {
    return;
  }

  if (
    !window.ReactNativeWebView ||
    !window.ReactNativeWebView.postMessage
  ) {
    return;
  }


  const centro = map.wrapLatLng(
    map.getCenter()
  );


  window.ReactNativeWebView.postMessage(

    JSON.stringify({

      tipo: 'VISTA_MAPA',

      latitud: centro.lat,

      longitud: centro.lng,

      zoom: map.getZoom(),

    })

  );

}
  // ==============================================
// GUARDAR POSICIÓN AL FINALIZAR UN MOVIMIENTO
// ==============================================

if (persistirVista) {

  map.on('moveend', enviarVistaActual);

}

        // ==============================================
          // ENCUADRE DEFINITIVO
          // ==============================================

          function ajustarVistaFinal(animar = false) {
            const animacionActiva = animar && !movimientoReducido;

            const contenedorMapa =
              document.getElementById(
                'map'
              );


            try {

              /*
                Primero se informa a Leaflet el tamaño real
                que finalmente tiene el WebView.
              */

              map.invalidateSize({
                pan:
                  false,

                animate:
                  false
              });


              if (
                puntosEncuadre.length ===
                0
              ) {

                map.setView(
                  [
                    ${centroLatitud},
                    ${centroLongitud}
                  ],
                  ${zoom},
                  {
                    animate: animacionActiva,
  duration: 0.35
                  }
                );

              }
              else if (
                puntosEncuadre.length ===
                1
              ) {

                map.setView(
                  puntosEncuadre[0],
                  ${zoom},
                  {
                    animate: animacionActiva,
                    duration: 0.35
                  }
                );

              }
              else {

                const limites =
                  L.latLngBounds(
                    puntosEncuadre
                  );


                if (
                  limites.isValid()
                ) {

                  map.fitBounds(
                    limites,
                    {
                      paddingTopLeft:
                        [35, 35],

                      paddingBottomRight:
                        [35, 35],

                      /*
                        Evita acercamientos excesivos cuando
                        origen y destino están muy próximos.
                      */
                      maxZoom:
                        16,

                      animate: animacionActiva,
                      duration: 0.35,
                  }
                  );

                }

              }

            }
            catch (
              error
            ) {

              console.log(
                'Error ajustando vista final:',
                error
              );

            }
            finally {

              /*
                El usuario solamente ve el mapa después de que
                centro y zoom quedaron determinados.
              */

              requestAnimationFrame(
                () => {

                  contenedorMapa.style.opacity =
                    '1';

                }
              );

            }

          }

        // ==============================================
// CONTROLES PERSONALIZADOS DEL MAPA
// ==============================================

const coordenadasCentrado =

  ${serializarParaScript(
    coordenadasCentrado
  )};


const CustomMapControl = L.Control.extend({

  options: {

    position: 'topright',

  },


  onAdd: function(map) {

    const contenedor = L.DomUtil.create(

      'div',

      'map-custom-controls'

    );


    contenedor.innerHTML =

      ${serializarParaScript(
        controlesMapaHtml
      )};


    // Evitar que las interacciones con los botones
    // se propaguen hacia el mapa.

    L.DomEvent.disableClickPropagation(
      contenedor
    );

    L.DomEvent.disableScrollPropagation(
      contenedor
    );


    const botonAcercar =

      contenedor.querySelector(
        '[data-map-action="zoom-in"]'
      );


    const botonAlejar =

      contenedor.querySelector(
        '[data-map-action="zoom-out"]'
      );


    const actualizarEstadoZoom = function() {

      if (botonAcercar) {

        botonAcercar.disabled =

          map.getZoom() >= map.getMaxZoom();

      }

      if (botonAlejar) {

        botonAlejar.disabled =

          map.getZoom() <= map.getMinZoom();

      }

    };


    contenedor.addEventListener(

      'click',

      function(event) {

        const elemento = event.target;


        const boton =

          elemento &&
          typeof elemento.closest === 'function'

            ? elemento.closest(
                '[data-map-action]'
              )

            : null;


        if (!boton || boton.disabled) {

          return;

        }


        const accion = boton.getAttribute(
          'data-map-action'
        );


        event.preventDefault();

        event.stopPropagation();


        switch (accion) {

          // ACERCAR

          case 'zoom-in':

            map.zoomIn(1, {
              animate: false,
            });

            break;


          // ALEJAR

          case 'zoom-out':

            map.zoomOut(1, {
              animate: false,
            });

            break;


          // CENTRAR UBICACIÓN

          case 'center-location':

  if (coordenadasCentrado) {

    map.closePopup();

    map.stop();


    const zoomDestino = Math.min(

      map.getMaxZoom(),

      Math.max(

        map.getZoom(),

        14

      )

    );


    map.setView(

      coordenadasCentrado,

      zoomDestino,

      {

        animate: !movimientoReducido,

        duration: 0.35,

      }

    );

  }

  break;
           

          // ENCUADRAR RESULTADOS

          case 'fit-opportunities':

            map.closePopup();
              map.stop();

            ajustarVistaFinal(true);

            break;

        }


        actualizarEstadoZoom();

      }

    );


    this.actualizarEstadoZoom =
      actualizarEstadoZoom;


    map.on(

      'zoomend zoomlevelschange',

      actualizarEstadoZoom

    );


    actualizarEstadoZoom();


    return contenedor;

  },


  onRemove: function(map) {

    if (this.actualizarEstadoZoom) {

      map.off(

        'zoomend zoomlevelschange',

        this.actualizarEstadoZoom

      );

    }

  },

});


new CustomMapControl().addTo(map);
          // Esperamos a que el WebView tenga sus dimensiones reales.

      setTimeout(

  function() {

    if (vistaGuardada) {

      try {

        map.invalidateSize({

          pan: false,

          animate: false,

        });


        const zoomGuardado = Math.max(

          map.getMinZoom(),

          Math.min(

            map.getMaxZoom(),

            vistaGuardada.zoom

          )

        );


        map.setView(

          [

            vistaGuardada.latitud,

            vistaGuardada.longitud,

          ],

          zoomGuardado,

          {
            animate: false,
          }

        );


        requestAnimationFrame(function() {

          document.getElementById(
            'map'
          ).style.opacity = '1';

        });

      } catch (error) {

        ajustarVistaFinal(false);

      }

    } else {

      ajustarVistaFinal(false);

    }


    vistaMapaInicializada = true;

    enviarVistaActual();
    window.mapaInicializado = true;

window.notificarEstadoMapa(
  'MAPA_LISTO'
);

  },

  250

);

        

        </script>

      </body>

    </html>
  `;

  // ======================================================
// FUENTE ESTABLE DEL WEBVIEW
// ======================================================

const fuenteMapa = useMemo(

  () => ({
    html,
  }),

  [html]

);
// ======================================================
// REINTENTAR INICIALIZACIÓN DEL MAPA
// ======================================================

const reintentarMapa = useCallback(() => {

  setEstadoMapa('CARGANDO');

  setIntentoMapa(
    intento => intento + 1
  );

}, []);

// ======================================================
// CONTROLAR TIEMPO DE INICIALIZACIÓN
// ======================================================

useEffect(() => {

  if (estadoMapa !== 'CARGANDO') {
    return;
  }

  temporizadorMapa.current = setTimeout(() => {

    setEstadoMapa(actual =>

      actual === 'CARGANDO'

        ? 'ERROR'

        : actual

    );

  }, 15000);


  return () => {

    if (temporizadorMapa.current) {

      clearTimeout(
        temporizadorMapa.current
      );

      temporizadorMapa.current = null;

    }

  };

}, [
  estadoMapa,
  intentoMapa,
  fuenteMapa,
]);

  // =====================================================
  // MENSAJES WEBVIEW -> REACT NATIVE
  // =====================================================

const manejarMensajeMapa = useCallback((event) => {

  try {

    const mensaje = JSON.parse(
      event.nativeEvent.data
    );

    // ======================================================
// ESTADOS DE INICIALIZACIÓN DEL MAPA
// ======================================================

if (mensaje.tipo === 'MAPA_LISTO') {

  setEstadoMapa(actual =>

    actual === 'CARGANDO'

      ? 'LISTO'

      : actual

  );

  return;

}


if (mensaje.tipo === 'MAPA_ERROR') {

  setEstadoMapa(actual =>

    actual === 'CARGANDO'

      ? 'ERROR'

      : actual

  );

  return;

}


    // ==================================================
    // GUARDAR CENTRO Y ZOOM
    // ==================================================

    if (mensaje.tipo === 'VISTA_MAPA') {

      if (!memoriaVistaMapa) {
        return;
      }

      const vista = {

        latitud: mensaje.latitud,

        longitud: mensaje.longitud,

        zoom: mensaje.zoom,

      };


      if (

        !tieneCoordenadasValidas(vista) ||

        !Number.isFinite(vista.zoom) ||

        vista.zoom < 0 ||

        vista.zoom > 19

      ) {
        return;
      }


      memoriaVistaMapa.current = {

        claveMapa,

        vista: {

          latitud: Number(vista.latitud),

          longitud: Number(vista.longitud),

          zoom: vista.zoom,

        },

      };

      return;

    }


    // ==================================================
    // NAVEGAR AL DETALLE DE UNA OPORTUNIDAD
    // ==================================================

    if (

      mensaje.tipo !== 'VER_DETALLE' ||

      !mostrarBotonDetalle ||

      mensaje.idOportunidad == null

    ) {
      return;
    }


    const oportunidadValida =

      oportunidadesValidas.find(

        oportunidad =>

          oportunidad.id_oportunidad != null &&

          String(oportunidad.id_oportunidad) ===
          String(mensaje.idOportunidad)

      );


    if (!oportunidadValida) {
      return;
    }


    onVerDetalle?.(
      oportunidadValida.id_oportunidad
    );

  } catch (error) {

    console.warn(

      'Error procesando mensaje del mapa:',

      error.message

    );

  }

}, [

  oportunidadesValidas,

  mostrarBotonDetalle,

  onVerDetalle,

  memoriaVistaMapa,

  claveMapa,

]);

const controlarNavegacionMapa = useCallback(
  solicitud => {

    const url = solicitud?.url;

    if (!url) {
      return false;
    }

    // Permitir el documento local del mapa.

    if (url === 'about:blank') {
      return true;
    }

    // Permitir únicamente los enlaces externos
    // correspondientes a la atribución de OpenStreetMap.

    const enlaceOpenStreetMap =

      /^https:\/\/(?:www\.)?openstreetmap\.org(?:\/|$)/i
        .test(url);


    if (enlaceOpenStreetMap) {

      Linking.openURL(url).catch(() => {

        console.warn(
          'No se pudo abrir el enlace de OpenStreetMap.'
        );

      });

      return false;

    }


    return false;

  },
  []
);

  // =====================================================
  // RENDER
  // =====================================================

  return (

  <View

    style={[

      styles.container,

      {
        height,
        borderRadius,
      },

    ]}

  >

    {estadoMapa !== 'ERROR' && (

      <WebView

        key={`${claveMapa}-${intentoMapa}`}

        originWhitelist={ORIGENES_WEBVIEW}

        source={fuenteMapa}

        javaScriptEnabled={true}

        domStorageEnabled={true}

        nestedScrollEnabled={true}

        onMessage={manejarMensajeMapa}

        onLoadStart={() => {

          setEstadoMapa('CARGANDO');

        }}

        onError={() => {

          setEstadoMapa('ERROR');

        }}

        onHttpError={event => {

          console.warn(

            'Error HTTP del mapa:',

            event.nativeEvent.statusCode

          );

        }}

        onRenderProcessGone={() => {

          setEstadoMapa('ERROR');

        }}

        style={styles.webview}

      />

    )}


    {/* ESTADO DE CARGA */}

    {estadoMapa === 'CARGANDO' && (

      <View

        style={styles.loadingOverlay}

        pointerEvents="auto"

      >

        <SkeletonLoader

          variant="map"

          count={1}

          loadingLabel="Cargando mapa"

          style={styles.mapSkeleton}

        />

      </View>

    )}


    {/* ESTADO DE ERROR */}

    {estadoMapa === 'ERROR' && (

      <View style={styles.errorContainer}>

        <ErrorState

          title="No pudimos cargar el mapa"

          description="Verificá tu conexión e intentá nuevamente."

          icon="map-outline"

          actionLabel="Reintentar"

          onRetry={reintentarMapa}

          compact={true}

        />

      </View>

    )}

  </View>

);

}


// =====================================================
// ESTILOS
// =====================================================

const styles = StyleSheet.create({

  container: {

    width: '100%',

    overflow: 'hidden',

    position: 'relative',

    backgroundColor: colors.surfaceSecondary,

  },

  webview: {

    flex: 1,

    backgroundColor: colors.surfaceSecondary,

  },

  loadingOverlay: {

    ...StyleSheet.absoluteFillObject,

    backgroundColor: colors.white,

    overflow: 'hidden',

    justifyContent: 'center',

  },

  mapSkeleton: {

    flex: 1,

    width: '100%',

  },

  errorContainer: {

    flex: 1,

    justifyContent: 'center',

    padding: 8,

    backgroundColor: colors.surfaceSecondary,

  },

});

export default React.memo(MapaLeaflet);