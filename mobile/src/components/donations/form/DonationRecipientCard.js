import React, {
  useState,
  useEffect,
} from 'react';

import {
  View,
  Image,
  StyleSheet,
} from 'react-native';

import AppText from '../../ui/AppText';
import AppIcon from '../../ui/AppIcon';

import {
  colors,
  spacing,
  radius,
} from '../../../theme';


// ======================================================
// ORGANIZACIÓN DESTINATARIA
// ======================================================

export default function DonationRecipientCard({
  nombre = 'Organización',
  logoUri = null,
  style,
}) {

  const [errorImagen, setErrorImagen] = useState(false);

  useEffect(() => {
    setErrorImagen(false);
  }, [logoUri]);

  const nombreVisible =
    typeof nombre === 'string' && nombre.trim()
      ? nombre.trim()
      : 'Organización';

  const tieneLogo =
    typeof logoUri === 'string' &&
    logoUri.trim().length > 0 &&
    !errorImagen;

  return (
    <View style={[styles.container, style]}>

      <View style={styles.logoContainer}>

        {tieneLogo ? (
          <Image
            source={{ uri: logoUri }}
            resizeMode="contain"
            style={styles.logo}
            accessible={false}
            onError={() => setErrorImagen(true)}
          />
        ) : (
          <AppIcon
            name="business-outline"
            size={24}
            color={colors.primary}
          />
        )}

      </View>

      <View style={styles.content}>

        <AppText
          variant="caption"
          color={colors.textSecondary}
        >
          Donás a
        </AppText>

        <AppText
          variant="body"
          color={colors.textStrong}
          style={styles.name}
        >
          {nombreVisible}
        </AppText>

      </View>

    </View>
  );
}


const styles = StyleSheet.create({

 container: {
  width: '100%',
  flexDirection: 'row',
  alignItems: 'center',
  gap: spacing.sm,
  paddingVertical: spacing.sm,
  borderBottomWidth: 1,
  borderBottomColor: colors.divider,
  backgroundColor: colors.white,
},
logoContainer: {
  width: 40,
  height: 40,
  borderRadius: radius.md,
  backgroundColor: colors.primarySoft,
  alignItems: 'center',
  justifyContent: 'center',
  overflow: 'hidden',
  flexShrink: 0,
},

  logo: {
    width: '100%',
    height: '100%',
  },

  content: {
    flex: 1,
    minWidth: 0,
    gap: spacing.xxs,
  },

  name: {
    fontSize: 16,
    fontWeight: '700',
  },

});