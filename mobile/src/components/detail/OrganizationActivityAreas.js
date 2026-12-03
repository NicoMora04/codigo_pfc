import React, {
  useState,
} from 'react';

import {

  View,

  StyleSheet,

  useWindowDimensions,

} from 'react-native';

import {

  AppText,

  AppIcon,

} from '../ui';

import {

  colors,

  spacing,

  radius,

  getCategoryVisual,

} from '../../theme';


// ======================================================
// NORMALIZAR ÁREAS DE ACTIVIDAD
// ======================================================

function normalizarAreas(tiposActividad) {

  if (!Array.isArray(tiposActividad)) {

    return [];

  }

  const nombresRegistrados = new Set();

  const resultado = [];

  tiposActividad.forEach(tipo => {

    const valor =

      typeof tipo === 'string'

        ? tipo

        : tipo?.nombre;


    const nombre =

      typeof valor === 'string'

        ? valor.trim()

        : '';


    if (!nombre) {

      return;

    }

    const clave = nombre.toLowerCase();


    if (nombresRegistrados.has(clave)) {

      return;

    }

    nombresRegistrados.add(clave);

    resultado.push({

      id: tipo?.id_tipo_actividad ?? clave,

      nombre,

    });

  });

  return resultado;

}


// ======================================================
// TARJETA INFORMATIVA DE CATEGORÍA
// ======================================================

function ActivityAreaCard({

  area,

}) {

  const visual = getCategoryVisual(

    area.nombre

  );


  return (

    <View

      accessible

      accessibilityLabel={area.nombre}

      style={[

        styles.areaCard,

        {

          backgroundColor:
            visual.backgroundColor,

        },

      ]}

    >

      <View style={styles.areaIconContainer}>

        <AppIcon

          name={visual.icon}

          size={28}

          color={visual.iconColor}

        />

      </View>


      <AppText

        variant="bodyMedium"

        align="center"

        color={colors.textStrong}

        style={styles.areaName}

      >

        {area.nombre}

      </AppText>

    </View>

  );

}


// ======================================================
// COMPONENTE PRINCIPAL
// MEJORAS UI/UX - ACTIVIDAD 2.2
// ======================================================

export default function OrganizationActivityAreas({

  tiposActividad = [],

  style,

}) {

  const {

    fontScale,

  } = useWindowDimensions();


  const [

    anchoContenedor,

    setAnchoContenedor,

  ] = useState(0);


  const areas = normalizarAreas(

    tiposActividad

  );


  // ====================================================
  // DISTRIBUCIÓN ADAPTABLE
  // ====================================================

  const cantidadColumnas =

    anchoContenedor >= 292 &&

    fontScale <= 1.2

      ? 2

      : 1;


  const filas = [];

  for (

    let i = 0;

    i < areas.length;

    i += cantidadColumnas

  ) {

    filas.push(

      areas.slice(

        i,

        i + cantidadColumnas

      )

    );

  }


  // ====================================================
  // RENDER
  // ====================================================

  return (

    <View

      style={[styles.container, style]}

      onLayout={event => {

        const ancho = Math.floor(

          event.nativeEvent.layout.width

        );

        if (ancho > 0) {

          setAnchoContenedor(actual =>

            actual === ancho

              ? actual

              : ancho

          );

        }

      }}

    >

      {/* ENCABEZADO */}

      <View style={styles.header}>

        <View style={styles.headerIcon}>

          <AppIcon

            name="heart-outline"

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

            Áreas de actividad

          </AppText>

          <AppText

            variant="secondary"

            color={colors.textSecondary}

          >

            Conocé las causas que impulsa.

          </AppText>

        </View>

      </View>


      {/* ÁREAS DE ACTIVIDAD */}

      {areas.length > 0 ? (

        <View style={styles.grid}>

          {filas.map(fila => (

            <View

              key={String(fila[0].id)}

              style={styles.row}

            >

              {fila.map(area => (

                <View

                  key={String(area.id)}

                  style={styles.cell}

                >

                  <ActivityAreaCard

                    area={area}

                  />

                </View>

              ))}


              {/* COMPLETAR ÚLTIMA FILA */}

              {cantidadColumnas === 2 &&

                fila.length === 1 && (

                  <View

                    style={styles.cell}

                    accessible={false}

                  />

                )}

            </View>

          ))}

        </View>

      ) : (

        <View style={styles.emptyContainer}>

          <AppIcon

            name="grid-outline"

            size={23}

            color={colors.textSecondary}

          />

          <AppText

            variant="secondary"

            color={colors.textSecondary}

            style={styles.emptyText}

          >

            La organización todavía no especificó
            sus áreas de actividad.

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

    paddingBottom: spacing.lg,

  },

  header: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.sm,

  },

  headerIcon: {

    width: 48,

    height: 48,

    backgroundColor: colors.primarySoft,

    borderRadius: radius.md,

    alignItems: 'center',

    justifyContent: 'center',

    flexShrink: 0,

  },

  headerText: {

    flex: 1,

    minWidth: 0,

    gap: spacing.xxs,

  },

  grid: {

    width: '100%',

    gap: spacing.sm,

  },

  row: {

    flexDirection: 'row',

    alignItems: 'stretch',

    gap: spacing.sm,

  },

  cell: {

    flex: 1,

    minWidth: 0,

  },

  areaCard: {

    flex: 1,

    minHeight: 124,

    borderRadius: radius.lg,

    padding: spacing.md,

    alignItems: 'center',

    justifyContent: 'center',

    gap: spacing.sm,

  },

  areaIconContainer: {

    width: 48,

    height: 48,

    borderRadius: radius.md,

    backgroundColor: 'rgba(255,255,255,0.70)',

    alignItems: 'center',

    justifyContent: 'center',

  },

  areaName: {

    width: '100%',

  },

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

  },

});