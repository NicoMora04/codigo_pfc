import React, {
  useMemo,
} from 'react';

import {
  View,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';

import {
  esUbicacionAproximada,
  tieneCoordenadasValidas,
  obtenerOportunidadesGeolocalizadas,
  agruparPorCoordenadas,
} from './mapLocationUtils';

import MapaLeaflet from '../MapaLeaflet';
import MapLegend from './MapLegend';

import {
  AppText,
  AppIcon,
  AppButton,
} from '../ui';

import {
  colors,
  spacing,
  radius,
  dimensions,
} from '../../theme';


const RUTA_VACIA = Object.freeze([]);


// ======================================================
// CONTENEDOR DEL MAPA DE OPORTUNIDADES
// ======================================================

export default function OpportunityMapCard({

  oportunidades = [],

  variante = 'search',

  ubicacionUsuario = null,

  tipoUbicacionUsuario = null,

  onVerDetalle,

  onExplorar,

  style,
  mostrarEncabezado = true,
  integrado = false,
  memoriaVistaMapa = null,
  rutaCoordenadas = RUTA_VACIA,

  zoom = 13,

}) {

  const { height: alturaVentana } = useWindowDimensions();
  const memoriaLocal = React.useRef(null);
  const esVistaPrevia =
    variante === 'preview';

  const esDetalle =
  variante === 'detail';


  // ====================================================
  // PREPARAR DATOS GEOGRÁFICOS
  // ====================================================

const oportunidadesValidas = useMemo(

  () => obtenerOportunidadesGeolocalizadas(
    oportunidades
  ),

  [oportunidades]

);

  const cantidad =
    oportunidadesValidas.length;


  const cantidadTotal =
    Array.isArray(oportunidades)
      ? oportunidades.length
      : 0;


  const tieneUbicacionUsuario =
    tieneCoordenadasValidas(ubicacionUsuario);


const hayZonasAproximadas = useMemo(

  () => oportunidadesValidas.some(
    esUbicacionAproximada
  ),

  [oportunidadesValidas]

);

 // ====================================================
// DETECTAR MARCADORES INDIVIDUALES Y AGRUPADOS
// ====================================================

const grupos = useMemo(

  () => agruparPorCoordenadas(
    oportunidadesValidas
  ),

  [oportunidadesValidas]

);

const hayAgrupaciones = grupos.some(

  grupo => grupo.length > 1

);


const oportunidadesIndividuales = useMemo(

  () => grupos

    .filter(grupo => grupo.length === 1)

    .map(grupo => grupo[0]),

  [grupos]

);

const hayIndividuales =

  oportunidadesIndividuales.length > 0;

  // ======================================================
// VALIDAR COORDENADAS DEL RECORRIDO
// ======================================================

const rutaValida = useMemo(() => {

  if (!Array.isArray(rutaCoordenadas)) {

    return RUTA_VACIA;

  }

  return rutaCoordenadas.filter(coordenada =>

    Array.isArray(coordenada) &&

    coordenada.length >= 2 &&

    tieneCoordenadasValidas({

      latitud: coordenada[1],

      longitud: coordenada[0],

    })

  );

}, [rutaCoordenadas]);


const hayRuta =
  rutaValida.length >= 2;

  // ====================================================
  // CONFIGURACIÓN DE PRESENTACIÓN
  // ====================================================

 const alturaMapa =

  esVistaPrevia

    ? dimensions.mapPreviewHeight

    : esDetalle

      ? 320

      : Math.max(dimensions.mapDefaultHeight, Math.min(560, Math.round(alturaVentana * 0.62)));

  const textoCantidad =

    cantidad === 1

      ? '1 oportunidad en el mapa'

      : `${cantidad} oportunidades en el mapa`;


  // ====================================================
  // RENDER
  // ====================================================

  return (

    <View style={[styles.container, !esDetalle && styles.minimal, integrado && styles.integrated, style]}>

      {/* ENCABEZADO */}

      {!esVistaPrevia && !integrado && mostrarEncabezado && (

        <View style={styles.header}>

          <View style={styles.headerIcon}>

            <AppIcon

              name="map-outline"

              size={24}

              color={colors.primary}

            />

          </View>


          <View style={styles.headerText}>

            <AppText

              variant="subtitle"

              color={colors.primaryDark}

            >

              {esDetalle

            ? 'Ubicación en el mapa'

            : 'Explorá las oportunidades'}

            </AppText>


            <AppText

              variant="secondary"

              color={colors.textSecondary}

            >

              {esDetalle

                ? hayRuta

                  ? 'Consultá el recorrido calculado.'

                  : tieneUbicacionUsuario

                    ? 'Compará tu ubicación con la oportunidad.'

                    : 'Consultá dónde se realizará la actividad.'

                : 'Descubrí dónde podés colaborar.'}

            </AppText>

          </View>

        </View>

      )}


      {/* CANTIDAD DE OPORTUNIDADES */}

      {!esDetalle && (

      <View style={styles.summary}>

        <AppIcon

          name="location-outline"

          size={18}

          color={colors.primary}

        />


        <AppText

          variant="bodyMedium"

          color={colors.primaryDark}

          style={styles.summaryText}

        >

          {textoCantidad}

        </AppText>

      </View>
      )}

      {/* MAPA */}

 <MapaLeaflet

  oportunidades={oportunidadesValidas}

  ubicacionUsuario={

    tieneUbicacionUsuario

      ? ubicacionUsuario

      : null

  }

  tipoUbicacionUsuario={
    tipoUbicacionUsuario
  }

  rutaCoordenadas={rutaValida}

  zoom={zoom}

  onVerDetalle={onVerDetalle}

  mostrarBotonDetalle={

    !esDetalle &&

    typeof onVerDetalle === 'function'

  }

  height={alturaMapa}

  borderRadius={radius.md}

 mostrarZoom={true}

mostrarControlCentrado={
  !esVistaPrevia
}

mostrarControlEncuadre={true}

  memoriaVistaMapa={

    esDetalle

      ? null

      : memoriaVistaMapa || memoriaLocal

  }

/>
{/* ================================================= */}
{/* REFERENCIAS DEL MAPA */}
{/* ================================================= */}

<MapLegend

  oportunidades={oportunidadesIndividuales}

  variante={variante}

  hayIndividuales={hayIndividuales}

  hayAgrupaciones={hayAgrupaciones}

  hayZonasAproximadas={hayZonasAproximadas}

  tieneUbicacionUsuario={tieneUbicacionUsuario}

  tipoUbicacionUsuario={tipoUbicacionUsuario}
   hayRuta={hayRuta}

/>

      {/* OPORTUNIDADES SIN COORDENADAS */}

      {!esDetalle && cantidadTotal > cantidad && (

        <View style={styles.infoRow}>

          <AppIcon

            name="information-circle-outline"

            size={18}

            color={colors.textSecondary}

          />


          <AppText

            variant="caption"

            color={colors.textSecondary}

            style={styles.infoText}

          >

            Algunas oportunidades no tienen
            coordenadas disponibles y se pueden
            consultar en el listado.

          </AppText>

        </View>

      )}


      {/* AYUDA DE INTERACCIÓN */}

      {!esVistaPrevia && !esDetalle && cantidad > 0 && (

  <View style={styles.infoRow}>

    <AppIcon

      name="hand-left-outline"

      size={16}

      color={colors.textSecondary}

    />

    <AppText

      variant="caption"

      color={colors.textSecondary}

      style={styles.infoText}

    >

      Tocá un marcador para ver la oportunidad.

    </AppText>

  </View>

)}

      {/* ACCESO A BÚSQUEDA */}

      {esVistaPrevia &&
        typeof onExplorar === 'function' && (

          <View style={styles.action}>

            <AppButton

              title="Explorar oportunidades"

              variant="ghost"

              iconRight="arrow-forward-outline"

              fullWidth

              onPress={onExplorar}

            />

          </View>

        )}

    </View>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  container: {
    width: '100%',
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.white,
  },

  minimal: {
    padding: 0,
    borderWidth: 0,
    backgroundColor: 'transparent',
  },

  integrated: {
    padding: 0,
    borderWidth: 0,
    backgroundColor: 'transparent',
    marginTop: spacing.sm,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },

  headerIcon: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },

  headerText: {
    flex: 1,
    minWidth: 0,
    gap: spacing.xxs,
  },

  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.xs,
    marginBottom: spacing.xs,
  },

  summaryText: {
    flex: 1,
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.xs,
    marginTop: spacing.sm,
  },

  infoText: {
    flex: 1,
    minWidth: 0,
  },

  action: {
    marginTop: spacing.sm,

  },

});