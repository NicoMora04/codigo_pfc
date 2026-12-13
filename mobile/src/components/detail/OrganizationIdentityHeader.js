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

   const url = normalizarTexto(imagen);

  if (!url) {
    return null;
  }

  if (/^https?:\/\//i.test(url)) {
    return url;
  }

  if (url.startsWith('/uploads/') || /^\/api\/public\/perfiles\/recursos\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(url)) {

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

  variante = 'institucional',

  coverAction = null,

  statusContent = null,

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
        (organizacion.identidad_publicada && organizacion.nombre_visible) || organizacion.razon_social
    );

  const nombre =

    nombreReal ||
    'Organización social';


  const iniciales =
    obtenerIniciales(nombreReal);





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
// IDENTIDAD VISUAL INSTITUCIONAL
// MEJORAS UI/UX - ACTIVIDAD 5.4
// ====================================================

const portadaUrl = resolverUrlImagen(
    organizacion.portada_url
);

const logoUrl = resolverUrlImagen(
    organizacion.foto_perfil_url
);

const esVarianteAdmin =
    variante === 'admin';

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

          accessibilityLabel={`Portada institucional de ${nombre}`}

          fallback={

            <CoverFallback

              visual={visual}

            />

          }

        />
        {!!coverAction && (

    <View style={styles.coverAction}>

        {coverAction}

    </View>

)}

      </View>


      {/* ===============================================
          LOGO INSTITUCIONAL
      =============================================== */}

      <View style={styles.logoWrapper}>

        <InstitutionalImage

          key={logoUrl || 'sin-logo'}

          uri={logoUrl}

          resizeMode="cover"

          style={styles.logoImage}

     accessibilityLabel={`Foto institucional de ${nombre}`}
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

      <View style={[

    styles.identityContent,

    esVarianteAdmin &&
        styles.identityContentAdmin,

]}>

   <View style={styles.nameRow}>

    <AppText

        variant="sectionTitle"

        color={colors.primaryDark}

        accessibilityRole="header"

        style={styles.organizationName}

    >

        {nombre}

    </AppText>



</View>



        {!!statusContent && (

    <View style={styles.statusContainer}>

        {statusContent}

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

},

  // ====================================================
  // PORTADA
  // ====================================================

 coverWrapper: {

    width: '100%',

    height: 180,

    overflow: 'hidden',

    position: 'relative',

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


 logoWrapper: {

    width: 96,

    height: 96,

    marginTop: -48,

    marginLeft: spacing.lg,

    backgroundColor: colors.white,

    padding: 3,

    borderRadius: radius.xl,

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

    paddingHorizontal: spacing.md,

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
  identityContentAdmin: {

    paddingHorizontal: spacing.lg,

    paddingBottom: spacing.lg,

},

coverAction: {

    position: 'absolute',

    top: spacing.md,

    right: spacing.md,

    zIndex: 5,

},

statusContainer: {

    alignSelf: 'flex-start',

    marginTop: spacing.xs,

},

});