import useDeferredSkeleton from '../hooks/useDeferredSkeleton';
import React from 'react';

import {

  View,

  Pressable,

  StyleSheet,

} from 'react-native';

import DashboardProgressMetric
  from '../components/dashboard/DashboardProgressMetric';

// ======================================================
// SISTEMA DE DISEÑO
// ======================================================

import AppText from '../components/ui/AppText';

import AppIcon from '../components/ui/AppIcon';

import ScreenHeader
  from '../components/ui/ScreenHeader';

import SectionHeader
  from '../components/ui/SectionHeader';

import AnimatedEntrance
  from '../components/motion/AnimatedEntrance';

import ErrorState
  from '../components/feedback/ErrorState';

import {
  SkeletonBlock,
} from '../components/feedback/SkeletonLoader';


// ======================================================
// COMPONENTES DASHBOARD
// ======================================================

import DashboardAccordion
  from '../components/dashboard/DashboardAccordion';

import DashboardAlert
  from '../components/dashboard/DashboardAlert';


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
// FUNCIONES AUXILIARES
// ======================================================


// ======================================================
// SKELETON DEL DASHBOARD
// ======================================================

function DashboardLoading() {
  const visible = useDeferredSkeleton();

  if (!visible) return null;

  return (

    <View

      style={styles.loadingContainer}

      accessibilityLabel="Cargando panel de administración"

      accessibilityState={{ busy: true }}

    >

      <SkeletonBlock

        width="65%"

        height={22}

      />

      <SkeletonBlock

        height={82}

        borderRadius={radius.lg}

      />

      <SkeletonBlock

        width="55%"

        height={22}

      />


      {[0, 1, 2].map(index => (

        <View

          key={index}

          style={styles.skeletonRow}

        >

          <SkeletonBlock

            width="48%"

            height={132}

            borderRadius={radius.lg}

          />

          <SkeletonBlock

            width="48%"

            height={132}

            borderRadius={radius.lg}

          />

        </View>

      ))}

    </View>

  );

}



// ======================================================
// INICIO DEL ADMINISTRADOR
// MEJORAS UI/UX - ACTIVIDAD 4.1
// ======================================================

export default function InicioAdminScreen({

  estadisticas = null,

  loading = true,

  error = null,

  onRefresh,

  onOrganizaciones,

  onUsuarios,

  onTiposActividad,

  onEstadisticas,

  onLogout,

}) {

  // ====================================================
  // PREPARAR INFORMACIÓN DEL DASHBOARD
  // ====================================================

  const resumen =
    estadisticas?.resumen || {};


  const usuarios =
    estadisticas?.usuarios || {};


  const organizaciones =
    estadisticas?.organizaciones || {};


  const oportunidades =
    estadisticas?.oportunidades || {};


  const inscripciones =
    estadisticas?.inscripciones || {};


  const donaciones =
    estadisticas?.donaciones || {};

    // ======================================================
// BASE DE CÁLCULO DE INDICADORES PORCENTUALES
// ======================================================

const inscripcionesPorEstado =
  inscripciones.porEstado || {};


const totalAceptadas =
  inscripciones.totalAceptadas ?? null;


const totalRechazadas =
  inscripcionesPorEstado.RECHAZADA ?? null;


const totalCompletadas =
  inscripciones.totalCompletadas ?? null;


const totalAusentes =
  inscripciones.totalAusentes ?? null;


const totalEvaluadas =

  totalAceptadas !== null &&
  totalRechazadas !== null

    ? Number(totalAceptadas) +
      Number(totalRechazadas)

    : null;


const totalAsistenciaEvaluada =

  totalCompletadas !== null &&
  totalAusentes !== null

    ? Number(totalCompletadas) +
      Number(totalAusentes)

    : null;


const totalOfertasDonacion =
  donaciones.totalOfertas ?? null;


const totalDonacionesRecibidas =
  donaciones.totalRecibidas ?? null;


  const organizacionesPendientes =
    organizaciones?.porEstado?.PENDIENTE ?? null;


  const cantidadPendientes =
    organizacionesPendientes !== null
      ? Number(organizacionesPendientes)
      : null;


  // ====================================================
  // INDICADORES GENERALES
  // ====================================================

// ======================================================
// DIMENSIONES DEL RESUMEN GENERAL
// ======================================================

const dashboardSections = [

  {

    id: 'comunidad',

    title: 'Comunidad',

    icon: 'people-outline',

    metrics: [

      {

        id: 'voluntarios',

        title: 'Voluntarios registrados',

        value: usuarios?.porRol?.VOLUNTARIO,

        description:

          'Total de cuentas registradas como voluntarios.',

      },

      {

        id: 'organizaciones',

        title: 'Organizaciones verificadas',

        value:
          organizaciones?.porEstado?.VERIFICADA,

        description:

          'Organizaciones aprobadas por un administrador.',

      },

    ],

  },

  {

    id: 'actividad',

    title: 'Actividad',

    icon: 'calendar-outline',

    metrics: [

      {

        id: 'oportunidades',

        title: 'Oportunidades publicadas',

        value: resumen.totalOportunidadesActivas,

        description:

          'Oportunidades publicadas que todavía están vigentes. No incluye oportunidades con inscripciones cerradas.',

      },

      {

        id: 'actividades',

        title: 'Actividades finalizadas',

        value:
          oportunidades?.porEstado?.FINALIZADA,

        description:

          'Actividades marcadas como finalizadas.',

      },

    ],

  },

 
];
  // ====================================================
  // RENDER PRINCIPAL
  // ====================================================

  return (

    <View style={styles.container}>

      {/* ============================================== */}
      {/* ENCABEZADO PRINCIPAL */}
      {/* ============================================== */}
<ScreenHeader

  title="Panel de control"

  subtitle="Supervisá la actividad de la plataforma."

  variant="light"

  layout="expanded"

  showDivider={true}

  style={styles.dashboardHeader}

/>

      <View style={styles.content}>

        {/* ============================================ */}
        {/* ESTADO DE CARGA */}
        {/* ============================================ */}

        {loading && !estadisticas ? (

          <DashboardLoading />

        ) : !estadisticas ? (

          <ErrorState

            icon="stats-chart-outline"

            title="No pudimos cargar el panel"

            description={
              error ||
              'No fue posible obtener las estadísticas de la plataforma.'
            }

            onRetry={onRefresh}

          />

        ) : (

          <>

            {/* ======================================== */}
            {/* ATENCIÓN PRIORITARIA */}
            {/* ======================================== */}

            <AnimatedEntrance index={0}>

              <View style={styles.section}>

<SectionHeader

  title="Requieren tu atención"

  subtitle="Solicitudes y gestiones administrativas pendientes."

/>


                {cantidadPendientes === null ||
                 !Number.isFinite(cantidadPendientes) ? (

                  <DashboardAlert

                    title="Solicitudes de verificación"

                    description="Consultá las solicitudes de las organizaciones."

                    icon="business-outline"

                    variant="neutral"

                    onPress={onOrganizaciones}

                  />

                ) : cantidadPendientes > 0 ? (

                  <DashboardAlert

  layout="featured"

  eyebrow="ACCIÓN PENDIENTE"

  title="Organizaciones por verificar"

  description="Revisá las solicitudes de registro."

  value={cantidadPendientes}

  icon="time-outline"

  variant="warning"

  actionLabel="Revisar solicitudes"

  onPress={onOrganizaciones}

/>

                ) : (

                  <DashboardAlert

                    title="Estás al día"

                    description="No hay organizaciones pendientes de verificación."

                    icon="checkmark-circle-outline"

                    variant="success"

                  />

                )}

              </View>

            </AnimatedEntrance>

                  <View style={styles.sectionDivider} />
            {/* ======================================== */}
            {/* RESUMEN GENERAL */}
            {/* ======================================== */}

            <AnimatedEntrance index={1}>

              <View style={styles.section}>

                <SectionHeader

                  title="Resumen general"

                  subtitle="Estado actual de la plataforma."

                  actionLabel="Actualizar"

                  actionIcon="refresh-outline"

                  onAction={onRefresh}

                />


     <DashboardAccordion

  sections={dashboardSections}

  initialExpandedId={null}

/>

              </View>

            </AnimatedEntrance>


       {/* ======================================== */}
{/* SEPARADOR DE SECCIÓN */}
{/* ======================================== */}

<View style={styles.sectionDivider} />


{/* ======================================== */}
{/* PARTICIPACIÓN Y ACTIVIDAD */}
{/* ======================================== */}

<AnimatedEntrance index={2}>

  <View style={styles.section}>

    <SectionHeader

      title="Actividad solidaria"

      subtitle="Indicadores generales de participación."

    />


    <View style={styles.percentageContainer}>

      <DashboardProgressMetric

        title="Aceptación de inscripciones"

       description="Porcentaje de solicitudes aceptadas sobre las aceptadas y rechazadas."

        value={inscripciones.tasaAceptacion}

        numerator={totalAceptadas}

        denominator={totalEvaluadas}

        icon="person-add-outline"

      />


      <View style={styles.separator} />


      <DashboardProgressMetric

        title="Participación efectiva"

        description="Porcentaje de participaciones completadas sobre las completadas y ausentes."

        value={inscripciones.tasaParticipacion}

        numerator={totalCompletadas}

        denominator={totalAsistenciaEvaluada}

        icon="people-circle-outline"

      />


      <View style={styles.separator} />


      <DashboardProgressMetric

        title="Concreción de donaciones"

    description="Porcentaje de donaciones recibidas sobre el total de donaciones ofrecidas."
        value={donaciones.tasaConcrecion}

        numerator={totalDonacionesRecibidas}

        denominator={totalOfertasDonacion}

        icon="heart-outline"

      />
      <View style={styles.separator} />

    </View>

  </View>

</AnimatedEntrance>



            <AnimatedEntrance index={3}>

              <Pressable

                onPress={onEstadisticas}

                accessibilityRole="button"

                style={({ pressed }) => [

                  styles.statisticsLink,

                  pressed && styles.pressed,

                ]}

              >

                <View style={styles.statisticsIcon}>

                  <AppIcon

                    name="stats-chart-outline"

                    size={24}

                    color={colors.primary}

                  />

                </View>


                <View style={styles.statisticsContent}>

                  <AppText

                    variant="body"

                    color={colors.primaryDark}

                    style={styles.linkTitle}

                  >

                    Estadísticas completas

                  </AppText>


                  <AppText

                    variant="secondary"

                    color={colors.textSecondary}

                  >

                    Explorá todos los indicadores del sistema.

                  </AppText>

                </View>


                <AppIcon

                  name="chevron-forward"

                  size={20}

                  color={colors.primary}

                />

              </Pressable>

            </AnimatedEntrance>

          </>

        )}

      </View>

    </View>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  container: {

    width: '100%',

    maxWidth: dimensions.contentMaxWidth,

    backgroundColor: colors.background,

    paddingBottom: spacing.xl,

  },


  content: {

    paddingHorizontal: 20,

    paddingTop: spacing.md,

  },


section: {

  marginBottom: spacing.md,

},


sectionDivider: {

  width: '100%',

  height: 1,

  backgroundColor: colors.divider,

  marginBottom: spacing.lg,

},

  logoutButton: {

    width: 44,

    height: 44,

    borderRadius: radius.md,

    alignItems: 'center',

    justifyContent: 'center',

  },


  pressed: {

    opacity: 0.65,

  },


  loadingContainer: {

    gap: spacing.md,

  },


  skeletonRow: {

    flexDirection: 'row',

    justifyContent: 'space-between',

    gap: spacing.sm,

  },

percentageContainer: {

  width: '100%',

},


  separator: {

    height: 1,

    backgroundColor: colors.divider,

  },


statisticsLink: {

  flexDirection: 'row',

  alignItems: 'center',

  paddingVertical: spacing.sm,

  gap: spacing.sm,

},


  statisticsIcon: {

    width: 44,

    height: 44,

    backgroundColor: colors.primarySoft,

    borderRadius: radius.md,

    alignItems: 'center',

    justifyContent: 'center',

  },


  statisticsContent: {

    flex: 1,

    gap: 4,

  },


  linkTitle: {

    fontWeight: '600',

  },
  dashboardHeader: {

  paddingTop: 0,

  paddingBottom: spacing.sm,

},


});