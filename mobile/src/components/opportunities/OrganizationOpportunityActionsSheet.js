import React, { useRef } from 'react';

import {
  StyleSheet,
  View,
} from 'react-native';

import {
  AppIcon,
  AppText,
} from '../ui';

import BottomSheet
  from '../overlays/BottomSheet';

import AnimatedPressable
  from '../motion/AnimatedPressable';

import {
  colors,
  spacing,
  radius,
  animationScale,
} from '../../theme';

import {
  opportunityCardManagementAction,
} from '../../utils/organizationOpportunityUtils';

function ActionRow({
  icon,
  label,
  description,
  divider = false,
  onPress,
}) {
  return (
    <AnimatedPressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={description}
      style={[
        styles.actionRow,
        divider && styles.actionDivider,
      ]}
      scaleTo={animationScale.buttonPressed}
    >
      <View style={styles.iconContainer}>
        <AppIcon
          name={icon}
          size={22}
          color={colors.primary}
        />
      </View>

      <View style={styles.actionContent}>
        <AppText
          variant="bodyMedium"
          color={colors.textStrong}
        >
          {label}
        </AppText>
        <AppText
          variant="caption"
          color={colors.textSecondary}
        >
          {description}
        </AppText>
      </View>

      <AppIcon
        name="chevron-forward-outline"
        size={18}
        color={colors.textSecondary}
      />
    </AnimatedPressable>
  );
}

/**
 * Menú contextual de las tarjetas de oportunidades de la organización.
 * La acción seleccionada se ejecuta cuando el BottomSheet terminó de cerrarse,
 * evitando superponer la navegación con la animación del modal.
 */
export default function OrganizationOpportunityActionsSheet({
  visible = false,
  oportunidad = null,
  onClose,
  onViewDetail,
  onManageInscripciones,
  onManageOpportunity,
}) {
  const pendingActionRef = useRef(null);

  const managementAction = opportunityCardManagementAction(oportunidad?.estado);

  const seleccionar = action => {
    if (!oportunidad) return;

    pendingActionRef.current = {
      action,
      oportunidad,
    };

    onClose?.();
  };

  const ejecutarAlCerrar = () => {
    const pending = pendingActionRef.current;
    pendingActionRef.current = null;

    if (!pending) return;

    if (pending.action === 'DETAIL') {
      onViewDetail?.(pending.oportunidad);
      return;
    }

    if (pending.action === 'INSCRIPCIONES') {
      onManageInscripciones?.(pending.oportunidad);
      return;
    }

    if (pending.action === 'OPORTUNIDAD') {
      onManageOpportunity?.(pending.oportunidad);
    }
  };

  return (
    <BottomSheet
      visible={visible}
      title="¿Qué querés hacer?"
      onClose={onClose}
      onClosed={ejecutarAlCerrar}
      draggable
      compactHeader
    >
      <View style={styles.container}>
        <ActionRow
          icon="document-text-outline"
          label="Ver detalle"
          description="Consultar la información completa de la oportunidad."
          divider={Boolean(managementAction)}
          onPress={() => seleccionar('DETAIL')}
        />

        {managementAction ? (
          <ActionRow
            icon={managementAction.icon}
            label={managementAction.label}
            description={managementAction.description}
            onPress={() => seleccionar(managementAction.action)}
          />
        ) : null}
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  actionRow: {
    minHeight: 68,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  actionDivider: {
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  actionContent: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
});
