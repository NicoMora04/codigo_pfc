import React, {
  useRef,
  useState,
  useEffect,
  useCallback,
} from 'react';

import {
  View,
  ScrollView,
  StyleSheet,
} from 'react-native';

import AppText from '../ui/AppText';
import AppIcon from '../ui/AppIcon';

import AnimatedPressable
  from '../motion/AnimatedPressable';

import useReducedMotion
  from '../../hooks/useReducedMotion';

import {
  colors,
  spacing,
  radius,
  animationScale,
} from '../../theme';

import {
  DONATION_STATES,
  obtenerEstadoDonacion,
} from '../../utils/donationUtils';
import { SwipeExcludedScrollView } from '../navigation/SwipeGestureExclusion';



// ======================================================
// FILTROS HORIZONTALES DE DONACIONES
// COMPONENTE REUTILIZABLE
// ======================================================

export default function DonationFilters({

  value = null,

  onChange,

  options = DONATION_STATES,

  disabled = false,

  title = 'Estados',

  hint = 'Deslizá para ver más estados',

  showDivider = true,

  style,
  compact = false,

}) {

  const scrollRef = useRef(null);

  const posiciones = useRef({});

  const reduceMotion = useReducedMotion();


  const [
    anchoVisible,
    setAnchoVisible,
  ] = useState(0);

  const [
    anchoContenido,
    setAnchoContenido,
  ] = useState(0);

  const [
    desplazamiento,
    setDesplazamiento,
  ] = useState(0);


  const claveActiva =
    value == null
      ? 'TODAS'
      : String(value);


  // ====================================================
  // INDICADOR DE DESPLAZAMIENTO
  // ====================================================

  const hayDesbordamiento =

    anchoVisible > 0 &&

    anchoContenido > anchoVisible + 8;


  const hayMasFiltros =

    anchoContenido -
    anchoVisible -
    desplazamiento > 8;


  // ====================================================
  // MANTENER VISIBLE EL FILTRO SELECCIONADO
  // ====================================================

  const mostrarFiltroActivo = useCallback(() => {

    const posicion =
      posiciones.current[claveActiva];

    if (
      !posicion ||
      anchoVisible <= 0 ||
      anchoContenido <= 0
    ) {

      return;

    }


    const maximo = Math.max(

      0,

      anchoContenido - anchoVisible

    );


    const destino = Math.min(

      maximo,

      Math.max(

        0,

        posicion.x -
        (anchoVisible - posicion.width) / 2

      )

    );


    scrollRef.current?.scrollTo({

      x: destino,

      animated: !reduceMotion,

    });

  }, [

    claveActiva,

    anchoVisible,

    anchoContenido,

    reduceMotion,

  ]);


  useEffect(() => {

    mostrarFiltroActivo();

  }, [mostrarFiltroActivo]);


  // ====================================================
  // PRESENTACIÓN
  // ====================================================

  return (

    <View

      style={[
  styles.container,
  compact && styles.containerCompact,
  showDivider && styles.divider,
  style,
]}

    >

      {/* TÍTULO */}

      {!!title && (

        <AppText

          variant="bodyMedium"

          color={colors.textStrong}

          style={[
  styles.title,
  compact && styles.titleCompact,
]}

        >

          {title}

        </AppText>

      )}


      {/* FILTROS HORIZONTALES */}

      <SwipeExcludedScrollView

        ref={scrollRef}

        horizontal

        nestedScrollEnabled

        showsHorizontalScrollIndicator={false}

        keyboardShouldPersistTaps="handled"

        scrollEventThrottle={32}

        contentContainerStyle={styles.content}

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

      >

        {options.map(option => {

          const clave =
            option.value == null
              ? 'TODAS'
              : String(option.value);


          const selected =
            clave === claveActiva;


          const icono =

            option.icon ||

            (

              option.value == null ||
              option.value === 'TODAS'

                ? 'grid-outline'

                : obtenerEstadoDonacion(
                    option.value
                  ).icon

            );


          return (

            <View

              key={clave}

              onLayout={evento => {

                posiciones.current[clave] =
                  evento.nativeEvent.layout;

                if (selected) {

                  mostrarFiltroActivo();

                }

              }}

            >

              <AnimatedPressable

                accessibilityRole="button"

                accessibilityLabel={option.label}

                accessibilityState={{

                  selected,

                  disabled,

                }}

                disabled={disabled}

                scaleTo={
                  animationScale.chipPressed
                }

                onPress={() => {

                  if (!selected) {

                    onChange?.(option.value);

                  }

                }}

              style={[
  styles.chip,
  compact && styles.chipCompact,
  selected && styles.chipActive,
]}

              >

                <AppIcon

                  name={icono}

                 size={compact ? 16 : 18}

                  color={

                    selected
                      ? colors.white
                      : colors.textSecondary

                  }

                />


                <AppText

                  variant="label"

                  color={

                    selected
                      ? colors.white
                      : colors.textSecondary

                  }
                  style={compact ? styles.chipTextCompact : undefined}

                >

                  {option.label}

                </AppText>

              </AnimatedPressable>

            </View>

          );

        })}

      </SwipeExcludedScrollView>


      {/* INDICACIÓN DE DESPLAZAMIENTO */}

      {hayDesbordamiento && (

        <View
  style={[
    styles.hintContainer,
    compact && styles.hintCompact,
  ]}
>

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

                {hint}

              </AppText>

            </>

          )}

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

    backgroundColor: colors.white,

    paddingTop: spacing.sm,

    paddingBottom: spacing.sm,

    gap: spacing.xs,

  },

  divider: {

    borderBottomWidth: 1,

    borderBottomColor: colors.divider,

  },

  title: {

    paddingHorizontal: 20,

    fontSize: 15,

  },

  content: {

    gap: spacing.xs,

    paddingHorizontal: 20,

    paddingVertical: spacing.xxs,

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

    backgroundColor: colors.white,

  },

  chipActive: {

    backgroundColor: colors.primary,

    borderColor: colors.primary,

  },

  hintContainer: {

    minHeight: 22,

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'flex-end',

    gap: spacing.xxs,

    paddingHorizontal: 20,

  },
  // ======================================================
// VARIANTE COMPACTA
// ======================================================

containerCompact: {
  paddingTop: spacing.xxs,
  paddingBottom: spacing.xs,
  gap: spacing.xxs,
},

titleCompact: {
  fontSize: 14,
},

chipCompact: {
  minHeight: 44,
  paddingHorizontal: spacing.sm,
  paddingVertical: spacing.xxs,
  gap: spacing.xs,
},

chipTextCompact: {
  fontSize: 13,
},

hintCompact: {
  minHeight: 18,
},

});