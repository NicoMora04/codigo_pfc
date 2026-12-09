import React from 'react';

import {
  View,
  Pressable,
  StyleSheet,
} from 'react-native';

import AppText from '../ui/AppText';
import AppIcon from '../ui/AppIcon';
import ProfileAvatar from '../profile/ProfileAvatar';

import { colors } from '../../theme';
import { resolverFotoVoluntario } from '../../utils/volunteerAvatarUtils';

// Acceso contextual al perfil del donante de una donación recibida.
// La autorización del perfil se realiza en el backend.
export default function DonationDonorLink({
  donacion,
  disabled = false,
  onPress,
}) {
  if (!donacion) {
    return null;
  }

  const nombre = donacion.donante_nombre?.trim() || 'Voluntario';
  const foto = resolverFotoVoluntario(donacion.donante_foto_perfil_url);
  const bloqueado = disabled || !donacion.id_donacion || !onPress;

  return (
    <View style={styles.container}>
      <AppText variant="subtitle" color={colors.primaryDark}>
        Donante
      </AppText>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Ver perfil de ${nombre}`}
        accessibilityState={{ disabled: bloqueado }}
        disabled={bloqueado}
        onPress={onPress}
        style={({ pressed }) => [
          styles.row,
          pressed && styles.pressed,
          bloqueado && styles.disabled,
        ]}
      >
        <ProfileAvatar
          name={nombre}
          imageSource={foto ? { uri: foto } : null}
          size={48}
          borderWidth={0}
        />

        <View style={styles.textContent}>
          <AppText variant="body" style={styles.name}>
            {nombre}
          </AppText>

          <AppText variant="secondary" color={colors.primary}>
            Ver perfil del voluntario
          </AppText>
        </View>

        <AppIcon
          name="chevron-forward"
          size={20}
          color={colors.primary}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    minHeight: 48,
  },
  textContent: {
    flex: 1,
    gap: 3,
  },
  name: {
    fontWeight: '600',
  },
  pressed: {
    backgroundColor: colors.primarySoft,
  },
  disabled: {
    opacity: 0.6,
  },
});
