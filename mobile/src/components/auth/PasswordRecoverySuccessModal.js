import React from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import FormSuccessModal
  from '../forms/FormSuccessModal';

import AppText
  from '../ui/AppText';

import AppIcon
  from '../ui/AppIcon';

import {
  colors,
  spacing,
  radius,
} from '../../theme';


// ======================================================
// CONFIRMACIÓN DE SOLICITUD DE RECUPERACIÓN
// MEJORAS UI/UX - ACTIVIDAD 5.7
// ======================================================

export default function PasswordRecoverySuccessModal({

    visible = false,

    vigenciaMinutos = null,

    onClose,

}) {


    const vigenciaValida =

        Number.isSafeInteger(vigenciaMinutos) &&

        vigenciaMinutos > 0;


    const textoVigencia =

        vigenciaValida

            ? `Enlace válido por ${vigenciaMinutos} ${
                vigenciaMinutos === 1
                    ? 'minuto'
                    : 'minutos'
              } desde su emisión.`

            : 'El enlace tiene una vigencia limitada.';

  return (

    <FormSuccessModal

      visible={visible}

      tone="success"

      resultIcon="mail-outline"

      detailsVariant="minimal"

      title="¡Solicitud enviada!"

      message={
        'Si existe una cuenta asociada a ese correo, recibirás un enlace para recuperar tu contraseña.'
      }

      primaryLabel="Entendido"

      onPrimary={onClose}

      onRequestClose={onClose}

    >



       <View style={styles.notice}>

  {/* ENCABEZADO */}

  <View style={styles.noticeHeader}>

    <AppIcon
      name="information-circle-outline"
      size={22}
      color={colors.primary}
    />

    <AppText
      variant="body"
      color={colors.primaryDark}
      style={styles.noticeTitle}
    >
      Revisá tu correo
    </AppText>

  </View>


  {/* INFORMACIÓN COMPLEMENTARIA */}

  <AppText
    variant="secondary"
    color={colors.textSecondary}
    style={styles.noticeMessage}
  >
    No olvides revisar la carpeta de correo no deseado.
  </AppText>


  {/* VENCIMIENTO DEL ENLACE */}

  <View style={styles.expirationRow}>

    <AppIcon
      name="time-outline"
      size={18}
      color={colors.primary}
    />

    <AppText
      variant="secondary"
      color={colors.primaryDark}
      style={styles.expirationText}
    >
      {textoVigencia}
    </AppText>

  </View>

</View>

    </FormSuccessModal>

  );

}


// ======================================================
// ESTILOS
// ======================================================
const styles = StyleSheet.create({

  notice: {
    width: '100%',
    backgroundColor: colors.primarySoft,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.sm,
  },

  noticeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },

  noticeTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 20,
  },

  noticeMessage: {
    fontSize: 13,
    lineHeight: 20,
  },

  expirationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },

  expirationText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
  },

});