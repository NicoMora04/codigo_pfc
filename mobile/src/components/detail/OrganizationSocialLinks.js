import React from 'react';

import {
  View,
  StyleSheet,
  Linking,
} from 'react-native';

import {
  AppText,
  AppIcon,
} from '../ui';

import AnimatedPressable
  from '../motion/AnimatedPressable';

import {
  colors,
  spacing,
  radius,
} from '../../theme';


// ======================================================
// CONFIGURACIÓN DE REDES SOCIALES
// ======================================================

const REDES_SOCIALES = [

  {
    id: 'instagram',
    nombre: 'Instagram',
    icono: 'logo-instagram',
    color: '#C13584',
    fondo: '#FCEEF6',
    dominio: 'instagram.com',
  },

  {
    id: 'facebook',
    nombre: 'Facebook',
    icono: 'logo-facebook',
    color: '#1877F2',
    fondo: '#EDF4FF',
    dominio: 'facebook.com',
  },

  {
    id: 'linkedin',
    nombre: 'LinkedIn',
    icono: 'logo-linkedin',
    color: '#0A66C2',
    fondo: '#EAF3FC',
    dominio: 'linkedin.com',
  },

];


// ======================================================
// NORMALIZAR TEXTO
// ======================================================

function normalizarTexto(valor) {

  return typeof valor === 'string'
    ? valor.trim()
    : '';

}


// ======================================================
// VALIDAR ENLACE DE RED SOCIAL
// ======================================================

function obtenerUrlSocial(valor, dominio) {

  const texto = normalizarTexto(valor);

  if (!texto) {
    return null;
  }

  let candidato = texto;

  // Admitir enlaces publicados sin protocolo.

  if (!/^https?:\/\//i.test(candidato)) {

    if (
      !/^[a-z0-9.-]+\//i.test(candidato)
    ) {
      return null;
    }

    candidato = `https://${candidato}`;

  }

  try {

    const url = new URL(candidato);

    if (
      url.protocol !== 'https:' &&
      url.protocol !== 'http:'
    ) {
      return null;
    }

    if (url.username || url.password) {
      return null;
    }

    const hostname =
      url.hostname.toLowerCase();

    const dominioValido =

      hostname === dominio ||

      hostname.endsWith(`.${dominio}`);

    if (!dominioValido) {
      return null;
    }

    return url.href;

  } catch {

    return null;

  }

}


// ======================================================
// TARJETA INTERACTIVA DE RED SOCIAL
// ======================================================

function SocialLinkCard({

  red,

  onError,

}) {

  const abrirRedSocial = async () => {

    if (!red.url) {

      onError?.(
        `El enlace publicado de ${red.nombre} no es válido.`
      );

      return;

    }

    try {

      await Linking.openURL(red.url);

    } catch {

      onError?.(
        `No pudimos abrir el perfil de ${red.nombre}. Intentá nuevamente.`
      );

    }

  };


  return (

    <AnimatedPressable

      onPress={abrirRedSocial}

      accessibilityRole="link"

      accessibilityLabel={
        `Visitar perfil en ${red.nombre}`
      }

      accessibilityHint="Abre un enlace externo"

      style={styles.socialCard}

    >

      {/* ICONO DE LA RED SOCIAL */}

      <View

        style={[

          styles.socialIcon,

          {
            backgroundColor: red.fondo,
          },

        ]}

      >

        <AppIcon

          name={red.icono}

          size={27}

          color={red.color}

        />

      </View>


      {/* NOMBRE DE LA RED SOCIAL */}

      <View style={styles.socialContent}>

        <AppText

          variant="bodyMedium"

          color={colors.textStrong}

        >

          {red.nombre}

        </AppText>

        <AppText

          variant="caption"

          color={colors.textSecondary}

        >

          Visitar perfil

        </AppText>

      </View>


      {/* INDICADOR DE ENLACE EXTERNO */}

      <AppIcon

        name="open-outline"

        size={19}

        color={colors.textSecondary}

      />

    </AnimatedPressable>

  );

}


// ======================================================
// COMPONENTE PRINCIPAL
// MEJORAS UI/UX - ACTIVIDAD 2.2
// ======================================================

export default function OrganizationSocialLinks({

  redesSociales,

  onError,

  style,

}) {

  const redesDisponibles = REDES_SOCIALES

    .map(red => {

      const valor = normalizarTexto(

        redesSociales?.[red.id]

      );

      return {

        ...red,

        valor,

        url: obtenerUrlSocial(
          valor,
          red.dominio
        ),

      };

    })

    .filter(red => red.valor !== '');


  // No mostrar una sección vacía si la organización
  // no publicó ninguna red social.

  if (redesDisponibles.length === 0) {

    return null;

  }


  return (

    <View style={[styles.container, style]}>

      {/* ===============================================
          ENCABEZADO DE SECCIÓN
      =============================================== */}

      <View style={styles.header}>

        <View style={styles.headerIcon}>

          <AppIcon

            name="share-social-outline"

            size={25}

            color={colors.primary}

          />

        </View>

        <View style={styles.headerText}>

          <AppText

            variant="subtitle"

            color={colors.textStrong}

            accessibilityRole="header"

          >

            Redes sociales

          </AppText>

          <AppText

            variant="secondary"

            color={colors.textSecondary}

          >

            Seguí sus actividades y novedades.

          </AppText>

        </View>

      </View>


      {/* ===============================================
          REDES SOCIALES PUBLICADAS
      =============================================== */}

      <View style={styles.socialList}>

        {redesDisponibles.map(red => (

          <SocialLinkCard

            key={red.id}

            red={red}

            onError={onError}

          />

        ))}

      </View>

    </View>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  container: {

    width: '100%',

    gap: spacing.md,

  },

  header: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.sm,

  },

  headerIcon: {

    width: 48,

    height: 48,

    borderRadius: radius.md,

    backgroundColor: colors.primarySoft,

    alignItems: 'center',

    justifyContent: 'center',

    flexShrink: 0,

  },

  headerText: {

    flex: 1,

    minWidth: 0,

    gap: spacing.xxs,

  },


  // ====================================================
  // LISTADO DE REDES SOCIALES
  // ====================================================

  socialList: {

    width: '100%',

    gap: spacing.sm,

  },

  socialCard: {

    flexDirection: 'row',

    alignItems: 'center',

    backgroundColor: colors.surface,

    borderWidth: 1,

    borderColor: colors.border,

    borderRadius: radius.lg,

    minHeight: 76,

    padding: spacing.sm,

    gap: spacing.sm,

  },

  socialIcon: {

    width: 48,

    height: 48,

    borderRadius: radius.md,

    alignItems: 'center',

    justifyContent: 'center',

    flexShrink: 0,

  },

  socialContent: {

    flex: 1,

    minWidth: 0,

    gap: spacing.xxs,

  },

});