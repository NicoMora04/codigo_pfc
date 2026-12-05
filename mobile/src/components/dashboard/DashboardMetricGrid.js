import React, {
  useState,
} from 'react';

import {

  View,

  StyleSheet,

  useWindowDimensions,

} from 'react-native';

import DashboardMetricCard
  from './DashboardMetricCard';

import {
  spacing,
} from '../../theme';


// ======================================================
// CUADRÍCULA ADAPTATIVA DE INDICADORES
// SISTEMA DE DISEÑO UI/UX
// ======================================================

export default function DashboardMetricGrid({

  metrics = [],

  style,

}) {

  const {

    width,

    fontScale,

  } = useWindowDimensions();


  const [

    containerWidth,

    setContainerWidth,

  ] = useState(null);


  const availableWidth =

    containerWidth ??

    Math.max(0, width - 40);


  const singleColumn =

    availableWidth < 300 ||

    fontScale > 1.25;


  const validMetrics =

    Array.isArray(metrics)

      ? metrics

      : [];


  const columns =

    singleColumn ? 1 : 2;


  const rows = [];


  for (

    let index = 0;

    index < validMetrics.length;

    index += columns

  ) {

    rows.push(

      validMetrics.slice(

        index,

        index + columns

      )

    );

  }


  return (

    <View

      onLayout={event => {

        setContainerWidth(

          event.nativeEvent.layout.width

        );

      }}

      style={[

        styles.container,

        style,

      ]}

    >

      {rows.map((row, rowIndex) => (

        <View

          key={rowIndex}

          style={styles.row}

        >

          {row.map(metric => (

            <DashboardMetricCard

              key={metric.id}

              {...metric}

            />

          ))}


          {!singleColumn &&

            row.length === 1 && (

              <View style={styles.placeholder} />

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


  placeholder: {

    flex: 1,

  },

});