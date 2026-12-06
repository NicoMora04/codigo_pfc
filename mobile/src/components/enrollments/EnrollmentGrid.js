import React from 'react';

import {

  View,

  StyleSheet,

  useWindowDimensions,

} from 'react-native';

import EnrollmentCard
  from './EnrollmentCard';

import AnimatedEntrance
  from '../motion/AnimatedEntrance';  

import {

  spacing,

  dimensions,

} from '../../theme';


// ======================================================
// CONFIGURACIÓN DE LA GRILLA
// ======================================================

const MIN_CARD_WIDTH = 150;

const MAX_FONT_SCALE = 1.2;


// ======================================================
// GRILLA DE INSCRIPCIONES
// MEJORAS UI/UX - ACTIVIDAD 1.12
// ======================================================

export default function EnrollmentGrid({

  inscripciones = [],

  onVerDetalle,

  onCancelar,

  onOcultar,

  onCalificar,

  loading = false,

  loadingCalificacion = false,

  style,
  accionInscripcion = null,
  animarEntrada = false,

}) {

  
  const {

    width,

    fontScale,

  } = useWindowDimensions();


  const [

    anchoContenedor,

    setAnchoContenedor,

  ] = React.useState(null);


  // ====================================================
  // CALCULAR ESPACIO DISPONIBLE
  // ====================================================

  const anchoDisponible =

    anchoContenedor ??

    Math.max(

      0,

      Math.min(

        width - 40,

        dimensions.contentMaxWidth

      )

    );


  const anchoMinimoDosColumnas =

    MIN_CARD_WIDTH * 2 +

    spacing.sm;


  // ====================================================
  // DETERMINAR CANTIDAD DE COLUMNAS
  // ====================================================

  const cantidadColumnas =

    anchoDisponible >= anchoMinimoDosColumnas &&

    fontScale <= MAX_FONT_SCALE

      ? 2

      : 1;


  // ====================================================
  // VALIDAR INSCRIPCIONES
  // ====================================================

  const inscripcionesValidas = React.useMemo(() => Array.isArray(inscripciones)
    ? inscripciones.filter(item => item?.id_inscripcion != null) : [], [inscripciones]);


  // ====================================================
  // CONSTRUIR FILAS
  // ====================================================

  const filas = React.useMemo(() => {
    const resultado = [];
    for (let i = 0; i < inscripcionesValidas.length; i += cantidadColumnas) {
      resultado.push(inscripcionesValidas.slice(i, i + cantidadColumnas));
    }
    return resultado;
  }, [inscripcionesValidas, cantidadColumnas]);


  // ====================================================
  // MEDIR CONTENEDOR
  // ====================================================

  const manejarLayout = evento => {

    const nuevoAncho = Math.floor(

      evento.nativeEvent.layout.width

    );


    if (nuevoAncho > 0) {

      setAnchoContenedor(actual =>

        actual === nuevoAncho

          ? actual

          : nuevoAncho

      );

    }

  };


  // ====================================================
  // PRESENTACIÓN
  // ====================================================

  return (

    <View

      onLayout={manejarLayout}

      style={[styles.container, style]}

    >

      {filas.map((fila, indiceFila) => (

        <View

          key={String(fila[0].id_inscripcion)}

          style={styles.row}

        >

         {fila.map((inscripcion, indiceColumna) => (

  <View

    key={String(inscripcion.id_inscripcion)}

    style={styles.cell}

  >

    <AnimatedEntrance

      index={
        indiceFila * cantidadColumnas +
        indiceColumna
      }

      enabled={
        animarEntrada &&
        (
          indiceFila * cantidadColumnas +
          indiceColumna
        ) < 6
      }

      duration={200}

      offset={8}

      style={styles.cardEntrance}

    >

      <EnrollmentCard

        inscripcion={inscripcion}

        onVerDetalle={onVerDetalle}

        onCancelar={onCancelar}

        onOcultar={onOcultar}

        onCalificar={onCalificar}

        loading={loading}

        loadingCalificacion={loadingCalificacion}

        accionInscripcion={accionInscripcion}

      />

    </AnimatedEntrance>

  </View>

))}


          {/* CONSERVAR EL ANCHO DE LA ÚLTIMA TARJETA */}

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

  },
  cardEntrance: {

  flex: 1,

  minWidth: 0,

},

});