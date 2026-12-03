import React, {
  useRef,
  useState,
  useCallback,
  useLayoutEffect,
} from 'react';

import {
  View,
  StyleSheet,
  ScrollView,
} from 'react-native';

import OrganizationLocation
  from '../components/detail/OrganizationLocation';

import OrganizationIdentityHeader
  from '../components/detail/OrganizationIdentityHeader';

import OrganizationDetailTabs, {
  ORGANIZATION_TABS,
} from '../components/detail/OrganizationDetailTabs';

import SkeletonLoader
  from '../components/feedback/SkeletonLoader';

import ErrorState
  from '../components/feedback/ErrorState';

import ScreenTransition
  from '../components/motion/ScreenTransition';

  import OrganizationContact
  from '../components/detail/OrganizationContact';

  import OrganizationOpportunities
  from '../components/detail/OrganizationOpportunities';
import {
  AppButton,
} from '../components/ui';

import {
  spacing,
  colors,
} from '../theme';

import OrganizationInformation
  from '../components/detail/OrganizationInformation';

import OrganizationActivityAreas
  from '../components/detail/OrganizationActivityAreas';

  import OrganizationReputation
  from '../components/detail/OrganizationReputation';
  import OrganizationSocialLinks
  from '../components/detail/OrganizationSocialLinks';

import OrganizationOpeningHours
  from '../components/detail/OrganizationOpeningHours';

import OrganizationPublicProfileCard
  from '../components/detail/OrganizationPublicProfileCard';

// ======================================================
// COMPONENTE PRINCIPAL
// MEJORAS UI/UX - ACTIVIDAD 2.2
// ======================================================

export default function DetalleOrganizacionPublicaScreen({

  organizacion,

  loading = false,

  error = null,

  onRetry,

  oportunidades = [],

  loadingOportunidades = false,

  errorOportunidades = null,

  onReintentarOportunidades,

  onVolver,

  onVerOportunidad,

  pestanaActiva = ORGANIZATION_TABS.INFORMACION,

  onCambiarPestana,
  memoriaScroll,
  onErrorContacto,
  onErrorPerfilWeb,
  inscripciones = [],

loadingInscripcion = false,

idOportunidadInscribiendo = null,

onInscribirse,

}) {

  // ======================================================
// CONTROL DEL DESPLAZAMIENTO INSTITUCIONAL
// MEJORAS UI/UX - ACTIVIDAD 2.2
// ======================================================

const scrollRef = useRef(null);

const posicionActual = useRef(
  memoriaScroll?.current || 0
);

const posicionPendiente = useRef(
  memoriaScroll?.current || 0
);

const alturaEncabezado = useRef(0);

const alturaContenido = useRef(0);

const [alturaVisible, setAlturaVisible] =
  useState(0);

const [alturaPestanas, setAlturaPestanas] =
  useState(0);


// ======================================================
// RESTAURAR DESPLAZAMIENTO
// ======================================================

const restaurarDesplazamiento = useCallback(() => {

  if (

    posicionPendiente.current === null ||

    !scrollRef.current ||

    alturaVisible <= 0 ||

    alturaContenido.current <= 0

  ) {

    return;

  }

  const posicionMaxima = Math.max(

    0,

    alturaContenido.current - alturaVisible

  );

  const posicion = Math.min(

    Math.max(0, posicionPendiente.current),

    posicionMaxima

  );

  scrollRef.current.scrollTo({

    y: posicion,

    animated: false,

  });

  posicionActual.current = posicion;

  if (memoriaScroll) {

    memoriaScroll.current = posicion;

  }

  posicionPendiente.current = null;

}, [

  alturaVisible,

  memoriaScroll,

]);


/// ======================================================
// RESTAURAR POSICIÓN AL CAMBIAR DE PESTAÑA
// ======================================================

useLayoutEffect(() => {

  if (loading || error || !organizacion) {

    return;

  }

  const frame = requestAnimationFrame(() => {

    restaurarDesplazamiento();

  });

  return () => {

    cancelAnimationFrame(frame);

  };

}, [

  pestanaActiva,

  loading,

  error,

  organizacion,

  restaurarDesplazamiento,

]);

// ======================================================
// REGISTRAR POSICIÓN ACTUAL
// ======================================================

const manejarScroll = event => {

  if (posicionPendiente.current !== null) {

    return;

  }

  const y = Math.max(

    0,

    event.nativeEvent.contentOffset.y

  );

  posicionActual.current = y;

  if (memoriaScroll) {

    memoriaScroll.current = y;

  }

};


// ======================================================
// CAMBIAR PESTAÑA SIN PERDER EL ENCABEZADO
// ======================================================

const manejarCambioPestana = pestana => {

  if (pestana === pestanaActiva) {

    return;

  }

  // Si la portada está visible, conservar su posición.
  // Si las pestañas están adheridas, mostrar el inicio
  // de la nueva sección.

  posicionPendiente.current = Math.min(

    posicionActual.current,

    alturaEncabezado.current

  );

  onCambiarPestana?.(pestana);

};
  // ====================================================
// ESTADOS INICIALES DE LA FICHA INSTITUCIONAL
// ====================================================

if (loading || error || !organizacion) {

  return (

    <View style={styles.screen}>

      {/* ENCABEZADO FIJO */}

      <View style={styles.fixedHeader}>

        <AppButton

          title="Volver a organizaciones"

          iconLeft="arrow-back-outline"

          variant="ghost"

          onPress={onVolver}

          style={styles.backAction}

        />

      </View>


      {/* CONTENIDO DE CARGA O ERROR */}

      <ScrollView

        style={styles.scroll}

        contentContainerStyle={styles.scrollContent}

        showsVerticalScrollIndicator={false}

        scrollEnabled={!loading}

      >

        <View style={styles.initialStateContent}>

          <ScreenTransition

            transitionKey={

              loading

                ? 'CARGANDO'

                : 'ERROR'

            }

            duration={200}

            offset={0}

          >

            {loading ? (

              <SkeletonLoader

                variant="organizationDetail"

                loadingLabel="Cargando información institucional"

              />

            ) : (

              <ErrorState

                title={

                  error?.titulo ||

                  'No pudimos cargar la organización'

                }

                description={

                  error?.mensaje ||

                  'Intentá nuevamente en unos momentos.'

                }

                onRetry={

                  error?.reintentable !== false

                    ? onRetry

                    : undefined

                }

              />

            )}

          </ScreenTransition>

        </View>

      </ScrollView>

    </View>

  );

}
  // ====================================================
  // NAVEGACIÓN ENTRE PESTAÑAS
  // ====================================================

  const mostrarInformacion =

    pestanaActiva ===
      ORGANIZATION_TABS.INFORMACION;


  const mostrarOportunidades =

    pestanaActiva ===
      ORGANIZATION_TABS.OPORTUNIDADES;


  const mostrarContacto =

    pestanaActiva ===
      ORGANIZATION_TABS.CONTACTO;


  // ====================================================
  // RENDER
  // ====================================================

return (

  <View style={styles.screen}>

    <View style={styles.fixedHeader}>

      {/* ===============================================
          BOTÓN VOLVER
      =============================================== */}

      <AppButton

        title="Volver a organizaciones"

        iconLeft="arrow-back-outline"

        variant="ghost"

        onPress={onVolver}

        style={styles.backAction}

      />
</View>
<ScrollView

  ref={scrollRef}

  style={styles.scroll}

  contentContainerStyle={
    styles.scrollContent
  }

  stickyHeaderIndices={[1]}

  showsVerticalScrollIndicator={false}

  scrollEventThrottle={16}

  onScroll={manejarScroll}

  onLayout={event => {

    setAlturaVisible(
      event.nativeEvent.layout.height
    );

  }}

  onContentSizeChange={(width, height) => {

    alturaContenido.current = height;

    restaurarDesplazamiento();

  }}

>

      {/* IDENTIDAD INSTITUCIONAL */}

<View

  style={styles.identitySection}

  onLayout={event => {

    alturaEncabezado.current =
      event.nativeEvent.layout.height;

  }}

>

  <OrganizationIdentityHeader

    organizacion={organizacion}

  />

</View>


     {/* NAVEGACIÓN ADHERENTE */}

<View

  style={styles.stickyTabs}

  onLayout={event => {

    setAlturaPestanas(
      event.nativeEvent.layout.height
    );

  }}

>

  <OrganizationDetailTabs

    value={pestanaActiva}

    onChange={manejarCambioPestana}

  />

</View>
<View

  style={[

    styles.tabContent,

    {

      minHeight: Math.max(

        0,

        alturaVisible - alturaPestanas

      ),

    },

  ]}

>


      {/* ===============================================
          CONTENIDO DE LAS PESTAÑAS
      =============================================== */}

      <ScreenTransition

        transitionKey={pestanaActiva}

        duration={220}

        offset={8}

        direction="up"

      >

        {/* =============================================
            PESTAÑA INFORMACIÓN
        ============================================= */}

        {mostrarInformacion && (

          <>

            {/* DESCRIPCIÓN INSTITUCIONAL */}

              <OrganizationInformation

                descripcion={
                  organizacion.descripcion_institucional
                }

                style={styles.informationSection}

              />


           {/* REPUTACIÓN INSTITUCIONAL */}

            <OrganizationReputation

              reputacion={
                organizacion.reputacion
              }

              style={styles.informationSection}

            />


           {/* ÁREAS DE ACTIVIDAD */}

            <OrganizationActivityAreas

                tiposActividad={
                  organizacion.tipos_actividad
                }

                style={styles.activityAreasSection}

              />

           {/* PERFIL PÚBLICO WEB */}

<OrganizationPublicProfileCard

  tienePerfilPublico={
    organizacion.tiene_perfil_publico
  }

  slug={
    organizacion.slug
  }

  onError={onErrorPerfilWeb}

  style={styles.informationSection}

/>

          </>

        )}


  {/* =============================================
    PESTAÑA OPORTUNIDADES
============================================= */}

{mostrarOportunidades && (

  <OrganizationOpportunities

    oportunidades={oportunidades}

    loading={loadingOportunidades}

    error={errorOportunidades}

    onRetry={onReintentarOportunidades}

    onVerOportunidad={onVerOportunidad}

    inscripciones={inscripciones}

    loadingInscripcion={loadingInscripcion}

    idOportunidadInscribiendo={
      idOportunidadInscribiendo
    }

    onInscribirse={onInscribirse}

    style={styles.informationSection}

  />

)}

       {/* =============================================
    PESTAÑA CONTACTO
============================================= */}

{mostrarContacto && (

  <>

    {/* UBICACIÓN INSTITUCIONAL */}

    <OrganizationLocation

      organizacion={organizacion}

      style={styles.informationSection}

    />


    {/* INFORMACIÓN DE CONTACTO */}

    <OrganizationContact

      email={
        organizacion.email_contacto_publico
      }

      telefono={
        organizacion.telefono_contacto_publico
      }

      sitioWeb={
        organizacion.sitio_web_url
      }

      onError={onErrorContacto}

      style={styles.informationSection}

    />


    {/* REDES SOCIALES */}

    <OrganizationSocialLinks

      redesSociales={
        organizacion.redes_sociales
      }

      onError={onErrorContacto}

      style={styles.informationSection}

    />


    {/* HORARIOS DE ATENCIÓN */}

    <OrganizationOpeningHours

      horarioAtencion={
        organizacion.horario_atencion
      }

      style={styles.informationSection}

    />

  </>

)}

          </ScreenTransition>

    </View>

  </ScrollView>

</View>

);

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({


  // ====================================================
  // NAVEGACIÓN E IDENTIDAD INSTITUCIONAL
  // ====================================================

  backAction: {

  alignSelf: 'flex-start',

  marginBottom: spacing.xs,

},
  
  activityAreasSection: {

  marginBottom: spacing.md,

},
  // ======================================================
// NAVEGACIÓN INSTITUCIONAL INDEPENDIENTE
// ======================================================

screen: {

  flex: 1,

  width: '100%',

  backgroundColor: colors.background,

},

fixedHeader: {

  width: '100%',

  maxWidth: 500,

  alignSelf: 'center',

  paddingHorizontal: spacing.md,

  paddingTop: spacing.xs,

  backgroundColor: colors.background,

  zIndex: 10,

},

scroll: {

  flex: 1,

  width: '100%',

},

scrollContent: {

  flexGrow: 1,

  alignItems: 'center',

},

identitySection: {

  width: '100%',

  maxWidth: 500,

  paddingHorizontal: spacing.md,

  paddingBottom: spacing.md,

},

stickyTabs: {

  width: '100%',

  maxWidth: 500,

  paddingHorizontal: spacing.md,

  backgroundColor: colors.background,

  zIndex: 5,

},

tabContent: {

  width: '100%',

  maxWidth: 500,

  paddingHorizontal: spacing.md,

  paddingTop: spacing.xl,

  paddingBottom: spacing.xl,

},
informationSection: {

  marginBottom: spacing.xl,

},
initialStateContent: {

  width: '100%',

  maxWidth: 500,

  paddingHorizontal: spacing.md,

  paddingBottom: spacing.xl,

},

});