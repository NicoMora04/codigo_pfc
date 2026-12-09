import React, { useState } from 'react';

import {
  View,
  StyleSheet,
  Pressable,
} from 'react-native';

import {
  obtenerVisualCategoriaDonacion,
} from '../utils/donationUtils';

import AppText from '../components/ui/AppText';
import OrganizationSectionHeader from '../components/ui/OrganizationSectionHeader';
import AppIcon from '../components/ui/AppIcon';
import InfoPopover from '../components/ui/InfoPopover';

import StatisticsSection from '../components/statistics/StatisticsSection';
import StatisticsDonutChart from '../components/statistics/StatisticsDonutChart';
import StatisticsBarChart from '../components/statistics/StatisticsBarChart';
import StatisticsProgressBar from '../components/statistics/StatisticsProgressBar';
import StatisticsRanking from '../components/statistics/StatisticsRanking';
import StatisticsSkeleton from '../components/statistics/StatisticsSkeleton';
import StatisticsEmptyState from '../components/statistics/StatisticsEmptyState';

import {
  colors,
  spacing,
  radius,
} from '../theme';


// ======================================================
// CONFIGURACIÓN DE PESTAÑAS
// ======================================================

const TABS = [
  {
    id: 'participacion',
    label: 'Participación',
    icon: 'people-outline',
  },
  {
    id: 'oportunidades',
    label: 'Oportunidades',
    icon: 'calendar-outline',
  },
  {
    id: 'donaciones',
    label: 'Donaciones',
    icon: 'heart-outline',
  },
];


// ======================================================
// COLORES ESTADÍSTICOS
// ======================================================

const INSCRIPTION_COLORS = {
  PENDIENTE: '#D97706',
  ACEPTADA: '#1F6F5C',
  RECHAZADA: '#C62828',
  CANCELADA: '#64748B',
  COMPLETADA: '#2563A6',
  AUSENTE: '#7C3AED',
};


const DONATION_COLORS = {
  PENDIENTE: '#D97706',
  ACEPTADA: '#1F6F5C',
  RECHAZADA: '#C62828',

  RECIBIDA: '#16A34A',
};


const SUCCESS_COLOR = '#16A34A';
const ERROR_COLOR = '#C62828';


// ======================================================
// FUNCIONES AUXILIARES
// ======================================================

function formatPercentage(value) {
  const number = Number(value || 0);

  return `${number.toFixed(1)}%`;
}


function distributionData(
  values,
  labels,
  stateColors = {}
) {
  return Object.entries(labels).map(([key, label]) => ({
    id: key,
    label,
    value: Number(values?.[key] || 0),
    color: stateColors[key] || colors.primary,
  }));
}


// ======================================================
// ENCABEZADO PRINCIPAL
// ======================================================

function StatisticsLayout({ children }) {
  return (
    <View style={styles.container}>
      <OrganizationSectionHeader
        title="Estadísticas"
        subtitle="Conocé el desempeño de tu organización."
      />

      {/* El encabezado ocupa todo el ancho. Solo el contenido lleva márgenes. */}
      <View style={styles.content}>
        {children}
      </View>
    </View>
  );
}


// ======================================================
// INDICADOR NUMÉRICO MINIMALISTA
// ======================================================

function MetricCard({
  label,
  value,
  icon,
  information,
  valueColor = colors.primaryDark,
  iconColor = colors.primary,
  iconBackground = colors.primarySoft,
}) {
  return (
    <View style={styles.metricRow}>

      {/* Icono representativo */}

      <View
        style={[
          styles.metricIcon,
          {
            backgroundColor: iconBackground,
          },
        ]}
      >

        <AppIcon
          name={icon}
          size={21}
          color={iconColor}
        />

      </View>


      {/* Nombre del indicador */}

      <AppText
        variant="body"
        color={colors.textStrong}
        style={styles.metricLabel}
      >
        {label}
      </AppText>


      {/* Valor numérico */}

      <AppText
        variant="title"
        color={valueColor}
        style={styles.metricValue}
      >
        {value}
      </AppText>


      {/* Información contextual */}

      {!!information && (

        <InfoPopover
          title={label}
          description={information}
          iconSize={18}
          iconColor={colors.textSecondary}
        />

      )}

    </View>
  );
}


// ======================================================
// GRUPO DE INDICADORES
// ======================================================

function MetricPair({
  first,
  second,
}) {
  return (
    <View style={styles.metricList}>

      <MetricCard {...first} />

      <MetricCard {...second} />

    </View>
  );
}


// ======================================================
// PESTAÑAS ESTADÍSTICAS
// ======================================================

function OrganizationStatisticsTabs({
  value,
  onChange,
}) {
  return (
    <View style={styles.tabs}>

      {TABS.map(tab => {

        const selected = value === tab.id;

        return (
          <Pressable
            key={tab.id}
            onPress={() => onChange(tab.id)}
            accessibilityRole="tab"
            accessibilityLabel={tab.label}
            accessibilityState={{ selected }}
            style={[
              styles.tab,
              selected && styles.tabSelected,
            ]}
          >

            <AppIcon
              name={tab.icon}
              size={20}
              color={
                selected
                  ? colors.primary
                  : colors.textSecondary
              }
            />

            <AppText
              variant="secondary"
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.8}
              color={
                selected
                  ? colors.primaryDark
                  : colors.textSecondary
              }
              style={[
                styles.tabLabel,
                selected && styles.tabLabelSelected,
              ]}
            >
              {tab.label}
            </AppText>

          </Pressable>
        );

      })}

    </View>
  );
}


// ======================================================
// INDICADOR PORCENTUAL
// ======================================================

function PercentageMetric({
  label,
  value,
  information,
  color = colors.primary,
  warnOnOverflow = false,
}) {

  const percentage = Number(value || 0);

  const exceeded =
    warnOnOverflow && percentage > 100;

  const indicatorColor = exceeded
    ? ERROR_COLOR
    : color;


  // Limitar únicamente la representación visual.
  // El porcentaje mostrado conserva su valor real.

  const progress = Math.min(
    100,
    Math.max(0, percentage)
  );


  return (
    <View style={styles.percentageMetric}>

      <View style={styles.percentageHeader}>

        <AppText
          variant="body"
          color={colors.textStrong}
          style={styles.flex}
        >
          {label}
        </AppText>


        {!!information && (

          <InfoPopover
            title={label}
            description={information}
            iconSize={18}
            iconColor={colors.textSecondary}
          />

        )}


        <AppText
          variant="label"
          color={indicatorColor}
          style={styles.percentageValue}
        >
          {formatPercentage(percentage)}
        </AppText>

      </View>


      {/* Barra de progreso */}

      <StatisticsProgressBar
        percentage={progress}
        color={indicatorColor}
        height={8}
      />


      {/* Advertencia de sobreocupación */}

      {exceeded && (

        <View style={styles.occupationWarning}>

          <AppIcon
            name="warning-outline"
            size={16}
            color={ERROR_COLOR}
          />

          <AppText
            variant="caption"
            color={ERROR_COLOR}
            style={styles.flex}
          >
            Supera el cupo definido.
          </AppText>

        </View>

      )}

    </View>
  );
}


// ======================================================
// OCUPACIÓN INDIVIDUAL DE OPORTUNIDADES
// ======================================================

function OccupationList({
  data = [],
}) {

  const [expanded, setExpanded] = useState(false);


  if (!data.length) {
    return (
      <StatisticsEmptyState
        title="Sin información de ocupación"
        description="La información aparecerá cuando tengas oportunidades con cupos definidos."
        icon="people-outline"
      />
    );
  }


  const visibleItems = expanded
    ? data
    : data.slice(0, 4);


  return (
    <View style={styles.occupationList}>

      {visibleItems.map(item => (

        <View
          key={item.idOportunidad}
          style={styles.occupationItem}
        >

          {item.cupoTotal === null ? <AppText variant="bodyMedium">{item.titulo} · Cupos ilimitados</AppText> : <PercentageMetric
            label={item.titulo}
            value={item.porcentajeOcupacion}
            warnOnOverflow
          />}

          <AppText
            variant="caption"
            color={colors.textSecondary}
          >
            {item.cupoTotal === null ? `${item.voluntariosAceptados} participantes con cupo ocupado` : `${item.voluntariosAceptados} de ${item.cupoTotal} cupos ocupados`}
          </AppText>

        </View>

      ))}


      {/* Mostrar oportunidades adicionales */}

      {data.length > 4 && (

        <Pressable
          onPress={() => setExpanded(previous => !previous)}
          accessibilityRole="button"
          accessibilityState={{ expanded }}
          style={styles.expandButton}
        >

          <AppText
            variant="label"
            color={colors.primary}
          >
            {expanded ? 'Ver menos' : 'Ver más'}
          </AppText>

          <AppIcon
            name={
              expanded
                ? 'chevron-up-outline'
                : 'chevron-down-outline'
            }
            size={18}
            color={colors.primary}
          />

        </Pressable>

      )}

    </View>
  );
}


// ======================================================
// PANTALLA PRINCIPAL
// ======================================================

export default function EstadisticasOrganizacionScreen({
  estadisticas,
  loading,
  conservarResultados = false,
}) {

  const [activeTab, setActiveTab] =
    useState('participacion');


  // ====================================================
  // ESTADO DE CARGA
  // ====================================================

  if (
    loading &&
    (!conservarResultados || !estadisticas)
  ) {
    return (
      <StatisticsLayout>
        <StatisticsSkeleton
          showHeader={false}
        />
      </StatisticsLayout>
    );
  }


  // ====================================================
  // ESTADO SIN INFORMACIÓN
  // ====================================================

  if (!estadisticas) {
    return (
      <StatisticsLayout>
        <StatisticsEmptyState
          title="Estadísticas no disponibles"
          description="Volvé a consultar las estadísticas para actualizar la información."
          icon="analytics-outline"
        />
      </StatisticsLayout>
    );
  }


  // ====================================================
  // DATOS RECIBIDOS DEL BACKEND
  // ====================================================

  const resumen =
    estadisticas.resumen || {};

  const oportunidades =
    estadisticas.oportunidades || {};

  const inscripciones =
    estadisticas.inscripciones || {};

  const donaciones =
    estadisticas.donaciones || {};


  // ====================================================
  // DISTRIBUCIÓN DE ESTADOS DE INSCRIPCIONES
  // ====================================================

  const inscripcionesData = distributionData(
    inscripciones.porEstado,
    {
      PENDIENTE: 'Pendientes',
      ACEPTADA: 'Aceptadas',
      RECHAZADA: 'Rechazadas',
      CANCELADA: 'Canceladas',
      COMPLETADA: 'Completadas',
      AUSENTE: 'Ausentes',
    },
    INSCRIPTION_COLORS
  );


  // ====================================================
  // DISTRIBUCIÓN DE ESTADOS DE DONACIONES
  // ====================================================

  const donacionesData = distributionData(
    donaciones.porEstado,
    {
      PENDIENTE: 'Pendientes',
      ACEPTADA: 'Aceptadas',
      RECHAZADA: 'Rechazadas',

      RECIBIDA: 'Recibidas',
    },
    DONATION_COLORS
  );


  // ====================================================
  // RANKING DE PARTICIPACIÓN
  // ====================================================

  const topParticipacion = (
    oportunidades.topParticipacion || []
  ).map(item => ({
    id: String(item.idOportunidad),
    label: item.titulo,
    value: Number(
      item.participacionesCompletadas || 0
    ),
  }));


  // ====================================================
  // CATEGORÍAS DE DONACIONES
  // ====================================================

const categoriasDonacion = (
  donaciones.porCategoria || []
).map(item => {

  const visual = obtenerVisualCategoriaDonacion(
    item.categoria
  );

  return {
    id: String(item.idCategoriaDonacion),
    label: item.categoria,
    value: Number(item.cantidad || 0),
    color: visual.iconColor,
    backgroundColor: visual.backgroundColor,
    icon: visual.icon,
  };

});
  // ====================================================
  // RENDER PRINCIPAL
  // ====================================================

  return (
    <StatisticsLayout>

      {/* ============================================== */}
      {/* RESUMEN GENERAL                               */}
      {/* ============================================== */}

      <View style={styles.summary}>

        <MetricPair

          first={{
            label: 'Oportunidades activas',
            value: resumen.oportunidadesActivas || 0,
            icon: 'calendar-outline',
            information:
              'Cantidad de oportunidades publicadas o cerradas que todavía no fueron finalizadas ni canceladas.',
          }}

          second={{
            label: 'Inscripciones recibidas',
            value: resumen.inscripcionesRecibidas || 0,
            icon: 'people-outline',
            information:
              'Total de inscripciones recibidas por las oportunidades de tu organización.',
          }}

        />


        <MetricPair

          first={{
            label: 'Participaciones completadas',
            value: resumen.participacionesCompletadas || 0,
            icon: 'checkmark-circle-outline',
            information:
              'Cantidad de participaciones registradas como completadas en las oportunidades de tu organización.',
          }}

          second={{
            label: 'Donaciones recibidas',
            value: resumen.donacionesRecibidas || 0,
            icon: 'heart-outline',
            information:
              'Cantidad de donaciones registradas como recibidas por tu organización.',
          }}

        />

      </View>


      {/* ============================================== */}
      {/* PESTAÑAS ESTADÍSTICAS                         */}
      {/* ============================================== */}

      <OrganizationStatisticsTabs
        value={activeTab}
        onChange={setActiveTab}
      />


      {/* ============================================== */}
      {/* PARTICIPACIÓN                                 */}
      {/* ============================================== */}

      {activeTab === 'participacion' && (

        <View style={styles.tabContent}>

          <StatisticsSection
            title="Participación de voluntarios"
            description="Selección y participación en tus oportunidades."
            icon="people-outline"
            showDivider
          >

            <PercentageMetric
              label="Tasa de aceptación"
              value={inscripciones.tasaAceptacion}
              information="Porcentaje de inscripciones aceptadas respecto de las solicitudes evaluadas. Incluye las completadas y ausentes. No considera las pendientes ni canceladas."
            />

            <PercentageMetric
              label="Participación efectiva"
              value={inscripciones.tasaParticipacion}
              information="Porcentaje de participación efectiva calculado a partir de las inscripciones."
            />

          </StatisticsSection>


          {/* Estados de inscripciones */}

          <StatisticsSection
            title="Estado de inscripciones"
            description="Distribución de las solicitudes recibidas."
            information="Muestra cuántas inscripciones se encuentran actualmente en cada estado."
            icon="pie-chart-outline"
          >

            <StatisticsDonutChart
              data={inscripcionesData}
              totalLabel="Inscripciones"
              emptyTitle="Sin inscripciones"
              emptyDescription="La distribución aparecerá cuando recibas inscripciones."
            />

          </StatisticsSection>

        </View>

      )}


      {/* ============================================== */}
      {/* OPORTUNIDADES                                 */}
      {/* ============================================== */}

      {activeTab === 'oportunidades' && (

        <View style={styles.tabContent}>

          <MetricPair

            first={{
              label: 'Oportunidades',
              value: oportunidades.total || 0,
              icon: 'calendar-outline',
              information:
                'Total de oportunidades publicadas, cerradas y finalizadas.',
            }}

           second={{
  label: 'Inscripciones promedio',
  value: Number(
    oportunidades.promedioInscripciones || 0
  ).toFixed(2),
  icon: 'analytics-outline',
  information:
    'Promedio de inscripciones por oportunidad, sin importar su estado.',
}}

          />


          {/* Ranking de oportunidades */}

          <StatisticsSection
            title="Mayor participación"
            description="Oportunidades con más participaciones completadas."
            information="Ordena las oportunidades según la cantidad de participaciones completadas."
            icon="trophy-outline"
            showDivider
          >

            <StatisticsRanking
              data={topParticipacion}
              maxItems={5}
              defaultIcon="calendar-outline"
              unitLabel="participaciones"
              emptyTitle="Sin participaciones completadas"
              emptyDescription="El ranking aparecerá cuando se registren participaciones completadas."
            />

          </StatisticsSection>


          {/* Ocupación de cupos */}

          <StatisticsSection
            title="Ocupación de cupos"
            description="Ocupación registrada en tus oportunidades."
            information="Relación entre las inscripciones aceptadas, completadas y ausentes, y el cupo total de cada oportunidad. Las oportunidades ilimitadas muestran participantes sin porcentaje."
            icon="people-outline"
          >

            <OccupationList
              data={oportunidades.ocupacion || []}
            />

          </StatisticsSection>

        </View>

      )}


      {/* ============================================== */}
      {/* DONACIONES                                    */}
      {/* ============================================== */}

      {activeTab === 'donaciones' && (

        <View style={styles.tabContent}>

          <MetricPair

            first={{
              label: 'Ofertas recibidas',
              value: donaciones.totalOfertas || 0,
              icon: 'gift-outline',
              information:
                'Cantidad total de ofertas de donación recibidas por tu organización.',
            }}

            second={{
              label: 'Donaciones concretadas',
              value: donaciones.totalRecibidas || 0,
              icon: 'checkmark-circle-outline',
              valueColor: SUCCESS_COLOR,
              iconColor: SUCCESS_COLOR,
              iconBackground: '#DCFCE7',
              information:
                'Ofertas que finalizaron registradas como donaciones recibidas.',
            }}

          />


          {/* Tasa de concreción */}

          <StatisticsSection
            title="Concreción de donaciones"
            icon="checkmark-done-outline"
            showDivider
          >

            <PercentageMetric
              label="Tasa de concreción"
              value={donaciones.tasaConcrecion}
              color={SUCCESS_COLOR}
              information="Porcentaje de ofertas que finalizaron como donaciones recibidas."
            />

          </StatisticsSection>


          {/* Distribución de estados */}

          <StatisticsSection
            title="Estado de donaciones"
            description="Distribución de las ofertas según su estado."
            information="Cantidad de ofertas registradas en cada estado de donación."
            icon="pie-chart-outline"
            showDivider
          >

            <StatisticsDonutChart
              data={donacionesData}
              totalLabel="Donaciones"
              emptyTitle="Sin donaciones registradas"
              emptyDescription="La distribución aparecerá cuando recibas ofertas de donación."
            />

          </StatisticsSection>


          {/* Categorías de donaciones */}

          <StatisticsSection
            title="Categorías más ofrecidas"
            description="Tipos de donaciones más frecuentes."
            information="Compara la cantidad de ofertas registradas para cada categoría."
            icon="grid-outline"
          >

            <StatisticsBarChart
              data={categoriasDonacion}
              totalLabel="ofertas"
              initialVisibleCount={4}
              expandable
              emptyTitle="Sin categorías registradas"
              emptyDescription="Las categorías aparecerán cuando recibas ofertas de donación."
            />

          </StatisticsSection>

        </View>

      )}

    </StatisticsLayout>
  );
}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  // ====================================================
  // CONTENEDOR GENERAL
  // ====================================================

  container: {
    width: '100%',
    alignSelf: 'stretch',
    paddingBottom: spacing.xl,
  },

  content: {
    width: '100%',
    paddingHorizontal: 20,
    paddingTop: spacing.md,
    gap: spacing.md,
  },

  flex: {
    flex: 1,
    minWidth: 0,
  },


  // ====================================================
  // RESUMEN GENERAL
  // ====================================================

  summary: {
    width: '100%',
    gap: 0,
  },


  // ====================================================
  // INDICADORES MINIMALISTAS
  // ====================================================

  metricList: {
    width: '100%',
  },

  metricRow: {
    width: '100%',
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    gap: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.divider,
  },

  metricIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },

  metricLabel: {
    flex: 1,
    minWidth: 0,
    fontSize: 14,
    lineHeight: 20,
  },

  metricValue: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '700',
    flexShrink: 0,
  },


  // ====================================================
  // PESTAÑAS
  // ====================================================

  tabs: {
    width: '100%',
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },

  tab: {
    flex: 1,
    minWidth: 0,
    minHeight: 58,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 2,
    paddingVertical: spacing.sm,
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },

  tabSelected: {
    borderBottomColor: colors.primary,
  },

  tabLabel: {
    width: '100%',
    textAlign: 'center',
    fontSize: 12,
    lineHeight: 18,
  },

  tabLabelSelected: {
    fontWeight: '700',
  },

  tabContent: {
    width: '100%',
    gap: spacing.md,
  },


  // ====================================================
  // INDICADORES PORCENTUALES
  // ====================================================

  percentageMetric: {
    width: '100%',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },

  percentageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },

  percentageValue: {
    fontWeight: '700',
    flexShrink: 0,
  },


  // ====================================================
  // OCUPACIÓN DE CUPOS
  // ====================================================

  occupationList: {
    gap: spacing.sm,
  },

  occupationItem: {
    paddingBottom: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.divider,
  },

  occupationWarning: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },


  // ====================================================
  // EXPANSIÓN DE RESULTADOS
  // ====================================================

  expandButton: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },

});