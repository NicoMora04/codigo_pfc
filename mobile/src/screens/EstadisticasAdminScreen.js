import useTabActive from '../components/navigation/TabActivityContext';
import React, {
  useState,
  useRef,
  useLayoutEffect,
} from 'react';

import {
  View,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';

import adminHeaderStyles
  from '../theme/adminHeaderStyles';
// ======================================================
// SISTEMA DE DISEÑO
// ======================================================

import AppText
  from '../components/ui/AppText';

import AppIcon
  from '../components/ui/AppIcon';

import ScreenHeader
  from '../components/ui/ScreenHeader';

import AnimatedPressable
  from '../components/motion/AnimatedPressable';

import AnimatedEntrance
  from '../components/motion/AnimatedEntrance';

import ErrorState
  from '../components/feedback/ErrorState';


// ======================================================
// COMPONENTES DE ESTADÍSTICAS
// ======================================================

import StatisticsSection
  from '../components/statistics/StatisticsSection';

import StatisticsDonutChart
  from '../components/statistics/StatisticsDonutChart';

import StatisticsBarChart
  from '../components/statistics/StatisticsBarChart';

import StatisticsRanking
  from '../components/statistics/StatisticsRanking';

import StatisticsTabs
  from '../components/statistics/StatisticsTabs';

import StatisticsSelector
  from '../components/statistics/StatisticsSelector';

import StatisticsDropdown
  from '../components/statistics/StatisticsDropdown';

import StatisticsSkeleton
  from '../components/statistics/StatisticsSkeleton';

// ======================================================
// CONSULTA DE PERFILES ADMINISTRATIVOS
// MEJORAS UI/UX - ACTIVIDAD 4.11
// ======================================================

import AdminOrganizationDetailOverlay
  from '../components/admin/AdminOrganizationDetailOverlay';

import AdminVolunteerDetailOverlay
  from '../components/admin/AdminVolunteerDetailOverlay';
// ======================================================
// CONFIGURACIÓN DE ESTADÍSTICAS
// ======================================================

import {

  STATISTICS_TABS,

  ORGANIZATION_DIMENSIONS,

  RANKING_TYPES,

  ORGANIZATION_RANKING_METRICS,
  VOLUNTEER_RANKING_METRICS,

  getVolunteerStatistics,

  getOrganizationStatistics,

  getOpportunityStatistics,

  getOpportunityCategoryStatistics,

  getEnrollmentStatistics,

  getDonationStatistics,

  getRankingStatistics,

} from './adminStatisticsConfig';


// ======================================================
// TEMA
// ======================================================

import {
  colors,
  spacing,
  radius,
  dimensions,
} from '../theme';


// ======================================================
// ESTADO DE CARGA
// ======================================================

function StatisticsLoading({

  activeTab,

}) {

  switch (activeTab) {

    case 'ACTIVIDAD':

      return (

        <>

          <StatisticsSkeleton

            variant="donut"

            rows={4}

          />

          <StatisticsSkeleton

            variant="bars"

            rows={4}

          />

        </>

      );


  case 'RANKINGS':

  return (

    <StatisticsSkeleton

      variant="ranking"

      rows={5}

    />

  );
    case 'COMUNIDAD':

    default:

      return (

        <>

          <StatisticsSkeleton

            variant="donut"

            rows={2}

          />

          <StatisticsSkeleton

            variant="donut"

            rows={2}

          />

        </>

      );

  }

}


// ======================================================
// AVISO DE ERROR DURANTE ACTUALIZACIÓN
// ======================================================

function StatisticsRefreshWarning({

  error,

  onRetry,

}) {

  return (

    <View style={styles.refreshWarning}>

      <AppIcon

        name="alert-circle-outline"

        size={21}

        color={colors.warning}

      />

      <View style={styles.warningContent}>

        <AppText

          variant="body"

          color={colors.warning}

          style={styles.warningTitle}

        >

          No se pudieron actualizar los datos

        </AppText>

        <AppText

          variant="secondary"

          color={colors.textSecondary}

          style={styles.warningDescription}

        >

          Se muestran las últimas estadísticas obtenidas correctamente.

        </AppText>

        {!!error && (

          <AppText

            variant="secondary"

            color={colors.textSecondary}

            style={styles.warningDescription}

          >

            {error}

          </AppText>

        )}

        {typeof onRetry === 'function' && (

          <AnimatedPressable

            onPress={onRetry}

            accessibilityRole="button"

            accessibilityLabel="Reintentar actualización"

            style={styles.warningAction}

          >

            <AppText

              variant="buttonSmall"

              color={colors.primary}

            >

              Reintentar

            </AppText>

            <AppIcon

              name="refresh-outline"

              size={16}

              color={colors.primary}

            />

          </AnimatedPressable>

        )}

      </View>

    </View>

  );

}


// ======================================================
// PESTAÑA COMUNIDAD
// ======================================================

function CommunityStatistics({

  estadisticas,

  organizationDimension,

  onChangeOrganizationDimension,

}) {

  const volunteerData =
    getVolunteerStatistics(estadisticas);

  const organizationData =
    getOrganizationStatistics(

      estadisticas,

      organizationDimension

    );


  return (

    <>

      {/* VOLUNTARIOS */}

      <AnimatedEntrance index={0}>

        <StatisticsSection

          title="Voluntarios"

          description="Estado de las cuentas registradas."

          information="Distribución de las cuentas de voluntarios según su estado: activas o bloqueadas."

          icon="people-outline"

          showDivider

        >

          <StatisticsDonutChart

            data={volunteerData}

            totalLabel="Voluntarios"

            emptyTitle="Sin voluntarios registrados"

            emptyDescription="La distribución aparecerá cuando existan cuentas de voluntarios."

          />

        </StatisticsSection>

      </AnimatedEntrance>


      {/* ORGANIZACIONES */}

      <AnimatedEntrance index={1}>

        <StatisticsSection

          title="Organizaciones"

          description={organizationData.description}

          information={organizationData.information}

          icon="business-outline"

        >

          <StatisticsSelector

            options={ORGANIZATION_DIMENSIONS}

            value={organizationDimension}

            onChange={onChangeOrganizationDimension}

            accessibilityLabel="Dimensión de organizaciones"

          />

          <StatisticsDonutChart

            key={organizationDimension}

            data={organizationData.data}

            totalLabel="Organizaciones"

            emptyTitle="Sin organizaciones registradas"

            emptyDescription="La distribución aparecerá cuando existan organizaciones registradas."

          />

        </StatisticsSection>

      </AnimatedEntrance>

    </>

  );

}


// ======================================================
// PESTAÑA ACTIVIDAD
// ======================================================

function ActivityStatistics({

  estadisticas,

}) {

  const opportunityData =
    getOpportunityStatistics(estadisticas);

  const categoryData =
    getOpportunityCategoryStatistics(estadisticas);

  const enrollmentData =
    getEnrollmentStatistics(estadisticas);

  const donationData =
    getDonationStatistics(estadisticas);


  return (

    <>

      {/* OPORTUNIDADES POR ESTADO */}

      

        <StatisticsSection

          title="Oportunidades"

          description="Distribución histórica por estado."

          information="Distribución histórica por estado. Incluye canceladas y excluye borradores. Las publicadas pueden estar vencidas."

          icon="calendar-outline"

          showDivider

        >

          <StatisticsDonutChart

            data={opportunityData}

            totalLabel="Oportunidades"

            emptyTitle="Sin oportunidades registradas"

            emptyDescription="La distribución histórica aparecerá cuando se publiquen oportunidades."

          />

        </StatisticsSection>

  


      {/* OPORTUNIDADES POR CATEGORÍA */}

      

        <StatisticsSection

          title="Oportunidades por categoría"

          description="Distribución según el tipo de actividad."

         information="Incluye oportunidades publicadas, cerradas y finalizadas que no fueron eliminadas."

          icon="grid-outline"

          showDivider

        >

          <StatisticsBarChart

            data={categoryData}

            totalLabel="oportunidades contabilizadas"

            initialVisibleCount={4}

            expandable

            emptyTitle="Sin actividad por categoría"

            emptyDescription="Todavía no existen oportunidades que cumplan los criterios de contabilización."

          />

        </StatisticsSection>

   

      {/* INSCRIPCIONES */}

      

        <StatisticsSection

          title="Inscripciones"

          description="Estado de las solicitudes de participación."

       information="Distribución por estado de las inscripciones registradas, incluyendo aquellas ocultadas de los listados personales."
          icon="people-circle-outline"

          showDivider

        >

          <StatisticsDonutChart

            data={enrollmentData}

            totalLabel="Inscripciones"

            emptyTitle="Sin inscripciones registradas"

            emptyDescription="La distribución aparecerá cuando los voluntarios se inscriban en oportunidades."

          />

        </StatisticsSection>

      

      {/* DONACIONES */}

      
        <StatisticsSection

          title="Donaciones"

          description="Estado de las ofertas de donación."

          information="Distribución de las ofertas de donación según su estado. Las recibidas representan entregas efectivas."
          icon="heart-outline"

        >

          <StatisticsDonutChart

            data={donationData}

            totalLabel="Donaciones"

            emptyTitle="Sin donaciones registradas"

            emptyDescription="La distribución aparecerá cuando existan ofertas de donación."

          />

        </StatisticsSection>

     

    </>

  );

}


// ======================================================
// PESTAÑA RANKINGS
// ======================================================

function RankingStatistics({

  estadisticas,

  rankingType,

  rankingMetric,

  onChangeRankingType,

  onChangeRankingMetric,
  onViewProfile,

loadingProfileId,

errorProfile,

}) {

  const ranking =
    getRankingStatistics(

      estadisticas,

      rankingType,

      rankingMetric

    );


  return (

    <AnimatedEntrance index={0}>

      <StatisticsSection

        title="Comparación de actividad"

        description={ranking.description}

        information={ranking.information}

        icon="stats-chart-outline"

      >

        {/* TIPO DE RANKING */}

        <StatisticsSelector

          options={RANKING_TYPES}

          value={rankingType}

          onChange={onChangeRankingType}

          accessibilityLabel="Tipo de ranking"

        />


      {/* INDICADOR DEL RANKING */}

<StatisticsDropdown

  label="Comparar por"

  options={

    rankingType === 'VOLUNTARIOS'

      ? VOLUNTEER_RANKING_METRICS

      : ORGANIZATION_RANKING_METRICS

  }

  value={rankingMetric}

  onChange={onChangeRankingMetric}

/>

        {/* RESULTADOS */}

        <StatisticsRanking

         key={`${rankingType}-${rankingMetric}`}

          data={ranking.data}

          maxItems={5}

          unitLabel={ranking.unitLabel}
          onViewProfile={onViewProfile}

loadingProfileId={loadingProfileId}

          comparisonDescription="Las barras comparan cada cantidad con el mayor valor del ranking."

          emptyTitle="Todavía no hay resultados"

          emptyDescription="El ranking aparecerá cuando exista actividad registrada para este indicador."

        />
        {/* ERROR AL CONSULTAR UN PERFIL */}

{!!errorProfile && (

  <View

    style={styles.profileError}

    accessibilityLiveRegion="polite"

  >

    <AppIcon

      name="alert-circle-outline"

      size={19}

      color={colors.error}

    />

    <AppText

      variant="secondary"

      color={colors.error}

      style={styles.profileErrorText}

    >

      {errorProfile}

    </AppText>

  </View>

)}

      </StatisticsSection>

    </AnimatedEntrance>

  );

}


// ======================================================
// DASHBOARD ADMINISTRATIVO
// MEJORAS UI/UX - ACTIVIDAD 4.11
// ======================================================

export default function EstadisticasAdminScreen({

  estadisticas = null,

  loading = false,

  error = null,

  onRefresh,
  onConsultarPerfil,

}) {

  // ====================================================
  // NAVEGACIÓN INTERNA
  // ====================================================

  const [activeTab, setActiveTab] =
    useState('COMUNIDAD');

  const [

    organizationDimension,

    setOrganizationDimension,

  ] = useState('VERIFICACION');

  const [

    rankingType,

    setRankingType,

  ] = useState('ORGANIZACIONES');

 // Indicador seleccionado para organizaciones.

const [

  organizationRankingMetric,

  setOrganizationRankingMetric,

] = useState('OPORTUNIDADES');


// Indicador seleccionado para voluntarios.

const [

  volunteerRankingMetric,

  setVolunteerRankingMetric,

] = useState('PARTICIPACION');


// ======================================================
// CONSULTA DE PERFILES DESDE RANKINGS
// ======================================================

const [

  perfilRanking,

  setPerfilRanking,

] = useState(null);


const [

  perfilRankingCargando,

  setPerfilRankingCargando,

] = useState(null);


const [

  errorPerfilRanking,

  setErrorPerfilRanking,

] = useState(null);


// Control de solicitudes simultáneas.

const solicitudPerfilRankingRef =
  useRef(0);


const consultaPerfilEnCursoRef =
  useRef(false);

// MOD-60.4: invalidar callbacks de medición antes de iniciar una consulta.
const contextoRankingRef = useRef(0);
const contextoRankingRender = contextoRankingRef.current;
const pantallaMontadaRef = useRef(false);
const tabActive = useTabActive();


// Invalidar solicitudes cuando se desmonta Estadísticas.

useLayoutEffect(() => {
  pantallaMontadaRef.current = tabActive;
  if (!tabActive) {
    contextoRankingRef.current += 1;
    solicitudPerfilRankingRef.current += 1;
    consultaPerfilEnCursoRef.current = false;
    setPerfilRanking(null);
    setPerfilRankingCargando(null);
    setErrorPerfilRanking(null);
  }

  return () => {
    pantallaMontadaRef.current = false;
    contextoRankingRef.current += 1;

    solicitudPerfilRankingRef.current += 1;

    consultaPerfilEnCursoRef.current = false;

  };

}, [tabActive]);

// ======================================================
// INDICADOR ACTIVO SEGÚN EL TIPO DE RANKING
// ======================================================

const rankingMetric =

  rankingType === 'VOLUNTARIOS'

    ? volunteerRankingMetric

    : organizationRankingMetric;


const handleChangeRankingMetric = metric => {

  if (metric === rankingMetric) {

    return;

  }

  invalidarConsultaPerfilRanking();

  if (rankingType === 'VOLUNTARIOS') {

    setVolunteerRankingMetric(metric);

  } else {

    setOrganizationRankingMetric(metric);

  }

};
// ======================================================
// ABRIR PERFIL ADMINISTRATIVO DESDE RANKINGS
// ======================================================

const abrirPerfilRanking = async (
  item,
  origin = null
) => {

  // Evitar consultas simultáneas.

  if (

    !pantallaMontadaRef.current ||
    activeTab !== 'RANKINGS' ||
    contextoRankingRender !== contextoRankingRef.current ||
    consultaPerfilEnCursoRef.current ||

    perfilRanking ||

    !item?.id ||

    typeof onConsultarPerfil !== 'function'

  ) {

    return;

  }


  const tipo = rankingType;

  const idSolicitud =
    ++solicitudPerfilRankingRef.current;


  const solicitudVigente = () =>

    solicitudPerfilRankingRef.current ===
      idSolicitud;


  consultaPerfilEnCursoRef.current = true;


  setPerfilRankingCargando({

    tipo,

    id: item.id,

  });


  setErrorPerfilRanking(null);


  try {

    // Consultar información actualizada.

    const perfil = await onConsultarPerfil(

      tipo,

      item.id

    );


    // Ignorar solicitudes invalidadas.

    if (!solicitudVigente()) {

      return;

    }


    // Una respuesta nula indica que la consulta
    // fue interrumpida o la sesión dejó de ser válida.

    if (!perfil) {

      return;

    }


    // Abrir el detalle administrativo.

    setPerfilRanking({

      tipo,

      perfil,

      origin,

    });

  }

  catch (error) {

    if (!solicitudVigente()) {

      return;

    }

    setErrorPerfilRanking(

      error.message ||

      'No se pudo consultar el perfil seleccionado.'

    );

  }

  finally {

    if (solicitudVigente()) {

      consultaPerfilEnCursoRef.current = false;

      setPerfilRankingCargando(null);

    }

  }

};


// ======================================================
// CERRAR PERFIL
// ======================================================

const cerrarPerfilRanking = () => {

  setPerfilRanking(null);

  setErrorPerfilRanking(null);

};


// ======================================================
// INVALIDAR CONSULTA PENDIENTE
// ======================================================

const invalidarConsultaPerfilRanking = () => {

  contextoRankingRef.current += 1;
  setPerfilRanking(null);

  solicitudPerfilRankingRef.current += 1;

  consultaPerfilEnCursoRef.current = false;

  setPerfilRankingCargando(null);

  setErrorPerfilRanking(null);

};
// ======================================================
// CAMBIAR TIPO DE RANKING
// ======================================================

const handleChangeRankingType = tipo => {

  if (

    tipo === rankingType ||

    !['ORGANIZACIONES', 'VOLUNTARIOS'].includes(tipo)

  ) {

    return;

  }

  invalidarConsultaPerfilRanking();

  setRankingType(tipo);

};
  // ====================================================
  // ESTADOS DE INFORMACIÓN
  // ====================================================

  const hasStatistics =

    estadisticas !== null &&

    typeof estadisticas === 'object' &&

    !Array.isArray(estadisticas);

  const initialLoading =

    loading &&
    !hasStatistics;

  const refreshing =

    loading &&
    hasStatistics;

  const canRefresh =

    !loading &&

    typeof onRefresh === 'function';


  // ====================================================
  // CAMBIAR PESTAÑA
  // ====================================================

 const handleChangeTab = tab => {

  if (tab !== activeTab) {

    invalidarConsultaPerfilRanking();

    setActiveTab(tab);

  }

};


  // ====================================================
  // CONTENIDO DE LA PESTAÑA
  // ====================================================

  const renderContent = () => {

    if (initialLoading) {

      return (

        <StatisticsLoading

          activeTab={activeTab}

        />

      );

    }


    if (!hasStatistics) {

      return (

        <ErrorState

          title="No pudimos cargar las estadísticas"

          description={

            error ||

            'No fue posible obtener la información estadística de la plataforma.'

          }

          icon="stats-chart-outline"

          loading={loading}

          onRetry={onRefresh}

        />

      );

    }


    switch (activeTab) {

      case 'ACTIVIDAD':

        return (

          <ActivityStatistics

            estadisticas={estadisticas}

          />

        );


      case 'RANKINGS':

  return (

    <RankingStatistics

      estadisticas={estadisticas}

      rankingType={rankingType}

      rankingMetric={rankingMetric}

      onChangeRankingType={handleChangeRankingType}

      onChangeRankingMetric={handleChangeRankingMetric}

      onViewProfile={

        typeof onConsultarPerfil === 'function'

          ? abrirPerfilRanking

          : undefined

      }

      loadingProfileId={

        perfilRankingCargando?.tipo === rankingType

          ? perfilRankingCargando.id

          : null

      }

      errorProfile={errorPerfilRanking}

    />

  );


      case 'COMUNIDAD':

      default:

        return (

          <CommunityStatistics

            estadisticas={estadisticas}

            organizationDimension={organizationDimension}

            onChangeOrganizationDimension={
              setOrganizationDimension
            }

          />

        );

    }

  };


  // ====================================================
  // RENDER PRINCIPAL
  // ====================================================

  return (

    <View style={styles.container}>

      {/* ==============================================
          ENCABEZADO FIJO
      ============================================== */}

     <ScreenHeader

  title="Estadísticas"

  subtitle="Analizá la actividad de la plataforma."

  variant="light"

  layout="compact"

  showDivider={false}

  style={adminHeaderStyles.container}

  contentStyle={adminHeaderStyles.content}

  titleStyle={adminHeaderStyles.title}

  subtitleStyle={adminHeaderStyles.subtitle}

        rightAction={(

          <AnimatedPressable

            onPress={onRefresh}

            disabled={!canRefresh}

            accessibilityRole="button"

            accessibilityLabel="Actualizar estadísticas"

            accessibilityState={{

              disabled: !canRefresh,

              busy: loading,

            }}

            style={({ pressed }) => [

              styles.refreshButton,

              pressed &&
                styles.refreshButtonPressed,

            ]}

          >

            {loading ? (

              <ActivityIndicator

                size="small"

                color={colors.primary}

              />

            ) : (

              <AppIcon

                name="refresh-outline"

                size={23}

                color={colors.primary}

              />

            )}

          </AnimatedPressable>

        )}

      />


      {/* ==============================================
          PESTAÑAS FIJAS
      ============================================== */}

      <StatisticsTabs

        tabs={STATISTICS_TABS}

        value={activeTab}

        onChange={handleChangeTab}

      />


      {/* ==============================================
          AVISO DE ACTUALIZACIÓN
      ============================================== */}

      {refreshing && (

        <View

          style={styles.refreshStatus}

          accessibilityLiveRegion="polite"

        >

          <AppText

            variant="secondary"

            color={colors.textSecondary}

            align="center"

            style={styles.refreshStatusText}

          >

            Actualizando estadísticas...

          </AppText>

        </View>

      )}


      {/* ==============================================
          CONTENIDO DESPLAZABLE
      ============================================== */}

      <ScrollView

        key={activeTab}

        style={styles.scroll}

        contentContainerStyle={
          styles.scrollContent
        }

        showsVerticalScrollIndicator={false}

      >

        <View style={styles.content}>

          {!!error &&
            hasStatistics &&
            !loading && (

              <StatisticsRefreshWarning

                error={error}

                onRetry={onRefresh}

              />

          )}

          {renderContent()}

        </View>

       </ScrollView>


      {/* ==============================================
          PERFIL DE ORGANIZACIÓN - MODO CONSULTA
      ============================================== */}

      {perfilRanking?.tipo === 'ORGANIZACIONES' && (

        <AdminOrganizationDetailOverlay

          visible

          modoConsulta

          organizacion={perfilRanking.perfil}

          origin={perfilRanking.origin}

          loadingAccion={false}

          onClose={cerrarPerfilRanking}

        />

      )}


      {/* ==============================================
          PERFIL DE VOLUNTARIO - MODO CONSULTA
      ============================================== */}

      {perfilRanking?.tipo === 'VOLUNTARIOS' && (

        <AdminVolunteerDetailOverlay

          visible

          modoConsulta

          voluntario={perfilRanking.perfil}

          origin={perfilRanking.origin}

          loadingAccion={false}

          onClose={cerrarPerfilRanking}

        />

      )}

    </View>

  );

}

// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  container: {

    flex: 1,

    width: '100%',

    backgroundColor: colors.background,

  },



  refreshButton: {

    width: 44,

    height: 44,

    borderRadius: radius.md,

    alignItems: 'center',

    justifyContent: 'center',

  },

  refreshButtonPressed: {

    backgroundColor: colors.primarySoft,

  },

  scroll: {

    flex: 1,

    width: '100%',

  },

  scrollContent: {

    flexGrow: 1,

    alignItems: 'center',

  },

  content: {

    width: '100%',

    maxWidth: dimensions.contentMaxWidth,

    paddingHorizontal: 20,

    paddingTop: spacing.xs,

    paddingBottom: spacing.xl,

  },

  refreshStatus: {

    width: '100%',

    paddingVertical: spacing.xs,

    backgroundColor: colors.primarySoft,

  },

  refreshStatusText: {

    fontSize: 11,

    lineHeight: 16,

  },

  refreshWarning: {

    flexDirection: 'row',

    alignItems: 'flex-start',

    gap: spacing.sm,

    padding: spacing.md,

    marginTop: spacing.sm,

    marginBottom: spacing.md,

    backgroundColor: colors.warningSoft,

    borderRadius: radius.md,

  },

  warningContent: {

    flex: 1,

    minWidth: 0,

    gap: spacing.xs,

  },

  warningTitle: {

    fontSize: 13,

    lineHeight: 19,

    fontWeight: '600',

  },

  warningDescription: {

    fontSize: 12,

    lineHeight: 18,

  },

  warningAction: {

    minHeight: 44,

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.xs,

    alignSelf: 'flex-start',

  },
  profileError: {

  flexDirection: 'row',

  alignItems: 'flex-start',

  gap: spacing.sm,

  padding: spacing.sm,

  backgroundColor: colors.errorSoft,

  borderRadius: radius.sm,

},

profileErrorText: {

  flex: 1,

  fontSize: 13,

  lineHeight: 19,

},

});