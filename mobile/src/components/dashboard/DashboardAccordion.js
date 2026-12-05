import React, {
  useState,
} from 'react';

import {
  View,
  LayoutAnimation,
  StyleSheet,
} from 'react-native';

import DashboardAccordionSection
  from './DashboardAccordionSection';

import useReducedMotion
  from '../../hooks/useReducedMotion';


// ======================================================
// ACORDEÓN DE INDICADORES ESTADÍSTICOS
// ======================================================

export default function DashboardAccordion({

  sections = [],

  initialExpandedId = null,

  style,

}) {

  const reducedMotion = useReducedMotion();

  const [expandedId, setExpandedId] = useState(

    initialExpandedId

  );





  // ====================================================
  // EXPANDIR / CONTRAER
  // ====================================================

  const handleToggle = id => {

    if (!reducedMotion) {

      LayoutAnimation.configureNext(

        LayoutAnimation.create(

          240,

          LayoutAnimation.Types.easeInEaseOut,

          LayoutAnimation.Properties.opacity

        )

      );

    }


    setExpandedId(currentId => (

      currentId === id

        ? null

        : id

    ));

  };


  return (

    <View

      style={[
        styles.container,
        style,
      ]}

    >

      {sections.map((section) => (

        <DashboardAccordionSection

          key={section.id}

          title={section.title}

          icon={section.icon}

          metrics={section.metrics}

          expanded={
            expandedId === section.id
          }

          onToggle={() =>

            handleToggle(section.id)

          }

        showDivider={true}

        />

      ))}

    </View>

  );

}


const styles = StyleSheet.create({

  container: {

    width: '100%',

  },

});