
import React from 'react';

import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';

import * as Location from 'expo-location';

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
} from '../theme';


const ARRAY_VACIO = Object.freeze([]);


// ======================================================
// DETALLE DE OPORTUNIDAD
// ======================================================

export default function DetalleOportunidadScreen({

  oportunidad,
  loading,
  onVolver,
  onInscribirse,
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

    setRuta(null);

    setErrorRuta('');

    ultimaRutaCalculada.current = null;

  }, [

    modoUbicacion,

    ubicacionUsuario?.latitud,

    ubicacionUsuario?.longitud,

  ]);


  // ====================================================
  // ESTADO DE CARGA
  // ====================================================

  if (loading) {

    return (

      <View style={styles.container}>

        <DetailHeader
          title="Detalle de oportunidad"
          subtitle="Voluntariado"
          onBack={onVolver}
        />

        <ActivityIndicator
          size="large"
          color={colors.primary}
        />

      </View>

    );

  }


  // ====================================================
  // AUSENCIA DE INFORMACIÓN
  // ====================================================

  if (!oportunidad) {

    return (

      <View style={styles.container}>

        <DetailHeader
          title="Detalle de oportunidad"
          subtitle="Voluntariado"
          onBack={onVolver}
        />

        <Text style={styles.emptyTitle}>

          No se pudo cargar la oportunidad

        </Text>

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

    if (

      oportunidad?.latitud == null ||

      oportunidad?.longitud == null

    ) {

      setErrorRuta(
        'La oportunidad no posee una ubicación válida para calcular la ruta.'
      );

      return;

    }


    // Evitar solicitudes simultáneas.

    if (calculoRutaEnCurso.current) {

      console.log(
        'CALCULO IGNORADO: YA HAY UNO EN CURSO'
      );

      return;

    }


    try {

      calculoRutaEnCurso.current = true;

      setCalculandoRuta(true);

      setErrorRuta('');


      // ================================================
      // OBTENER ORIGEN DE LA RUTA
      // ================================================

      let origenRuta = ubicacionRuta;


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

        estadoUbicacion?.ubicacionActual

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

        console.log(
          'CALCULO IGNORADO: LA RUTA YA FUE CALCULADA'
        );

        return;

      }


      setRuta(null);

      console.log('INICIANDO CALCULO DE RUTA');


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


      // ================================================
      // ACTUALIZAR RESULTADO
      // ================================================

      setUbicacionRuta(origenRuta);

      setRuta(resultado);

      ultimaRutaCalculada.current = claveRuta;

    }

    catch (error) {

      console.log(
        'ERROR CALCULANDO RUTA:',
        error
      );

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


      {/* ENCABEZADO */}

      <DetailHeader

        title="Detalle de oportunidad"

        subtitle="Voluntariado"

        onBack={onVolver}

        backLabel="Volver a la pantalla anterior"

      />


      <View style={styles.card}>


        {/* PRESENTACIÓN DE LA OPORTUNIDAD */}

        <OpportunityDetailHero

          oportunidad={oportunidad}

        />


        {/* FECHAS Y HORARIOS */}

        <OpportunitySchedule

          fechaInicio={oportunidad.fecha_inicio}

          fechaFin={oportunidad.fecha_fin}

          style={styles.scheduleSection}

        />


        {/* DESCRIPCIÓN Y REQUISITOS */}

        <OpportunityDescription

          descripcion={oportunidad.descripcion}

          requisitos={oportunidad.requisitos}

          style={styles.descriptionSection}

        />


        {/* CUPOS Y BARRA DE OCUPACIÓN */}

        <OpportunityCapacity

          cupoTotal={oportunidad.cupo_total}

          cuposOcupados={oportunidad.cupos_ocupados}

          cuposDisponibles={
            oportunidad.cupos_disponibles
          }

          style={styles.capacitySection}

        />


        {/* UBICACIÓN */}

        <OpportunityLocation

          oportunidad={oportunidad}

          style={styles.locationSection}

        />


        {/* CÁLCULO DE RUTA */}

        {tieneUbicacionOportunidad && (

          <OpportunityRoute

            perfilRuta={perfilRuta}

            onCambiarPerfil={cambiarPerfilRuta}

            onCalcularRuta={calcularRuta}

            calculandoRuta={calculandoRuta}

            errorRuta={errorRuta}

            ruta={ruta}

            esAproximada={
              Number(oportunidad.radio_km) > 0
            }

            style={styles.routeSection}

          />

        )}


        {/* DISTANCIA GEOGRÁFICA ALTERNATIVA */}

        {!calculandoRuta &&

          !ruta &&

          !!errorRuta &&

          Number.isFinite(distanciaKm) &&

          distanciaKm >= 0 && (

            <OpportunityDistanceCard

              distanciaKm={distanciaKm}

              tipoUbicacion={tipoUbicacionVisual}

              esAproximada={esAproximada}

              style={styles.distanceSection}

            />

        )}


        {/* MAPA INTERACTIVO */}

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

            style={styles.mapSection}

          />

        )}


        {/* INSCRIPCIÓN DEL VOLUNTARIO */}

        <OpportunityEnrollment

          estadoInscripcion={estadoInscripcion}

          cuposDisponibles={
            oportunidad.cupos_disponibles
          }

          onInscribirse={() =>

            onInscribirse(
              oportunidad.id_oportunidad
            )

          }

          style={styles.enrollmentSection}

        />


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

    alignSelf: 'center',

  },


  card: {

    width: '100%',

    paddingBottom: spacing.lg,

  },


  emptyTitle: {

    fontSize: 16,

    fontWeight: 'bold',

    color: colors.primaryDark,

    marginBottom: 14,

  },


  scheduleSection: {

    marginTop: spacing.lg,

    marginBottom: spacing.xs,

  },


  descriptionSection: {

    marginTop: spacing.lg,

    marginBottom: spacing.xs,

  },


  capacitySection: {

    marginTop: spacing.sm,

    marginBottom: spacing.xs,

  },


  locationSection: {

    marginTop: spacing.lg,

    marginBottom: spacing.xs,

  },


  routeSection: {

    marginTop: spacing.md,

    marginBottom: spacing.xs,

  },


  distanceSection: {

    marginTop: spacing.sm,

  },


  mapSection: {

    marginTop: spacing.sm,

    marginBottom: spacing.xs,

  },


  enrollmentSection: {

    marginTop: spacing.lg,

    marginBottom: spacing.md,

  },

});
