import React, {
  useState,
} from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import {
  AppText,
  AppIcon,
} from '../ui';

import AnimatedPressable
  from '../motion/AnimatedPressable';

import AnimatedEntrance
  from '../motion/AnimatedEntrance';

import {
  colors,
  spacing,
  radius,
  animationScale,
} from '../../theme';

import {
  getCategoryVisual,
  normalizeCategoryName,
} from '../../theme/categoryVisuals';


// ======================================================
// ELEMENTO INDIVIDUAL DE LEYENDA
// ======================================================

function MapLegendItem({

  label,

  color = colors.primary,

  approximate = false,

  icon = null,

  grouped = false,
  line=false,

}) {

  return (

    <View style={styles.legendItem}>

      {line ? (

  <View

    accessible={false}

    style={[
      styles.routeLine,
      {
        backgroundColor: color,
      },
    ]}

  />

) : grouped ? (

  <View style={styles.groupMarker}>

          <AppText

            variant="badge"

            color={colors.white}

            style={styles.groupCount}

          >

            3

          </AppText>

        </View>

      ) : icon ? (

        <AppIcon

          name={icon}

          size={20}

          color={color}

        />

      ) : (

        <View

          style={[

            styles.marker,

            approximate

              ? {

                  width: 20,

                  height: 20,

                  backgroundColor:
                    colors.warningSoft,

                  borderColor: color,

                  borderWidth: 2,

                  borderStyle: 'dashed',

                }

              : {

                  backgroundColor: color,

                },

          ]}

        />

      )}


      <AppText

        variant="caption"

        color={colors.textSecondary}

        style={styles.legendLabel}

      >

        {label}

      </AppText>

    </View>

  );

}


// ======================================================
// OBTENER CATEGORÍAS PRESENTES EN EL MAPA
// ======================================================

function obtenerCategoriasVisibles(
  oportunidades
) {

  const categorias = new Map();

  oportunidades.forEach(oportunidad => {

    const nombre =

      String(
        oportunidad?.tipo_actividad ?? ''
      ).trim() || 'Voluntariado';


    const clave =
      normalizeCategoryName(nombre);


    if (!categorias.has(clave)) {

      categorias.set(clave, {

        nombre,

        visual:
          getCategoryVisual(nombre),

      });

    }

  });


  return Array.from(categorias.values());

}


// ======================================================
// REFERENCIA DE CATEGORÍA
// ======================================================

function CategoryLegendItem({
  categoria,
}) {

  const { nombre, visual } = categoria;


  return (

    <View

      style={[

        styles.categoryChip,

        {
          backgroundColor:
            visual.backgroundColor,
        },

      ]}

    >

      <AppIcon

        name={visual.icon}

        size={18}

        color={visual.iconColor}

      />


      <AppText

        variant="caption"

        color={visual.iconColor}

        style={styles.categoryLabel}

      >

        {nombre}

      </AppText>

    </View>

  );

}


// ======================================================
// LEYENDA DEL MAPA
// ======================================================

export default function MapLegend({

  oportunidades = [],

  variante = 'search',

  hayAgrupaciones = false,

  hayIndividuales = true,

  hayZonasAproximadas = false,

  tieneUbicacionUsuario = false,

  tipoUbicacionUsuario = null,
  hayRuta = false,

}) {

  const esVistaPrevia =
    variante === 'preview';


  const [expandida, setExpandida] =
    useState(false);


  const categoriasVisibles =
    obtenerCategoriasVisibles(
      oportunidades
    );


  const tieneReferencias =

  hayIndividuales ||

  hayAgrupaciones ||

  hayZonasAproximadas ||

  tieneUbicacionUsuario ||

  hayRuta;

  if (!tieneReferencias) {
    return null;
  }


  // ====================================================
  // REFERENCIAS COMUNES
  // ====================================================

  const referencias = (

    <View style={styles.references}>

      {hayIndividuales && (

        <MapLegendItem

          label="Oportunidad"

          color={colors.primary}

          icon="location"

        />

      )}


      {hayAgrupaciones && (

        <MapLegendItem

          label={
            esVistaPrevia
              ? 'Agrupadas'
              : 'Oportunidades agrupadas'
          }

          grouped

        />

      )}


      {tieneUbicacionUsuario && (

        <MapLegendItem

          label={

            tipoUbicacionUsuario === 'MANUAL'

              ? 'Ubicación seleccionada'

              : 'Tu ubicación'

          }

          color={colors.mapUser}

        />

      )}


      {hayZonasAproximadas && (

        <MapLegendItem

          label="Zona aproximada"

          color={colors.mapApproximate}

          approximate

        />

      )}

      {hayRuta && (

        <MapLegendItem

          label="Ruta calculada"

          color={colors.mapRoute}

          line

        />

      )}

    </View>

  );


  // ====================================================
  // VARIANTE COMPACTA PARA INICIO
  // ====================================================

  if (esVistaPrevia) {

    return (

      <View style={styles.previewContainer}>

        {referencias}

      </View>

    );

  }


  // ====================================================
  // VARIANTE DESPLEGABLE PARA BUSCAR
  // ====================================================

  return (

    <View style={styles.container}>

      <AnimatedPressable

        accessibilityRole="button"

        accessibilityLabel={
          'Referencias del mapa'
        }

        accessibilityState={{
          expanded: expandida,
        }}

        onPress={() =>
          setExpandida(valor => !valor)
        }

        scaleTo={
          animationScale.buttonPressed
        }

        style={styles.header}

      >

        <View style={styles.headerContent}>

          <View style={styles.headerIcon}>

            <AppIcon

              name="information-circle-outline"

              size={21}

              color={colors.primary}

            />

          </View>


          <AppText

            variant="bodyMedium"

            color={colors.primaryDark}

            style={styles.headerLabel}

          >

            Referencias del mapa

          </AppText>

        </View>


        <AppIcon

          name={
            expandida

              ? 'chevron-up-outline'

              : 'chevron-down-outline'
          }

          size={20}

          color={colors.primary}

        />

      </AnimatedPressable>


      {expandida && (

        <AnimatedEntrance

          duration={200}

          offset={6}

        >

          <View style={styles.expandedContent}>

            {referencias}


            {categoriasVisibles.length > 0 &&
              hayIndividuales && (

                <View style={styles.categoriesSection}>

                  <AppText

                    variant="label"

                    color={colors.textStrong}

                  >

                    Colores por categoría

                  </AppText>


                  <View style={styles.categories}>

                    {categoriasVisibles.map(
                      categoria => (

                        <CategoryLegendItem

                          key={
                            normalizeCategoryName(
                              categoria.nombre
                            )
                          }

                          categoria={categoria}

                        />

                      )
                    )}

                  </View>

                </View>

            )}


            {hayZonasAproximadas && (

              <View style={styles.approximateInfo}>

                <AppIcon

                  name="information-circle-outline"

                  size={19}

                  color={colors.warning}

                />


                <AppText

                  variant="caption"

                  color={colors.warning}

                  style={styles.infoText}

                >

                  Las zonas aproximadas indican
                  un área de referencia, no la
                  ubicación exacta de la actividad.

                </AppText>

              </View>

            )}

          </View>

        </AnimatedEntrance>

      )}

    </View>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  container: {

    marginTop: spacing.sm,

    borderWidth: 1,

    borderColor: colors.border,

    borderRadius: radius.md,

    backgroundColor: colors.white,

  },

  previewContainer: {

    marginTop: spacing.sm,

  },

  header: {

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'space-between',

    minHeight: 52,

    padding: spacing.sm,

    gap: spacing.xs,

  },

  headerContent: {

    flex: 1,

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.xs,

  },

  headerIcon: {

    width: 32,

    height: 32,

    borderRadius: radius.sm,

    backgroundColor: colors.primarySoft,

    alignItems: 'center',

    justifyContent: 'center',

  },

  headerLabel: {

    flex: 1,

  },

  expandedContent: {

    paddingHorizontal: spacing.sm,

    paddingBottom: spacing.sm,

    borderTopWidth: 1,

    borderTopColor: colors.divider,

    paddingTop: spacing.sm,

  },

  references: {

    flexDirection: 'row',

    flexWrap: 'wrap',

    alignItems: 'center',

    gap: spacing.sm,

  },

  legendItem: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.xxs,

    maxWidth: '100%',

  },

  legendLabel: {

    flexShrink: 1,

  },

  marker: {

    width: 13,

    height: 13,

    borderRadius: radius.full,

  },

  groupMarker: {

    width: 22,

    height: 22,

    borderRadius: radius.full,

    backgroundColor: colors.primaryDark,

    borderWidth: 2,

    borderColor: colors.primarySoft,

    alignItems: 'center',

    justifyContent: 'center',

  },

  groupCount: {

    fontSize: 10,

    lineHeight: 13,

  },

  categoriesSection: {

    marginTop: spacing.md,

    paddingTop: spacing.sm,

    borderTopWidth: 1,

    borderTopColor: colors.divider,

    gap: spacing.xs,

  },

  categories: {

    flexDirection: 'row',

    flexWrap: 'wrap',

    gap: spacing.xs,

  },

  categoryChip: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.xxs,

    borderRadius: radius.sm,

    paddingHorizontal: spacing.xs,

    paddingVertical: spacing.xs,

    maxWidth: '100%',

  },

  categoryLabel: {

    flexShrink: 1,

  },

  approximateInfo: {

    flexDirection: 'row',

    alignItems: 'flex-start',

    gap: spacing.xs,

    marginTop: spacing.md,

    padding: spacing.sm,

    backgroundColor: colors.warningSoft,

    borderRadius: radius.sm,

  },

  infoText: {

    flex: 1,

    minWidth: 0,

  },

  routeLine: {

  width: 24,

  height: 4,

  borderRadius: radius.full,

},

});