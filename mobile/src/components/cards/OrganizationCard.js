import React, {
  useState,
  useEffect,
} from 'react';

import {
  View,
  Image,
  StyleSheet,
} from 'react-native';

import {
  AppText,
  AppIcon,
  AppButton,
} from '../ui';

import AnimatedPressable
  from '../motion/AnimatedPressable';

import {
  colors,
  spacing,
  radius,
  shadows,
  animationScale,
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

const resolverImagen = imagen => {

  const url =
    normalizarTexto(imagen?.url);

  if (!url) {

    return null;

  }

  if (/^https?:\/\//i.test(url)) {

    return url;

  }

  if (url.startsWith('/uploads/')) {

    return `${BACKEND_URL}${url}`;

  }

  return null;

};


// ======================================================
// GENERAR INICIALES INSTITUCIONALES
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
// NORMALIZAR CATEGORÍAS
// ======================================================

const obtenerCategorias = tipos => {

  if (!Array.isArray(tipos)) {

    return [];

  }

  return [

    ...new Set(

      tipos

        .map(tipo =>

          normalizarTexto(

            typeof tipo === 'string'

              ? tipo

              : tipo?.nombre

          )

        )

        .filter(Boolean)

    ),

  ];

};

// ======================================================
// NORMALIZAR DISTANCIA GEOGRÁFICA
// MEJORAS UI/UX - ACTIVIDAD 2.3
// ======================================================

const obtenerDistanciaValida = valor => {

  if (

    valor == null ||

    (

      typeof valor !== 'number' &&

      typeof valor !== 'string'

    ) ||

    String(valor).trim() === ''

  ) {

    return null;

  }


  const distancia = Number(valor);


  return (

    Number.isFinite(distancia) &&

    distancia >= 0

  )

    ? distancia

    : null;

};

// ======================================================
// COMPONENTE PRINCIPAL
// MEJORAS UI/UX - ACTIVIDAD 2.1
// ======================================================

export default function OrganizationCard({

  organizacion,

  onSeleccionarOrganizacion,

  onDonar,

  loadingDonacion = false,

  deshabilitarAcciones = false,

  compacta = true,

  variante = 'institucional',

  style,

}) {

  // ====================================================
  // INFORMACIÓN INSTITUCIONAL
  // ====================================================

  const nombreReal = normalizarTexto(

    organizacion?.nombre_visible

  );

  const nombre =

    nombreReal || 'Organización social';


  const iniciales =
    obtenerIniciales(nombreReal);


  const localidad = normalizarTexto(

    organizacion?.ubicacion_aproximada
      ?.localidad

  );

  const provincia = normalizarTexto(

    organizacion?.ubicacion_aproximada
      ?.provincia

  );


  // Evitar repetir Santa Fe, Santa Fe.

  const ubicacion =

    localidad && provincia &&

    localidad.toLowerCase() ===
      provincia.toLowerCase()

      ? localidad

      : [

          localidad,

          provincia,

        ]

          .filter(Boolean)

          .join(', ');


  const categorias = obtenerCategorias(

    organizacion?.tipos_actividad

  );


  const cantidadCategoriasVisibles =

    compacta ? 1 : 2;


  const categoriasVisibles =
    categorias.slice(
      0,
      cantidadCategoriasVisibles
    );


  const categoriasAdicionales =

    categorias.length -
      categoriasVisibles.length;


  const tienePerfilPublico =

    organizacion?.tiene_perfil_publico === true;

  // ======================================================
  // INFORMACIÓN ESPECÍFICA DE DONACIONES
  // MEJORAS UI/UX - ACTIVIDAD 2.3
  // ======================================================

  const esVarianteDonacion =
    variante === 'donacion';


  const estaVerificada =

    organizacion?.estado_verificacion ===
      'VERIFICADA';


  const distanciaKm =

    esVarianteDonacion

      ? obtenerDistanciaValida(
          organizacion?.distancia_km
        )

      : null;


  const mostrarDistancia =

    esVarianteDonacion &&

    distanciaKm !== null;


  const distanciaFormateada =

    mostrarDistancia

      ? distanciaKm.toLocaleString(
          'es-AR',
          {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          }
        )

      : '';

  // ====================================================
  // IDENTIDAD VISUAL
  // ====================================================

  const portadaUrl = resolverImagen(

    organizacion?.portada

  );

  const logoUrl = resolverImagen(

    organizacion?.logo

  );


  const [errorPortada, setErrorPortada] =
    useState(false);

  const [errorLogo, setErrorLogo] =
    useState(false);


  useEffect(() => {

    setErrorPortada(false);

  }, [portadaUrl]);


  useEffect(() => {

    setErrorLogo(false);

  }, [logoUrl]);


  const mostrarPortada =

    !!portadaUrl && !errorPortada;


  const mostrarLogo =

    !!logoUrl && !errorLogo;


  const visual = getCategoryVisual(

    categorias[0] || 'Voluntariado'

  );


  if (!organizacion) {

    return null;

  }


  // ====================================================
  // RENDER
  // ====================================================

  return (
     <View style={[styles.card, style]}>

    <AnimatedPressable

      accessibilityRole="button"

      accessibilityLabel={[

        `Ver organización ${nombre}`,

        esVarianteDonacion && estaVerificada
          ? 'Organización verificada'
          : '',

        ubicacion,

        mostrarDistancia
          ? `Distancia aproximada ${distanciaFormateada} kilómetros`
          : '',

        categorias.join(', '),

        tienePerfilPublico
          ? 'Perfil web disponible'
          : '',

      ].filter(Boolean).join('. ')}

      accessibilityHint={
        'Abre la ficha institucional'
      }

     disabled={

        deshabilitarAcciones ||

        typeof onSeleccionarOrganizacion !== 'function'

      }

      scaleTo={animationScale.cardPressed}

      onPress={() => {

        onSeleccionarOrganizacion?.(
          organizacion
        );

      }}

      style={styles.pressableContent}

    >

      {/* ===============================================
          CABECERA VISUAL
      =============================================== */}

      <View style={styles.identitySection}>

        <View

          style={[

            styles.cover,

            !compacta &&
              styles.coverExpanded,

            {

              backgroundColor:
                visual.backgroundColor,

            },

          ]}

        >

          {mostrarPortada ? (

            <Image

              source={{
                uri: portadaUrl,
              }}

              style={styles.coverImage}

              resizeMode="cover"

              accessible={false}

              onError={() =>
                setErrorPortada(true)
              }

            />

          ) : (

            <>

              <View

                style={[

                  styles.decorativeCircle,

                  styles.circleFirst,

                  {

                    backgroundColor:
                      visual.iconColor,

                  },

                ]}

              />

              <View

                style={[

                  styles.decorativeCircle,

                  styles.circleSecond,

                  {

                    backgroundColor:
                      visual.iconColor,

                  },

                ]}

              />

              <View

                style={[
                  styles.coverSymbol,
                ]}

              >

                <AppIcon

                  name={visual.icon}

                  size={42}

                  color={visual.iconColor}

                />

              </View>

            </>

          )}

        </View>


        {/* LOGO SUPERPUESTO */}

        <View

          style={[

            styles.avatar,

            !compacta &&
              styles.avatarExpanded,

          ]}

        >

          {mostrarLogo ? (

            <Image

              source={{
                uri: logoUrl,
              }}

              style={styles.logoImage}

              resizeMode="contain"

              accessible={false}

              onError={() =>
                setErrorLogo(true)
              }

            />

          ) : (

            <View

              style={[

                styles.avatarFallback,

                {

                  backgroundColor:
                    visual.backgroundColor,

                },

              ]}

            >

              {iniciales ? (

                <AppText

                  variant="subtitle"

                  color={visual.iconColor}

                  align="center"

                >

                  {iniciales}

                </AppText>

              ) : (

                <AppIcon

                  name="people-outline"

                  size={28}

                  color={visual.iconColor}

                />

              )}

            </View>

          )}

        </View>

      </View>


      {/* ===============================================
          INFORMACIÓN INSTITUCIONAL
      =============================================== */}

      <View style={styles.body}>

      {/* ===============================================
          NOMBRE E INDICADOR DE VERIFICACIÓN
          MEJORAS UI/UX - ACTIVIDAD 2.3
      =============================================== */}

      <View style={styles.nameRow}>

        <AppText

          variant="cardTitle"

          color={colors.textStrong}

          style={styles.name}

        >

          {nombre}

        </AppText>

        {esVarianteDonacion && estaVerificada && (

          <View style={styles.verifiedIcon}>

            <AppIcon

              name="checkmark-circle"

              size={19}

              color={colors.primary}

            />

          </View>

        )}

      </View>

        {/* UBICACIÓN */}

        {!!ubicacion && (

          <View style={styles.locationRow}>

            <AppIcon

              name="location-outline"

              size={17}

              color={colors.textSecondary}

            />

            <AppText

              variant="caption"

              color={colors.textSecondary}

              style={styles.flexText}

            >

              {ubicacion}

            </AppText>

          </View>

        )}

        {/* =============================================
            DISTANCIA GEOGRÁFICA
            VARIANTE DONACIONES
        ============================================= */}

        {mostrarDistancia && (

          <View style={styles.distanceRow}>

            <View style={styles.distanceIcon}>

              <AppIcon

                name="navigate-outline"

                size={15}

                color={colors.primary}

              />

            </View>

            <AppText

              variant="caption"

              color={colors.primaryDark}

              style={styles.distanceText}

            >

              {distanciaFormateada} km aprox.

            </AppText>

          </View>

        )}

        {/* =============================================
            CATEGORÍAS
        ============================================= */}

        {categoriasVisibles.length > 0 && (

          <View style={styles.categories}>

            {categoriasVisibles.map(categoria => {

              const categoriaVisual =
                getCategoryVisual(categoria);

              return (

                <View

                  key={categoria}

                  style={[

                    styles.categoryChip,

                    {

                      backgroundColor:
                        categoriaVisual
                          .backgroundColor,

                    },

                  ]}

                >

                  <AppIcon

                    name={categoriaVisual.icon}

                    size={14}

                    color={
                      categoriaVisual.iconColor
                    }

                  />

                  <AppText

                    variant="caption"

                    color={
                      categoriaVisual.iconColor
                    }

                    style={styles.categoryText}

                  >

                    {categoria}

                  </AppText>

                </View>

              );

            })}


            {categoriasAdicionales > 0 && (

              <AppText

                variant="caption"

                color={colors.textSecondary}

              >

                {categoriasAdicionales === 1

                  ? '+1 categoría'

                  : `+${categoriasAdicionales} categorías`}

              </AppText>

            )}

          </View>

        )}


        {/* =============================================
            DISPONIBILIDAD DE PERFIL WEB
        ============================================= */}

        {tienePerfilPublico && (

          <View style={styles.webProfile}>

            <AppIcon

              name="globe-outline"

              size={16}

              color={colors.primary}

            />

            <AppText

              variant="caption"

              color={colors.primary}

              style={styles.flexText}

            >

              Perfil web disponible

            </AppText>

          </View>

        )}


        {/* =============================================
                ACCESO A LA FICHA INSTITUCIONAL
            ============================================= */}

            <View

              style={[

                styles.detailAction,

                esVarianteDonacion &&
                  styles.donationDetailAction,

              ]}

            >

              <AppText

                variant="buttonSmall"

                color={colors.primary}

                style={styles.flexText}

              >

                Ver organización

              </AppText>

              <AppIcon

                name="arrow-forward-outline"

                size={18}

                color={colors.primary}

              />

            </View>

      </View>

    </AnimatedPressable>


    {/* ===============================================
        ACCIÓN PRINCIPAL DE DONACIÓN
    =============================================== */}

    {esVarianteDonacion && (

      <View style={styles.donationAction}>

        <AppButton

          title="Donar"

          variant="primary"

          icon="gift-outline"

          loadingTitle=""

          fullWidth

          loading={loadingDonacion}

          disabled={

            deshabilitarAcciones ||

            loadingDonacion ||

            !estaVerificada ||

            typeof onDonar !== 'function'

          }

          onPress={() => {

            onDonar?.(organizacion);

          }}

          accessibilityLabel={`Donar a ${nombre}`}

        />

      </View>

    )}

  </View>

);

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  card: {

    flex: 1,

    minWidth: 0,

    backgroundColor: colors.surface,

    borderWidth: 1,

    borderColor: colors.border,

    borderRadius: radius.lg,

    ...shadows.card,

  },

  identitySection: {

    width: '100%',

  },

  cover: {

    width: '100%',

    height: 88,

    borderTopLeftRadius: radius.lg - 1,

    borderTopRightRadius: radius.lg - 1,

    overflow: 'hidden',

    position: 'relative',

  },

  coverExpanded: {

    height: 132,

  },

  coverImage: {

    width: '100%',

    height: '100%',

  },

  decorativeCircle: {

    position: 'absolute',

    borderRadius: radius.full,

    opacity: 0.08,

  },

  circleFirst: {

    width: 130,

    height: 130,

    top: -55,

    right: -30,

  },

  circleSecond: {

    width: 100,

    height: 100,

    bottom: -65,

    left: -12,

  },

  coverSymbol: {

    position: 'absolute',

    top: spacing.sm,

    right: spacing.md,

    opacity: 0.22,

  },

  avatar: {

    width: 64,

    height: 64,

    marginTop: -32,

    marginLeft: spacing.sm,

    padding: 3,

    backgroundColor: colors.white,

    borderRadius: radius.lg,

    ...shadows.subtle,

  },

  avatarExpanded: {

    width: 76,

    height: 76,

    marginTop: -38,

    marginLeft: spacing.md,

  },

  logoImage: {

    width: '100%',

    height: '100%',

    borderRadius: radius.md,

    backgroundColor: colors.white,

  },

  avatarFallback: {

    flex: 1,

    borderRadius: radius.md,

    alignItems: 'center',

    justifyContent: 'center',

  },

  body: {

    flex: 1,

    paddingHorizontal: spacing.sm,

    paddingTop: spacing.sm,

    paddingBottom: spacing.xxs,

  },

 // ======================================================
// NOMBRE E INDICADOR DE VERIFICACIÓN
// ======================================================

nameRow: {

  flexDirection: 'row',

  alignItems: 'center',

  gap: spacing.xxs,

  marginBottom: spacing.xs,

},

name: {

  flexShrink: 1,

  minWidth: 0,

},

verifiedIcon: {

  flexShrink: 0,

  alignItems: 'center',

  justifyContent: 'center',

},

  locationRow: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.xxs,

    marginBottom: spacing.sm,

  },


// ======================================================
// DISTANCIA GEOGRÁFICA
// ======================================================

distanceRow: {

  alignSelf: 'flex-start',

  maxWidth: '100%',

  flexDirection: 'row',

  alignItems: 'center',

  gap: spacing.xxs,

  backgroundColor: colors.primarySoft,

  borderRadius: radius.md,

  paddingHorizontal: spacing.xs,

  paddingVertical: spacing.xxs,

  marginBottom: spacing.sm,

},

distanceIcon: {

  width: 20,

  height: 20,

  flexShrink: 0,

  alignItems: 'center',

  justifyContent: 'center',

},

distanceText: {

  flexShrink: 1,

  fontSize: 12,

  lineHeight: 17,

},

  flexText: {

    flex: 1,

    minWidth: 0,

  },

  categories: {

    alignItems: 'flex-start',

    gap: spacing.xxs,

    marginBottom: spacing.sm,

  },

  categoryChip: {

    maxWidth: '100%',

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.xxs,

    paddingHorizontal: spacing.xs,

    paddingVertical: spacing.xxs,

    borderRadius: radius.sm,

  },

  categoryText: {

    flexShrink: 1,

    fontSize: 11,

    lineHeight: 16,

  },

  webProfile: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.xxs,

    marginBottom: spacing.sm,

  },

  detailAction: {

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'space-between',

    gap: spacing.xxs,

    minHeight: 48,

    marginTop: 'auto',

    borderTopWidth: 1,

    borderTopColor: colors.divider,

    paddingVertical: spacing.xs,

  },
  // ======================================================
// CONTENIDO INTERACTIVO DE LA TARJETA
// ======================================================

pressableContent: {

  flex: 1,

  minWidth: 0,

},

// ======================================================
// ACCIÓN PRINCIPAL DE DONACIÓN
// ======================================================

donationAction: {

  marginHorizontal: spacing.sm,

  paddingTop: spacing.sm,

  paddingBottom: spacing.sm,

  borderTopWidth: 1,

  borderTopColor: colors.divider,

},
donationDetailAction: {

  borderTopWidth: 0,

  minHeight: 36,

  paddingTop: spacing.xs,

  paddingBottom: spacing.xxs,

},

});