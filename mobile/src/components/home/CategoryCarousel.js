import React, {
  useState,
} from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';

import {
  AppText,
  AppIcon,
  SectionHeader,
} from '../ui';

import AnimatedPressable
  from '../motion/AnimatedPressable';

import {
  colors,
  spacing,
  radius,
  animationScale,
  getCategoryVisual,
} from '../../theme';
import { SwipeExcludedScrollView } from '../navigation/SwipeGestureExclusion';



export default function CategoryCarousel({

  categorias = [],

  onSelectCategoria,

}) {

  const { fontScale } = useWindowDimensions();
  const anchoColumna = Math.round(

  106 * Math.max(1, Math.min(fontScale, 2))

);

const [anchoVisible, setAnchoVisible] = useState(0);

const [anchoContenido, setAnchoContenido] = useState(0);

const [posicionHorizontal, setPosicionHorizontal] =
  useState(0);

const hayMasCategorias =

  anchoVisible > 0 &&

  anchoContenido - anchoVisible - posicionHorizontal > 5;

  // ==================================================
  // VALIDAR CATEGORÍAS
  // ==================================================

  const categoriasValidas =

    Array.isArray(categorias)

      ? categorias.filter(

          (categoria) =>

            categoria?.id_tipo_actividad != null &&

            typeof categoria?.nombre === 'string' &&

            categoria.nombre.trim() !== ''

        )

      : [];


  // ==================================================
  // AGRUPAR EN COLUMNAS DE DOS CATEGORÍAS
  // ==================================================

  const columnas = [];

  for (
    let i = 0;
    i < categoriasValidas.length;
    i += 2
  ) {

    columnas.push(
      categoriasValidas.slice(i, i + 2)
    );

  }


  if (categoriasValidas.length === 0) {

    return null;

  }


  // ==================================================
  // TARJETA INDIVIDUAL
  // ==================================================

  const renderCategoria = (categoria) => {

    const visual = getCategoryVisual(
      categoria.nombre
    );

    return (

      <AnimatedPressable

        key={String(
          categoria.id_tipo_actividad
        )}

        onPress={() =>

          onSelectCategoria?.(
            categoria.id_tipo_actividad
          )

        }

        disabled={
          typeof onSelectCategoria !== 'function'
        }

        accessibilityRole="button"

        accessibilityLabel={
          `Explorar ${categoria.nombre}`
        }

        scaleTo={animationScale.cardPressed}

        style={[

          styles.categoryCard,

          {
            backgroundColor:
              visual.backgroundColor,
          },

        ]}

      >

        <View style={styles.iconContainer}>

          <AppIcon

            name={visual.icon}

            size={29}

            color={visual.iconColor}

          />

        </View>


        <AppText

          variant="label"

          color={visual.iconColor}

          align="center"

          style={styles.categoryName}

        >

          {categoria.nombre}

        </AppText>

      </AnimatedPressable>

    );

  };


  // ==================================================
  // RENDER PRINCIPAL
  // ==================================================

  return (

    <View style={styles.container}>

      <SectionHeader

        title="Explorá por categoría"

        subtitle="Elegí cómo querés colaborar"

      />


      <SwipeExcludedScrollView

        horizontal

        nestedScrollEnabled

        showsHorizontalScrollIndicator={false}

        contentContainerStyle={
          styles.scrollContent
        }

          onLayout={(event) => {
            setAnchoVisible(
              event.nativeEvent.layout.width
            );

          }}

           onContentSizeChange={(width) => {

    setAnchoContenido(width);

  }}

  onScroll={(event) => {

    setPosicionHorizontal(

      Math.max(
        0,
        event.nativeEvent.contentOffset.x
      )

    );

  }}

  scrollEventThrottle={64} 

      >

        {columnas.map((columna) => (

          <View

            key={String(
              columna[0].id_tipo_actividad
            )}

            style={[
              styles.column,
              {
                width: anchoColumna,
              },
            ]}
          >

            {columna.map(renderCategoria)}

          </View>

        ))}

      </SwipeExcludedScrollView>


      <View style={styles.hintContainer}>

  {hayMasCategorias && (

    <>

      <AppText

        variant="caption"

        color={colors.textSecondary}

      >

        Deslizá para ver más

      </AppText>

      <AppIcon

        name="arrow-forward-outline"

        size={15}

        color={colors.textSecondary}

      />

    </>

  )}

</View>

    </View>

  );

}


const styles = StyleSheet.create({

  container: {

    marginBottom: spacing.xl,

  },


  scrollContent: {

    gap: spacing.sm,

    paddingTop: spacing.sm,

    paddingBottom: spacing.xs,

    paddingRight: spacing.xs,

  },


  column: {
    gap: spacing.sm,
  },


  categoryCard: {

    width: '100%',

    minHeight: 108,

    borderRadius: radius.lg,

    borderWidth: 1,

    borderColor: 'rgba(0,0,0,0.04)',

    paddingVertical: spacing.sm,

    paddingHorizontal: spacing.xs,

    alignItems: 'center',

    justifyContent: 'center',

  },


  iconContainer: {

    width: 42,

    height: 42,

    alignItems: 'center',

    justifyContent: 'center',

    marginBottom: spacing.xs,

  },


  categoryName: {

    width: '100%',

    minHeight: 34,

    fontSize: 12,

    lineHeight: 17,

    textAlign: 'center',

    textAlignVertical: 'center',

  },


  hintContainer: {

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'flex-end',

    gap: spacing.xxs,

    marginTop: spacing.xs,
    minHeight:20,

  },

});