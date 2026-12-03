import React, {
  useRef,
  useState,
} from 'react';

import {
  View,
  StyleSheet,
  Linking,
} from 'react-native';

import {
  LinearGradient,
} from 'expo-linear-gradient';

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
  shadows,
} from '../../theme';

import {
  WEB_URL,
} from '../../config/api';


// ======================================================
// VALIDAR IDENTIFICADOR DEL PERFIL PÚBLICO
// ======================================================

function normalizarSlug(valor) {

  if (typeof valor !== 'string') {

    return '';

  }

  const slug = valor.trim();

  if (!/^[a-zA-Z0-9]+(?:-[a-zA-Z0-9]+)*$/.test(slug)) {

    return '';

  }

  return slug;

}


// ======================================================
// COMPONENTE PRINCIPAL
// MEJORAS UI/UX - ACTIVIDAD 2.2
// ======================================================

export default function OrganizationPublicProfileCard({

  tienePerfilPublico,

  slug,

  onError,

  style,

}) {

  const aperturaEnCurso = useRef(false);

  const [

    abriendoPerfil,

    setAbriendoPerfil,

  ] = useState(false);


  const slugValido = normalizarSlug(slug);


  // ====================================================
  // ABRIR PERFIL PÚBLICO
  // ====================================================

  const abrirPerfil = async () => {

    if (aperturaEnCurso.current) {

      return;

    }


    if (!slugValido) {

      onError?.(

        'No pudimos identificar el perfil público de esta organización.'

      );

      return;

    }


    aperturaEnCurso.current = true;

    setAbriendoPerfil(true);


    try {

      const baseUrl = String(WEB_URL || '')

        .trim()

        .replace(/\/+$/, '');


      if (!/^https?:\/\//i.test(baseUrl)) {

        throw new Error(

          'La dirección del portal web no es válida.'

        );

      }


      const url =

        `${baseUrl}/organizaciones/${encodeURIComponent(slugValido)}`;


      await Linking.openURL(url);


    } catch (error) {

      console.warn(

        'ERROR AL ABRIR PERFIL PÚBLICO:',

        error.message

      );


      onError?.(

        'No pudimos abrir el perfil público. Verificá tu conexión e intentá nuevamente.'

      );


    } finally {

      aperturaEnCurso.current = false;

      setAbriendoPerfil(false);

    }

  };


  // ====================================================
  // VISIBILIDAD
  // ====================================================

  if (tienePerfilPublico !== true) {

    return null;

  }


  // ====================================================
  // RENDER
  // ====================================================

  return (

    <View style={[styles.container, style]}>

      <LinearGradient

        colors={[

          colors.primaryDark,

          colors.primary,

        ]}

        start={{
          x: 0,
          y: 0,
        }}

        end={{
          x: 1,
          y: 1,
        }}

        style={styles.card}

      >

        {/* =============================================
            ELEMENTOS DECORATIVOS
        ============================================= */}

        <View

          pointerEvents="none"

          accessible={false}

          importantForAccessibility="no-hide-descendants"

          style={styles.decorativeLayer}

        >

          <View style={styles.circleLarge} />

          <View style={styles.circleMedium} />

          <View style={styles.circleSmall} />

        </View>


        {/* =============================================
            ENCABEZADO
        ============================================= */}

        <View style={styles.header}>

          <View style={styles.badge}>

        

            <AppText

              variant="caption"

              color={colors.white}

              style={styles.badgeText}

            >

              PERFIL PÚBLICO

            </AppText>

          </View>


          <View style={styles.headerIcon}>

            <AppIcon

              name="globe-outline"

              size={30}

              color={colors.white}

            />

          </View>

        </View>


        {/* =============================================
            INFORMACIÓN PRINCIPAL
        ============================================= */}

        <View style={styles.content}>

          <AppText

            variant="sectionTitle"

            color={colors.white}

            style={styles.title}

            accessibilityRole="header"

          >

            Conocé más sobre esta organización

          </AppText>


          <AppText

            variant="body"

            color="rgba(255,255,255,0.88)"

            style={styles.description}

          >

            Descubrí su historia, imágenes y contenido
            institucional en nuestro portal web.

          </AppText>

        </View>


        {/* =============================================
            ACCESO AL PERFIL PÚBLICO
        ============================================= */}

        <AnimatedPressable

          onPress={abrirPerfil}

          disabled={abriendoPerfil}

          accessibilityRole="link"

          accessibilityLabel="Explorar perfil público en la web"

          accessibilityHint="Abre el perfil de la organización en el navegador"

          accessibilityState={{

            disabled: abriendoPerfil,

            busy: abriendoPerfil,

          }}

          style={[

            styles.button,

            abriendoPerfil &&
              styles.buttonDisabled,

          ]}

        >



          <AppText

            variant="button"

            color={colors.primaryDark}

            style={styles.buttonText}

            align="center"

          >

            {abriendoPerfil

              ? 'Abriendo perfil...'

              : 'Explorar perfil web'

            }

          </AppText>


          <AppIcon

            name="open-outline"

            size={20}

            color={colors.primaryDark}

          />

        </AnimatedPressable>


        {/* =============================================
            AVISO DE NAVEGACIÓN EXTERNA
        ============================================= */}

        <View style={styles.externalNotice}>

          <AppIcon

            name="information-circle-outline"

            size={16}

            color="rgba(255,255,255,0.78)"

          />


          <AppText

            variant="caption"

            color="rgba(255,255,255,0.85)"

            style={styles.noticeText}

          >

            Se abrirá en tu navegador.

          </AppText>

        </View>

      </LinearGradient>

    </View>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  container: {

    width: '100%',

    borderRadius: radius.xl,

    ...shadows.card,

  },

  card: {

    width: '100%',

    borderRadius: radius.xl,

    padding: spacing.lg,

    gap: spacing.md,

    position: 'relative',

    overflow: 'hidden',

  },


  // ====================================================
  // ELEMENTOS DECORATIVOS
  // ====================================================

  decorativeLayer: {

    ...StyleSheet.absoluteFillObject,

    overflow: 'hidden',

  },

  circleLarge: {

    position: 'absolute',

    width: 240,

    height: 240,

    borderRadius: 120,

    top: -100,

    right: -105,

    backgroundColor: 'rgba(255,255,255,0.06)',

  },

  circleMedium: {

    position: 'absolute',

    width: 160,

    height: 160,

    borderRadius: 80,

    top: -60,

    right: -55,

    borderWidth: 1,

    borderColor: 'rgba(255,255,255,0.12)',

  },

  circleSmall: {

    position: 'absolute',

    width: 140,

    height: 140,

    borderRadius: 70,

    bottom: -95,

    left: -45,

    backgroundColor: 'rgba(255,255,255,0.06)',

  },


  // ====================================================
  // ENCABEZADO
  // ====================================================

  header: {

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'space-between',

    gap: spacing.sm,

  },

  badge: {

    flexDirection: 'row',

    alignItems: 'center',

    backgroundColor: 'rgba(255,255,255,0.13)',

    borderWidth: 1,

    borderColor: 'rgba(255,255,255,0.15)',

    borderRadius: radius.full,

    paddingHorizontal: spacing.sm,

    paddingVertical: spacing.xs,

    gap: spacing.xxs,

    flexShrink: 1,

  },

  badgeText: {

    fontWeight: '600',

    letterSpacing: 0.6,

    flexShrink: 1,

  },

  headerIcon: {

    width: 52,

    height: 52,

    borderRadius: radius.lg,

    backgroundColor: 'rgba(255,255,255,0.10)',

    alignItems: 'center',

    justifyContent: 'center',

    flexShrink: 0,

  },


  // ====================================================
  // CONTENIDO
  // ====================================================

  content: {

    gap: spacing.xs,

  },

  title: {

    lineHeight: 30,

  },

  description: {

    lineHeight: 23,

  },


  // ====================================================
  // BOTÓN PRINCIPAL
  // ====================================================

  button: {

    width: '100%',

    minHeight: 52,

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'center',

    backgroundColor: colors.white,

    borderRadius: radius.button,

    paddingHorizontal: spacing.md,

    paddingVertical: spacing.sm,

    gap: spacing.sm,

    marginTop: spacing.xxs,

  },

  buttonText: {

  flexShrink: 1,

  minWidth: 0,

},

  buttonDisabled: {

    opacity: 0.75,

  },


  // ====================================================
  // NAVEGACIÓN EXTERNA
  // ====================================================

  externalNotice: {

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'center',

    gap: spacing.xxs,

  },

  noticeText: {

    flexShrink: 1,

  },

});