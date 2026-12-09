import React from 'react';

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

import useReducedMotion
  from '../../hooks/useReducedMotion';

import {
  colors,
  spacing,
  radius,
} from '../../theme';

import {
  FILTROS_INSCRIPCIONES,
} from '../../utils/enrollmentUtils';
import HorizontalEdgeScroll from '../ui/HorizontalEdgeScroll';



// ======================================================
// CONFIGURACIÓN VISUAL DE LOS FILTROS
// ======================================================

const ICONOS_FILTROS = Object.freeze({

  TODAS: 'grid-outline',

  PENDIENTE: 'time-outline',

  ACEPTADA: 'checkmark-circle-outline',

  RECHAZADA: 'close-circle-outline',

  CANCELADA: 'ban-outline',

  ACTIVIDAD_CANCELADA: 'alert-circle-outline',

  COMPLETADA: 'ribbon-outline',

  AUSENTE: 'person-remove-outline',

});


// ======================================================
// DISTRIBUCIÓN EN UNA FILA
// ======================================================

const COLUMNAS_FILTROS = [

  ...FILTROS_INSCRIPCIONES.map(({ key }) => [key]),

];


// ======================================================
// CHIP INDIVIDUAL
// ======================================================

function EnrollmentFilterChip({

  filtro,

  activo,
  cantidad,

  onPress,

}) {

  const colorContenido =

    activo

      ? colors.textInverse

      : colors.textSecondary;


  return (

    <AnimatedPressable

      onPress={onPress}

      accessibilityRole="button"

      accessibilityLabel={cantidad == null ? filtro.label : `${filtro.label}, ${cantidad}`}

      accessibilityState={{
        selected: activo,
      }}

      style={[

        styles.chip,

        activo && styles.chipActive,

      ]}

    >

      <AppIcon

        name={
          ICONOS_FILTROS[filtro.key] ||
          'filter-outline'
        }

        size={18}

        color={colorContenido}

      />

      <AppText

        variant="label"

        color={colorContenido}

        style={styles.chipLabel}

      >

        {filtro.label}{cantidad == null ? '' : ` · ${cantidad}`}

      </AppText>

    </AnimatedPressable>

  );

}


// ======================================================
// COMPONENTE PRINCIPAL
// ======================================================

export default function EnrollmentFilters({

  filtroEstado = 'TODAS',
  cantidades = {},

  onCambiarFiltroEstado,

  style,

}) {

  const scrollRef = React.useRef(null);

  const posicionesColumnas = React.useRef({});

  const movimientoReducido = useReducedMotion();


  const [
    anchoVisible,
    setAnchoVisible,
  ] = React.useState(0);


  const [
    anchoContenido,
    setAnchoContenido,
  ] = React.useState(0);


  const [
    desplazamiento,
    setDesplazamiento,
  ] = React.useState(0);


  // ====================================================
  // ORGANIZAR LOS FILTROS POR COLUMNAS
  // ====================================================

  const columnas = React.useMemo(() => {

    const filtrosPorClave = new Map(

      FILTROS_INSCRIPCIONES.map(filtro => [

        filtro.key,

        filtro,

      ])

    );


    return COLUMNAS_FILTROS.map(columna =>

      columna

        .map(clave => filtrosPorClave.get(clave))

        .filter(Boolean)

    ).filter(columna => columna.length > 0);

  }, []);


  // ====================================================
  // INDICACIÓN DE DESPLAZAMIENTO
  // ====================================================

  const hayMasFiltros =

    anchoContenido -

    anchoVisible -

    desplazamiento > 8;


  // ====================================================
  // MANTENER VISIBLE EL FILTRO SELECCIONADO
  // ====================================================

  const mostrarFiltroSeleccionado =

    React.useCallback((animated = false) => {

      if (anchoVisible <= 0) {

        return;

      }


      const indiceColumna = columnas.findIndex(

        columna => columna.some(

          filtro => filtro.key === filtroEstado

        )

      );


      if (indiceColumna < 0) {

        return;

      }


      const posicion =

        posicionesColumnas.current[indiceColumna];


      if (!posicion) {

        return;

      }


      const desplazamientoMaximo = Math.max(

        0,

        anchoContenido - anchoVisible

      );


      const desplazamientoObjetivo = Math.min(

        desplazamientoMaximo,

        Math.max(

          0,

          posicion.x -

          (anchoVisible - posicion.width) / 2

        )

      );


      scrollRef.current?.scrollTo({

        x: desplazamientoObjetivo,

        animated: animated && !movimientoReducido,

      });

    }, [

      columnas,

      filtroEstado,

      anchoVisible,

      anchoContenido,

      movimientoReducido,

    ]);


  React.useEffect(() => {

    mostrarFiltroSeleccionado(false);

  }, [mostrarFiltroSeleccionado]);


  // ====================================================
  // PRESENTACIÓN
  // ====================================================

  return (

    <View style={[styles.container, style]}>

      <HorizontalEdgeScroll

        ref={scrollRef}

        inset={spacing.lg}

        showsHorizontalScrollIndicator={false}

        keyboardShouldPersistTaps="handled"

        scrollEventThrottle={32}

        onLayout={evento => {

          setAnchoVisible(
            evento.nativeEvent.layout.width
          );

        }}

        onContentSizeChange={ancho => {

          setAnchoContenido(ancho);

        }}

        onScroll={evento => {

          setDesplazamiento(
            evento.nativeEvent.contentOffset.x
          );

        }}

        contentContainerStyle={
          styles.scrollContent
        }

      >

        {columnas.map((columna, indice) => (

          <View

            key={columna[0].key}

            style={styles.column}

            onLayout={evento => {

              posicionesColumnas.current[indice] =

                evento.nativeEvent.layout;

            }}

          >

            {columna.map(filtro => (

              <EnrollmentFilterChip

                key={filtro.key}

                filtro={filtro}
                cantidad={cantidades[filtro.key]}

                activo={
                  filtroEstado === filtro.key
                }

                onPress={() => {

                  if (filtroEstado !== filtro.key) {

                    onCambiarFiltroEstado?.(

                      filtro.key

                    );

                  }

                }}

              />

            ))}

          </View>

        ))}

      </HorizontalEdgeScroll>


      {/* INDICACIÓN DE DESPLAZAMIENTO */}

      <View style={styles.hintContainer}>

        {hayMasFiltros && (

          <>

            <AppIcon

              name="swap-horizontal-outline"

              size={15}

              color={colors.textSecondary}

            />

            <AppText

              variant="caption"

              color={colors.textSecondary}

            >

              Deslizá para ver más estados

            </AppText>

          </>

        )}

      </View>

    </View>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  container: {

    width: '100%',

    gap: spacing.xxs,

  },

  scrollContent: {

    flexDirection: 'row',

    alignItems: 'flex-start',

    gap: spacing.xs,

    paddingVertical: spacing.xxs,

    paddingRight: spacing.xs,

  },

  column: {

    flexDirection: 'column',

    alignItems: 'stretch',

    gap: spacing.xs,

  },

  chip: {

    minHeight: 48,

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'center',

    gap: spacing.xs,

    paddingHorizontal: spacing.sm,

    paddingVertical: spacing.xs,

    borderRadius: radius.full,

    backgroundColor: colors.surface,

    borderWidth: 1,

    borderColor: colors.border,

  },

  chipActive: {

    backgroundColor: colors.primary,

    borderColor: colors.primary,

  },

  chipLabel: {

    flexShrink: 0,

  },

  hintContainer: {

    minHeight: 22,

    flexDirection: 'row',

    alignItems: 'center',
    justifyContent: 'flex-end',

    gap: spacing.xxs,

  },

});