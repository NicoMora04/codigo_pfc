import React, {
  useRef,
  useState,
  useLayoutEffect,
} from 'react';

import {
  View,
  StyleSheet,
  ScrollView,
} from 'react-native';


// ======================================================
// COMPONENTES INSTITUCIONALES
// ======================================================

import OrganizationIdentityHeader
  from '../components/detail/OrganizationIdentityHeader';

import OrganizationInformation
  from '../components/detail/OrganizationInformation';

import OrganizationActivityAreas
  from '../components/detail/OrganizationActivityAreas';

import OrganizationReputation
  from '../components/detail/OrganizationReputation';

import OrganizationPublicProfileCard
  from '../components/detail/OrganizationPublicProfileCard';

import OrganizationLocation
  from '../components/detail/OrganizationLocation';

import OrganizationContact
  from '../components/detail/OrganizationContact';

import OrganizationSocialLinks
  from '../components/detail/OrganizationSocialLinks';

import OrganizationOpeningHours
  from '../components/detail/OrganizationOpeningHours';

import OpportunityDetailTabs
  from '../components/detail/OpportunityDetailTabs';


// ======================================================
// COMPONENTES DE INTERFAZ
// ======================================================

import SkeletonLoader
  from '../components/feedback/SkeletonLoader';

import ErrorState
  from '../components/feedback/ErrorState';

import ScreenTransition
  from '../components/motion/ScreenTransition';

import {
  AppText,
  AppIcon,
  AppButton,
} from '../components/ui';

import {
  colors,
  spacing,
  radius,
} from '../theme';


// ======================================================
// PESTAÑAS DEL DETALLE DE DONACIONES
// ======================================================

const DONATION_TABS = Object.freeze({

  INFORMACION: 'INFORMACION',

  CONTACTO: 'CONTACTO',

});


const TAB_OPTIONS = [

  {

    id: DONATION_TABS.INFORMACION,

    label: 'Información',

    icon: 'information-circle-outline',

    activeIcon: 'information-circle',

  },

  {

    id: DONATION_TABS.CONTACTO,

    label: 'Contacto',

    icon: 'call-outline',

    activeIcon: 'call',

  },

];


// ======================================================
// PANTALLA DE DETALLE INSTITUCIONAL PARA DONACIONES
// MEJORAS UI/UX - ACTIVIDAD 2.3
// ======================================================

export default function DetalleOrganizacionDonacionScreen({

  organizacion,

  loading = false,

  error = null,

  loadingCategorias = false,

  onRetry,

  onVolver,

  onDonar,

  onErrorContacto,

  onErrorPerfilWeb,

}) {

  // ====================================================
  // ESTADOS
  // ====================================================

  const [pestanaActiva, setPestanaActiva] =
    useState(DONATION_TABS.INFORMACION);

  const [alturaVisible, setAlturaVisible] =
    useState(0);

  const [alturaPestanas, setAlturaPestanas] =
    useState(0);

  const [iniciandoDonacion, setIniciandoDonacion] =
    useState(false);


  // ====================================================
  // REFERENCIAS
  // ====================================================

  const scrollRef = useRef(null);

  const posicionActual = useRef(0);

  const alturaEncabezado = useRef(0);

  const posicionPendiente = useRef(null);

  const donacionEnCurso = useRef(false);

  const pantallaActiva = useRef(true);


  // ====================================================
  // CONTROL DEL CICLO DE VIDA
  // ====================================================

  useLayoutEffect(() => {

    pantallaActiva.current = true;

    return () => {

      pantallaActiva.current = false;

    };

  }, []);


  // ====================================================
  // REINICIAR AL CAMBIAR DE ORGANIZACIÓN
  // ====================================================

  useLayoutEffect(() => {

    setPestanaActiva(
      DONATION_TABS.INFORMACION
    );

    posicionActual.current = 0;

    posicionPendiente.current = null;

    scrollRef.current?.scrollTo({

      y: 0,

      animated: false,

    });

  }, [organizacion?.id_organizacion]);


  // ====================================================
  // REGISTRAR DESPLAZAMIENTO
  // ====================================================

  const manejarScroll = event => {

    if (
      posicionPendiente.current !== null
    ) {

      return;

    }

    posicionActual.current = Math.max(

      0,

      event.nativeEvent.contentOffset.y

    );

  };


  // ====================================================
  // CAMBIAR PESTAÑA
  // ====================================================

  const manejarCambioPestana = pestana => {

    if (

      pestana === pestanaActiva ||

      !TAB_OPTIONS.some(
        opcion => opcion.id === pestana
      )

    ) {

      return;

    }


    // Conservar la portada si está visible.
    // Si las pestañas están adheridas,
    // mostrar el comienzo de la nueva sección.

    posicionPendiente.current = Math.min(

      posicionActual.current,

      alturaEncabezado.current

    );


    setPestanaActiva(pestana);

  };


  // ====================================================
  // RESTAURAR POSICIÓN AL CAMBIAR DE PESTAÑA
  // ====================================================

  useLayoutEffect(() => {

    if (

      loading ||

      error ||

      !organizacion ||

      posicionPendiente.current === null

    ) {

      return;

    }

    const frame = requestAnimationFrame(() => {

      if (
        posicionPendiente.current === null
      ) {

        return;

      }

      const posicion =
        posicionPendiente.current;

      scrollRef.current?.scrollTo({

        y: posicion,

        animated: false,

      });

      posicionActual.current = posicion;

      posicionPendiente.current = null;

    });

    return () => {

      cancelAnimationFrame(frame);

    };

  }, [

    pestanaActiva,

    loading,

    error,

    organizacion,

  ]);


  // ====================================================
  // INICIAR OFRECIMIENTO DE DONACIÓN
  // ====================================================

  const manejarDonar = async () => {

    if (

      loading ||

      error ||

      loadingCategorias ||

      donacionEnCurso.current ||

      !organizacion ||

      organizacion.estado_verificacion !==
        'VERIFICADA' ||

      typeof onDonar !== 'function'

    ) {

      return;

    }


    donacionEnCurso.current = true;

    setIniciandoDonacion(true);


    try {

      await onDonar();

    }

    finally {

      donacionEnCurso.current = false;

      if (pantallaActiva.current) {

        setIniciandoDonacion(false);

      }

    }

  };


  // ====================================================
  // INFORMACIÓN DERIVADA
  // ====================================================

  const mostrarInformacion =

    pestanaActiva ===
      DONATION_TABS.INFORMACION;


  const mostrarContacto =

    pestanaActiva ===
      DONATION_TABS.CONTACTO;


  const descripcionInstitucional =

    typeof organizacion?.descripcion_institucional
      === 'string'

      ? organizacion.descripcion_institucional.trim()

      : '';


  const descripcionPublica =

    typeof organizacion?.descripcion_publica
      === 'string'

      ? organizacion.descripcion_publica.trim()

      : '';


  const descripcion =

    descripcionInstitucional ||

    descripcionPublica ||

    null;


  const procesandoDonacion =

    iniciandoDonacion ||

    loadingCategorias;


  const puedeDonar =

    !!organizacion &&

    !loading &&

    !error &&

    organizacion.estado_verificacion ===
      'VERIFICADA' &&

    typeof onDonar === 'function';


  // ====================================================
  // ENCABEZADO FIJO
  // ====================================================

  const renderEncabezado = () => (

    <View style={styles.fixedHeader}>

      <AppButton

        title="Volver a organizaciones"

        iconLeft="arrow-back-outline"

        variant="ghost"

        onPress={onVolver}

        disabled={procesandoDonacion}

        style={styles.backAction}

      />

    </View>

  );


  // ====================================================
  // ESTADO DE CARGA O ERROR
  // ====================================================

  if (loading || error || !organizacion) {

    return (

      <View style={styles.screen}>

        {renderEncabezado()}

        <ScrollView

          style={styles.scroll}

          contentContainerStyle={
            styles.scrollContent
          }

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

                  loadingLabel={
                    'Cargando información institucional'
                  }

                />

              ) : (

                <ErrorState

                  title={

                    error?.titulo ||

                    'No pudimos cargar la organización'

                  }

                  description={

                    error?.mensaje ||

                    'Volvé al listado de organizaciones e intentá nuevamente.'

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
  // RENDER PRINCIPAL
  // ====================================================

  return (

    <View style={styles.screen}>

      {/* ENCABEZADO FIJO */}

      {renderEncabezado()}


      {/* ===============================================
          CONTENIDO DESPLAZABLE
      =============================================== */}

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

      >

        {/* =============================================
            IDENTIDAD Y PRESENTACIÓN
        ============================================= */}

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


          {/* MENSAJE SOBRE EL PROCESO DE DONACIÓN */}

          <View style={styles.donationNotice}>

            <View style={styles.noticeIcon}>

              <AppIcon

                name="gift-outline"

                size={25}

                color={colors.primary}

              />

            </View>

            <View style={styles.noticeContent}>

              <AppText

                variant="bodyMedium"

                color={colors.primaryDark}

              >

                Ayudá a esta organización

              </AppText>

              <AppText

                variant="secondary"

                color={colors.textSecondary}

              >

                Ofrecé los bienes que querés donar.
                La organización evaluará tu
                ofrecimiento y, si lo acepta,
                coordinará la entrega.

              </AppText>

            </View>

          </View>

        </View>


        {/* =============================================
            PESTAÑAS ADHERENTES
        ============================================= */}

        <View

          style={styles.stickyTabs}

          onLayout={event => {

            setAlturaPestanas(
              event.nativeEvent.layout.height
            );

          }}

        >

          <OpportunityDetailTabs

            value={pestanaActiva}

            onChange={manejarCambioPestana}

            opciones={TAB_OPTIONS}

          />

        </View>


        {/* =============================================
            CONTENIDO DE LA PESTAÑA ACTIVA
        ============================================= */}

        <View

          style={[

            styles.tabContent,

            {

              minHeight: Math.max(

                0,

                alturaVisible -
                  alturaPestanas

              ),

            },

          ]}

        >

          <ScreenTransition

            transitionKey={pestanaActiva}

            duration={220}

            offset={8}

            direction="up"

          >

            {/* =========================================
                PESTAÑA INFORMACIÓN
            ========================================= */}

            {mostrarInformacion && (

              <>

                <OrganizationInformation

                  descripcion={descripcion}

                  style={styles.informationSection}

                />


                <OrganizationReputation

                  reputacion={
                    organizacion.reputacion
                  }

                  style={styles.informationSection}

                />


                <OrganizationActivityAreas

                  tiposActividad={
                    organizacion.tipos_actividad
                  }

                  style={styles.informationSection}

                />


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


            {/* =========================================
                PESTAÑA CONTACTO
            ========================================= */}

            {mostrarContacto && (

              <>

                <OrganizationLocation

                  organizacion={organizacion}

                  style={styles.informationSection}

                />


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


                <OrganizationSocialLinks

                  redesSociales={
                    organizacion.redes_sociales
                  }

                  onError={onErrorContacto}

                  style={styles.informationSection}

                />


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


      {/* ===============================================
          ACCIÓN PRINCIPAL FIJA
      =============================================== */}

      {puedeDonar && (

        <View style={styles.fixedFooter}>

          <View style={styles.footerContent}>

            <AppButton

              title="Donar a esta organización"

              iconLeft="gift-outline"

              variant="primary"

              fullWidth

              loading={procesandoDonacion}

              loadingTitle="Preparando donación..."

              disabled={procesandoDonacion}

              onPress={manejarDonar}

              accessibilityLabel={
                'Donar a esta organización'
              }

            />

          </View>

        </View>

      )}

    </View>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  screen: {

    flex: 1,

    width: '100%',

    backgroundColor: colors.background,

  },


  // ====================================================
  // ENCABEZADO FIJO
  // ====================================================

  fixedHeader: {

    width: '100%',

    maxWidth: 500,

    alignSelf: 'center',

    paddingHorizontal: spacing.md,

    paddingTop: spacing.xs,

    backgroundColor: colors.background,

    zIndex: 10,

  },

  backAction: {

    alignSelf: 'flex-start',

    marginBottom: spacing.xs,

  },


  // ====================================================
  // DESPLAZAMIENTO
  // ====================================================

  scroll: {

    flex: 1,

    width: '100%',

  },

  scrollContent: {

    flexGrow: 1,

    alignItems: 'center',

  },


  // ====================================================
  // IDENTIDAD INSTITUCIONAL
  // ====================================================

  identitySection: {

    width: '100%',

    maxWidth: 500,

    paddingHorizontal: spacing.md,

    paddingBottom: spacing.md,

  },


  // ====================================================
  // MENSAJE INFORMATIVO DE DONACIÓN
  // ====================================================

  donationNotice: {

    width: '100%',

    flexDirection: 'row',

    alignItems: 'flex-start',

    gap: spacing.sm,

    padding: spacing.md,

    marginTop: spacing.lg,

    backgroundColor: colors.primarySoft,

    borderRadius: radius.lg,

  },

  noticeIcon: {

    width: 42,

    height: 42,

    flexShrink: 0,

    alignItems: 'center',

    justifyContent: 'center',

    backgroundColor: colors.white,

    borderRadius: radius.md,

  },

  noticeContent: {

    flex: 1,

    minWidth: 0,

    gap: spacing.xxs,

  },


  // ====================================================
  // PESTAÑAS
  // ====================================================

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


  // ====================================================
  // ESTADOS INICIALES
  // ====================================================

  initialStateContent: {

    width: '100%',

    maxWidth: 500,

    paddingHorizontal: spacing.md,

    paddingBottom: spacing.xl,

  },


  // ====================================================
  // ACCIÓN INFERIOR FIJA
  // ====================================================

  fixedFooter: {

    width: '100%',

    backgroundColor: colors.surface,

    borderTopWidth: 1,

    borderTopColor: colors.divider,

    alignItems: 'center',

  },

  footerContent: {

    width: '100%',

    maxWidth: 500,

    paddingHorizontal: spacing.md,

    paddingVertical: spacing.sm,

  },

});