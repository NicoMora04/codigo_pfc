import OpportunityPhotoLayer from '../components/opportunities/OpportunityPhotoLayer';
import React, { useMemo, useState, useEffect } from 'react';
import { View, StyleSheet, ActivityIndicator, LayoutAnimation, useWindowDimensions } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { AppText, AppIcon, AppButton } from '../components/ui';
import AnimatedPressable from '../components/motion/AnimatedPressable';
import { SwipeExcludedScrollView } from '../components/navigation/SwipeGestureExclusion';
import HorizontalEdgeScroll from '../components/ui/HorizontalEdgeScroll';
import MapaLeaflet from '../components/MapaLeaflet';
import useReducedMotion from '../hooks/useReducedMotion';
import { colors, spacing, radius } from '../theme';
import { ORGANIZATION_STATES, summarizeOrganization, planningCardData } from '../utils/organizationHomeUtils';
import MapLegend from '../components/map/MapLegend';
import { agruparPorCoordenadas, esUbicacionAproximada, obtenerOportunidadesGeolocalizadas } from '../components/map/mapLocationUtils';

const filters = [{ value: 'TODAS', label: 'Todas' }, ...ORGANIZATION_STATES];
const circumference = 2 * Math.PI * 49;
const Caption = ({ children, color = colors.textSecondary }) => <AppText variant="caption" color={color}>{children}</AppText>;
const Heading = ({ children }) => <AppText variant="sectionTitle" color={colors.primaryDark} accessibilityRole="header">{children}</AppText>;
const Line = () => <View style={styles.line} />;

function ActionRow({ icon, title, description, onPress }) {
  return <AnimatedPressable style={styles.row} onPress={onPress} accessibilityRole="button" accessibilityLabel={title}>
    <View style={styles.smallIcon}><AppIcon name={icon} color={colors.primary} size={22} /></View>
    <View style={styles.flex}><AppText variant="bodyMedium">{title}</AppText>{description ? <Caption>{description}</Caption> : null}</View>
    <AppIcon name="chevron-forward" size={18} color={colors.textSecondary} />
  </AnimatedPressable>;
}

function Summary({ summary, onSelect }) {
  const { width, fontScale } = useWindowDimensions();
  let offset = 0;
  return <View style={styles.section}>
    <View style={styles.row}><View style={styles.flex}><Heading>Tus oportunidades</Heading></View><AppButton title="Ver todas" variant="ghost" size="small" onPress={() => onSelect('TODAS')} /></View>
    <View style={[styles.row, (width < 340 || fontScale > 1.35) && styles.stack]}>
      <View style={styles.chart} accessible accessibilityLabel={`${summary.total} oportunidades en total`}>
        <Svg width={126} height={126} viewBox="0 0 120 120">
          <Circle cx={60} cy={60} r={49} stroke={colors.surfaceSecondary} strokeWidth={12} fill="none" />
          {summary.metrics.map(m => {
            const length = summary.total ? m.count / summary.total * circumference : 0;
            const start = offset; offset += length;
            return length > 0 ? <Circle key={m.label} cx={60} cy={60} r={49} stroke={m.color} strokeWidth={12} fill="none" strokeDasharray={[length, circumference - length]} strokeDashoffset={-start} rotation={-90} origin="60,60" /> : null;
          })}
        </Svg>
        <View style={styles.chartCenter} pointerEvents="none"><AppText variant="screenTitle" color={colors.primaryDark}>{summary.total}</AppText><Caption>En total</Caption></View>
      </View>
      <View style={[styles.flex, styles.legend]}>
        {summary.metrics.map(m => <AnimatedPressable key={m.label} style={styles.legendRow} accessibilityRole="button" accessibilityLabel={`${m.label}: ${m.count}`} onPress={() => onSelect(m.value)}>
          <View style={[styles.dot, { backgroundColor: m.color }]} /><AppText variant="caption" style={styles.flex}>{m.label}</AppText><AppText variant="bodyMedium" color={colors.primaryDark}>{m.count}</AppText><AppIcon name="chevron-forward" size={14} color={colors.textSecondary}/>
        </AnimatedPressable>)}
      </View>
    </View>
  </View>;
}

function TaskCarousel({ tasks }) {
  const [active, setActive] = useState(0);
  const [width, setWidth] = useState(0);
  const reducedMotion = useReducedMotion();
  const ref = React.useRef(null);
  const signature = tasks.map(t => t.id).join('|');
  useEffect(() => { setActive(0); ref.current?.scrollTo({ x: 0, animated: false }); }, [signature, width]);
  if (!tasks.length) return null;
  const go = i => { setActive(i); ref.current?.scrollTo({ x: i * width, animated: !reducedMotion }); };
  return <View style={styles.section}>
    <View style={styles.row}><View style={styles.flex}><Heading>Tu espacio de gestión</Heading></View><Caption>{Math.min(active + 1, tasks.length)} de {tasks.length}</Caption></View>
    <View onLayout={e => setWidth(e.nativeEvent.layout.width)}>
      {width > 0 && <SwipeExcludedScrollView ref={ref} horizontal pagingEnabled showsHorizontalScrollIndicator={false} onMomentumScrollEnd={e => setActive(Math.max(0, Math.min(tasks.length - 1, Math.round(e.nativeEvent.contentOffset.x / width))))}>
        {tasks.map(t => {
          const content = <>
            <View pointerEvents="none" style={styles.taskArtwork} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              <Svg width="100%" height="100%" viewBox="0 0 160 180" preserveAspectRatio="xMaxYMid slice">
                <Circle cx={150} cy={123} r={100} fill={t.color} opacity={0.065}/>
                <Circle cx={150} cy={123} r={75} fill="none" stroke={t.color} strokeWidth={1.5} opacity={0.14}/>
                <Circle cx={150} cy={123} r={54} fill="none" stroke={t.color} strokeWidth={1.5} opacity={0.12}/>
              </Svg>
            </View>
            <View style={styles.row}><View style={[styles.taskKicker,{backgroundColor:`${t.color}12`}]}><AppText variant="label" color={t.color}>{t.kicker}</AppText></View><View style={styles.flex}/>{t.onPress && <AppIcon name="arrow-up-outline" size={18} color={t.color} style={styles.taskArrow}/>}</View>
            <View style={styles.row}><View style={styles.flex}><AppText variant="display" color={t.color}>{t.value}</AppText><AppText variant="cardTitle" color={t.color}>{t.title}</AppText></View><View style={[styles.taskIcon, { backgroundColor: colors.white }]}><AppIcon name={t.icon} size={30} color={t.color} />{t.opportunity && <OpportunityPhotoLayer oportunidad={t.opportunity} />}</View></View>
            {t.description ? <Caption>{t.description}</Caption> : null}
            {t.planning && <View style={styles.planningDetails}>
              {t.planning.capacityKnown ? <><View style={[styles.progress,{backgroundColor:`${t.color}20`}]}><View style={[styles.progressFill,{backgroundColor:t.color,width:`${t.planning.progress*100}%`}]}/></View><Caption>{t.planning.occupied}/{t.planning.capacity} cupos ocupados</Caption></> : <Caption>{t.planning.ilimitado ? (t.planning.occupied == null ? 'Cupos ilimitados' : `${t.planning.occupied} / ∞ cupos ocupados`) : 'Disponibilidad de cupos no informada.'}</Caption>}
              {t.planning.additionalCount > 0 && <Caption color={t.color}>{t.planning.additionalCount} {t.planning.additionalCount === 1 ? 'actividad futura adicional' : 'actividades futuras adicionales'} · consultá Publicadas para verlas</Caption>}
            </View>}
          </>;
          return t.onPress ? <AnimatedPressable key={t.id} style={[styles.task, styles.carouselTask, {width, backgroundColor:t.background}]} scaleTo={0.99} onPress={t.onPress} accessibilityRole="button" accessibilityLabel={`${t.title}: ${t.value}`} accessibilityHint={t.action}>{content}</AnimatedPressable> : <View key={t.id} style={[styles.task, styles.carouselTask, {width, backgroundColor:t.background}]}>{content}</View>;
        })}
      </SwipeExcludedScrollView>}
    </View>
    {tasks.length > 1 && <View style={styles.pager}>{tasks.map((t,i) => <AnimatedPressable key={t.id} accessibilityRole="button" accessibilityState={{ selected: active === i }} accessibilityLabel={`Tarjeta ${i+1}: ${t.title}`} onPress={() => go(i)} style={styles.pageTarget}><View style={[styles.pageDot, active === i && styles.pageActive]} /></AnimatedPressable>)}</View>}
  </View>;
}

export default function InicioOrganizacionScreen({ oportunidades = [], loading, oportunidadesConfirmadas, errorOportunidades, resumen, onMisOportunidades, onNuevaOportunidad, onMiOrganizacion, onNotificaciones, onDonacionesPendientes, onReintentar, onGestionarOportunidad, contextoMapaRef }) {
  const contextoLocal = React.useRef({ filter: 'TODAS', mapOpen: false, vistas: {} });
  const contextoMapa = contextoMapaRef || contextoLocal;
  const [filter, setFilter] = useState(contextoMapa.current.filter);
  const [mapOpen, setMapOpen] = useState(contextoMapa.current.mapOpen);
  const mapMemory = contextoMapa.current.vistas;
  const seleccionarFiltro = valor => {
    contextoMapa.current.filter = valor;
    setFilter(valor);
  };
  const reducedMotion = useReducedMotion();
  const org = resumen?.organizacion;
  const verified = org?.estado_verificacion === 'VERIFICADA';
  const summary = useMemo(() => summarizeOrganization(oportunidades), [oportunidades, resumen]);
  const mapData = useMemo(() => filter === 'TODAS' ? oportunidades : oportunidades.filter(o => o.estado === filter), [filter, oportunidades]);
  const mapaValidas = useMemo(() => obtenerOportunidadesGeolocalizadas(mapData), [mapData]);
  const gruposMapa = useMemo(() => agruparPorCoordenadas(mapaValidas), [mapaValidas]);
  const individualesMapa = gruposMapa.filter(g => g.length === 1).map(g => g[0]);
  const available = oportunidadesConfirmadas && !errorOportunidades;
  const pending = org?.estado_verificacion === 'PENDIENTE';
  const tasks = [];
  if (available && summary.pending > 0) tasks.push({ id:'requests', kicker:'REQUIERE TU ATENCIÓN', value:summary.pending, title:'Inscripciones pendientes', description:'Voluntarios esperando tu respuesta.', icon:'people-outline', color:colors.warning, background:colors.accentSoft, action:'Revisar solicitudes', onPress:() => onMisOportunidades('CON_SOLICITUDES') });
  if (resumen?.donaciones > 0) tasks.push({ id:'donations', kicker:'DONACIONES', value:resumen.donaciones, title:'Donaciones por revisar', description:'Nuevos ofrecimientos pendientes de respuesta.', icon:'gift-outline', color:colors.primaryDark, background:colors.primarySoft, action:'Revisar donaciones', onPress:onDonacionesPendientes });
  if (available && summary.upcomingCount > 0) {
    const planning = planningCardData(summary);
    if (planning) tasks.push({ id:'upcoming', kicker:'PLANIFICACIÓN', value:planning.date, title:planning.title, description:planning.location, icon:'calendar-outline', color:colors.info, background:colors.infoSoft, action:'Consultar próxima oportunidad', planning, opportunity:summary.upcoming[0], onPress:() => onMisOportunidades('PUBLICADA', planning.title) });
  }
  if (available && summary.pending === 0 && resumen?.donaciones === 0) tasks.unshift({ id:'clear', kicker:'SOLICITUDES Y DONACIONES', value:'Al día', title:'Sin solicitudes ni donaciones pendientes', description:'Podés seguir planificando tus actividades.', icon:'checkmark-circle-outline', color:colors.primaryDark, background:colors.primarySoft });
  const toggleMap = () => { if (!reducedMotion) LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut); const siguiente = !contextoMapa.current.mapOpen; contextoMapa.current.mapOpen = siguiente; setMapOpen(siguiente); };
  return <View style={styles.container}>
    <AnimatedPressable style={styles.row} onPress={onMiOrganizacion} accessibilityRole="button" accessibilityLabel="Mi organización">
      <View style={styles.flex}><AppText variant="screenTitle" color={colors.primaryDark} accessibilityRole="header">{org?.razon_social ? `¡Hola, ${org.razon_social}!` : '¡Hola!'}</AppText>
        {org && <View style={styles.status}><AppIcon name={verified?'checkmark-circle-outline':pending?'time-outline':'information-circle-outline'} size={17} color={verified?colors.primary:colors.warning}/><AppText variant="caption" color={verified?colors.primary:colors.warning} style={styles.flex}>{verified?'Organización verificada':pending?'Pendiente de verificación':`Verificación: ${org.estado_verificacion}`}</AppText></View>}
      </View>
      <View style={styles.avatar}><AppIcon name="business-outline" size={30} color={colors.primary} /></View>
    </AnimatedPressable>
    {!org ? <View style={styles.section}>{resumen?.estado === 'error' ? <><AppText>No pudimos consultar tu organización.</AppText><AppButton title="Reintentar" onPress={onReintentar}/></> : <><ActivityIndicator color={colors.primary}/><Caption>Cargando información institucional…</Caption></>}</View> : !verified ? <>
      <AppText variant="subtitle">Tu camino empieza acá</AppText>
      <View style={[styles.task,{backgroundColor:colors.accentSoft}]}><AppIcon name="shield-checkmark-outline" color={colors.warning} size={28}/><AppText variant="subtitle" color={colors.warning}>{pending?'Verificación pendiente':'Estado de verificación'}</AppText><AppText variant="secondary">{pending?'Algunas funcionalidades estarán disponibles cuando el equipo de administración apruebe tu organización.':'Consultá el estado de tu organización antes de gestionar actividades.'}</AppText>
      {pending && <>{[['checkmark-circle-outline','Registro completado',colors.primary],['time-outline','Verificación pendiente',colors.warning],['ellipse-outline','Habilitación de funcionalidades',colors.textSecondary]].map(([icon,label,color]) => <View key={label} style={styles.status}><AppIcon name={icon} color={color} size={20}/><AppText variant="secondary" color={color} style={styles.flex}>{label}</AppText></View>)}</>}
      <AppButton title="Actualizar estado" variant="ghost" onPress={onReintentar}/></View>
      <Heading>Mientras tanto</Heading><ActionRow icon="business-outline" title="Mi organización" description="Consultá tus datos institucionales" onPress={onMiOrganizacion}/><Line/><ActionRow icon="notifications-outline" title="Notificaciones" description="Revisá las novedades de tu cuenta" onPress={onNotificaciones}/>
    </> : <>
      <AppText variant="subtitle">Tu comunidad, en acción.</AppText><AppButton title="Nueva oportunidad" iconLeft="add" fullWidth onPress={onNuevaOportunidad}/>
      {errorOportunidades ? <View style={styles.section}><AppText>No se pudieron actualizar las oportunidades.</AppText><AppButton title="Reintentar" variant="outline" onPress={onReintentar}/></View> : !available || loading ? <View style={styles.section}><ActivityIndicator color={colors.primary}/><Caption>Cargando oportunidades…</Caption></View> : null}
      <TaskCarousel tasks={tasks}/>
      {resumen.errorDonaciones && <View style={styles.row}><View style={styles.flex}><Caption>No se pudieron consultar las donaciones pendientes.</Caption></View><AppButton title="Reintentar" variant="ghost" size="small" onPress={onReintentar}/></View>}
      {available && <><Line/><Summary summary={summary} onSelect={onMisOportunidades}/><Line/><View style={styles.mapCard}>
        <AnimatedPressable
  style={styles.mapHeader}
  onPress={toggleMap}
  accessibilityRole="button"
  accessibilityState={{ expanded: mapOpen }}
  accessibilityLabel={
    mapOpen
      ? 'Contraer mapa de oportunidades'
      : 'Expandir mapa de oportunidades'
  }
>

  <View style={styles.flex}>

    <AppText
      variant="sectionTitle"
      color={colors.textStrong}
    >
      Mapa de oportunidades
    </AppText>

    <AppText
      variant="secondary"
      color={colors.textSecondary}
      style={{ marginTop: 4 }}
    >
      Consultá la ubicación de tus oportunidades.
    </AppText>

  </View>

  <AppIcon
    name={mapOpen ? 'chevron-up' : 'chevron-down'}
    size={22}
    color={colors.primary}
  />

</AnimatedPressable>
        {mapOpen && <View style={styles.mapBody}>
         
          <HorizontalEdgeScroll inset={spacing.lg} showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>{filters.map(f => { const count=f.value==='TODAS'?summary.total:summary.metrics.find(m=>m.value===f.value)?.count ?? 0; return <AnimatedPressable key={f.value} onPress={() => seleccionarFiltro(f.value)} accessibilityRole="button" accessibilityState={{selected:filter===f.value}} accessibilityLabel={`${f.label}: ${count}`} style={[styles.chip,filter===f.value&&styles.chipActive]}><AppText variant="caption" color={filter===f.value?colors.white:colors.textSecondary}>{f.label} · {count}</AppText></AnimatedPressable>; })}</HorizontalEdgeScroll>
          <Caption>Deslizá para ver más estados.</Caption>
          {mapaValidas.length ? (
  <>
    <View style={styles.row}>
      <AppIcon name="location-outline" size={18} color={colors.primary}/>
      <AppText variant="bodyMedium" color={colors.primaryDark} style={styles.flex}>
        {mapaValidas.length === 1 ? '1 oportunidad en el mapa' : `${mapaValidas.length} oportunidades en el mapa`}
      </AppText>
    </View>
    <View style={styles.mapFrame}>
      <MapaLeaflet
        key={`mapa-organizacion-${filter}`}
        oportunidades={mapaValidas}
        mostrarBotonDetalle={typeof onGestionarOportunidad === 'function'}
        rolPopup="ORGANIZACION"
        onVerDetalle={onGestionarOportunidad}
        height={360}
        borderRadius={12}
        memoriaVistaMapa={
          mapMemory[filter] ||
          (mapMemory[filter] = { current: null })
        }
      />
    </View>

    <MapLegend
      oportunidades={individualesMapa}
      variante="preview"
      hayIndividuales={individualesMapa.length > 0}
      hayAgrupaciones={gruposMapa.some(g => g.length > 1)}
      hayZonasAproximadas={mapaValidas.some(esUbicacionAproximada)}
      tieneUbicacionUsuario={false}
    />
    {mapData.length > mapaValidas.length && <Caption>Algunas oportunidades no tienen coordenadas disponibles.</Caption>}
  </>
) : (
  <View style={styles.mapEmpty}>
    <AppIcon
      name="map-outline"
      color={colors.primary}
      size={30}
    />

    <AppText
      variant="bodyMedium"
      color={colors.primaryDark}
    >
      No hay oportunidades
    </AppText>

    <Caption>
      {mapData.length ? 'No hay coordenadas disponibles para este filtro.' : 'No existen oportunidades para este filtro.'}
    </Caption>
  </View>
)}
        </View>}
      </View>
      </>}
    </>}
  </View>;
}

const styles = StyleSheet.create({
  container:{width:'100%',maxWidth:600,alignSelf:'center',gap:spacing.md},section:{gap:spacing.sm},row:{flexDirection:'row',alignItems:'center',gap:spacing.sm},stack:{flexDirection:'column',alignItems:'stretch'},flex:{flex:1,minWidth:0},status:{flexDirection:'row',alignItems:'center',gap:6,flexWrap:'wrap'},avatar:{width:54,height:54,borderRadius:27,backgroundColor:colors.primarySoft,alignItems:'center',justifyContent:'center',overflow:'hidden'},line:{height:StyleSheet.hairlineWidth,backgroundColor:colors.border},task:{padding:spacing.md,borderRadius:radius.xl,gap:spacing.sm},taskIcon:{overflow:'hidden',width:56,height:56,borderRadius:28,alignItems:'center',justifyContent:'center'},carouselTask:{gap:8,padding:spacing.md,overflow:'hidden',minHeight:168},taskArtwork:{position:'absolute',right:0,top:0,bottom:0,width:'48%'},taskKicker:{borderRadius:radius.full,paddingHorizontal:10,paddingVertical:4,flexShrink:1},taskArrow:{transform:[{rotate:'45deg'}]},planningDetails:{gap:4},pager:{flexDirection:'row',justifyContent:'center'},pageTarget:{minWidth:40,minHeight:32,alignItems:'center',justifyContent:'center'},pageDot:{width:7,height:7,borderRadius:4,backgroundColor:colors.border},pageActive:{width:20,backgroundColor:colors.primary},chart:{width:126,height:126,alignSelf:'center'},chartCenter:{...StyleSheet.absoluteFillObject,alignItems:'center',justifyContent:'center'},legend:{gap:5},legendRow:{flexDirection:'row',alignItems:'center',gap:5,minHeight:40,paddingHorizontal:7,paddingVertical:5,borderWidth:1,borderColor:colors.border,borderRadius:radius.md,backgroundColor:colors.surfaceSecondary},dot:{width:8,height:8,borderRadius:4},progress:{height:5,backgroundColor:colors.primarySoft,borderRadius:3,overflow:'hidden',marginVertical:4},progressFill:{height:5,backgroundColor:colors.primary},smallIcon:{width:44,height:44,borderRadius:radius.md,backgroundColor:colors.primarySoft,alignItems:'center',justifyContent:'center'},mapCard: {
  width: '100%',
  gap: spacing.sm,
},

mapHeader: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: spacing.sm,
  paddingVertical: spacing.xs,
},

mapBody: {
  width: '100%',
  gap: spacing.sm,
},

mapFrame: {
  borderRadius: 12,
  overflow: 'hidden',
},
mapPreview:{width:64,height:60,borderRadius:radius.md,overflow:'hidden',backgroundColor:colors.surfaceSecondary},mapPreviewIcon:{...StyleSheet.absoluteFillObject,alignItems:'center',justifyContent:'center'},
mapEmpty:{alignItems:'center',gap:8,padding:spacing.lg,backgroundColor:colors.surfaceSecondary,borderRadius:radius.md},filters:{gap:8,paddingVertical:4},chip:{paddingHorizontal:12,minHeight:40,justifyContent:'center',borderRadius:radius.full,borderWidth:1,borderColor:colors.border},chipActive:{backgroundColor:colors.primary,borderColor:colors.primary},
});
