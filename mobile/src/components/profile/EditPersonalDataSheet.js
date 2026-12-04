import React from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import BottomSheet
  from '../overlays/BottomSheet';

import FormInput
  from '../forms/FormInput';

import FormFooter
  from '../forms/FormFooter';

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
// VENTANA DE EDICIÓN DE DATOS PERSONALES
// ======================================================

export default function EditPersonalDataSheet({

  visible = false,

  email,

  datos,

  errores = {},

  errorGeneral,

  hayCambios = false,

  guardando = false,

  onCambiarCampo,

  onGuardar,

  onCerrar,

}) {

  return (

    <BottomSheet

      visible={visible}

      title="Editar datos personales"

      onClose={onCerrar}

      closeDisabled={guardando}

      dismissOnBackdrop={!guardando}

      footer={

        <FormFooter

          primaryLabel="Guardar cambios"
          primaryIcon={null}

          onPrimary={onGuardar}

          primaryDisabled={!hayCambios}

          secondaryLabel="Cancelar"

          secondaryIcon={null}

          onSecondary={onCerrar}

          showSecondary

          loading={guardando}

          loadingTitle="Guardando..."

          style={styles.footer}

        />

      }

    >

      <View style={styles.container}>

        <AppText

          variant="secondary"

          color={colors.textSecondary}

          style={styles.description}

        >

          Mantené actualizada tu información de contacto
          y tus datos personales.

        </AppText>


        <FormInput

          label="Nombre"

          icon="person-outline"

          value={datos.nombre}

          onChangeText={texto =>
            onCambiarCampo?.('nombre', texto)
          }

          placeholder="Ingresá tu nombre"

          required

          maxLength={100}

          autoCapitalize="words"

          error={errores.nombre}

          disabled={guardando}

        />


        <FormInput

          label="Apellido"

          icon="person-outline"

          value={datos.apellido}

          onChangeText={texto =>
            onCambiarCampo?.('apellido', texto)
          }

          placeholder="Ingresá tu apellido"

          required

          maxLength={100}

          autoCapitalize="words"

          error={errores.apellido}

          disabled={guardando}

        />


        <FormInput

          label="Teléfono"

          icon="call-outline"

          value={datos.telefono}

          onChangeText={texto =>
            onCambiarCampo?.('telefono', texto)
          }

          placeholder="Ingresá tu teléfono"

          optional

          keyboardType="phone-pad"

          maxLength={15}

          error={errores.telefono}

          helperText="Entre 7 y 15 dígitos, sin espacios ni símbolos."

          disabled={guardando}

        />


        {/* CORREO ELECTRÓNICO NO EDITABLE */}

        <FormInput

          label="Correo electrónico"

          value={email || 'No disponible'}

          icon="lock-closed-outline"

          readOnly

          helperText="El correo electrónico asociado a tu cuenta no puede modificarse."

        />


        {/* ERROR GENERAL */}

        {!!errorGeneral && (

          <View

            style={styles.errorContainer}

            accessibilityLiveRegion="polite"

          >

            <AppIcon

              name="alert-circle-outline"

              size={21}

              color={colors.error}

            />

            <AppText

              variant="caption"

              color={colors.error}

              style={styles.errorText}

            >

              {errorGeneral}

            </AppText>

          </View>

        )}

      </View>

    </BottomSheet>

  );

}


const styles = StyleSheet.create({

  container: {

    width: '100%',

    gap: spacing.lg,

    paddingBottom: spacing.md,

  },

  description: {

    lineHeight: 21,

  },

  footer: {

    borderTopWidth: 0,

  },

  errorContainer: {

    flexDirection: 'row',

    alignItems: 'flex-start',

    backgroundColor: colors.errorSoft,

    padding: spacing.sm,

    borderRadius: radius.md,

    gap: spacing.xs,

  },

  errorText: {

    flex: 1,

    lineHeight: 19,

  },

});