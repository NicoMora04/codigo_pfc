import React, {
  useState,
} from 'react';

import {
  View,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';

import OpportunityCard
  from './OpportunityCard';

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
// COMPONENTE PRINCIPAL
// ======================================================

export default function OpportunityGrid({

  oportunidades = [],

  recomendadas = false,

  variante = 'compact',

  inscripciones = [],

  onInscribirse,

  onVerDetalle,

  onVerMotivos,

  maxColumnas = 2,

  style,
  loadingInscripcion = false,
  idOportunidadInscribiendo = null,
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
  // ESPACIO DISPONIBLE
  // ====================================================

  const anchoDisponible =

    anchoContenedor ??

    Math.max(
      0,
      Math.min(
        width - dimensions.screenPadding * 2,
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

    anchoDisponible >= anchoMinimoDosColumnas &&

    fontScale <= MAX_FONT_SCALE

      ? 2

      : 1;


  // ====================================================
  // VALIDACIÓN DE OPORTUNIDADES
  // ====================================================

  const oportunidadesValidas = React.useMemo(() => Array.isArray(oportunidades)
    ? oportunidades.filter(item => item?.id_oportunidad != null) : [], [oportunidades]);

// ======================================================
// ÍNDICE DE INSCRIPCIONES POR OPORTUNIDAD
// ======================================================

const inscripcionesPorOportunidad = React.useMemo(() => {
  const indice = new Map();
  if (Array.isArray(inscripciones)) {
    for (const inscripcion of inscripciones) {
      if (inscripcion?.id_oportunidad != null) {
        const clave = String(inscripcion.id_oportunidad);
        if (!indice.has(clave)) indice.set(clave, inscripcion);
      }
    }
  }
  return indice;
}, [inscripciones]);


  // ====================================================
  // CONSTRUIR FILAS
  // ====================================================

  const filas = React.useMemo(() => {
    const resultado = [];
    for (let i = 0; i < oportunidadesValidas.length; i += cantidadColumnas) {
      resultado.push(oportunidadesValidas.slice(i, i + cantidadColumnas));
    }
    return resultado;
  }, [oportunidadesValidas, cantidadColumnas]);


  // ====================================================
  // MEDIR CONTENEDOR
  // ====================================================

  const manejarLayout = (event) => {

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


  // ====================================================
  // RENDER
  // ====================================================

  return (

    <View

      onLayout={manejarLayout}

      style={[

        styles.container,

        style,

      ]}

    >

      {filas.map((fila) => (

        <View

          key={String(
            fila[0].id_oportunidad
          )}

          style={styles.row}

        >

          {fila.map((oportunidad) => (

            <View

              key={String(
                oportunidad.id_oportunidad
              )}

              style={styles.cell}

            >

  <OpportunityCard

  oportunidad={oportunidad}

  recomendada={recomendadas}

  variante={variante}

  inscripcion={

    inscripcionesPorOportunidad.get(

      String(oportunidad.id_oportunidad)

    ) || null

  }

  onInscribirse={onInscribirse}

  onVerDetalle={onVerDetalle}

  onVerMotivos={onVerMotivos}
  loadingInscripcion={loadingInscripcion}
  enviandoInscripcion={

  loadingInscripcion &&

  idOportunidadInscribiendo != null &&

  String(idOportunidadInscribiendo) ===
    String(oportunidad.id_oportunidad)

}

/>

            </View>

          ))}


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

});