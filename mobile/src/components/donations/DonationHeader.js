import React from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import ScreenHeader
  from '../ui/ScreenHeader';

import MyDonationsShortcut
  from './MyDonationsShortcut';

import {
  colors,
} from '../../theme';


// ======================================================
// ENCABEZADO DEL MÓDULO DE DONACIONES
// MEJORAS UI/UX
// ======================================================

export default function DonationHeader({

  onMisDonaciones,

  style,

}) {

  return (

    <View style={[styles.container, style]}>

      {/* ENCABEZADO PRINCIPAL */}
<ScreenHeader

  title="Donar"

  eyebrow="SOLIDARIDAD"

  icon="heart-outline"

  subtitle="Cada aporte hace la diferencia."

  variant="light"

  layout="expanded"

  showDivider

/>

      {/* ACCESO A MIS DONACIONES */}

      <MyDonationsShortcut

        onPress={onMisDonaciones}

        variante="minimalista"

      />

    </View>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  container: {

    width: '100%',

    alignSelf: 'stretch',

    backgroundColor: colors.white,

  },

});