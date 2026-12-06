import React from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import FormSuccessModal
  from '../forms/FormSuccessModal';

import VerificationNotice
  from './VerificationNotice';

import AppText
  from '../ui/AppText';

import {
  colors,
  spacing,
} from '../../theme';


// ======================================================
// CONFIRMACIÓN DE REGISTRO
// MEJORAS UI/UX - ACTIVIDAD 5.5
// ======================================================

export default function RegistrationSuccessModal({

  visible = false,

  role = null,

  onClose,

}) {

  const isOrganization =
    role === 'ORGANIZACION';


  if (!['VOLUNTARIO', 'ORGANIZACION'].includes(role)) {

    return null;

  }


  return (

    <FormSuccessModal

      visible={visible}

      tone="success"

      celebratory

      detailsVariant="minimal"

      title={
        isOrganization
          ? '¡Organización registrada!'
          : '¡Registro exitoso!'
      }

      message="Ya podés iniciar sesión en la aplicación."

      primaryLabel="Entendido"

      onPrimary={onClose}

      onRequestClose={onClose}

    >

      {isOrganization ? (

        <VerificationNotice />

      ) : (

        <View style={styles.volunteerContent}>

          <View style={styles.divider} />

          <AppText

            variant="body"

            align="center"

            color={colors.textSecondary}

            style={styles.welcomeMessage}

          >

            Tu cuenta fue creada correctamente.
            Ya podés formar parte de nuestra comunidad.

          </AppText>

        </View>

      )}

    </FormSuccessModal>

  );

}


const styles = StyleSheet.create({

  volunteerContent: {
    width: '100%',
    alignItems: 'center',
    gap: spacing.md,
  },

  divider: {
    width: 84,
    height: 2,
    borderRadius: 1,
    backgroundColor: '#A8D9C9',
  },

  welcomeMessage: {
    fontSize: 14,
    lineHeight: 22,
  },

});