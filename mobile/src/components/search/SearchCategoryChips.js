import React, {
  useEffect,
  useRef,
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

import useReducedMotion
  from '../../hooks/useReducedMotion';

import {
  colors,
  spacing,
  radius,
  animationScale,
  getCategoryVisual,
} from '../../theme';

import CarouselHint
  from '../ui/CarouselHint';
import HorizontalEdgeScroll from '../ui/HorizontalEdgeScroll';
import { horizontalRevealOffset } from '../../utils/horizontalEdgeScrollUtils';


// ======================================================
// COMPONENTE PRINCIPAL
// ======================================================

export default function SearchCategoryChips({

  categorias = [],

  categoriaActiva = null,

  onSelectCategoria,

  loading = false,

}) {

  const scrollRef = useRef(null);

  const posiciones = useRef({});

  const reduceMotion = useReducedMotion();

  // ======================================================
// MEDICIÓN DEL CONTENIDO HORIZONTAL
// ======================================================

const [
  anchoVisible,
  setAnchoVisible,
] = useState(0);

const [
  anchoContenido,
  setAnchoContenido,
] = useState(0);


const mostrarIndicadorDesplazamiento =

  anchoVisible > 0 &&

  anchoContenido > anchoVisible + 2;

  // ====================================================
  // VALIDAR CATEGORÍAS
  // ====================================================

  const categoriasValidas =

    Array.isArray(categorias)

      ? categorias.filter(

          categoria =>

            categoria?.id_tipo_actividad != null &&

            typeof categoria.nombre === 'string' &&

            categoria.nombre.trim() !== ''

        )

      : [];


  // ====================================================
  // INCORPORAR OPCIÓN "TODAS"
  // ====================================================

  const opciones = [

    {

      id: null,

      nombre: 'Todas',

      icon: 'grid-outline',

    },

    ...categoriasValidas.map(categoria => ({

      id: categoria.id_tipo_actividad,

      nombre: categoria.nombre,

      icon: getCategoryVisual(
        categoria.nombre
      ).icon,

    })),

  ];


  const claveActiva =

    categoriaActiva == null

      ? 'TODAS'

      : String(categoriaActiva);


  // ====================================================
  // MOSTRAR AUTOMÁTICAMENTE LA CATEGORÍA ACTIVA
  // ====================================================

  const mostrarCategoriaActiva = () => {

    const posicion =
      posiciones.current[claveActiva];

    if (posicion == null) {

      return;

    }

    scrollRef.current?.scrollTo({

      x: horizontalRevealOffset(posicion, spacing.lg, spacing.sm),

      animated: !reduceMotion,

    });

  };


  useEffect(() => {

    mostrarCategoriaActiva();

  }, [claveActiva, reduceMotion]);


  // ====================================================
  // RENDER
  // ====================================================

  return (

    <View style={styles.container}>

      <AppText

        variant="bodyMedium"

        color={colors.textStrong}

        style={styles.title}

      >

        Categorías

      </AppText>


     <HorizontalEdgeScroll

  ref={scrollRef}

  inset={spacing.lg}

  nestedScrollEnabled

  showsHorizontalScrollIndicator={false}

  contentContainerStyle={
    styles.scrollContent
  }

  onLayout={event => {

    const ancho =
      event.nativeEvent.layout.width;

    setAnchoVisible(ancho);

  }}

  onContentSizeChange={(width, height) => {

    setAnchoContenido(width);

    mostrarCategoriaActiva();

  }}

>

        {opciones.map(opcion => {

          const clave =

            opcion.id == null

              ? 'TODAS'

              : String(opcion.id);


          const activa =
            claveActiva === clave;


          return (

            <View

              key={clave}

              onLayout={(event) => {

                posiciones.current[clave] =
                  event.nativeEvent.layout.x;

                if (activa) {

                  mostrarCategoriaActiva();

                }

              }}

            >

              <AnimatedPressable

                accessibilityRole="button"

                accessibilityLabel={opcion.nombre}

                accessibilityState={{

                  selected: activa,

                  disabled: loading,

                }}

                disabled={loading}

                onPress={() => {

                  if (!activa) {

                    onSelectCategoria?.(
                      opcion.id
                    );

                  }

                }}

                scaleTo={animationScale.chipPressed}

                style={[

                  styles.chip,

                  activa &&
                    styles.chipActive,

                ]}

              >

                <AppIcon

                  name={opcion.icon}

                  size={18}

                  color={

                    activa

                      ? colors.white

                      : colors.textSecondary

                  }

                />


                <AppText

                  variant="label"

                  color={

                    activa

                      ? colors.white

                      : colors.textSecondary

                  }

                >

                  {opcion.nombre}

                </AppText>

              </AnimatedPressable>

            </View>

          );

        })}

         </HorizontalEdgeScroll>

      {/* ===============================================
          INDICADOR INFERIOR DE DESPLAZAMIENTO
      =============================================== */}

      <CarouselHint

        visible={
          mostrarIndicadorDesplazamiento
        }

        text="Deslizá para ver más categorías"

      />

    </View>

  );

}


const styles = StyleSheet.create({

  container: {

  width: '100%',

  marginBottom: spacing.sm,

},



  title: {

    marginBottom: spacing.xs,

  },

  scrollContent: {

    gap: spacing.xs,

    paddingVertical: spacing.xxs,

    paddingRight: spacing.xs,

    alignItems: 'center',

  },

  chip: {

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'center',

    gap: spacing.xs,

    minHeight: 48,

    paddingHorizontal: spacing.md,

    paddingVertical: spacing.xs,

    borderRadius: radius.full,

    borderWidth: 1,

    borderColor: colors.border,

    backgroundColor: colors.surface,

  },

  chipActive: {

    backgroundColor: colors.primary,

    borderColor: colors.primary,

  },

});