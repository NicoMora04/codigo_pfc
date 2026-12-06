import { useTabActivityRef } from '../navigation/TabActivityContext';
import React, {
  useRef,
} from 'react';

import {
  View,
  StyleSheet,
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
  shadows,
} from '../../theme';


// ======================================================
// ESTADOS VISUALES DE CUENTA
// ======================================================

const ESTADOS_CUENTA = {

  ACTIVA: {

    label: 'Cuenta activa',

    icon: 'checkmark-circle-outline',

    color: colors.success,

    backgroundColor: colors.successSoft,

  },

  BLOQUEADA: {

    label: 'Cuenta bloqueada',

    icon: 'lock-closed-outline',

    color: colors.error,

    backgroundColor: colors.errorSoft,

  },

};


const ESTADO_DESCONOCIDO = {

  label: 'Cuenta no disponible',

  icon: 'help-circle-outline',

  color: colors.textSecondary,

  backgroundColor: colors.surfaceSecondary,

};

// ======================================================
// IDENTIDAD VISUAL DEL VOLUNTARIO
// ======================================================

export const VOLUNTEER_VISUAL = {

  cover: '#649B43',

  coverSoft: '#EAF4E1',

  decoration: 'rgba(255, 255, 255, 0.16)',

};

// ======================================================
// OBTENER IDENTIDAD DEL VOLUNTARIO
// ======================================================

export const obtenerIdentidadVoluntario = (
  voluntario
) => {

  const nombre =

    typeof voluntario?.nombre === 'string'

      ? voluntario.nombre.trim()

      : '';


  const apellido =

    typeof voluntario?.apellido === 'string'

      ? voluntario.apellido.trim()

      : '';


  const nombreCompleto =

    voluntario?.nombre_completo?.trim() ||

    [nombre, apellido]
      .filter(Boolean)
      .join(' ') ||

    'Voluntario';


  const iniciales =

    voluntario?.iniciales?.trim() ||

    [
      nombre.charAt(0),
      apellido.charAt(0),
    ]
      .join('')
      .toUpperCase();


  return {

    nombreCompleto,

    iniciales:
      iniciales
        ? iniciales.slice(0, 2).toUpperCase()
        : null,

  };

};


// ======================================================
// OBTENER ESTADO VISUAL
// ======================================================

export const obtenerEstadoVisualCuentaVoluntario = (
  estado
) => {

  return ESTADOS_CUENTA[estado] ||
    ESTADO_DESCONOCIDO;

};


// ======================================================
// AVATAR REUTILIZABLE
// ======================================================

export function VolunteerAvatar({

  voluntario,

  size = 64,

  style,

}) {

  const {
    iniciales,
  } = obtenerIdentidadVoluntario(
    voluntario
  );


  return (

    <View

      style={[

        styles.avatar,

        {

          width: size,

          height: size,

          borderRadius: size / 2,

        },

        style,

      ]}

      accessible={false}

    >

      {iniciales ? (

        <AppText

          variant="cardTitle"

          color={colors.primaryDark}

          numberOfLines={1}

          style={{

            fontSize: Math.round(
              size * 0.32
            ),

            lineHeight: Math.round(
              size * 0.40
            ),

          }}

        >

          {iniciales}

        </AppText>

      ) : (

        <AppIcon

          name="person-outline"

          size={Math.round(size * 0.42)}

          color={colors.primary}

        />

      )}

    </View>

  );

}


// ======================================================
// INDICADOR REUTILIZABLE DEL ESTADO DE CUENTA
// ======================================================

export function VolunteerAccountBadge({

  estado,

  style,

}) {

  const visual =
    obtenerEstadoVisualCuentaVoluntario(
      estado
    );


  return (

    <View

      style={[

        styles.statusBadge,

        {
          backgroundColor:
            visual.backgroundColor,
        },

        style,

      ]}

    >

      <AppIcon

        name={visual.icon}

        size={14}

        color={visual.color}

      />


      <AppText

        variant="caption"

        color={visual.color}

        style={styles.statusText}

      >

        {visual.label}

      </AppText>

    </View>

  );

}

// ======================================================
// PORTADA REUTILIZABLE DEL VOLUNTARIO
// ======================================================

export function VolunteerCover({

  style,

}) {

  return (

    <View

      pointerEvents="none"

      style={[

        styles.cover,

        style,

      ]}

    >

      <View style={styles.coverDecorationLarge} />

      <View style={styles.coverDecorationSmall} />

    </View>

  );

}
// ======================================================
// CONTENIDO VISUAL DE LA TARJETA
//
// Se reutiliza tanto en el listado como durante
// la animación de expansión.
// ======================================================

export function VolunteerCardContent({

  voluntario,

}) {

  const {
    nombreCompleto,
  } = obtenerIdentidadVoluntario(
    voluntario
  );


  return (

    <View style={styles.content}>
      <VolunteerCover />

      {/* =============================================
          IDENTIDAD DEL VOLUNTARIO
      ============================================= */}

      <View style={styles.identity}>

       <VolunteerAvatar

  voluntario={voluntario}

  size={64}

  style={styles.cardAvatar}

/>

        <View style={styles.nameContainer}>

          <AppText

            variant="cardTitle"

            color={colors.textStrong}

            align="center"

            numberOfLines={2}

            style={styles.name}

          >

            {nombreCompleto}

          </AppText>

        </View>


        <VolunteerAccountBadge

          estado={voluntario?.estado_cuenta}

        />

      </View>


      {/* =============================================
          INDICADOR DE NAVEGACIÓN
      ============================================= */}

      <View style={styles.detailAction}>

        <AppText

          variant="buttonSmall"

          color={colors.primary}

        >

          Ver detalle

        </AppText>


        <AppIcon

          name="arrow-forward-outline"

          size={17}

          color={colors.primary}

        />

      </View>

    </View>

  );

}


// ======================================================
// TARJETA COMPACTA DE VOLUNTARIO
// ======================================================

export default function VolunteerCard({

  voluntario,

  onSeleccionarVoluntario,

  oculta = false,

  disabled = false,

  style,

}) {

const cardRef = useRef(null);

const midiendoTarjeta = useRef(false);
const tabActivity = useTabActivityRef();

  if (!voluntario) {

    return null;

  }


  const {
    nombreCompleto,
  } = obtenerIdentidadVoluntario(
    voluntario
  );


  const estadoVisual =
    obtenerEstadoVisualCuentaVoluntario(
      voluntario.estado_cuenta
    );


  const noInteractiva =

    disabled ||

    oculta ||

    typeof onSeleccionarVoluntario !==
      'function';

// ====================================================
// MEDIR TARJETA PARA SU EXPANSIÓN
// ====================================================

const abrirDetalle = () => {
  if (!tabActivity.current.active) return;
  const generation = tabActivity.current.generation;

  if (

    noInteractiva ||

    midiendoTarjeta.current

  ) {

    return;

  }


  const tarjeta = cardRef.current;


  if (!tarjeta?.measureInWindow) {

    onSeleccionarVoluntario(
      voluntario,
      null
    );

    return;

  }


  midiendoTarjeta.current = true;


  tarjeta.measureInWindow(

    (x, y, width, height) => {

      midiendoTarjeta.current = false;
      if (!tabActivity.current.active || tabActivity.current.generation !== generation) return;


      const posicionValida =

        [x, y, width, height]
          .every(Number.isFinite) &&

        width > 0 &&

        height > 0;


      const posicion = posicionValida

        ? {
            x,
            y,
            width,
            height,
          }

        : null;


      onSeleccionarVoluntario(

        voluntario,

        posicion

      );

    }

  );

};

  // ====================================================
  // PRESENTACIÓN
  // ====================================================

  return (

    <View

      ref={cardRef}

      collapsable={false}

      pointerEvents={
        oculta ? 'none' : 'auto'
      }

      importantForAccessibility={

        oculta

          ? 'no-hide-descendants'

          : 'auto'

      }

      style={[

        styles.card,

        style,

        oculta && styles.hidden,

      ]}

    >

      <AnimatedPressable

        style={styles.pressable}

       scaleTo={1}

        disabled={noInteractiva}

        onPress={abrirDetalle}

        accessibilityRole="button"

        accessibilityState={{

          disabled: noInteractiva,

        }}

        accessibilityLabel={

          `${nombreCompleto}. ${estadoVisual.label}. Ver detalle del voluntario.`

        }

      >

        <VolunteerCardContent

          voluntario={voluntario}

        />

      </AnimatedPressable>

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

    borderRadius: radius.lg,

    borderWidth: 1,

    borderColor: colors.border,

    ...shadows.card,

  },


  hidden: {

    opacity: 0,

  },


  pressable: {

    flex: 1,

  },


content: {

  flex: 1,

  overflow: 'hidden',

  borderRadius: radius.lg - 1,

},

identity: {

  flex: 1,

  alignItems: 'center',

  paddingHorizontal: spacing.sm,

  paddingTop: 0,

  paddingBottom: spacing.md,

  gap: spacing.sm,

},
// ======================================================
// PORTADA DEL VOLUNTARIO
// ======================================================

cover: {

  width: '100%',

  height: 76,

  backgroundColor: VOLUNTEER_VISUAL.cover,

  overflow: 'hidden',

},

coverDecorationLarge: {

  position: 'absolute',

  width: 150,

  height: 150,

  borderRadius: 75,

  top: -90,

  right: -25,

  backgroundColor: VOLUNTEER_VISUAL.decoration,

},

coverDecorationSmall: {

  position: 'absolute',

  width: 100,

  height: 100,

  borderRadius: 50,

  bottom: -65,

  left: -20,

  backgroundColor: VOLUNTEER_VISUAL.decoration,

},

cardAvatar: {

  marginTop: -32,

  backgroundColor: colors.primarySoft,

  borderWidth: 3,

  borderColor: colors.white,

},

  avatar: {

    backgroundColor: colors.primarySoft,

    alignItems: 'center',

    justifyContent: 'center',

  },


  nameContainer: {

    width: '100%',

    minHeight: 44,

    justifyContent: 'center',

    alignItems: 'center',

  },


  name: {

    textAlign: 'center',

    lineHeight: 22,

  },


  statusBadge: {

    maxWidth: '100%',

    minHeight: 30,

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'center',

    paddingHorizontal: spacing.xs,

    paddingVertical: spacing.xxs,

    borderRadius: radius.full,

    gap: spacing.xxs,

  },


  statusText: {

    flexShrink: 1,

    fontSize: 11,

    fontWeight: '600',

  },


  detailAction: {

    minHeight: 48,

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'space-between',

    gap: spacing.xxs,

    borderTopWidth: 1,

    borderTopColor: colors.divider,

    marginTop: 'auto',
    marginHorizontal: spacing.sm,

  },

});