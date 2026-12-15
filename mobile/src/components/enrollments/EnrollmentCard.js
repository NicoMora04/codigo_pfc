import OpportunityPhotoLayer from '../opportunities/OpportunityPhotoLayer';
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { AppText, AppIcon, AppButton } from '../ui';
import AnimatedPressable from '../motion/AnimatedPressable';
import EnrollmentStatusBadge from '../cards/EnrollmentStatusBadge';
import { colors, spacing, radius, getCategoryVisual } from '../../theme';
import { formatearFechaCorta, formatearAnio } from '../../utils/dateUtils';
import { obtenerEstadoVisualInscripcion, puedeCalificarInscripcion } from '../../utils/enrollmentUtils';

function EnrollmentInfoRow({ icon, children }) {
  return (
    <View style={styles.infoRow}>
      <AppIcon name={icon} size={16} color={colors.textSecondary} />
      <AppText variant="caption" color={colors.textSecondary} style={styles.infoText}>
        {children}
      </AppText>
    </View>
  );
}

export default function EnrollmentCard({
  inscripcion, onVerDetalle, onCalificar, loading = false,
  loadingCalificacion = false, accionInscripcion = null, style,
}) {
  if (!inscripcion) return null;

  const titulo = inscripcion.oportunidad_titulo || 'Oportunidad de voluntariado';
  const organizacion = inscripcion.organizacion_nombre || 'Organización social';
  const categoria = inscripcion.tipo_actividad || 'Voluntariado';
  const visual = getCategoryVisual(categoria);
  const fecha = formatearFechaCorta(inscripcion.fecha_inicio);
  const anio = formatearAnio(inscripcion.fecha_inicio);
  const ubicacion = inscripcion.localidad || inscripcion.provincia;
  const bloqueada = loading || loadingCalificacion || accionInscripcion !== null;

  return (
    <View style={[styles.card, style]}>
      <View style={[styles.cover, { backgroundColor: visual.backgroundColor }]}>
        {!!inscripcion.imagen_version && (
            <View style={styles.photoHeader}>
              <AppIcon name={visual.icon} size={28} color={visual.iconColor} />
              <OpportunityPhotoLayer oportunidad={inscripcion} />
            </View>
          )}
          <View style={!!inscripcion.imagen_version ? styles.photoCategoryRow : styles.plainCategory}>
          <View style={styles.categoryIcon}>
          <AppIcon name={visual.icon} size={28} color={visual.iconColor} />
        </View>
        <AppText variant="label" color={visual.iconColor} numberOfLines={2} style={[styles.categoryLabel, !!inscripcion.imagen_version && styles.photoCategoryLabel]}>
          {categoria}
        </AppText>
          </View>
      </View>
      <View style={styles.body}>
        <EnrollmentStatusBadge estado={obtenerEstadoVisualInscripcion(inscripcion)} compacto style={styles.status} />
        <AppText variant="cardTitle" color={colors.textStrong}>{titulo}</AppText>
        <EnrollmentInfoRow icon="business-outline">{organizacion}</EnrollmentInfoRow>
        <EnrollmentInfoRow icon="calendar-outline">{fecha ? [fecha, anio].filter(Boolean).join(' ') : 'Fecha no disponible'}</EnrollmentInfoRow>
        {!!ubicacion && <EnrollmentInfoRow icon="location-outline">{ubicacion}</EnrollmentInfoRow>}
        <View style={styles.actions}>
          <AnimatedPressable
            style={styles.detailLink}
            accessibilityRole="button"
            accessibilityLabel={`Ver detalle de ${titulo}`}
            disabled={bloqueada || typeof onVerDetalle !== 'function'}
            onPress={() => onVerDetalle?.(inscripcion.id_oportunidad, inscripcion.estado)}
          >
            <AppText variant="label" color={colors.primary}>Ver detalle</AppText>
            <AppIcon name="arrow-forward-outline" size={18} color={colors.primary} />
          </AnimatedPressable>
          {puedeCalificarInscripcion(inscripcion) && (
            <AppButton title="Calificar" variant="primary" size="small" iconLeft="star-outline" fullWidth
              disabled={bloqueada || typeof onCalificar !== 'function'}
              onPress={() => onCalificar?.(inscripcion)} accessibilityLabel={`Calificar a ${organizacion}`} />
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  photoHeader: { height: 88, marginTop: -spacing.sm, marginHorizontal: -spacing.sm, marginBottom: spacing.xs, alignSelf: 'stretch', overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  photoCategoryRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'nowrap', gap: spacing.xs },
  photoCategoryLabel: { flex: 1, minWidth: 0, marginTop: 0, minHeight: 0, fontSize: 12 },
  plainCategory: { alignSelf: 'stretch', alignItems: 'flex-start' },

  card: { flex: 1, minWidth: 0, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg },
  cover: { overflow: 'hidden', minHeight: 88, padding: spacing.sm, borderTopLeftRadius: radius.lg - 1, borderTopRightRadius: radius.lg - 1, justifyContent: 'space-between' },
  categoryIcon: { width: 36, height: 36, backgroundColor: 'rgba(255,255,255,0.65)', borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  categoryLabel: { marginTop: spacing.xs, minHeight: 34, fontSize: 12 },
  body: { flex: 1, padding: spacing.sm, gap: spacing.xs },
  status: { alignSelf: 'flex-start' },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.xxs },
  infoText: { flex: 1, minWidth: 0 },
  actions: { marginTop: 'auto', borderTopWidth: 1, borderTopColor: colors.divider, paddingTop: spacing.xs, gap: spacing.xs },
  detailLink: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.xxs },
});
