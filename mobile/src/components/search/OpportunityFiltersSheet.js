import React from 'react';

import {
  View,
  StyleSheet,
  Keyboard,
} from 'react-native';

import BottomSheet from '../overlays/BottomSheet';

import {
  AppText,
  AppButton,
} from '../ui';

import {
  colors,
  spacing,
} from '../../theme';


// ======================================================
// PANEL DE FILTROS AVANZADOS
// ======================================================

export default function OpportunityFiltersSheet({
  visible = false,
  onClose,
  onApply,
  onReset,
  loading = false,
  children,
}) {

  const cerrarPanel = () => {
    Keyboard.dismiss();
    onClose?.();
  };

  const aplicarFiltros = () => {
    if (loading) {
      return;
    }

    Keyboard.dismiss();
    onApply?.();
  };

  const restablecerFiltros = () => {
    if (loading) {
      return;
    }

    Keyboard.dismiss();
    onReset?.();
  };

  return (

    <BottomSheet

      visible={visible}

      onClose={cerrarPanel}

      title="Filtros avanzados"

      footer={

        <View style={styles.footer}>

          <View style={styles.resetAction}>

            <AppButton

              title="Restablecer"

              variant="outline"

              disabled={loading}

              onPress={restablecerFiltros}

              fullWidth

            />

          </View>

          <View style={styles.applyAction}>

            <AppButton

              title="Aplicar filtros"

              iconLeft="options-outline"

              loading={loading}

              loadingTitle="Aplicando..."

              onPress={aplicarFiltros}

              fullWidth

            />

          </View>

        </View>

      }

    >

      <AppText

        variant="body"

        color={colors.textSecondary}

        style={styles.description}

      >

        Personalizá tu búsqueda para encontrar
        oportunidades que se adapten a vos.

      </AppText>

      {children}

    </BottomSheet>

  );

}


const styles = StyleSheet.create({

  description: {
    marginBottom: spacing.md,
  },

  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },

  resetAction: {
    flex: 1,
  },

  applyAction: {
    flex: 1.3,
  },

});