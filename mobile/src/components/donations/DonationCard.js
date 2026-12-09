import React, {
  useRef,
} from 'react';

import {
  View,
  Pressable,
  StyleSheet,
} from 'react-native';

import AppText from '../ui/AppText';
import AppIcon from '../ui/AppIcon';

import DonationThumbnail
  from './DonationThumbnail';

import DonationStatusBadge
  from './DonationStatusBadge';

import {
  colors,
  spacing,
  radius,
} from '../../theme';

import {

  formatearFechaDonacion,

  formatearCantidadDonacion,

} from '../../utils/donationUtils';

import { normalizarEstadoDonacion } from '../../utils/donationLifecycle';


// ======================================================
// TARJETA REUTILIZABLE DE DONACIÓN
// ======================================================

export default function DonationCard({

  donacion,

  counterpartName,

  counterpartLabel,

  showCounterpart = true,

  onPress,

  selected = false,

  disabled = false,

  actionLabel = 'Ver más',
  variant = 'list',

thumbnailSize = 76,

  style,

}) {

  const cardRef = useRef(null);

  const midiendoTarjeta = useRef(false);
  const isGrid =
  variant === 'grid';


  const categoria =
    donacion?.categoria || 'Donación';


  const nombreContraparte =

    counterpartName ||

    donacion?.organizacion ||

    'Sin identificar';


  const cantidad =
    formatearCantidadDonacion(

      donacion?.cantidad,

      donacion?.unidad

    );


 const fecha =
  formatearFechaDonacion(

    donacion?.creada_en,

    isGrid
      ? 'compact'
      : 'short'

  );


  const puedeSeleccionarse =

    !disabled &&

    typeof onPress === 'function';


  // ====================================================
  // MEDIR POSICIÓN PARA LA FUTURA EXPANSIÓN
  // ====================================================

  const manejarSeleccion = () => {

    if (

      !puedeSeleccionarse ||

      midiendoTarjeta.current

    ) {

      return;

    }

    const tarjeta = cardRef.current;


    if (!tarjeta?.measureInWindow) {

      onPress(donacion, null);

      return;

    }


    midiendoTarjeta.current = true;


    tarjeta.measureInWindow(

      (x, y, width, height) => {

        midiendoTarjeta.current = false;


        const medicionValida =

          [x, y, width, height]
            .every(Number.isFinite) &&

          width > 0 &&

          height > 0;


        onPress(

          donacion,

          medicionValida

            ? { x, y, width, height }

            : null

        );

      }

    );

  };

  // ======================================================
// VARIANTE COMPACTA PARA CUADRÍCULA
// ======================================================

if (isGrid) {

  return (

    <View

      ref={cardRef}

      collapsable={false}

      style={[

        styles.gridCard,

        selected && styles.selected,

        style,

      ]}

    >

      <Pressable

        accessibilityRole="button"

        accessibilityLabel={

          [categoria, showCounterpart && nombreContraparte, cantidad]
            .filter(Boolean).join(', ')

        }

        accessibilityHint="Ampliar donación"

        accessibilityState={{

          disabled: !puedeSeleccionarse,

          expanded: selected,

        }}

        disabled={!puedeSeleccionarse}

        onPress={manejarSeleccion}

        style={({ pressed }) => [

          styles.gridPressable,

          pressed && styles.pressed,

        ]}

      >

        {/* IMAGEN PRINCIPAL */}

        <View style={styles.gridMedia}>

        <DonationThumbnail

            imagenUrl={donacion?.imagen_url}

            categoria={categoria}

            size={thumbnailSize}

            resizeMode="cover"

            decorative

            style={styles.gridThumbnail}

          />
        </View>


        {/* INFORMACIÓN */}

        <View style={styles.gridBody}>

          <AppText

            variant="cardTitle"

            color={colors.textStrong}

            numberOfLines={1}

            style={styles.gridCategory}

          >

            {categoria}

          </AppText>


          {showCounterpart && !!counterpartLabel && (

            <AppText

              variant="caption"

              color={colors.textMuted}

              numberOfLines={1}

            >

              {counterpartLabel}

            </AppText>

          )}


          {showCounterpart && (
            <AppText
              variant="secondary"
              color={colors.textSecondary}
              numberOfLines={1}
              style={styles.gridCounterpart}
            >
              {nombreContraparte}
            </AppText>
          )}


          <AppText

            variant="secondary"

            color={colors.primary}

            numberOfLines={1}

            style={styles.gridQuantity}

          >

            {cantidad}

          </AppText>


          <View style={styles.gridMetadata}>

            <DonationStatusBadge

              estado={donacion?.estado}

              variant="plain"

            />


            <AppText

              variant="caption"

              color={colors.textMuted}

              numberOfLines={1}

              style={styles.gridDate}

            >

              {fecha}

            </AppText>

          </View>

        </View>


        {/* ACCIÓN INFERIOR */}

        <View style={styles.gridFooter}>

          <AppText

            variant="caption"

            color={colors.primary}

            style={styles.gridAction}

          >

            {actionLabel}

          </AppText>


          <AppIcon

            name="chevron-forward-outline"

            size={15}

            color={colors.primary}

          />

        </View>

      </Pressable>

    </View>

  );

}


  // ====================================================
  // PRESENTACIÓN
  // ====================================================

  return (

    <View

      ref={cardRef}

      collapsable={false}

      style={[

        styles.container,

        selected && styles.selected,

        style,

      ]}

    >

      <Pressable

        accessibilityRole="button"

        accessibilityLabel={

          [categoria, showCounterpart && nombreContraparte, cantidad]
            .filter(Boolean).join(', ')

        }

        accessibilityHint="Consultar los detalles de la donación"

        accessibilityState={{

          disabled: !puedeSeleccionarse,

          expanded: selected,

        }}

        disabled={!puedeSeleccionarse}

        onPress={manejarSeleccion}

        style={({ pressed }) => [

          styles.pressable,

          pressed && styles.pressed,

        ]}

      >

        {/* INFORMACIÓN PRINCIPAL */}

        <View style={styles.mainRow}>

          <DonationThumbnail

            imagenUrl={donacion?.imagen_url}

            categoria={categoria}

            size={76}

          />


          <View style={styles.mainContent}>

            <AppText

              variant="cardTitle"

              color={colors.textStrong}

              numberOfLines={2}

              style={styles.category}

            >

              {categoria}

            </AppText>


            {showCounterpart && !!counterpartLabel && (

              <AppText

                variant="caption"

                color={colors.textMuted}

              >

                {counterpartLabel}

              </AppText>

            )}


            {showCounterpart && (
              <AppText
                variant="secondary"
                color={colors.textSecondary}
                numberOfLines={2}
                style={styles.counterpart}
              >
                {nombreContraparte}
              </AppText>
            )}


            <AppText

              variant="secondary"

              color={colors.primary}

              style={styles.quantity}

            >

              {cantidad}

            </AppText>

          </View>

        </View>


        {/* DESCRIPCIÓN */}

        {!!donacion?.descripcion && (

          <AppText

            variant="body"

            color={colors.textSecondary}

            numberOfLines={2}

            style={styles.description}

          >

            {donacion.descripcion}

          </AppText>

        )}


        {/* ESTADO Y FECHA */}

        <View style={styles.metadataRow}>

          <DonationStatusBadge

            estado={donacion?.estado}

            variant="plain"

          />


          <AppText

            variant="caption"

            color={colors.textMuted}

            style={styles.date}

          >

            {fecha}

          </AppText>

        </View>


        {/* AVISO CONTEXTUAL */}

        {normalizarEstadoDonacion(donacion?.estado) === 'ACEPTADA' && (

          <View style={styles.coordinationNotice}>

            <AppIcon

              name="calendar-outline"

              size={15}

              color={colors.success}

            />


            <AppText

              variant="caption"

              color={colors.success}

              style={styles.coordinationText}

            >

              Entrega coordinada

            </AppText>

          </View>

        )}


        {/* ACCIÓN SECUNDARIA */}

        <View style={styles.footer}>

          <AppText

            variant="secondary"

            color={colors.primary}

            style={styles.actionText}

          >

            {actionLabel}

          </AppText>


          <AppIcon

            name="chevron-forward-outline"

            size={17}

            color={colors.primary}

          />

        </View>

      </Pressable>

    </View>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  container: {

    width: '100%',

    backgroundColor: colors.white,

    borderRadius: radius.lg,

    borderWidth: 1,

    borderColor: colors.border,

    overflow: 'hidden',

  },

  selected: {

    borderColor: colors.primary,

  },

  pressable: {

    padding: spacing.md,

  },

  pressed: {

    backgroundColor: '#F8FAF9',

  },

  mainRow: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.md,

  },

  mainContent: {

    flex: 1,

    gap: 3,

  },

  category: {

    fontSize: 17,

    lineHeight: 22,

  },

  counterpart: {

    fontSize: 13,

    lineHeight: 18,

  },

  quantity: {

    fontWeight: '600',

    fontSize: 14,

  },

  description: {

    marginTop: spacing.sm,

    fontSize: 13,

    lineHeight: 19,

  },

  metadataRow: {

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'space-between',

    flexWrap: 'wrap',

    gap: spacing.sm,

    marginTop: spacing.md,

  },

  date: {

    fontSize: 12,

  },

  coordinationNotice: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.xs,

    marginTop: spacing.sm,

  },

  coordinationText: {

    flex: 1,

    fontWeight: '500',

  },

  footer: {

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'flex-end',

    gap: 3,

    marginTop: spacing.sm,

    paddingTop: spacing.sm,

    borderTopWidth: 1,

    borderTopColor: colors.divider,

  },

  actionText: {

    fontWeight: '600',

    fontSize: 13,

  },
  // ======================================================
// VARIANTE GRID
// ======================================================

gridCard: {

  flex: 1,

  minWidth: 0,

  backgroundColor: colors.white,

  borderRadius: radius.lg,

  borderWidth: 1,

  borderColor: colors.border,

  overflow: 'hidden',

},


gridThumbnail: {

  width: '100%',

  height: '100%',

  borderRadius: radius.md,

  backgroundColor: 'transparent',

},


gridCategory: {

  fontSize: 15,

  lineHeight: 21,

  fontWeight: '700',

},

gridCounterpart: {

  fontSize: 12,

  lineHeight: 17,

},

gridQuantity: {

  fontSize: 13,

  fontWeight: '600',

  lineHeight: 18,

},

gridMetadata: {

  marginTop: 7,

  gap: 5,

},

gridDate: {

  fontSize: 11,

  lineHeight: 15,

},

gridPressable: {

  flex: 1,

  padding: 0,

},

gridMedia: {

  height: 108,

  justifyContent: 'center',

  alignItems: 'center',

  overflow: 'hidden',

},

gridThumbnail: {

  width: '100%',

  height: '100%',

  borderRadius: 0,

},

gridBody: {

  flex: 1,

  paddingHorizontal: 10,

  paddingTop: 10,

  gap: 3,

},

gridFooter: {

  flexDirection: 'row',

  justifyContent: 'flex-end',

  alignItems: 'center',

  gap: 4,

  marginHorizontal: 10,

  marginTop: 9,

  paddingVertical: 10,

  borderTopWidth: 1,

  borderTopColor: colors.divider,

},

gridAction: {

  fontSize: 12,

  fontWeight: '600',

},

});