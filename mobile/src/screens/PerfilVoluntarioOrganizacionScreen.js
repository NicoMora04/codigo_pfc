import React, { useEffect, useMemo, useState } from 'react';
import { View, ScrollView, StyleSheet, LayoutAnimation } from 'react-native';
import { AppText, AppButton } from '../components/ui';
import FormHeader from '../components/forms/FormHeader';
import ProfileAvatar from '../components/profile/ProfileAvatar';
import ProfileInfoRow from '../components/profile/ProfileInfoRow';
import ContactActionButton from '../components/contact/ContactActionButton';
import ReputationSummary, { normalizarResumenReputacion } from '../components/reputation/ReputationSummary';
import ReputationSection from '../components/reputation/ReputationSection';
import EmptyState from '../components/feedback/EmptyState';
import SkeletonLoader from '../components/feedback/SkeletonLoader';
import useReducedMotion from '../hooks/useReducedMotion';
import { resolverFotoVoluntario } from '../utils/volunteerAvatarUtils';
import { obtenerUrlCorreo, obtenerUrlTelefono } from '../utils/contacto';
import { obtenerUrlWhatsApp, formatearCelularArgentina } from '../utils/telefono';
import { colors, spacing, radius } from '../theme';
import { prepararReputacionConsultada } from '../utils/reputacionConsultadaUtils';

export default function PerfilVoluntarioOrganizacionScreen({ perfil, loading, onVolver }) {
  const [expanded, setExpanded] = useState(false);
  const reduceMotion = useReducedMotion();
  useEffect(() => { setExpanded(false); }, [perfil?.id_voluntario, perfil?.id_inscripcion]);
  const nombre = [perfil?.nombre, perfil?.apellido].filter(Boolean).join(' ').trim();
  const foto = resolverFotoVoluntario(perfil?.foto_perfil_url);
  const imageSource = useMemo(() => foto ? { uri: foto } : null, [foto]);
  const { distribucion, valoraciones } = prepararReputacionConsultada(perfil);
  const { cantidad, tieneValoraciones, sinValoraciones } = normalizarResumenReputacion(perfil);
  const alternar = () => {
    if (!reduceMotion) LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpanded(actual => !actual);
  };

  return (
    <View style={styles.container}>
      <FormHeader title="Perfil del voluntario" variant="primary" compact onBack={onVolver} />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator>
      {loading ? <SkeletonLoader variant="profile" loadingLabel="Cargando perfil..." /> : !perfil ? (
        <EmptyState icon="person-outline" title="No se pudo cargar el perfil"
          description="Volvé a la pantalla anterior e intentá nuevamente." actionLabel="Volver" onAction={onVolver} />
      ) : (
        <>
          <View style={styles.identity}>
            <ProfileAvatar name={nombre} imageSource={imageSource} size={88}
              foregroundColor={colors.primaryDark} borderWidth={0} />
            <View style={styles.identityText}>
              <AppText variant="title" color={colors.primaryDark} accessibilityRole="header">{nombre || 'Voluntario'}</AppText>
              <AppText variant="secondary" color={colors.textSecondary}>Voluntario</AppText>
            </View>
          </View>
          <View style={styles.section}>
            {sinValoraciones ? (
              <EmptyState compact icon="star-outline" title="Sin valoraciones todavía"
                description="Este voluntario aún no recibió valoraciones de organizaciones." />
            ) : <ReputationSummary resumen={perfil} title="Reputación del voluntario" style={styles.summary} />}
            {tieneValoraciones && distribucion && (
              <View style={styles.distribution}>
                {[5, 4, 3, 2, 1].map(n => (
                  <View key={n} style={styles.barRow} accessible accessibilityLabel={`${n} estrellas: ${distribucion[n]} valoraciones`}>
                    <AppText variant="caption" style={styles.starLabel}>{n} ★</AppText>
                    <View style={styles.track}><View style={[styles.fill, { width: `${100 * distribucion[n] / cantidad}%` }]} /></View>
                    <AppText variant="caption" align="right" style={styles.count}>{distribucion[n]}</AppText>
                  </View>
                ))}
              </View>
            )}
            {tieneValoraciones && (
              <>
                <AppButton title={expanded ? 'Ver menos' : 'Ver más'} variant="ghost" fullWidth
                  iconRight={expanded ? 'chevron-up-outline' : 'chevron-down-outline'}
                  accessibilityState={{ expanded }} onPress={alternar} />
                {expanded && (
                  <ReputationSection
                    resumen={perfil}
                    valoraciones={valoraciones}
                    showSummary={false}
                    reviewsTitle="Valoraciones recibidas"
                    initialVisibleReviews={3}
                  />
                )}
              </>
            )}
            <AppText variant="caption" color={colors.textSecondary}>
              Las valoraciones se presentan sin identificar a las organizaciones. La reputación es orientativa y no determina automáticamente la aceptación de una inscripción.
            </AppText>
          </View>
          <View style={styles.section}>
            <AppText variant="cardTitle" color={colors.primaryDark}>Información de contacto</AppText>
            <ProfileInfoRow label="Correo electrónico" value={perfil.email} fallback="No disponible"
              rightContent={<ContactActionButton type="gmail" url={obtenerUrlCorreo(perfil.email)} />} />
            <ProfileInfoRow label="Teléfono" value={formatearCelularArgentina(perfil.telefono)} fallback="No disponible" divider={false}
              rightContent={<View style={styles.actions}>
                <ContactActionButton type="phone" url={obtenerUrlTelefono(perfil.telefono)} />
                <ContactActionButton type="whatsapp" url={obtenerUrlWhatsApp(perfil.telefono)} />
              </View>} />
          </View>
        </>
      )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, width: '100%', backgroundColor: colors.white },
  scroll: { flex: 1 },
  content: { flexGrow: 1, width: '100%', maxWidth: 700, alignSelf: 'center', paddingHorizontal: spacing.md, paddingBottom: spacing.lg },
  identity: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.lg, borderBottomWidth: 1, borderBottomColor: colors.divider },
  identityText: { flex: 1, minWidth: 0, gap: spacing.xxs },
  section: { paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.divider, gap: spacing.xs },
  summary: { borderTopWidth: 0, borderBottomWidth: 0, paddingVertical: spacing.xs },
  distribution: { gap: spacing.xs, marginVertical: spacing.xs },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  starLabel: { width: 32, color: colors.primaryDark },
  track: { flex: 1, height: 8, borderRadius: radius.sm, overflow: 'hidden', backgroundColor: colors.surfaceSecondary },
  fill: { height: '100%', backgroundColor: colors.accent, borderRadius: radius.sm },
  count: { minWidth: 30 },
  actions: { flexDirection: 'row', gap: spacing.xs },
});
