import React from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import {
  SkeletonBlock,
} from '../feedback/SkeletonLoader';

import {
  colors,
  spacing,
  radius,
} from '../../theme';


// ======================================================
// SKELETON REUTILIZABLE DE DONACIONES
//
// Variantes:
// - grid: tarjeta vertical.
// - list: tarjeta horizontal.
// ======================================================

export default function DonationCardSkeleton({

  variant = 'list',

  style,

}) {

  // ====================================================
  // VARIANTE CUADRÍCULA
  // ====================================================

  if (variant === 'grid') {

    return (

      <View

        importantForAccessibility="no-hide-descendants"

        style={[
          styles.gridContainer,
          style,
        ]}

      >

        {/* CABECERA VISUAL */}

        <SkeletonBlock

          width="100%"

          height={108}

          borderRadius={0}

        />


        {/* INFORMACIÓN PRINCIPAL */}

        <View style={styles.gridBody}>

          {/* CATEGORÍA */}

          <SkeletonBlock

            width="65%"

            height={18}

          />


          {/* ORGANIZACIÓN */}

          <SkeletonBlock

            width="88%"

            height={13}

          />


          {/* CANTIDAD */}

          <View style={styles.gridQuantity}>

            <SkeletonBlock

              width={14}

              height={14}

            />

            <SkeletonBlock

              width="46%"

              height={14}

            />

          </View>


          {/* ESTADO */}

          <View style={styles.gridStatus}>

            <SkeletonBlock

              width="72%"

              height={23}

              borderRadius={radius.full}

            />

          </View>


          {/* FECHA */}

          <View style={styles.gridDate}>

            <SkeletonBlock

              width={13}

              height={13}

            />

            <SkeletonBlock

              width="58%"

              height={12}

            />

          </View>

        </View>


        {/* ACCIÓN INFERIOR */}

        <View style={styles.gridFooter}>

          <SkeletonBlock

            width={54}

            height={12}

          />

          <SkeletonBlock

            width={13}

            height={13}

          />

        </View>

      </View>

    );

  }


  // ====================================================
  // VARIANTE LISTADO
  // ====================================================

  return (

    <View

      style={[
        styles.container,
        style,
      ]}

      importantForAccessibility="no-hide-descendants"

    >

      <View style={styles.mainRow}>

        <SkeletonBlock

          width={76}

          height={76}

          borderRadius={radius.md}

        />


        <View style={styles.content}>

          <SkeletonBlock

            width="60%"

            height={18}

          />

          <SkeletonBlock

            width="85%"

            height={13}

          />

          <SkeletonBlock

            width="42%"

            height={14}

          />

        </View>

      </View>


      <SkeletonBlock

        width="92%"

        height={13}

      />


      <View style={styles.metadata}>

        <SkeletonBlock

          width={105}

          height={18}

        />

        <SkeletonBlock

          width={80}

          height={12}

        />

      </View>


      <View style={styles.footer}>

        <SkeletonBlock

          width={65}

          height={13}

        />

      </View>

    </View>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  // ====================================================
  // CUADRÍCULA
  // ====================================================

  gridContainer: {

    flex: 1,

    minWidth: 0,

    backgroundColor: colors.white,

    borderWidth: 1,

    borderColor: colors.border,

    borderRadius: radius.lg,

    overflow: 'hidden',

  },

  gridBody: {

    flex: 1,

    paddingHorizontal: 10,

    paddingTop: 10,

    gap: 7,

  },

  gridQuantity: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: 5,

    marginTop: 2,

  },

  gridStatus: {

    marginTop: 3,

  },

  gridDate: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: 5,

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


  // ====================================================
  // LISTADO HORIZONTAL
  // ====================================================

  container: {

    backgroundColor: colors.white,

    borderWidth: 1,

    borderColor: colors.border,

    borderRadius: radius.lg,

    padding: spacing.md,

    gap: spacing.md,

  },

  mainRow: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.md,

  },

  content: {

    flex: 1,

    gap: spacing.sm,

  },

  metadata: {

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'space-between',

  },

  footer: {

    alignItems: 'flex-end',

    paddingTop: spacing.sm,

    borderTopWidth: 1,

    borderTopColor: colors.divider,

  },

});