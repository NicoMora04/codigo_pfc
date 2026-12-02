import React from 'react';

import OpportunityMapCard
  from '../components/map/OpportunityMapCard';

import DetailHeader
  from '../components/detail/DetailHeader';

import OpportunityDetailHero
  from '../components/detail/OpportunityDetailHero';

import OpportunityDescription
  from '../components/detail/OpportunityDescription'; 
  
import OpportunityDistanceCard
  from '../components/detail/OpportunityDistanceCard';

import {

  calcularDistanciaGeograficaKm,

  esUbicacionAproximada,
  tieneCoordenadasValidas,

} from '../components/map/mapLocationUtils';  

import {
  dimensions,
  spacing,
} from '../theme';

import * as Location
  from 'expo-location';

import {
  obtenerRuta
} from '../services/rutaService';

import OpportunityLocation
  from '../components/detail/OpportunityLocation';

import OpportunitySchedule
  from '../components/detail/OpportunitySchedule';

import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';

const ARRAY_VACIO = Object.freeze([]);

export default function DetalleOportunidadScreen({
  oportunidad,
  loading,
  onVolver,
  onInscribirse,
  estadoUbicacion,
  estadoInscripcion,

}) {

  // =====================================================
  // ESTADOS DE RUTEO
  // =====================================================

  const [
    ruta,
    setRuta
  ] =
    React.useState(
      null
    );


  const [
    calculandoRuta,
    setCalculandoRuta
  ] =
    React.useState(
      false
    );


  const [
    errorRuta,
    setErrorRuta
  ] =
    React.useState(
      ''
    );


  const [
    perfilRuta,
    setPerfilRuta
  ] =
    React.useState(
      'driving-car'
    );

  const [
  ubicacionRuta,
  setUbicacionRuta
] =
  React.useState(
    null
  );  

  // =====================================================
  // BLOQUEOS DE RUTEO
  // =====================================================

  const calculoRutaEnCurso =
    React.useRef(
      false
    );


  const ultimaRutaCalculada =
    React.useRef(
      null
    );

  
  // =====================================================
  // UBICACIÓN DE REFERENCIA
  // =====================================================

  const modoUbicacion =
    estadoUbicacion
      ?.modoUbicacion ??
    null;


  let ubicacionUsuario =
    null;


  if (
    modoUbicacion ===
      'GPS' &&
    estadoUbicacion
      ?.ubicacionActual
  ) {

    ubicacionUsuario =
      estadoUbicacion
        .ubicacionActual;

  }


  if (
    modoUbicacion ===
      'MANUAL' &&
    estadoUbicacion
      ?.ubicacionManualSeleccionada
  ) {

    ubicacionUsuario =
      estadoUbicacion
        .ubicacionManualSeleccionada;

  }

const ubicacionVisual =
  ubicacionRuta ||
  ubicacionUsuario;


const tipoUbicacionVisual =
  ubicacionRuta
    ? 'GPS'
    : modoUbicacion;

  // ======================================================
// DATOS ESTABLES PARA EL MAPA
// ======================================================

const oportunidadesMapa = React.useMemo(

  () => tieneCoordenadasValidas(oportunidad)

    ? [oportunidad]

    : ARRAY_VACIO,

  [oportunidad]

);


const rutaCoordenadasMapa =

  ruta?.coordenadas || ARRAY_VACIO;

  // =====================================================
  // INVALIDAR RUTA SI CAMBIA LA UBICACIÓN
  // =====================================================

  React.useEffect(() => {

    setRuta(
      null
    );

    setErrorRuta(
      ''
    );


    ultimaRutaCalculada.current =
      null;

  }, [

    modoUbicacion,

    ubicacionUsuario
      ?.latitud,

    ubicacionUsuario
      ?.longitud,

  ]);


  // ======================================================
// CARGANDO
// ======================================================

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

        color="#1F6F5C"

      />

    </View>

  );

}


 // ======================================================
// SIN OPORTUNIDAD
// ======================================================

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


 

 // ======================================================
// DISTANCIA GEOGRÁFICA
// ======================================================

const distanciaKm =

  calcularDistanciaGeograficaKm(

    ubicacionVisual,

    oportunidad

  );


const esAproximada =

  oportunidad.tipo_ubicacion === 'RADIO' ||

  esUbicacionAproximada(oportunidad);

const tieneUbicacionOportunidad =

  tieneCoordenadasValidas(oportunidad);`
  `
  // =====================================================
  // CAMBIAR PERFIL
  // =====================================================

  const cambiarPerfilRuta = (
    nuevoPerfil
  ) => {

    if (
      calculoRutaEnCurso
        .current
    ) {

      return;

    }


    if (
      nuevoPerfil ===
      perfilRuta
    ) {

      return;

    }


    setPerfilRuta(
      nuevoPerfil
    );


    setRuta(
      null
    );


    setErrorRuta(
      ''
    );


    ultimaRutaCalculada.current =
      null;

  };


  // =====================================================
  // NOMBRE PERFIL
  // =====================================================

  const obtenerNombrePerfil =
    () => {

      if (
        perfilRuta ===
        'foot-walking'
      ) {

        return 'Caminando';

      }


      if (
        perfilRuta ===
        'cycling-regular'
      ) {

        return 'Bicicleta';

      }


      return 'Auto';

    };


 // =====================================================
// CALCULAR RUTA
// =====================================================

const calcularRuta =
  async () => {

    if (
      oportunidad?.latitud ==
        null ||
      oportunidad?.longitud ==
        null
    ) {

      setErrorRuta(
        'La oportunidad no posee una ubicación válida para calcular la ruta.'
      );

      return;

    }


    if (
      calculoRutaEnCurso
        .current
    ) {

      console.log(
        'CALCULO IGNORADO: YA HAY UNO EN CURSO'
      );

      return;

    }


    try {

      calculoRutaEnCurso.current =
        true;


      setCalculandoRuta(
        true
      );


      setErrorRuta(
        ''
      );


      // ===============================================
      // OBTENER ORIGEN DE LA RUTA
      // ===============================================

      let origenRuta =
        ubicacionRuta;


      /*
        Si anteriormente ya se obtuvo la ubicación
        GPS mediante los filtros, puede reutilizarse.

        Una ubicación MANUAL no se utiliza como origen
        automático de la ruta, ya que la ruta representa
        el recorrido desde la ubicación actual del usuario.
      */

      if (
        !origenRuta &&
        modoUbicacion ===
          'GPS' &&
        estadoUbicacion
          ?.ubicacionActual
      ) {

        origenRuta =
          estadoUbicacion
            .ubicacionActual;

      }


      // ===============================================
      // PEDIR UBICACIÓN SI TODAVÍA NO EXISTE
      // ===============================================

      if (
        !origenRuta
      ) {

        const {
          status
        } =
          await Location
            .requestForegroundPermissionsAsync();


        if (
          status !==
            'granted'
        ) {

          setErrorRuta(
            'Para calcular la ruta es necesario permitir el acceso a tu ubicación.'
          );

          return;

        }


        const posicion =
          await Location
            .getCurrentPositionAsync({
              accuracy:
                Location.Accuracy.Balanced,
            });


        origenRuta = {

          latitud:
            posicion.coords
              .latitude,

          longitud:
            posicion.coords
              .longitude,

        };
      }

      

      // ===============================================
      // CLAVE DE LA RUTA
      // ===============================================

      const claveRuta = [

        Number(
          origenRuta.latitud
        ),

        Number(
          origenRuta.longitud
        ),

        Number(
          oportunidad
            .latitud
        ),

        Number(
          oportunidad
            .longitud
        ),

        perfilRuta,

      ].join('|');


      // ===============================================
      // EVITAR RECALCULAR LA MISMA RUTA
      // ===============================================

      if (
        ruta &&
        ultimaRutaCalculada
          .current ===
          claveRuta
      ) {

        console.log(
          'CALCULO IGNORADO: LA RUTA YA FUE CALCULADA'
        );

        return;

      }


      setRuta(
        null
      );


      console.log(
        'INICIANDO CALCULO DE RUTA'
      );


      // ===============================================
      // CALCULAR RUTA
      // ===============================================

      const resultado =
        await obtenerRuta(

          origenRuta,

          {

            latitud:
              oportunidad
                .latitud,

            longitud:
              oportunidad
                .longitud,

          },

          perfilRuta

        );


      setUbicacionRuta(
        origenRuta
      );

      setRuta(
        resultado
      );

      ultimaRutaCalculada.current =
        claveRuta;

    }
    catch (
      error
    ) {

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

      calculoRutaEnCurso.current =
        false;


      setCalculandoRuta(
        false
      );

    }

  };

  // =====================================================
  // RENDER
  // =====================================================

  return (

    <View style={styles.container}>


     <DetailHeader

  title="Detalle de oportunidad"

  subtitle="Voluntariado"

  onBack={onVolver}

  backLabel="Volver a la pantalla anterior"

/>


      <View style={styles.card}>

        <OpportunityDetailHero
          oportunidad={oportunidad}
        />

        <OpportunitySchedule

          fechaInicio={
            oportunidad.fecha_inicio
          }

          fechaFin={
            oportunidad.fecha_fin
          }

          style={styles.scheduleSection}

        />

        <OpportunityDescription

          descripcion={
            oportunidad.descripcion
          }

          requisitos={
            oportunidad.requisitos
          }

          style={styles.descriptionSection}

        />

        <Text style={styles.sectionTitle}>
          Cupos
        </Text>

        <Text style={styles.text}>
          Ocupados:{' '}
          {oportunidad.cupos_ocupados ?? 0}
          {' / '}
          {oportunidad.cupo_total}
        </Text>

        <Text style={styles.text}>
          Disponibles:{' '}
          {oportunidad.cupos_disponibles ??
            oportunidad.cupo_total}
        </Text>

       <OpportunityLocation

          oportunidad={oportunidad}

          style={styles.locationSection}

        />

        <OpportunityDistanceCard

        distanciaKm={distanciaKm}

        tipoUbicacion={tipoUbicacionVisual}

        esAproximada={esAproximada}

        style={styles.distanceSection}

      />

      {/* ================================================= */}
{/* MAPA DE LA OPORTUNIDAD */}
{/* ================================================= */}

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

        {estadoInscripcion ? (

            <View style={styles.enrollmentStatusCard}>

              <Text style={styles.enrollmentStatusTitle}>
                Estado de mi inscripción
              </Text>

              <Text style={styles.enrollmentStatusValue}>
                {estadoInscripcion}
              </Text>

              <Text style={styles.enrollmentStatusDescription}>
                {estadoInscripcion === 'PENDIENTE'
                  ? 'Tu solicitud está esperando la respuesta de la organización.'
                  : estadoInscripcion === 'ACEPTADA'
                    ? 'Tu inscripción fue aceptada por la organización.'
                    : estadoInscripcion === 'RECHAZADA'
                      ? 'Tu solicitud de inscripción no fue aceptada.'
                      : estadoInscripcion === 'CANCELADA'
                        ? 'Esta inscripción fue cancelada.'
                        : estadoInscripcion === 'COMPLETADA'
                          ? 'Completaste esta actividad.'
                          : estadoInscripcion === 'AUSENTE'
                            ? 'La inscripción fue registrada como ausente.'
                            : 'Consultá el estado actual de tu inscripción.'}
              </Text>

            </View>

          ) : (

             oportunidad.cupos_disponibles === 0 ? (

              <View style={styles.noCapacityButton}>
                <Text style={styles.noCapacityButtonText}>
                  Sin cupos disponibles
                </Text>
              </View>

            ) : (

              <TouchableOpacity
                style={styles.inscriptionButton}
                onPress={() =>
                  onInscribirse(
                    oportunidad.id_oportunidad
                  )
                }
                activeOpacity={0.8}
              >
                <Text style={styles.inscriptionButtonText}>
                  Inscribirme
                </Text>
              </TouchableOpacity>

            )

          )}

        {/* ================================================= */}
        {/* RUTA */}
        {/* ================================================= */}

        {tieneUbicacionOportunidad && (

          <View style={styles.routeCard}>

            <Text style={styles.routeTitle}>
              Ruta hasta la oportunidad
            </Text>


            <Text style={styles.routeDescription}>
              Elegí cómo querés llegar. Si es necesario, la aplicación solicitará tu ubicación actual para calcular la ruta y el tiempo estimado.
            </Text>


            <View style={styles.routeModes}>


              <TouchableOpacity
                style={[

                  styles.routeModeButton,

                  perfilRuta ===
                    'driving-car' &&
                    styles.routeModeButtonActive,

                  calculandoRuta &&
                    styles.routeModeButtonDisabled,

                ]}
                onPress={() =>
                  cambiarPerfilRuta(
                    'driving-car'
                  )
                }
                disabled={
                  calculandoRuta
                }
              >

                <Text
                  style={[
                    styles.routeModeText,

                    perfilRuta ===
                      'driving-car' &&
                      styles.routeModeTextActive
                  ]}
                >
                  🚗 Auto
                </Text>

              </TouchableOpacity>


              <TouchableOpacity
                style={[

                  styles.routeModeButton,

                  perfilRuta ===
                    'foot-walking' &&
                    styles.routeModeButtonActive,

                  calculandoRuta &&
                    styles.routeModeButtonDisabled,

                ]}
                onPress={() =>
                  cambiarPerfilRuta(
                    'foot-walking'
                  )
                }
                disabled={
                  calculandoRuta
                }
              >

                <Text
                  style={[
                    styles.routeModeText,

                    perfilRuta ===
                      'foot-walking' &&
                      styles.routeModeTextActive
                  ]}
                >
                  🚶 Caminando
                </Text>

              </TouchableOpacity>


              <TouchableOpacity
                style={[

                  styles.routeModeButton,

                  perfilRuta ===
                    'cycling-regular' &&
                    styles.routeModeButtonActive,

                  calculandoRuta &&
                    styles.routeModeButtonDisabled,

                ]}
                onPress={() =>
                  cambiarPerfilRuta(
                    'cycling-regular'
                  )
                }
                disabled={
                  calculandoRuta
                }
              >

                <Text
                  style={[
                    styles.routeModeText,

                    perfilRuta ===
                      'cycling-regular' &&
                      styles.routeModeTextActive
                  ]}
                >
                  🚲 Bicicleta
                </Text>

              </TouchableOpacity>

            </View>


            <TouchableOpacity
              onPress={
                calcularRuta
              }
              disabled={
                calculandoRuta
              }
              style={[
                styles.routeButton,

                calculandoRuta &&
                  styles.routeButtonDisabled
              ]}
            >

              <Text style={styles.routeButtonText}>

                {calculandoRuta
                  ? 'Calculando ruta...'
                  : 'Calcular ruta'}

              </Text>

            </TouchableOpacity>


            {calculandoRuta && (

              <ActivityIndicator
                size="small"
                color="#1F6F5C"
                style={styles.routeLoading}
              />

            )}


            {errorRuta !==
              '' && (

              <Text style={styles.routeError}>
                {errorRuta}
              </Text>

            )}


            {ruta && (

              <View style={styles.routeResult}>

                <Text style={styles.routeResultTitle}>
                  Ruta encontrada
                </Text>


                <Text style={styles.routeInfo}>

                  Medio:{' '}

                  <Text style={styles.routeInfoStrong}>
                    {obtenerNombrePerfil()}
                  </Text>

                </Text>


                <Text style={styles.routeInfo}>

                  Distancia por ruta:{' '}

                  <Text style={styles.routeInfoStrong}>
                    {ruta.distanciaKm
                      .toFixed(
                        1
                      )} km
                  </Text>

                </Text>


                <Text style={styles.routeInfo}>

                  Tiempo estimado:{' '}

                  <Text style={styles.routeInfoStrong}>

                    {ruta.duracionMin <
                      60

                      ? `${Math.round(
                          ruta.duracionMin
                        )} min`

                      : `${Math.floor(
                          ruta.duracionMin /
                          60
                        )} h ${Math.round(
                          ruta.duracionMin %
                          60
                        )} min`}

                  </Text>

                </Text>


                {Number(
                  oportunidad
                    .radio_km
                ) > 0 && (

                  <Text style={styles.routeApproximateNote}>
                    La ruta finaliza en el centro de la zona aproximada de la oportunidad.
                  </Text>

                )}

              </View>

            )}

          </View>

        )}


      

      </View>

    </View>

  );

}


// =======================================================
// ESTILOS
// =======================================================

const styles =
  StyleSheet.create({

    container: {

  width: '100%',

  maxWidth: dimensions.contentMaxWidth,

  alignSelf: 'center',

},


    card: {

  width: '100%',

  paddingBottom: spacing.lg,

},

    sectionTitle: {

      fontSize: 14,
      fontWeight: '700',
      color: '#1F2937',

      marginTop: 14,
      marginBottom: 4,

    },


    text: {

      fontSize: 13,
      color: '#5F6B76',

      lineHeight: 19,

    },


    emptyTitle: {

      fontSize: 16,
      fontWeight: 'bold',
      color: '#164C40',

      marginBottom: 14,

    },

    enrollmentStatusCard: {
      backgroundColor: '#F2F8F6',

      borderWidth: 1,
      borderColor: '#CFE4DE',

      borderRadius: 12,

      padding: 16,
      marginTop: 16,
    },

    enrollmentStatusTitle: {
      fontSize: 13,
      fontWeight: '600',
      color: '#5F6B76',
    },

    enrollmentStatusValue: {
      fontSize: 17,
      fontWeight: '700',
      color: '#1F6F5C',

      marginTop: 5,
    },

    enrollmentStatusDescription: {
      fontSize: 13,
      color: '#5F6B76',

      lineHeight: 18,
      marginTop: 6,
    },
    distanceSection: {

  marginTop: spacing.sm,

},

    // =====================================================
    // RUTA
    // =====================================================

    routeCard: {

      backgroundColor: '#F8FAF9',

      borderRadius: 12,

      padding: 14,

      marginTop: 14,

      borderWidth: 1,
      borderColor: '#DDE5E2',

    },


    routeTitle: {

      fontSize: 15,
      fontWeight: '700',
      color: '#164C40',

    },


    routeDescription: {

      fontSize: 12,
      color: '#5F6B76',

      marginTop: 4,
      marginBottom: 12,

      lineHeight: 17,

    },


    routeModes: {

      flexDirection: 'row',
      flexWrap: 'wrap',

      gap: 8,

      marginBottom: 12,

    },


    routeModeButton: {

      paddingHorizontal: 12,
      paddingVertical: 8,

      borderRadius: 10,

      borderWidth: 1,
      borderColor: '#D7DEDA',

      backgroundColor: '#FFFFFF',

    },


    routeModeButtonActive: {

      backgroundColor: '#1F6F5C',
      borderColor: '#1F6F5C',

    },


    routeModeButtonDisabled: {

      opacity: 0.6,

    },


    routeModeText: {

      fontSize: 12,
      fontWeight: '600',
      color: '#5F6B76',

    },


    routeModeTextActive: {

      color: '#FFFFFF',

    },


    routeButton: {

      backgroundColor: '#1F6F5C',

      borderRadius: 10,

      paddingVertical: 10,
      paddingHorizontal: 14,

      alignItems: 'center',

    },


    routeButtonDisabled: {

      opacity: 0.6,

    },


    routeButtonText: {

      color: '#FFFFFF',

      fontSize: 13,
      fontWeight: '700',

    },


    routeLoading: {

      marginTop: 10,

    },


    routeError: {

      fontSize: 12,

      color: '#C62828',

      marginTop: 10,

      lineHeight: 17,

    },


    routeResult: {

      backgroundColor: '#F2F8F6',

      borderRadius: 10,

      padding: 12,

      marginTop: 12,

    },


    routeResultTitle: {

      fontSize: 13,
      fontWeight: '700',
      color: '#164C40',

      marginBottom: 6,

    },


    routeInfo: {

      fontSize: 13,
      color: '#5F6B76',

      marginTop: 3,

    },


    routeInfoStrong: {

      fontWeight: '700',
      color: '#164C40',

    },


    routeApproximateNote: {

      fontSize: 11,

      color: '#D97706',

      marginTop: 8,

      lineHeight: 16,

    },


    // =====================================================
    // MAPA
    // =====================================================

    mapSection: {

  marginTop: spacing.sm,

  marginBottom: spacing.xs,

},

    inscriptionButton: {
      backgroundColor: '#1F6F5C',

      borderRadius: 10,

      paddingVertical: 12,
      paddingHorizontal: 14,

      alignItems: 'center',

      marginTop: 20,
    },

    inscriptionButtonText: {
      color: '#FFFFFF',

      fontSize: 14,
      fontWeight: '700',
    },
    noCapacityButton: {
    backgroundColor: '#E5E7EB',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
    alignItems: 'center',
    marginTop: 20,
  },

  noCapacityButtonText: {
    color: '#6B7280',
    fontSize: 14,
    fontWeight: '700',
  },
  scheduleSection: {

  marginTop: spacing.lg,

  marginBottom: spacing.xs,

},
descriptionSection: {

  marginTop: spacing.lg,

  marginBottom: spacing.xs,

},
locationSection: {

  marginTop: spacing.lg,

  marginBottom: spacing.xs,

},

  });