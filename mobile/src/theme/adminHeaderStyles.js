import { StyleSheet } from 'react-native';

// ======================================================
// ESTILOS COMPARTIDOS DE ENCABEZADOS ADMINISTRATIVOS
// MEJORAS UI/UX - ACTIVIDAD 4.11
// ======================================================

const adminHeaderStyles = StyleSheet.create({

  container: {

    minHeight: 84,

    paddingHorizontal: 20,

    paddingVertical: 12,

  },

  content: {

    gap: 4,

  },

  title: {

    fontSize: 28,

    lineHeight: 36,

    letterSpacing: -0.4,

  },

  subtitle: {

    fontSize: 13,

    lineHeight: 20,

  },

});

export default adminHeaderStyles;