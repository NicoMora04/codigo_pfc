import React, {

  useState,

} from 'react';

import {

  View,

  StyleSheet,

  useWindowDimensions,

} from 'react-native';

import VolunteerCard
  from './VolunteerCard';

import {

  spacing,

  dimensions,

} from '../../theme';


// ======================================================
// CONFIGURACIÓN DE LA CUADRÍCULA
// ======================================================

const MIN_CARD_WIDTH = 150;

const MAX_FONT_SCALE = 1.2;


// ======================================================
// CUADRÍCULA DE VOLUNTARIOS
// MEJORAS UI/UX - ACTIVIDAD 4.7
// ======================================================

export default function VolunteerGrid({

  voluntarios = [],

  maxColumnas = 2,

  idVoluntarioExpandido = null,

  onSeleccionarVoluntario,

  style,

}) {

  const {

    width,

    fontScale,

  } = useWindowDimensions();


  const [

    anchoContenedor,

    setAnchoContenedor,

  ] = useState(null);


  // ====================================================
  // CALCULAR ANCHO DISPONIBLE
  // ====================================================

  const anchoDisponible =

    anchoContenedor ??

    Math.max(

      0,

      Math.min(

        width -
          dimensions.screenPadding * 2,

        dimensions.contentMaxWidth

      )

    );


  const anchoMinimoDosColumnas =

    MIN_CARD_WIDTH * 2 +

    spacing.sm;


  // ====================================================
  // CANTIDAD DE COLUMNAS
  // ====================================================

  const cantidadColumnas =

    maxColumnas >= 2 &&

    anchoDisponible >=
      anchoMinimoDosColumnas &&

    fontScale <= MAX_FONT_SCALE

      ? 2

      : 1;


  // ====================================================
  // VALIDAR REGISTROS
  // ====================================================

  const voluntariosValidos = React.useMemo(() => Array.isArray(voluntarios)
    ? voluntarios.filter(item => item?.id_usuario != null) : [], [voluntarios]);


  // ====================================================
  // ORGANIZAR FILAS
  // ====================================================

  const filas = React.useMemo(() => {
    const resultado = [];
    for (let i = 0; i < voluntariosValidos.length; i += cantidadColumnas) {
      resultado.push(voluntariosValidos.slice(i, i + cantidadColumnas));
    }
    return resultado;
  }, [voluntariosValidos, cantidadColumnas]);


  // ====================================================
  // MEDIR CONTENEDOR
  // ====================================================

  const manejarLayout = event => {

    const nuevoAncho =

      Math.floor(

        event.nativeEvent.layout.width

      );


    if (nuevoAncho > 0) {

      setAnchoContenedor(actual =>

        actual === nuevoAncho

          ? actual

          : nuevoAncho

      );

    }

  };


  const hayDetalleExpandido =

    idVoluntarioExpandido != null;


  // ====================================================
  // PRESENTACIÓN
  // ====================================================

  return (

    <View

      onLayout={manejarLayout}

      style={[

        styles.container,

        style,

      ]}

    >

      {filas.map(fila => (

        <View

          key={String(
            fila[0].id_usuario
          )}

          style={styles.row}

        >

          {fila.map(voluntario => {

            const esVoluntarioExpandido =

              hayDetalleExpandido &&

              String(
                voluntario.id_usuario
              ) ===

              String(
                idVoluntarioExpandido
              );


            return (

              <View

                key={String(
                  voluntario.id_usuario
                )}

                style={styles.cell}

              >

                <VolunteerCard

                  voluntario={voluntario}

                  oculta={
                    esVoluntarioExpandido
                  }

                  disabled={
                    hayDetalleExpandido
                  }

                  onSeleccionarVoluntario={
                    onSeleccionarVoluntario
                  }

                />

              </View>

            );

          })}


          {/* ===========================================
              CONSERVAR ANCHO DE LA ÚLTIMA TARJETA
          =========================================== */}

          {cantidadColumnas === 2 &&

            fila.length === 1 && (

              <View

                style={styles.cell}

                accessible={false}

                importantForAccessibility="no"

              />

            )}

        </View>

      ))}

    </View>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  container: {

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

  width: 0,

},

});