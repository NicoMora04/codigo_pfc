
import React from 'react';

import {
  View,
  ScrollView,
  StyleSheet,
} from 'react-native';

import SkeletonLoader, {
  SkeletonBlock,
} from '../components/feedback/SkeletonLoader';

import ErrorState
  from '../components/feedback/ErrorState';

import * as Location from 'expo-location';

import OpportunityEnrollmentBar
  from '../components/detail/OpportunityEnrollmentBar';

import DetailHeader from '../components/detail/DetailHeader';
import OpportunityDetailHero from '../components/detail/OpportunityDetailHero';
import OpportunitySchedule from '../components/detail/OpportunitySchedule';
import OpportunityDescription from '../components/detail/OpportunityDescription';
import OpportunityCapacity from '../components/detail/OpportunityCapacity';
import OpportunityLocation from '../components/detail/OpportunityLocation';
import OpportunityRoute from '../components/detail/OpportunityRoute';
import OpportunityDistanceCard from '../components/detail/OpportunityDistanceCard';
import OpportunityMapCard from '../components/map/OpportunityMapCard';
import OpportunityEnrollment from '../components/detail/OpportunityEnrollment';

import OpportunityQuickSummary
  from '../components/detail/OpportunityQuickSummary';
 
  import OpportunityDetailTabs, {
  DETAIL_TABS,
} from '../components/detail/OpportunityDetailTabs';

import {
  calcularDistanciaGeograficaKm,
  esUbicacionAproximada,
  tieneCoordenadasValidas,
} from '../components/map/mapLocationUtils';

import {
  obtenerRuta,
} from '../services/rutaService';

import {
  colors,
  dimensions,
  spacing,
  radius,
  animationDuration,
} from '../theme';

import {
  obtenerInformacionCupos,
} from '../utils/capacityUtils';

import {

  obtenerEstadoVisualInscripcion,

} from '../utils/enrollmentUtils';

import AnimatedEntrance
  from '../components/motion/AnimatedEntrance';

const ARRAY_VACIO = Object.freeze([]);


// ======================================================
// DETALLE DE OPORTUNIDAD
// ======================================================

export default function DetalleOportunidadScreen({

  oportunidad,

  loading,

  loadingInscripcion = false,
  enviandoInscripcion = loadingInscripcion,

  errorDetalle = null,

  onReintentar,

  onVolver,

  onInscribirse,

  onMisInscripciones,

  estadoUbicacion,

  estadoInscripcion,

}) {

  // ====================================================
  // ESTADOS Y BLOQUEOS DE RUTEO
  // ====================================================

  const [ruta, setRuta] = React.useState(null);

  const [calculandoRuta, setCalculandoRuta] =
    React.useState(false);

  const [errorRuta, setErrorRuta] =
    React.useState('');

  const [perfilRuta, setPerfilRuta] =
    React.useState('driving-car');

  const [ubicacionRuta, setUbicacionRuta] =
    React.useState(null);

  const calculoRutaEnCurso =
    React.useRef(false);

  const ultimaRutaCalculada =
    React.useRef(null);

  const versionContextoRuta =
  React.useRef(0);  

  // ======================================================
// NAVEGACIÓN INTERNA DEL DETALLE
// ======================================================

const [pestanaActiva, setPestanaActiva] =
  React.useState(
    DETAIL_TABS.INFORMACION
  );

  const scrollDetalleRef =
  React.useRef(null);

  React.useEffect(() => {

  scrollDetalleRef.current?.scrollTo({

    y: 0,

    animated: false,

  });

}, [

  pestanaActiva,

  oportunidad?.id_oportunidad,

]);

  // ====================================================
  // UBICACIÓN DE REFERENCIA
  // ====================================================

  const modoUbicacion =
    estadoUbicacion?.modoUbicacion ?? null;

  let ubicacionUsuario = null;

  if (
    modoUbicacion === 'GPS' &&
    estadoUbicacion?.ubicacionActual
  ) {

    ubicacionUsuario =
      estadoUbicacion.ubicacionActual;

  }

  if (
    modoUbicacion === 'MANUAL' &&
    estadoUbicacion?.ubicacionManualSeleccionada
  ) {

    ubicacionUsuario =
      estadoUbicacion.ubicacionManualSeleccionada;

  }

  const ubicacionVisual =
    ubicacionRuta || ubicacionUsuario;

  const tipoUbicacionVisual =
    ubicacionRuta ? 'GPS' : modoUbicacion;


  // ====================================================
  // REFERENCIAS ESTABLES PARA EL MAPA
  // ====================================================

  const oportunidadesMapa = React.useMemo(

    () => tieneCoordenadasValidas(oportunidad)

      ? [oportunidad]

      : ARRAY_VACIO,

    [oportunidad]

  );

  const rutaCoordenadasMapa =
    ruta?.coordenadas || ARRAY_VACIO;


  // ====================================================
  // INVALIDAR RUTA SI CAMBIA LA UBICACIÓN
  // ====================================================

React.useEffect(() => {

  versionContextoRuta.current += 1;

  setRuta(null);

  setErrorRuta('');

  setUbicacionRuta(null);

  ultimaRutaCalculada.current = null;

  return () => {

    versionContextoRuta.current += 1;

  };

}, [

  oportunidad?.id_oportunidad,

  oportunidad?.latitud,

  oportunidad?.longitud,

  modoUbicacion,

  ubicacionUsuario?.latitud,

  ubicacionUsuario?.longitud,

]);

React.useEffect(() => {

  setPestanaActiva(
    DETAIL_TABS.INFORMACION
  );

}, [

  oportunidad?.id_oportunidad,

]);

// ====================================================
// ESTADO DE CARGA
// ====================================================

if (loading) {

  return (

    <View style={styles.container}>

      {/* ENCABEZADO FIJO */}

      <View style={styles.fixedHeader}>

        <DetailHeader

          title="Detalle de oportunidad"

          subtitle="Cargando información..."

          onBack={onVolver}

          backLabel="Volver a la pantalla anterior"

          style={styles.detailHeader}

        />

      </View>


      {/* CONTENIDO TEMPORAL */}

      <ScrollView

        style={styles.scrollArea}

        contentContainerStyle={
          styles.scrollContent
        }

        showsVerticalScrollIndicator={false}

      >

        <SkeletonLoader

          variant="detail"

          loadingLabel="Cargando detalle de oportunidad"

          style={styles.tabContent}

        />

      </ScrollView>


      {/* BARRA INFERIOR TEMPORAL */}

      <View

        style={styles.skeletonFooter}

        importantForAccessibility="no-hide-descendants"

      >

        <SkeletonBlock

          height={dimensions.buttonHeightLarge}

          borderRadius={radius.md}

        />

      </View>

    </View>

  );

}


// ====================================================
// ERROR O AUSENCIA DE INFORMACIÓN
// ====================================================

if (errorDetalle || !oportunidad) {

  const puedeReintentar =

    errorDetalle?.reintentable !== false &&

    typeof onReintentar === 'function';


  return (

    <View style={styles.container}>

      {/* ENCABEZADO FIJO */}

      <View style={styles.fixedHeader}>

        <DetailHeader

          title="Detalle de oportunidad"

          subtitle="Información no disponible"

          onBack={onVolver}

          backLabel="Volver a la pantalla anterior"

          style={styles.detailHeader}

        />

      </View>


      {/* INFORMACIÓN DEL ERROR */}

      <ScrollView

        style={styles.scrollArea}

        contentContainerStyle={
          styles.errorContainer
        }

        showsVerticalScrollIndicator={false}

      >

        <ErrorState

          title={

            errorDetalle?.titulo ||

            'No pudimos cargar la oportunidad'

          }

          description={

            errorDetalle?.mensaje ||

            'No se pudo obtener la información solicitada.'

          }

          onRetry={

            puedeReintentar

              ? onReintentar

              : undefined

          }

          style={styles.errorCard}

        />

      </ScrollView>

    </View>

  );

}
 
  // ====================================================
  // DISTANCIA GEOGRÁFICA DE REFERENCIA
  // ====================================================

  const distanciaKm =
    calcularDistanciaGeograficaKm(
      ubicacionVisual,
      oportunidad
    );

  const esAproximada =

    oportunidad.tipo_ubicacion === 'RADIO' ||

    esUbicacionAproximada(oportunidad);

  const tieneUbicacionOportunidad =
    tieneCoordenadasValidas(oportunidad);

  
    // ======================================================
// INFORMACIÓN DE DISPONIBILIDAD
// ======================================================

const informacionCupos =
  obtenerInformacionCupos({

    cupoTotal:
      oportunidad.cupo_total,

    cuposOcupados:
      oportunidad.cupos_ocupados,

    cuposDisponibles:
      oportunidad.cupos_disponibles,

  });

// ======================================================
// ESTADO VISUAL EFECTIVO DE PARTICIPACIÓN
// MEJORAS UI/UX - ACTIVIDAD 1.12
// ======================================================

const estadoInscripcionNormalizado =

  typeof estadoInscripcion === 'string'

    ? estadoInscripcion.trim().toUpperCase()

    : null;


const estadoOportunidadNormalizado =

  typeof oportunidad.estado === 'string'

    ? oportunidad.estado.trim().toUpperCase()

    : null;


const tieneInscripcion =

  Boolean(estadoInscripcionNormalizado);


const estadoVisualParticipacion =

  obtenerEstadoVisualInscripcion({

    estado: estadoInscripcionNormalizado,

    oportunidad_estado:
      estadoOportunidadNormalizado,

  });  

  // ====================================================
  // CAMBIAR MEDIO DE TRANSPORTE
  // ====================================================

  const cambiarPerfilRuta = (nuevoPerfil) => {

    if (calculoRutaEnCurso.current) {

      return;

    }

    if (nuevoPerfil === perfilRuta) {

      return;

    }

    setPerfilRuta(nuevoPerfil);

    setRuta(null);

    setErrorRuta('');

    ultimaRutaCalculada.current = null;

  };


  // ====================================================
  // CALCULAR RUTA
  // ====================================================

  const calcularRuta = async () => {

    if (!tieneCoordenadasValidas(oportunidad)) {

  setErrorRuta(
    'La oportunidad no posee una ubicación válida para calcular la ruta.'
  );

  return;

}


    // Evitar solicitudes simultáneas.

    if (calculoRutaEnCurso.current) {

    

      return;

    }

    const versionSolicitud =
  versionContextoRuta.current;


    try {

      calculoRutaEnCurso.current = true;

      setCalculandoRuta(true);

      setErrorRuta('');


      // ================================================
      // OBTENER ORIGEN DE LA RUTA
      // ================================================

      let origenRuta =

  tieneCoordenadasValidas(ubicacionRuta)

    ? ubicacionRuta

    : null;


      /*
        Si anteriormente se obtuvo la ubicación GPS
        mediante los filtros, puede reutilizarse.

        La ubicación manual no se utiliza como origen
        automático, porque el recorrido representa
        la ruta desde la ubicación actual del usuario.
      */

        if (

      !origenRuta &&

      modoUbicacion === 'GPS' &&

      tieneCoordenadasValidas(
        estadoUbicacion?.ubicacionActual
      )

    ) {
        origenRuta =
          estadoUbicacion.ubicacionActual;

      }


      // ================================================
      // SOLICITAR UBICACIÓN SI NO EXISTE
      // ================================================

      if (!origenRuta) {

        const { status } =
          await Location.requestForegroundPermissionsAsync();

        if (
  versionSolicitud !== versionContextoRuta.current
) {

  return;

}
        
          if (status !== 'granted') {

          setErrorRuta(
            'Para calcular la ruta es necesario permitir el acceso a tu ubicación.'
          );

          return;

        }


        const posicion =
          await Location.getCurrentPositionAsync({

            accuracy: Location.Accuracy.Balanced,

          });


        origenRuta = {

          latitud: posicion.coords.latitude,

          longitud: posicion.coords.longitude,

        };

      }

// ======================================================
// VALIDAR VIGENCIA DE LA SOLICITUD
// ======================================================

if (
  versionSolicitud !== versionContextoRuta.current
) {

  return;

}


// ======================================================
// VALIDAR ORIGEN DEL RECORRIDO
// ======================================================

if (!tieneCoordenadasValidas(origenRuta)) {

  setErrorRuta(
    'No pudimos obtener una ubicación válida para calcular el recorrido.'
  );

  return;

}
      // ================================================
      // IDENTIFICAR LA RUTA
      // ================================================

      const claveRuta = [

        Number(origenRuta.latitud),

        Number(origenRuta.longitud),

        Number(oportunidad.latitud),

        Number(oportunidad.longitud),

        perfilRuta,

      ].join('|');


      // ================================================
      // EVITAR RECALCULAR UNA RUTA IDÉNTICA
      // ================================================

      if (

        ruta &&

        ultimaRutaCalculada.current === claveRuta

      ) {

       

        return;

      }


      setRuta(null);



      // ================================================
      // CONSULTAR SERVICIO DE RUTEO
      // ================================================

      const resultado = await obtenerRuta(

        origenRuta,

        {

          latitud: oportunidad.latitud,

          longitud: oportunidad.longitud,

        },

        perfilRuta

      );

      if (
          versionSolicitud !== versionContextoRuta.current
        ) {

          return;

}


      // ================================================
      // ACTUALIZAR RESULTADO
      // ================================================

      setUbicacionRuta(origenRuta);

      setRuta(resultado);

      ultimaRutaCalculada.current = claveRuta;

    }

    catch (error) {

        if (
    versionSolicitud !== versionContextoRuta.current
  ) {

    return;

  }

      setErrorRuta(

        error?.message ||

        'No se pudo calcular la ruta.'

      );

    }

    finally {

      calculoRutaEnCurso.current = false;

      setCalculandoRuta(false);

    }

  };


  // ====================================================
  // RENDER
  // ====================================================

  return (

  <View style={styles.container}>

    {/* ================================================= */}
    {/* ENCABEZADO Y NAVEGACIÓN FIJOS */}
    {/* ================================================= */}

    <View style={styles.fixedHeader}>

      <DetailHeader

        title="Detalle de oportunidad"

        subtitle={
          oportunidad.titulo ||
          'Voluntariado'
        }

        subtitleNumberOfLines={1}

        onBack={onVolver}

        backLabel="Volver a la pantalla anterior"

        style={styles.detailHeader}

      />


      <OpportunityDetailTabs

        value={pestanaActiva}

        onChange={setPestanaActiva}

      />

    </View>


    {/* ================================================= */}
    {/* CONTENIDO DESPLAZABLE */}
    {/* ================================================= */}

    <ScrollView

      ref={scrollDetalleRef}

      style={styles.scrollArea}

      contentContainerStyle={styles.scrollContent}

      nestedScrollEnabled={true}

      showsVerticalScrollIndicator={false}

    >

      {/* =============================================== */}
      {/* PESTAÑA INFORMACIÓN */}
      {/* =============================================== */}

      {pestanaActiva === DETAIL_TABS.INFORMACION && (

        <AnimatedEntrance

            style={styles.tabContent}

            duration={animationDuration.tab}

            offset={0}

          >

          <OpportunityDetailHero

            oportunidad={oportunidad}

          />


          <OpportunityQuickSummary

            oportunidad={oportunidad}

            informacionCupos={informacionCupos}

          />


          <OpportunityDescription

            descripcion={oportunidad.descripcion}

            requisitos={oportunidad.requisitos}

          />


          <OpportunitySchedule

            fechaInicio={oportunidad.fecha_inicio}

            fechaFin={oportunidad.fecha_fin}

          />

        </AnimatedEntrance>

      )}


      {/* =============================================== */}
      {/* PESTAÑA UBICACIÓN */}
      {/* =============================================== */}

      {pestanaActiva === DETAIL_TABS.UBICACION && (

        <AnimatedEntrance

          style={styles.tabContent}

          duration={animationDuration.tab}

          offset={0}

        >

          <OpportunityLocation

            oportunidad={oportunidad}

          />


          {!ruta &&

            Number.isFinite(distanciaKm) &&

            distanciaKm >= 0 && (

              <OpportunityDistanceCard

                distanciaKm={distanciaKm}

                tipoUbicacion={tipoUbicacionVisual}

                esAproximada={esAproximada}

              />

          )}


          {tieneUbicacionOportunidad && (

            <OpportunityMapCard

              oportunidades={oportunidadesMapa}

              variante="detail"

              ubicacionUsuario={ubicacionVisual}

              tipoUbicacionUsuario={
                tipoUbicacionVisual
              }

              rutaCoordenadas={
                rutaCoordenadasMapa
              }

              zoom={15}

              mostrarEncabezado={true}

            />

          )}


          {tieneUbicacionOportunidad && (

            <OpportunityRoute

              perfilRuta={perfilRuta}

              onCambiarPerfil={cambiarPerfilRuta}

              onCalcularRuta={calcularRuta}

              calculandoRuta={calculandoRuta}

              errorRuta={errorRuta}

              ruta={ruta}

              esAproximada={esAproximada}

            />

          )}

        </AnimatedEntrance>

      )}


      {/* =============================================== */}
      {/* PESTAÑA PARTICIPACIÓN */}
      {/* =============================================== */}

      {pestanaActiva === DETAIL_TABS.PARTICIPACION && (

          <AnimatedEntrance

              style={styles.tabContent}

              duration={animationDuration.tab}

              offset={0}

            >

          <OpportunityCapacity

            cupoTotal={
              oportunidad.cupo_total
            }

            cuposOcupados={
              oportunidad.cupos_ocupados
            }

            cuposDisponibles={
              oportunidad.cupos_disponibles
            }

          />


          <OpportunityEnrollment

          estadoInscripcion={
            estadoVisualParticipacion
          }

          tieneInscripcion={tieneInscripcion}

          cuposDisponibles={
            informacionCupos.disponibilidadConfirmada
          }

          mostrarAccion={false}

        />

         </AnimatedEntrance>

      )}

    </ScrollView>


    {/* ================================================= */}
    {/* BARRA INFERIOR PERMANENTE */}
    {/* ================================================= */}

    <OpportunityEnrollmentBar

      estadoInscripcion={
        estadoVisualParticipacion
      }

      tieneInscripcion={tieneInscripcion}

      cuposDisponibles={
        informacionCupos.disponibilidadConfirmada
      }

      loading={enviandoInscripcion}

bloqueada={loadingInscripcion}

      onInscribirse={

        typeof onInscribirse === 'function'

          ? () => onInscribirse(
              oportunidad.id_oportunidad
            )

          : undefined

      }

      onMisInscripciones={onMisInscripciones}

    />

  </View>

);

}
// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  // ====================================================
  // CONTENEDOR PRINCIPAL
  // ====================================================

  container: {

    flex: 1,

    width: '100%',

    backgroundColor: colors.background,

  },


  // ====================================================
  // ENCABEZADO PERMANENTE
  // ====================================================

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

    paddingVertical: spacing.xs,

    borderBottomWidth: 0,

  },


  // ====================================================
  // CONTENIDO DESPLAZABLE
  // ====================================================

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


  tabContent: {

    width: '100%',

    maxWidth: dimensions.contentMaxWidth,

    alignSelf: 'center',

    minWidth: 0,

    gap: spacing.md,

  },


  // ====================================================
// ESTADO DE CARGA
// ====================================================

skeletonFooter: {

  width: '100%',

  maxWidth: dimensions.contentMaxWidth,

  alignSelf: 'center',

  flexShrink: 0,

  borderTopWidth: 1,

  borderTopColor: colors.border,

  backgroundColor: colors.surface,

  paddingHorizontal: dimensions.screenPadding,

  paddingVertical: spacing.xs,

},


// ====================================================
// ESTADO DE ERROR
// ====================================================

errorContainer: {

  flexGrow: 1,

  justifyContent: 'center',

  paddingHorizontal: dimensions.screenPadding,

  paddingVertical: spacing.lg,

},

errorCard: {

  width: '100%',

  maxWidth: dimensions.contentMaxWidth,

  alignSelf: 'center',

},

});