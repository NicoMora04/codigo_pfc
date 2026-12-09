import React from 'react';
import { View, StyleSheet } from 'react-native';
import { AppButton, AppText } from '../ui';
import DetailSection from '../detail/DetailSection';
import ConfirmModal from '../ConfirmModal';
import CalificacionModal from '../CalificacionModal';
import useOpportunityClock from '../../hooks/useOpportunityClock';
import { colors, spacing } from '../../theme';
import {
  puedeCancelarInscripcion, puedeOcultarInscripcion, puedeCalificarInscripcion,
  inscripcionCalificada, obtenerMotivoCancelacionNoDisponible,
} from '../../utils/enrollmentUtils';

export default function EnrollmentManagement({ inscripcion, onCancelar, onOcultar, onCalificar,
  loading = false, loadingCalificacion = false }) {
  useOpportunityClock();
  const [confirmacion, setConfirmacion] = React.useState(null);
  const [calificando, setCalificando] = React.useState(false);
  const accionesBloqueadas = loading || loadingCalificacion;
  const puedeCancelar = puedeCancelarInscripcion(inscripcion);
  const puedeOcultar = puedeOcultarInscripcion(inscripcion);
  const puedeCalificar = puedeCalificarInscripcion(inscripcion);
  const calificada = inscripcionCalificada(inscripcion);
  const motivo = obtenerMotivoCancelacionNoDisponible(inscripcion);

  // Las confirmaciones conservan las advertencias del listado anterior.
  const solicitarCancelacion = () => {
    if (accionesBloqueadas || !puedeCancelar || !onCancelar) return;
    const aceptada = inscripcion.estado === 'ACEPTADA';
    setConfirmacion({
      tipo: 'CANCELAR', icon: 'close-circle-outline',
      title: aceptada ? 'Cancelar inscripción' : 'Retirar solicitud',
      message: aceptada
        ? 'Liberarás tu cupo y la organización será notificada de tu baja.\n\nNo podrás volver a inscribirte en esta actividad.'
        : 'Tu solicitud dejará de estar pendiente de evaluación.\n\nNo podrás volver a inscribirte en esta actividad.',
      confirmText: aceptada ? 'Darme de baja' : 'Retirar',
    });
  };

 const solicitarOcultamiento = () => {
  if (accionesBloqueadas || !puedeOcultar || !onOcultar) return;

  setConfirmacion({
    tipo: 'QUITAR',
    icon: 'trash-outline',
    title: '¿Borrar inscripción?',
    message: 'Esta inscripción se borrará definitivamente de tu listado. No podrás volver a recuperarla, pero se conservará el registro histórico.',
    confirmText: 'Borrar',
  });
};

  const confirmarAccion = () => {
    if (!confirmacion || accionesBloqueadas) return;
    const tipo = confirmacion.tipo;
    setConfirmacion(null);
    if (tipo === 'CANCELAR' && puedeCancelarInscripcion(inscripcion)) onCancelar?.(inscripcion.id_inscripcion);
    if (tipo === 'QUITAR' && puedeOcultarInscripcion(inscripcion)) onOcultar?.(inscripcion.id_inscripcion);
  };

  if (!inscripcion) return null;
  return (
    <DetailSection title="Gestioná tu inscripción" icon="clipboard-outline">
      <View style={styles.actions}>
        {puedeCalificar && <AppButton title="Calificar organización" iconLeft="star-outline" fullWidth
          disabled={accionesBloqueadas || !onCalificar} onPress={() => setCalificando(true)} />}
        {calificada && <AppText variant="secondary" color={colors.success}>Ya calificaste a esta organización.</AppText>}
        {puedeCancelar && <AppButton title={inscripcion.estado === 'PENDIENTE' ? 'Retirar solicitud' : 'Cancelar inscripción'}
          variant="destructiveOutline" iconLeft="close-circle-outline" fullWidth disabled={accionesBloqueadas || !onCancelar} onPress={solicitarCancelacion} />}
       {puedeOcultar && <AppButton title="Borrar inscripción" variant="destructiveOutline" iconLeft="trash-outline"
  fullWidth disabled={accionesBloqueadas || !onOcultar} onPress={solicitarOcultamiento} />}
        {!!motivo && <AppText variant="secondary" color={colors.textSecondary}>{motivo}</AppText>}
        {!puedeCancelar && !puedeOcultar && !puedeCalificar && !calificada && !motivo && (
          <AppText variant="secondary" color={colors.textSecondary}>No hay acciones disponibles para esta inscripción.</AppText>
        )}
      </View>
      <ConfirmModal visible={confirmacion !== null} icon={confirmacion?.icon} title={confirmacion?.title}
        message={confirmacion?.message} confirmText={confirmacion?.confirmText} cancelText="Volver" destructive
        onCancel={() => setConfirmacion(null)} onConfirm={confirmarAccion} loading={loading} />
      <CalificacionModal visible={calificando} titulo="Calificar organización" nombre={inscripcion.organizacion_nombre || 'la organización'}
        pregunta="¿Cómo fue tu experiencia con esta organización?"
        mensajeAyuda="Tu opinión es anónima y ayudará a otros voluntarios a conocer mejor esta organización."
        onCancelar={() => { if (!loadingCalificacion) setCalificando(false); }} loading={loadingCalificacion}
        onEnviar={async (puntuacion, comentario) => {
          if (accionesBloqueadas || !puedeCalificarInscripcion(inscripcion) || !onCalificar) return;
          if (await onCalificar(inscripcion.id_inscripcion, puntuacion, comentario) === true) setCalificando(false);
        }} />
    </DetailSection>
  );
}
const styles = StyleSheet.create({ actions: { gap: spacing.sm } });
