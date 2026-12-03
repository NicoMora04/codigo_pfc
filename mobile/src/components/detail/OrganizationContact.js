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
// FUNCIONES AUXILIARES
// ======================================================

function normalizarTexto(valor) {
  return typeof valor === 'string'
    ? valor.trim()
    : '';
}


// ======================================================
// VALIDAR ENLACES
// ======================================================

function obtenerUrlWeb(valor) {

  const texto = normalizarTexto(valor);

  if (!/^https?:\/\//i.test(texto)) {
    return null;
  }

  try {

    const url = new URL(texto);

    if (!url.hostname) {
      return null;
    }

    return url.href;

  } catch {

    return null;

  }

}


function obtenerUrlTelefono(valor) {

  const telefono = normalizarTexto(valor);

  const numero = telefono.replace(
    /[\s().-]/g,
    ''
  );

  if (!/^\+?\d{5,15}$/.test(numero)) {
    return null;
  }

  return `tel:${numero}`;

}


function obtenerUrlCorreo(valor) {

  const correo = normalizarTexto(valor);

  if (!/^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(correo)) {
    return null;
  }

  return `mailto:${correo}`;

}


// ======================================================
// FILA INTERACTIVA DE CONTACTO
// ======================================================

function ContactRow({

  icon,

  label,

  value,

  url,

  last = false,

  onError,

}) {

  const abrirContacto = async () => {

    if (!url) {

      onError?.(
        `No fue posible abrir ${label.toLowerCase()}.`
      );

      return;

    }

    try {

      await Linking.openURL(url);

    } catch {

      onError?.(
        'No encontramos una aplicación disponible para abrir esta información de contacto.'
      );

    }

  };


  return (

    <AnimatedPressable

      onPress={abrirContacto}

      accessibilityRole="button"

      accessibilityLabel={`${label}: ${value}`}

      accessibilityHint="Abre la aplicación correspondiente"

      style={[

        styles.contactRow,

        !last && styles.rowDivider,

      ]}

    >

      <View style={styles.contactIcon}>

        <AppIcon

          name={icon}

          size={22}

          color={colors.primary}

        />

      </View>


      <View style={styles.contactText}>

        <AppText

          variant="caption"

          color={colors.textSecondary}

        >

          {label}

        </AppText>


        <AppText

          variant="bodyMedium"

          color={colors.textStrong}

        >

          {value}

        </AppText>

      </View>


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

export default function OrganizationContact({

  email,

  telefono,

  sitioWeb,

  onError,

  style,

}) {

  const correoNormalizado =
    normalizarTexto(email);

  const telefonoNormalizado =
    normalizarTexto(telefono);

  const sitioNormalizado =
    normalizarTexto(sitioWeb);


  const contactos = [

    {

      id: 'EMAIL',

      icon: 'mail-outline',

      label: 'Correo electrónico',

      value: correoNormalizado,

      url: obtenerUrlCorreo(correoNormalizado),

    },

    {

      id: 'TELEFONO',

      icon: 'call-outline',

      label: 'Teléfono',

      value: telefonoNormalizado,

      url: obtenerUrlTelefono(telefonoNormalizado),

    },

    {

      id: 'WEB',

      icon: 'globe-outline',

      label: 'Sitio web',

      value: sitioNormalizado,

      url: obtenerUrlWeb(sitioNormalizado),

    },

  ].filter(contacto => contacto.value !== '');


  return (

    <View style={[styles.container, style]}>

      {/* ===============================================
          ENCABEZADO
      =============================================== */}

      <View style={styles.header}>

        <View style={styles.headerIcon}>

          <AppIcon

            name="call-outline"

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

            Información de contacto

          </AppText>


          <AppText

            variant="secondary"

            color={colors.textSecondary}

          >

            Comunicate con la organización.

          </AppText>

        </View>

      </View>


      {/* ===============================================
          CONTACTOS DISPONIBLES
      =============================================== */}

      {contactos.length > 0 ? (

        <View style={styles.contactCard}>

          {contactos.map((contacto, index) => (

            <ContactRow

              key={contacto.id}

              icon={contacto.icon}

              label={contacto.label}

              value={contacto.value}

              url={contacto.url}

              last={index === contactos.length - 1}

              onError={onError}

            />

          ))}

        </View>

      ) : (

        <View style={styles.emptyContainer}>

          <AppIcon

            name="chatbubble-ellipses-outline"

            size={24}

            color={colors.textSecondary}

          />


          <AppText

            variant="secondary"

            color={colors.textSecondary}

            style={styles.emptyText}

          >

            La organización todavía no publicó
            información de contacto.

          </AppText>

        </View>

      )}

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
  // TARJETA DE CONTACTO
  // ====================================================

  contactCard: {

    width: '100%',

    borderRadius: radius.lg,

    borderWidth: 1,

    borderColor: colors.border,

    backgroundColor: colors.surface,

    overflow: 'hidden',

  },

  contactRow: {

    flexDirection: 'row',

    alignItems: 'center',

    padding: spacing.md,

    minHeight: 76,

    gap: spacing.sm,

  },

  rowDivider: {

    borderBottomWidth: 1,

    borderBottomColor: colors.divider,

  },

  contactIcon: {

    width: 42,

    height: 42,

    borderRadius: radius.md,

    backgroundColor: colors.primarySoft,

    alignItems: 'center',

    justifyContent: 'center',

    flexShrink: 0,

  },

  contactText: {

    flex: 1,

    minWidth: 0,

    gap: spacing.xxs,

  },


  // ====================================================
  // ESTADO SIN INFORMACIÓN
  // ====================================================

  emptyContainer: {

    flexDirection: 'row',

    alignItems: 'center',

    backgroundColor: colors.surfaceSecondary,

    borderRadius: radius.md,

    padding: spacing.md,

    gap: spacing.sm,

  },

  emptyText: {

    flex: 1,

    minWidth: 0,

  },

});