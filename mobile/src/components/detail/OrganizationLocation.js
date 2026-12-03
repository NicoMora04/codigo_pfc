import React from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import {
  AppText,
  AppIcon,
} from '../ui';

import MapaLeaflet
  from '../MapaLeaflet';

import {
  colors,
  spacing,
  radius,
} from '../../theme';


// ======================================================
// FUNCIONES AUXILIARES
// ======================================================

function normalizarTexto(valor) {

  return typeof valor === 'string'

    ? valor.trim()

    : '';

}


// ======================================================
// VALIDAR COORDENADAS
// ======================================================

function coordenadaValida(valor, minimo, maximo) {

  if (

    valor == null ||

    !['number', 'string'].includes(typeof valor) ||

    String(valor).trim() === ''

  ) {

    return false;

  }


  const numero = Number(valor);

  return (

    Number.isFinite(numero) &&

    numero >= minimo &&

    numero <= maximo

  );

}


// ======================================================
// OBTENER LOCALIDAD Y PROVINCIA
// ======================================================

function obtenerLocalidadProvincia(

  localidad,

  provincia

) {

  if (

    localidad &&

    provincia &&

    localidad.toLowerCase() ===
      provincia.toLowerCase()

  ) {

    return localidad;

  }

  return [

    localidad,

    provincia,

  ].filter(Boolean).join(', ');

}


// ======================================================
// COMPONENTE PRINCIPAL
// MEJORAS UI/UX - ACTIVIDAD 2.2
// ======================================================

export default function OrganizationLocation({

  organizacion,

  style,

}) {

  const ubicacion =

    organizacion?.ubicacion_institucional || {};


  const ubicacionAproximada =

    organizacion?.ubicacion_aproximada || {};


  const nombre =

    normalizarTexto(
      organizacion?.nombre_visible
    ) ||

    normalizarTexto(
      organizacion?.razon_social
    ) ||

    'Organización social';


  const direccion =

    normalizarTexto(
      ubicacion.direccion
    );


  const localidad =

    normalizarTexto(
      ubicacion.localidad
    ) ||

    normalizarTexto(
      ubicacionAproximada.localidad
    );


  const provincia =

    normalizarTexto(
      ubicacion.provincia
    ) ||

    normalizarTexto(
      ubicacionAproximada.provincia
    );


  const localidadProvincia =

    obtenerLocalidadProvincia(

      localidad,

      provincia

    );


  const tieneUbicacion =

    Boolean(

      direccion ||

      localidadProvincia

    );


  const esAproximada =

    ubicacion.es_aproximada === true ||

    (

      ubicacion.es_aproximada == null &&

      !direccion &&

      Boolean(localidadProvincia)

    );


  // ====================================================
  // DISPONIBILIDAD DEL MAPA
  // ====================================================

  const mostrarMapa =

    ubicacion.mapa_disponible === true &&

    ubicacion.es_aproximada === false &&

    Boolean(direccion) &&

    coordenadaValida(

      ubicacion.latitud,

      -90,

      90

    ) &&

    coordenadaValida(

      ubicacion.longitud,

      -180,

      180

    );


  // ====================================================
  // RENDER
  // ====================================================

  return (

    <View style={[styles.container, style]}>

      {/* ===============================================
          ENCABEZADO DE SECCIÓN
      =============================================== */}

      <View style={styles.header}>

        <View style={styles.headerIcon}>

          <AppIcon

            name="location-outline"

            size={25}

            color={colors.primary}

          />

        </View>


        <View style={styles.headerText}>

          <AppText

            variant="subtitle"

            color={colors.textStrong}

            accessibilityRole="header"

          >

            Ubicación institucional

          </AppText>


          <AppText

            variant="secondary"

            color={colors.textSecondary}

          >

            Conocé dónde se encuentra.

          </AppText>

        </View>

      </View>


      {/* ===============================================
          MAPA INSTITUCIONAL
      =============================================== */}

      {mostrarMapa && (

        <View style={styles.mapContainer}>

          <MapaLeaflet

            ubicacionInstitucional={{

              latitud: Number(
                ubicacion.latitud
              ),

              longitud: Number(
                ubicacion.longitud
              ),

              nombre,

              direccion,

            }}

            height={240}

            zoom={15}

            borderRadius={radius.lg - 1}

            mostrarZoom={true}

            mostrarControlCentrado={false}

            mostrarControlEncuadre={true}

            mostrarBotonDetalle={false}

          />

        </View>

      )}


      {/* ===============================================
          INFORMACIÓN DE UBICACIÓN
      =============================================== */}

      {tieneUbicacion ? (

        <View style={styles.locationCard}>

          <View style={styles.locationRow}>

            <View

              style={[

                styles.locationIcon,

                esAproximada &&
                  styles.approximateIcon,

              ]}

            >

              <AppIcon

                name={

                  esAproximada

                    ? 'navigate-outline'

                    : 'location-outline'

                }

                size={24}

                color={

                  esAproximada

                    ? colors.warning

                    : colors.primary

                }

              />

            </View>


            <View style={styles.locationContent}>

              <AppText

                variant="caption"

                color={colors.textSecondary}

              >

                {direccion

                  ? 'Dirección institucional'

                  : 'Localidad'

                }

              </AppText>


              <AppText

                variant="bodyMedium"

                color={colors.textStrong}

                selectable

              >

                {direccion || localidadProvincia}

              </AppText>


              {!!direccion &&

                !!localidadProvincia && (

                  <AppText

                    variant="secondary"

                    color={colors.textSecondary}

                    selectable

                  >

                    {localidadProvincia}

                  </AppText>

                )}

            </View>

          </View>


          {/* ===========================================
              UBICACIÓN APROXIMADA
          =========================================== */}

          {esAproximada && (

            <View style={styles.approximateNotice}>

              <AppIcon

                name="information-circle-outline"

                size={21}

                color={colors.warning}

              />


              <View style={styles.noticeContent}>

                <AppText

                  variant="label"

                  color={colors.warning}

                >

                  Ubicación aproximada

                </AppText>


                <AppText

                  variant="caption"

                  color={colors.textSecondary}

                >

                  No se dispone de una ubicación
                  institucional exacta.

                </AppText>

              </View>

            </View>

          )}


          {/* ===========================================
              DIRECCIÓN SIN MAPA DISPONIBLE
          =========================================== */}

          {!mostrarMapa &&

            !esAproximada && (

              <View style={styles.mapUnavailable}>

                <AppIcon

                  name="information-circle-outline"

                  size={19}

                  color={colors.textSecondary}

                />


                <AppText

                  variant="caption"

                  color={colors.textSecondary}

                  style={styles.noticeText}

                >

                  La ubicación en el mapa no se
                  encuentra disponible.

                </AppText>

              </View>

            )}

        </View>

      ) : (

        /* =============================================
            ESTADO SIN UBICACIÓN
        ============================================= */

        <View style={styles.emptyContainer}>

          <AppIcon

            name="map-outline"

            size={25}

            color={colors.textSecondary}

          />


          <AppText

            variant="secondary"

            color={colors.textSecondary}

            style={styles.emptyText}

          >

            Esta organización todavía no especificó
            su ubicación institucional.

          </AppText>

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

    gap: spacing.md,

  },


  // ====================================================
  // ENCABEZADO
  // ====================================================

  header: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.sm,

  },

  headerIcon: {

    width: 48,

    height: 48,

    borderRadius: radius.md,

    backgroundColor: colors.primarySoft,

    alignItems: 'center',

    justifyContent: 'center',

    flexShrink: 0,

  },

  headerText: {

    flex: 1,

    minWidth: 0,

    gap: spacing.xxs,

  },


  // ====================================================
  // MAPA
  // ====================================================

  mapContainer: {

    width: '100%',

    borderRadius: radius.lg,

    borderWidth: 1,

    borderColor: colors.border,

    overflow: 'hidden',

    backgroundColor: colors.surfaceSecondary,

  },


  // ====================================================
  // UBICACIÓN INSTITUCIONAL
  // ====================================================

  locationCard: {

    width: '100%',

    backgroundColor: colors.surface,

    borderRadius: radius.lg,

    borderWidth: 1,

    borderColor: colors.border,

    padding: spacing.md,

    gap: spacing.md,

  },

  locationRow: {

    flexDirection: 'row',

    alignItems: 'flex-start',

    gap: spacing.sm,

  },

  locationIcon: {

    width: 44,

    height: 44,

    borderRadius: radius.md,

    backgroundColor: colors.primarySoft,

    alignItems: 'center',

    justifyContent: 'center',

    flexShrink: 0,

  },

  approximateIcon: {

    backgroundColor: colors.warningSoft,

  },

  locationContent: {

    flex: 1,

    minWidth: 0,

    gap: spacing.xxs,

  },


  // ====================================================
  // AVISOS DE PRECISIÓN
  // ====================================================

  approximateNotice: {

    flexDirection: 'row',

    alignItems: 'flex-start',

    backgroundColor: colors.warningSoft,

    borderRadius: radius.md,

    padding: spacing.sm,

    gap: spacing.xs,

  },

  noticeContent: {

    flex: 1,

    minWidth: 0,

    gap: spacing.xxs,

  },

  mapUnavailable: {

    flexDirection: 'row',

    alignItems: 'flex-start',

    borderTopWidth: 1,

    borderTopColor: colors.divider,

    paddingTop: spacing.sm,

    gap: spacing.xs,

  },

  noticeText: {

    flex: 1,

    minWidth: 0,

  },


  // ====================================================
  // ESTADO SIN UBICACIÓN
  // ====================================================

  emptyContainer: {

    flexDirection: 'row',

    alignItems: 'center',

    backgroundColor: colors.surfaceSecondary,

    borderRadius: radius.md,

    padding: spacing.md,

    gap: spacing.sm,

  },

  emptyText: {

    flex: 1,

    minWidth: 0,

  },

});