import React from 'react';
import { shareJsonRead } from '../utils/tabDeckUtils';

import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';

import {
  AppButton,
  AppIcon,
  AppText,
} from '../components/ui';

import OrganizationParticipationSummary
  from '../components/opportunities/OrganizationParticipationSummary';

import DetailHeader
  from '../components/detail/DetailHeader';

import ConfirmModal
  from '../components/ConfirmModal';

import AnimatedEntrance
  from '../components/motion/AnimatedEntrance';

import OpportunityDetailTabs
  from '../components/detail/OpportunityDetailTabs';

import OpportunityDetailHero
  from '../components/detail/OpportunityDetailHero';

import OpportunityQuickSummary
  from '../components/detail/OpportunityQuickSummary';

import OpportunityDescription
  from '../components/detail/OpportunityDescription';

import OpportunitySchedule
  from '../components/detail/OpportunitySchedule';

import OpportunityLocation
  from '../components/detail/OpportunityLocation';

import OpportunityMapCard
  from '../components/map/OpportunityMapCard';

import DetailSection
  from '../components/detail/DetailSection';

import SkeletonLoader
  from '../components/feedback/SkeletonLoader';

import RefreshWarning
  from '../components/feedback/RefreshWarning';

import EmptyState
  from '../components/feedback/EmptyState';

import OrganizationOpportunityLifecycle
  from '../components/opportunities/OrganizationOpportunityLifecycle';

import {
  obtenerInformacionCupos,
} from '../utils/capacityUtils';

import {
  tieneCoordenadasValidas,
} from '../components/map/mapLocationUtils';

import {
  OpportunityStateBadge,
  OrganizationOpportunityCapacity,
} from './MisOportunidadesScreen';

import {
  colors,
  spacing,
  dimensions,
  animationDuration,
} from '../theme';

import {
  opportunityActions,
  pendingCount,
} from '../utils/organizationOpportunityUtils';


// ======================================================
// ACCIONES DISPONIBLES
// ======================================================

const ACTIONS = {

  INSCRIPCIONES: {
    title: 'Gestionar inscripciones',
    icon: 'people-outline',
    variant: 'primary',
  },

  EDITAR: {
    title: 'Editar oportunidad',
    icon: 'create-outline',
    variant: 'outline',
  },

  PUBLICAR: {
    title: 'Publicar oportunidad',
    icon: 'megaphone-outline',
    variant: 'primary',
    confirm: 'Publicar',
    message:
      'La oportunidad quedará visible para los voluntarios y ya no podrá modificarse. ¿Deseás continuar?',
  },

CERRAR: {

  title: 'Cerrar inscripciones',

  icon: 'lock-closed-outline',

  variant: 'outline',

  confirm: 'Cerrar inscripciones',

  message:
    'Al cerrar las inscripciones, no podrás recibir nuevas solicitudes ni aceptar nuevos voluntarios. Las solicitudes pendientes serán rechazadas automáticamente y los voluntarios aceptados ya no podrán cancelar su participación.',

},

  FINALIZAR: {

  title: 'Finalizar actividad',

  icon: 'checkmark-done-outline',

  variant: 'primary',

  confirm: 'Finalizar actividad',

  message:
    'Al finalizar la actividad, podrás registrar la participación y calificar a los voluntarios. Esta acción no podrá deshacerse.',

},

  CANCELAR: {
    title: 'Cancelar actividad',
    icon: 'close-circle-outline',
    variant: 'destructiveOutline',
    confirm: 'Cancelar actividad',
    destructive: true,
    message:
      'La oportunidad quedará cancelada y dejará de estar disponible. ¿Deseás continuar?',
  },

ELIMINAR: {
  title: 'Eliminar oportunidad',
  icon: 'trash-outline',
  variant: 'destructiveOutline',
  confirm: 'Eliminar',
  destructive: true,
  message:
    'La oportunidad dejará de aparecer en tu listado. ¿Deseás continuar?',
},

};


// ======================================================
// PESTAÑAS
// ======================================================

const TABS = [

  {
    id: 'INFORMACION',
    label: 'Información',
    icon: 'document-text-outline',
    activeIcon: 'document-text',
  },

  {
    id: 'UBICACION',
    label: 'Ubicación',
    icon: 'location-outline',
    activeIcon: 'location',
  },

  {
    id: 'PARTICIPACION',
    label: 'Participación',
    icon: 'people-outline',
    activeIcon: 'people',
  },

  {
    id: 'GESTION',
    label: 'Gestión',
    icon: 'settings-outline',
    activeIcon: 'settings',
  },

];


// ======================================================
// PANTALLA PRINCIPAL
// ======================================================

export default function GestionOportunidadScreen({

  oportunidad,

  loading,

  error,

  onReintentar,

  onVolver,

  onGestionarInscripciones,

onConsultarParticipacion,
  sincronizarParticipacionRef,
  onVerPerfilParticipacion,
  posicionPerfilInicial = 0,

onEditar,

  onPublicar,

  onCerrar,

  onFinalizar,

  onCancelar,
  initialTab = 'INFORMACION',

  onEliminar,

}) {


  // ====================================================
  // ESTADOS
  // ====================================================

  const [
    confirmation,
    setConfirmation,
  ] = React.useState(null);

  const [
    busy,
    setBusy,
  ] = React.useState(false);

  const inFlight = React.useRef(false);

const [
  tab,
  setTab,
] = React.useState(initialTab);
  const scroll = React.useRef(null);
  const posicionActual = React.useRef(0);
  const restaurarPosicion = React.useRef(posicionPerfilInicial);
  const restaurarScrollPerfil = () => {
    if (tab !== 'PARTICIPACION' || !Array.isArray(inscripcionesParticipacion) || !restaurarPosicion.current) return;
    const y = restaurarPosicion.current;
    restaurarPosicion.current = 0;
    scroll.current?.scrollTo({ y, animated: false });
  };
const [inscripcionesParticipacion, setInscripcionesParticipacion] =
  React.useState(null);

const [loadingParticipacion, setLoadingParticipacion] =
  React.useState(false);

const [errorParticipacion, setErrorParticipacion] =
  React.useState(false);

const [revisionParticipacion, reintentarParticipacion] =
  React.useReducer(value => value + 1, 0);

const consultaParticipacionRef =
  React.useRef(onConsultarParticipacion);

consultaParticipacionRef.current =
  onConsultarParticipacion;

  // ====================================================
  // RESTABLECER PESTAÑA AL CAMBIAR DE OPORTUNIDAD
  // ====================================================

React.useEffect(() => {

  setTab(initialTab);

}, [
  oportunidad?.id_oportunidad,
  initialTab,
]);

  React.useLayoutEffect(() => {

    scroll.current?.scrollTo({
      y: 0,
      animated: false,
    });

  }, [
    tab,
    oportunidad?.id_oportunidad,
  ]);


  // ====================================================
  // ACCIONES PERMITIDAS
  // ====================================================

const esBorrador =
  oportunidad?.estado === 'BORRADOR';

const actions = opportunityActions(
  oportunidad?.estado
);
const actionConfig = {
  ...ACTIONS,

  ELIMINAR: {
    ...ACTIONS.ELIMINAR,

    title: esBorrador
      ? 'Eliminar borrador'
      : 'Eliminar oportunidad',

    confirm: esBorrador
      ? 'Eliminar borrador'
      : 'Eliminar',

    message: esBorrador
      ? 'El borrador dejará de aparecer en tu listado. ¿Deseás eliminarlo?'
      : ACTIONS.ELIMINAR.message,
  },
};

  const disabled = Boolean(
    loading || busy || error
  );

  const permiteGestionarInscripciones =
    actions.includes('INSCRIPCIONES');

// ======================================================
// CONSULTA DEL PANEL DE PARTICIPACIÓN
// ======================================================

React.useEffect(() => {
  let vigente = true;
  let enCurso = false;
  let tieneDatos = false;

  setInscripcionesParticipacion(null);
  setErrorParticipacion(false);
  setLoadingParticipacion(false);

  if (
    tab !== 'PARTICIPACION' ||
    !oportunidad?.id_oportunidad ||
    !permiteGestionarInscripciones ||
    typeof consultaParticipacionRef.current !== 'function'
  ) return;

  const id = oportunidad.id_oportunidad;
  const consultar = async ({ silenciosa = false, sigueVigente = () => true } = {}) => {
    if (!vigente || enCurso || !sigueVigente()) return false;
    enCurso = true;
    const mostrarCarga = !silenciosa && !tieneDatos;
    if (mostrarCarga) setLoadingParticipacion(true);

    try {
      const resultado = await consultaParticipacionRef.current(id, {
        sigueVigente: () => vigente && sigueVigente(),
      });
      if (!vigente || !sigueVigente()) return false;
      if (!Array.isArray(resultado)) {
        if (!silenciosa && !tieneDatos) setErrorParticipacion(true);
        return false;
      }
      tieneDatos = true;
      setInscripcionesParticipacion(anterior => shareJsonRead(anterior, resultado));
      setErrorParticipacion(false);
      return true;
    } catch (error) {
      if (vigente && !silenciosa && !tieneDatos && sigueVigente()) {
        setErrorParticipacion(true);
      }
      return false;
    } finally {
      enCurso = false;
      if (vigente && mostrarCarga) setLoadingParticipacion(false);
    }
  };

  const panel = { id, consultar };
  if (sincronizarParticipacionRef) sincronizarParticipacionRef.current = panel;
  void consultar();

  return () => {
    vigente = false;
    if (sincronizarParticipacionRef?.current === panel) {
      sincronizarParticipacionRef.current = null;
    }
  };
}, [
  tab,
  oportunidad?.id_oportunidad,
  permiteGestionarInscripciones,
  revisionParticipacion,
  sincronizarParticipacionRef,
]);
  // ====================================================
  // OPERACIONES
  // ====================================================

  const callbacks = {

    INSCRIPCIONES: () =>
      onGestionarInscripciones(oportunidad),

    EDITAR: () =>
      onEditar(oportunidad.id_oportunidad),

    PUBLICAR: () =>
      onPublicar(oportunidad.id_oportunidad),

    CERRAR: () =>
      onCerrar(oportunidad.id_oportunidad),

    FINALIZAR: () =>
      onFinalizar(oportunidad.id_oportunidad),

    CANCELAR: () =>
      onCancelar(oportunidad.id_oportunidad),

    ELIMINAR: () =>
      onEliminar(oportunidad.id_oportunidad),

  };


  // ====================================================
  // EJECUCIÓN DE ACCIONES
  // ====================================================

  const run = async key => {

    if (
      inFlight.current ||
      disabled ||
      !actions.includes(key)
    ) {
      return;
    }

    inFlight.current = true;

    setBusy(true);

    setConfirmation(null);

    try {

      await callbacks[key]();

    } finally {

      inFlight.current = false;

      setBusy(false);

    }

  };


  const request = key => {

    if (
      inFlight.current ||
      disabled ||
      !actions.includes(key)
    ) {
      return;
    }

   if (actionConfig[key].confirm) {

      setConfirmation(key);

    } else {

      run(key);

    }

  };


  React.useEffect(() => {

    setConfirmation(null);

  }, [
    oportunidad?.id_oportunidad,
    oportunidad?.estado,
  ]);


  // ====================================================
  // CUPOS Y SOLICITUDES
  // ====================================================

  const capacity = obtenerInformacionCupos({
    cupoIlimitado: oportunidad?.cupo_ilimitado,

    cupoTotal:
      oportunidad?.cupo_total,

    cuposOcupados:
      oportunidad?.cupos_ocupados,

    cuposDisponibles:
      oportunidad?.cupos_disponibles,

  });

  const pending = pendingCount(oportunidad);


  // ====================================================
  // DATOS DEL MAPA
  // ====================================================

  const tieneUbicacionOportunidad =
    tieneCoordenadasValidas(oportunidad);

  const mapData = React.useMemo(

    () => tieneCoordenadasValidas(oportunidad)
      ? [oportunidad]
      : [],

    [oportunidad]

  );


  // ====================================================
  // MODAL DE CONFIRMACIÓN
  // ====================================================

  const confirm = confirmation
  ? actionConfig[confirmation]
  : null;
  // ====================================================
  // RENDER PRINCIPAL
  // ====================================================

  return (

    <View style={styles.root}>


      {/* ============================================== */}
      {/* ENCABEZADO FIJO                               */}
      {/* ============================================== */}

      <View style={styles.fixedHeader}>

        <DetailHeader

          mostrarTitulo={false}

          backLabel="Volver a mis oportunidades"

          onBack={() => {

            if (!busy && !loading) {

              onVolver();

            }

          }}

          style={styles.detailHeader}

        />

        {
          oportunidad ? (

            <OpportunityDetailTabs

              opciones={TABS}

              value={tab}

              onChange={setTab}

            />

          ) : null
        }

      </View>


      {/* ============================================== */}
      {/* CONTENIDO DESPLAZABLE                         */}
      {/* ============================================== */}

      <ScrollView

        ref={scroll}
        onScroll={event => { posicionActual.current = event.nativeEvent.contentOffset.y; }}
        scrollEventThrottle={16}
        onContentSizeChange={restaurarScrollPerfil}

        style={styles.scrollArea}

        contentContainerStyle={
          styles.scrollContent
        }

        nestedScrollEnabled

        keyboardShouldPersistTaps="handled"

        showsVerticalScrollIndicator={false}

      >

        <View style={styles.content}>


          {/* ERROR DE ACTUALIZACIÓN */}

          {
            error ? (

              <RefreshWarning

                title="No pudimos actualizar los datos"

                description="Actualizá antes de realizar cambios."

                onRetry={onReintentar}

                loading={loading || busy}

              />

            ) : null
          }


          {/* CARGA CON DATOS EXISTENTES */}

          {
            oportunidad && (loading || busy) ? (

              <ActivityIndicator

                color={colors.primary}

                accessibilityLabel="Actualizando oportunidad"

              />

            ) : null
          }


          {/* CARGA INICIAL O ESTADO VACÍO */}

          {
            !oportunidad ? (

              loading || busy ? (

                <SkeletonLoader

                  variant="detail"

                  loadingLabel="Cargando oportunidad"

                />

              ) : (

                <EmptyState

                  icon="calendar-outline"

                  title="Oportunidad no disponible"

                  description="Puede que ya no aparezca en tu listado."

                  actionLabel="Volver a mis oportunidades"

                  onAction={onVolver}

                />

              )

            ) : (


              <AnimatedEntrance

                key={tab}

                style={styles.tabContent}

                duration={animationDuration.tab}

                offset={0}

              >


                {/* ================================== */}
                {/* INFORMACIÓN                        */}
                {/* ================================== */}

                {
                  tab==='INFORMACION' ? (

                    <>

                      <OpportunityDetailHero

                        oportunidad={oportunidad}

                      />

                      <OpportunityStateBadge

                        estado={oportunidad.estado}

                      />

                      <OpportunityQuickSummary

                        oportunidad={oportunidad}

                        informacionCupos={capacity}

                      />

                      <OpportunityDescription

                        descripcion={
                          oportunidad.descripcion
                        }

                        requisitos={
                          oportunidad.requisitos
                        }

                      />

                      <OpportunitySchedule

                        fechaInicio={
                          oportunidad.fecha_inicio
                        }

                        fechaFin={
                          oportunidad.fecha_fin
                        }

                      />

                    </>

                  ) : null
                }


                {/* ================================== */}
                {/* UBICACIÓN                          */}
                {/* ================================== */}

                {
                  tab==='UBICACION' ? (

                    <>

                      <OpportunityLocation oportunidad={oportunidad}>

                        {tieneUbicacionOportunidad ? (
                          <OpportunityMapCard
                            oportunidades={mapData}
                            variante="detail"
                            zoom={15}
                            integrado
                          />
                        ) : (
                          <AppText
                            variant="secondary"
                            color={colors.textSecondary}
                          >
                            No hay coordenadas disponibles para mostrar el mapa.
                          </AppText>
                        )}

                      </OpportunityLocation>

                    </>

                  ) : null
                }


                {/* ================================== */}
                {/* PARTICIPACIÓN                      */}
                {/* ================================== */}

               {/* ================================== */}
{/* PARTICIPACIÓN                      */}
{/* ================================== */}

{

  tab === 'PARTICIPACION' ? (

    <>

      {/* OCUPACIÓN DE CUPOS */}

      <DetailSection

        title="Ocupación de cupos"

        icon="people-outline"

      >

        <OrganizationOpportunityCapacity

          oportunidad={oportunidad}

          detailed

        />

      </DetailSection>


      {/* RESUMEN DE PARTICIPACIÓN */}

      <OrganizationParticipationSummary

        oportunidad={oportunidad}

        inscripciones={inscripcionesParticipacion}

        loading={loadingParticipacion}

        error={errorParticipacion}

        disabled={disabled || !permiteGestionarInscripciones}

        onVerPerfil={id => onVerPerfilParticipacion?.(id, posicionActual.current)}
        onReintentar={reintentarParticipacion}

        onGestionar={filtro => {

          if (
            disabled ||
            !permiteGestionarInscripciones
          ) {

            return;

          }

          onGestionarInscripciones(
            oportunidad,
            filtro
          );

        }}

      />

    </>

  ) : null

}
                {/* ================================== */}
                {/* GESTIÓN                            */}
                {/* ================================== */}

                {
                  tab==='GESTION' ? (

                    <>

                      {/* CICLO DE VIDA */}

                      <View style={styles.lifecycle}>

                        <OrganizationOpportunityLifecycle

                          estado={oportunidad.estado}

                        />

                      </View>


                      {/* ACCIONES DISPONIBLES */}

                      <DetailSection

                        title="Acciones de gestión"

                        icon="settings-outline"

                      >

                        {

                          actions

                            .filter(
                              key => key !== 'INSCRIPCIONES'
                            )

                            .map(key => (

                              <AppButton

                                key={key}
title={actionConfig[key].title}
iconLeft={actionConfig[key].icon}
variant={actionConfig[key].variant}

                                disabled={disabled}

                                onPress={() => request(key)}

                                fullWidth

                              />

                            ))

                        }

                        {
                          !actions.some(
                            key => key !== 'INSCRIPCIONES'
                          ) ? (

                            <AppText
                              color={colors.textSecondary}
                            >

                              No hay otras acciones
                              disponibles para este estado.

                            </AppText>

                          ) : null
                        }

                      </DetailSection>

                    </>

                  ) : null
                }

              </AnimatedEntrance>

            )
          }

        </View>

      </ScrollView>


      {/* ============================================== */}
      {/* BARRA INFERIOR FIJA DE PARTICIPACIÓN            */}
      {/* ============================================== */}

      {
        oportunidad &&

        tab==='PARTICIPACION' &&

        permiteGestionarInscripciones ? (

          <View style={styles.stickyFooter}>

            <View style={styles.footerContent}>

              <AppButton

                title="Gestionar inscripciones"

                iconLeft="people-outline"

                variant="primary"

                size="large"

                fullWidth

                disabled={disabled}

                onPress={() => request('INSCRIPCIONES')}

              />

            </View>

          </View>

        ) : null
      }


      {/* ============================================== */}
      {/* CONFIRMACIÓN DE OPERACIONES                    */}
      {/* ============================================== */}

      <ConfirmModal

        visible={!!confirm}

        title={confirm?.title}

        message={confirm?.message}

        confirmText={confirm?.confirm}

        cancelText="Volver"

        destructive={confirm?.destructive}

        icon={confirm?.icon}

        loading={busy || loading}

        onCancel={() => setConfirmation(null)}

        onConfirm={() =>
          confirmation && run(confirmation)
        }

      />

    </View>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({


  // CONTENEDOR PRINCIPAL

  root: {
    flex: 1,
    width: '100%',
    backgroundColor: colors.white,
  },


  // ENCABEZADO

  fixedHeader: {
    width: '100%',
    maxWidth: dimensions.contentMaxWidth,
    alignSelf: 'center',
    flexShrink: 0,
    backgroundColor: colors.surface,
    paddingHorizontal: dimensions.screenPadding,
  },

  detailHeader: {
    marginBottom: 0,
    paddingVertical: 0,
    minHeight: 48,
    borderBottomWidth: 0,
  },


  // CONTENIDO

  scrollArea: {
    flex: 1,
    minHeight: 0,
    width: '100%',
  },

  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: dimensions.screenPadding,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
  },

  content: {
    width: '100%',
    maxWidth: dimensions.contentMaxWidth,
    alignSelf: 'center',
    gap: spacing.md,
  },

  tabContent: {
    width: '100%',
    minWidth: 0,
    gap: spacing.md,
  },


  // CICLO DE VIDA

  lifecycle: {
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },


  // PARTICIPACIÓN

  flex: {
    flex: 1,
    minWidth: 0,
  },

  pendingPanel: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    gap: 10,
  },


  // BARRA INFERIOR FIJA

  stickyFooter: {
    width: '100%',
    flexShrink: 0,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },

  footerContent: {
    width: '100%',
    maxWidth: dimensions.contentMaxWidth,
    alignSelf: 'center',
    paddingHorizontal: dimensions.screenPadding,
    paddingTop: spacing.xs,
    paddingBottom: spacing.xs,
    gap: spacing.xs,
  },

});