import React from 'react';
import { View, StyleSheet } from 'react-native';
import { AppText, AppIcon } from '../ui';
import { colors, spacing } from '../../theme';
import { opportunityLifecycle } from '../../utils/organizationOpportunityUtils';

// Inspired by DonationTimeline, but states are not a history of recorded events.
export default function OrganizationOpportunityLifecycle({ estado }) {
  const stages = opportunityLifecycle(estado);
  return <View style={styles.container}>
    <AppText variant="subtitle" color={colors.primaryDark}>Ciclo de vida</AppText>
    <AppText variant="secondary" color={colors.textSecondary}>
      {estado === 'CANCELADA' ? 'La cancelación es un estado alternativo.' : 'Recorrido habitual de una oportunidad.'}
    </AppText>
    {stages.map((stage, index) => <View key={stage.value} style={styles.row}>
      <View style={styles.rail}>
        <View style={[styles.node, stage.current && { backgroundColor: stage.background, borderColor: stage.color }]}>
          <AppIcon name={stage.icon} size={18} color={stage.current ? stage.color : colors.textSecondary} />
        </View>
        {index < stages.length - 1 ? <View style={styles.connector}/> : null}
      </View>
      <View style={[styles.label, stage.current && { backgroundColor: stage.background }]}>
        <AppText variant={stage.current ? 'bodyMedium' : 'secondary'} color={stage.current ? stage.color : colors.textSecondary}>{stage.label}</AppText>
        {stage.current ? <AppText variant="caption" color={stage.color}>Estado actual</AppText> : null}
      </View>
    </View>)}
  </View>;
}
const styles = StyleSheet.create({
  container: { gap: spacing.xs }, row: { flexDirection: 'row', gap: 12, alignItems: 'stretch' },
  rail: { width: 36, alignItems: 'center' }, node: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  connector: { flex: 1, minHeight: 6, width: 2, backgroundColor: colors.divider },
  label: { flex: 1, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 12, alignSelf: 'flex-start' },
});
