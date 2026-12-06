import React, {
  useState,
} from 'react';

import {
  View,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';

import OrganizationCard
  from './OrganizationCard';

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

const MAX_ANIMATED_CARDS = 6;


// ======================================================
// COMPONENTE PRINCIPAL
// MEJORAS UI/UX - ACTIVIDAD 2.1
// ======================================================

export default function OrganizationGrid({

  organizaciones = [],

  onSeleccionarOrganizacion,

  onDonar,

  idOrganizacionDonando = null,

  preparandoDonacion = false,

  maxColumnas = 2,

  variante = 'institucional',

idOrganizacionExpandida = null,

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
  // VALIDAR ORGANIZACIONES
  // ====================================================

  const organizacionesValidas = React.useMemo(() => Array.isArray(organizaciones)
    ? organizaciones.filter(item => item?.id_organizacion != null) : [], [organizaciones]);


  // ====================================================
  // CALCULAR ESPACIO DISPONIBLE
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

const cantidadColumnas =

  maxColumnas >= 2 &&

  (

    variante === 'admin' ||

    organizacionesValidas.length > 1

  ) &&

  anchoDisponible >= anchoMinimoDosColumnas &&

  fontScale <= MAX_FONT_SCALE

    ? 2

    : 1;


  // ====================================================
  // CONSTRUIR FILAS
  // ====================================================

  const filas = React.useMemo(() => {
    const resultado = [];
    for (let i = 0; i < organizacionesValidas.length; i += cantidadColumnas) {
      resultado.push(organizacionesValidas.slice(i, i + cantidadColumnas));
    }
    return resultado;
  }, [organizacionesValidas, cantidadColumnas]);


  // ====================================================
  // MEDIR CONTENEDOR
  // ====================================================

  const manejarLayout = event => {

    const nuevoAncho = Math.floor(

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

      {filas.map((fila, indiceFila) => (

        <View

          key={String(
            fila[0].id_organizacion
          )}

          style={styles.row}

        >

          {fila.map((organizacion, indice) => {

            const indiceGlobal =

              indiceFila *
                cantidadColumnas +

              indice;


            return (

              <AnimatedEntrance

                key={String(
                  organizacion.id_organizacion
                )}

                index={indiceGlobal}

                enabled={

  variante !== 'admin' &&

  indiceGlobal <
    MAX_ANIMATED_CARDS

}
                duration={220}

                offset={8}

                style={styles.cell}

              >

                <OrganizationCard

                  organizacion={organizacion}

                  variante={variante}

                  compacta={
                    cantidadColumnas === 2
                  }

                  onSeleccionarOrganizacion={
                    onSeleccionarOrganizacion
                  }

                  onDonar={onDonar}

                  loadingDonacion={

                    preparandoDonacion &&

                    String(idOrganizacionDonando) ===
                      String(organizacion.id_organizacion)

                  }
deshabilitarAcciones={

  preparandoDonacion ||

  (

    variante === 'admin' &&

    idOrganizacionExpandida != null

  )

}
                  oculta={

  variante === 'admin' &&

  idOrganizacionExpandida != null &&

  String(idOrganizacionExpandida) ===

    String(organizacion.id_organizacion)

}

                />

              </AnimatedEntrance>

            );

          })}


          {/* CONSERVAR ANCHO EN LA ÚLTIMA FILA */}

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

    width: 0,

  },

});