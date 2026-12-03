import React, {
  useState,
} from 'react';

import {
  View,
  Image,
  StyleSheet,
} from 'react-native';

import {
  AppText,
  AppIcon,
} from '../ui';

import {
  colors,
  spacing,
  radius,
  shadows,
  getCategoryVisual,
} from '../../theme';

import {
  BACKEND_URL,
} from '../../config/api';


// ======================================================
// FUNCIONES AUXILIARES
// ======================================================

const normalizarTexto = valor =>
  typeof valor === 'string'
    ? valor.trim()
    : '';


// ======================================================
// RESOLVER URL DE IMAGEN
// ======================================================

const resolverUrlImagen = imagen => {

  const url = normalizarTexto(
    imagen?.url
  );

  if (!url) {
    return null;
  }

  if (/^https?:\/\//i.test(url)) {
    return url;
  }

  if (url.startsWith('/uploads/')) {

    return `${
      BACKEND_URL.replace(/\/+$/, '')
    }${url}`;

  }

  return null;

};


// ======================================================
// GENERAR INICIALES
// ======================================================

const obtenerIniciales = nombre => {

  const palabras = normalizarTexto(nombre)

    .split(/\s+/)

    .filter(Boolean);

  if (palabras.length === 0) {
    return '';
  }

  if (palabras.length === 1) {

    return palabras[0]
      .slice(0, 2)
      .toUpperCase();

  }

  return (

    palabras[0].charAt(0) +

    palabras[1].charAt(0)

  ).toUpperCase();

};


// ======================================================
// OBTENER UBICACIÓN RESUMIDA
// ======================================================

const obtenerUbicacion = organizacion => {

  const localidad = normalizarTexto(

    organizacion?.ubicacion_institucional?.localidad ||

    organizacion?.ubicacion_aproximada?.localidad

  );

  const provincia = normalizarTexto(

    organizacion?.ubicacion_institucional?.provincia ||

    organizacion?.ubicacion_aproximada?.provincia

  );


  // Evitar ubicaciones repetidas.

  if (

    localidad &&

    provincia &&

    localidad.toLowerCase() ===
      provincia.toLowerCase()

  ) {

    return localidad;

  }

  return [
    localidad,
    provincia,
  ].filter(Boolean).join(', ');

};


// ======================================================
// IMAGEN CON FALLBACK INDEPENDIENTE
// ======================================================

function InstitutionalImage({

  uri,

  resizeMode,

  style,

  accessibilityLabel,

  fallback,

}) {

  const [error, setError] =
    useState(false);

  if (!uri || error) {

    return fallback;

  }

  return (

    <Image

      source={{ uri }}

      resizeMode={resizeMode}

      style={style}

      accessible={Boolean(
        accessibilityLabel
      )}

      accessibilityLabel={
        accessibilityLabel || undefined
      }

      onError={() => setError(true)}

    />

  );

}


// ======================================================
// PORTADA ALTERNATIVA
// ======================================================

function CoverFallback({

  visual,

}) {

  return (

    <View

      accessible={false}

      importantForAccessibility="no-hide-descendants"

      style={[

        styles.coverFallback,

        {

          backgroundColor:
            visual.backgroundColor,

        },

      ]}

    >

      <View

        style={[

          styles.decorativeCircle,

          styles.circleLarge,

          {

            backgroundColor:
              visual.iconColor,

          },

        ]}

      />

      <View

        style={[

          styles.decorativeCircle,

          styles.circleSmall,

          {

            backgroundColor:
              visual.iconColor,

          },

        ]}

      />

      <View style={styles.coverSymbol}>

        <AppIcon

          name={visual.icon}

          size={82}

          color={visual.iconColor}

        />

      </View>

    </View>

  );

}


// ======================================================
// LOGO ALTERNATIVO
// ======================================================

function LogoFallback({

  iniciales,

  visual,

}) {

  return (

    <View

      accessible={false}

      style={[

        styles.logoFallback,

        {

          backgroundColor:
            visual.backgroundColor,

        },

      ]}

    >

      {iniciales ? (

        <AppText

          variant="sectionTitle"

          color={visual.iconColor}

          align="center"

        >

          {iniciales}

        </AppText>

      ) : (

        <AppIcon

          name="business-outline"

          size={36}

          color={visual.iconColor}

        />

      )}

    </View>

  );

}


// ======================================================
// COMPONENTE PRINCIPAL
// MEJORAS UI/UX - ACTIVIDAD 2.2
// ======================================================

export default function OrganizationIdentityHeader({

  organizacion,

  style,

}) {

  if (!organizacion) {
    return null;
  }


  // ====================================================
  // INFORMACIÓN INSTITUCIONAL
  // ====================================================

  const nombreReal =

    normalizarTexto(
      organizacion.nombre_visible
    ) ||

    normalizarTexto(
      organizacion.razon_social
    );


  const nombre =

    nombreReal ||
    'Organización social';


  const iniciales =
    obtenerIniciales(nombreReal);


  const ubicacion =
    obtenerUbicacion(organizacion);


  // ====================================================
  // IDENTIDAD CROMÁTICA
  // ====================================================

  const primeraCategoria =

    Array.isArray(
      organizacion.tipos_actividad
    )

      ? organizacion.tipos_actividad[0]

      : null;


  const categoria =

    normalizarTexto(

      typeof primeraCategoria === 'string'

        ? primeraCategoria

        : primeraCategoria?.nombre

    ) || 'Voluntariado';


  const visual =
    getCategoryVisual(categoria);


  // ====================================================
  // IMÁGENES PUBLICADAS
  // ====================================================

  const imagenes =

    Array.isArray(organizacion.imagenes)

      ? organizacion.imagenes

      : [];


  const portada = imagenes.find(

    imagen => imagen?.tipo === 'PORTADA'

  );


  const logo = imagenes.find(

    imagen => imagen?.tipo === 'LOGO'

  );


  const portadaUrl =
    resolverUrlImagen(portada);


  const logoUrl =
    resolverUrlImagen(logo);


  // ====================================================
  // RENDER
  // ====================================================

  return (

    <View

      style={[

        styles.container,

        style,

      ]}

    >

      {/* ===============================================
          PORTADA INSTITUCIONAL
      =============================================== */}

      <View style={styles.coverWrapper}>

        <InstitutionalImage

          key={portadaUrl || 'sin-portada'}

          uri={portadaUrl}

          resizeMode="cover"

          style={styles.coverImage}

          accessibilityLabel={
            normalizarTexto(
              portada?.texto_alternativo
            )
          }

          fallback={

            <CoverFallback

              visual={visual}

            />

          }

        />

      </View>


      {/* ===============================================
          LOGO INSTITUCIONAL
      =============================================== */}

      <View style={styles.logoWrapper}>

        <InstitutionalImage

          key={logoUrl || 'sin-logo'}

          uri={logoUrl}

          resizeMode="contain"

          style={styles.logoImage}

          accessibilityLabel={

            normalizarTexto(
              logo?.texto_alternativo
            ) || `Logo de ${nombre}`

          }

          fallback={

            <LogoFallback

              iniciales={iniciales}

              visual={visual}

            />

          }

        />

      </View>


      {/* ===============================================
          IDENTIFICACIÓN INSTITUCIONAL
      =============================================== */}

      <View style={styles.identityContent}>

        <View style={styles.nameRow}>

          <AppText

            variant="sectionTitle"

            color={colors.primaryDark}

            accessibilityRole="header"

            style={styles.organizationName}

          >

            {nombre}

          </AppText>


          {/* ORGANIZACIÓN VERIFICADA */}

          <View

            accessible

            accessibilityLabel="Organización verificada"

            style={styles.verifiedIcon}

          >

            <AppIcon

              name="checkmark-circle"

              size={23}

              color={colors.primary}

            />

          </View>

        </View>


        {/* =============================================
            UBICACIÓN RESUMIDA
        ============================================= */}

        {!!ubicacion && (

          <View style={styles.locationRow}>

            <AppIcon

              name="location-outline"

              size={18}

              color={colors.textSecondary}

            />

            <AppText

              variant="secondary"

              color={colors.textSecondary}

              style={styles.locationText}

            >

              {ubicacion}

            </AppText>

          </View>

        )}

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

    backgroundColor: colors.surface,

    borderWidth: 1,

    borderColor: colors.border,

    borderRadius: radius.lg,

    ...shadows.card,

  },


  // ====================================================
  // PORTADA
  // ====================================================

  coverWrapper: {

    width: '100%',

    height: 180,

    borderTopLeftRadius: radius.lg - 1,

    borderTopRightRadius: radius.lg - 1,

    overflow: 'hidden',

  },

  coverImage: {

    width: '100%',

    height: '100%',

  },

  coverFallback: {

    flex: 1,

    overflow: 'hidden',

    position: 'relative',

  },

  decorativeCircle: {

    position: 'absolute',

    borderRadius: radius.full,

    opacity: 0.08,

  },

  circleLarge: {

    width: 280,

    height: 280,

    top: -135,

    right: -65,

  },

  circleSmall: {

    width: 190,

    height: 190,

    bottom: -125,

    left: -35,

  },

  coverSymbol: {

    position: 'absolute',

    top: 30,

    right: 36,

    opacity: 0.22,

  },


  // ====================================================
  // LOGO
  // ====================================================

  logoWrapper: {

    width: 96,

    height: 96,

    marginTop: -48,

    marginLeft: spacing.lg,

    backgroundColor: colors.white,

    padding: 4,

    borderRadius: radius.xl,

    ...shadows.medium,

  },

  logoImage: {

    width: '100%',

    height: '100%',

    borderRadius: radius.lg,

    backgroundColor: colors.white,

  },

  logoFallback: {

    flex: 1,

    alignItems: 'center',

    justifyContent: 'center',

    borderRadius: radius.lg,

  },


  // ====================================================
  // IDENTIFICACIÓN
  // ====================================================

  identityContent: {

    paddingHorizontal: spacing.lg,

    paddingTop: spacing.sm,

    paddingBottom: spacing.md,

    gap: spacing.xs,

  },

  nameRow: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.xs,

  },

  organizationName: {

    flexShrink: 1,

    minWidth: 0,

    fontSize: 24,

    lineHeight: 31,

  },

  verifiedIcon: {

    flexShrink: 0,

    justifyContent: 'center',

    alignItems: 'center',

  },

  locationRow: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.xxs,

  },

  locationText: {

    flex: 1,

    minWidth: 0,

  },

});