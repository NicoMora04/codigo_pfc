import React, { useEffect, useMemo, useState } from 'react';
import useOpportunityClock from '../hooks/useOpportunityClock';
import ProfileAvatar
  from '../components/profile/ProfileAvatar';

import {
  resolverFotoVoluntario,
} from '../utils/volunteerAvatarUtils';

import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import {
  AppText,
  AppIcon,
  AppButton,
  AppBadge,
  SearchBar,
} from '../components/ui';

import BackButton from '../components/ui/BackButton';
import CarouselHint from '../components/ui/CarouselHint';
import HorizontalEdgeScroll from '../components/ui/HorizontalEdgeScroll';

import AnimatedPressable
  from '../components/motion/AnimatedPressable';

import ConfirmModal from '../components/ConfirmModal';
import CalificacionModal from '../components/CalificacionModal';

import { colors } from '../theme';


// ======================================================
// ESTADOS DE INSCRIPCIÓN
// ======================================================

const ESTADOS = [
  {
    value: 'TODAS',
    label: 'Todas',
    variant: 'primary',
    icon: 'apps-outline',
  },
  {
    value: 'PENDIENTE',
    label: 'Pendientes',
    singular: 'Pendiente',
    variant: 'warning',
    icon: 'time-outline',
  },
  {
    value: 'ACEPTADA',
    label: 'Aceptadas',
    singular: 'Aceptada',
    variant: 'success',
    icon: 'checkmark-circle-outline',
  },
  {
    value: 'RECHAZADA',
    label: 'Rechazadas',
    singular: 'Rechazada',
    variant: 'error',
    icon: 'close-circle-outline',
  },
  {
    value: 'COMPLETADA',
    label: 'Completadas',
    singular: 'Completada',
    variant: 'success',
    icon: 'checkmark-done-outline',
  },
  {
  value: 'POR_CALIFICAR',
  label: 'Por calificar',
  variant: 'warning',
  icon: 'star-outline',
},
  {
    value: 'AUSENTE',
    label: 'Ausentes',
    singular: 'Ausente',
    variant: 'error',
    icon: 'person-remove-outline',
  },
  {
    value: 'CANCELADA',
    label: 'Canceladas',
    singular: 'Cancelada',
    variant: 'neutral',
    icon: 'ban-outline',
  },
];


// ======================================================
// FUNCIONES AUXILIARES
// ======================================================

function obtenerNombre(inscripcion) {

  return [
    inscripcion.voluntario_nombre,
    inscripcion.voluntario_apellido,
  ]
    .filter(Boolean)
    .join(' ')
    .trim() || 'Voluntario';

}


function obtenerIniciales(nombre) {

  return nombre
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(palabra => palabra[0].toUpperCase())
    .join('');

}


function normalizarTexto(texto) {

  return String(texto ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

}


function formatearFecha(valor) {

  if (!valor) {
    return null;
  }

  const fecha = new Date(valor);

  if (!Number.isFinite(fecha.getTime())) {
    return null;
  }

  return fecha.toLocaleDateString('es-AR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

}


function obtenerEstado(estado) {

  return ESTADOS.find(
    item => item.value === estado
  ) || {
    singular: estado || 'Sin estado',
    variant: 'neutral',
  };

}



// ======================================================
// AVATAR DEL VOLUNTARIO
// ======================================================
function AvatarVoluntario({

  nombre,

  foto,

}) {

  const uri = resolverFotoVoluntario(foto);

  const imageSource = useMemo(

    () => uri ? { uri } : null,

    [uri]

  );

  return (

    <ProfileAvatar

      name={nombre}

      imageSource={imageSource}

      size={50}

      borderWidth={0}

      backgroundColor={colors.primarySoft}

      foregroundColor={colors.primaryDark}

    />

  );

}

// ======================================================
// TARJETA DE INSCRIPCIÓN
// ======================================================

function admiteRespuesta(oportunidad, inscripcion, ahora) {
  const fechaFin = oportunidad?.fecha_fin != null
    ? new Date(oportunidad.fecha_fin).getTime()
    : NaN;

  return oportunidad?.estado === 'PUBLICADA' &&
    Number.isFinite(fechaFin) && fechaFin > ahora &&
    inscripcion?.estado === 'PENDIENTE';
}

function admiteResultado(oportunidad, inscripcion) {
  return oportunidad?.estado === 'FINALIZADA' &&
    inscripcion?.estado === 'ACEPTADA';
}

function admiteCalificacion(inscripcion) {
  return inscripcion?.estado === 'COMPLETADA' &&
    !inscripcion.calificada_por_organizacion;
}

function InscripcionCard({

  inscripcion,
  oportunidad,
  ahora,
  disabled,
  onVerPerfil,
  onAceptar,
  onRechazar,
  onMarcarResultado,
  onCalificar,

}) {

  const nombre = obtenerNombre(inscripcion);

  const estado = obtenerEstado(
    inscripcion.estado
  );

  const fechaInscripcion = formatearFecha(
    inscripcion.inscrita_en
  );

  const fechaRespuesta = formatearFecha(
    inscripcion.respondida_en
  );

  const puedeResponder = admiteRespuesta(oportunidad, inscripcion, ahora);
  const puedeRegistrarResultado = admiteResultado(oportunidad, inscripcion);
  const puedeCalificar = admiteCalificacion(inscripcion);

  const yaCalificada =
    inscripcion.estado === 'COMPLETADA' &&
    inscripcion.calificada_por_organizacion;

  return (

    <View style={styles.card}>

      {/* IDENTIDAD */}

      <View style={styles.cardHeader}>

        <AvatarVoluntario
  nombre={nombre}
  foto={inscripcion.voluntario_foto_perfil_url}
/>

        <View style={styles.cardIdentity}>

          <AppText
            variant="bodyMedium"
            color={colors.textStrong}
            style={styles.voluntarioNombre}
          >
            {nombre}
          </AppText>

          <View style={styles.badgeRow}>

            <AppBadge
              label={estado.singular}
              variant={estado.variant}
            />

          </View>

        </View>

      </View>


      {/* FECHAS */}

      {fechaInscripcion && (

        <View style={styles.infoRow}>

          <AppIcon
            name="calendar-outline"
            size={16}
            color={colors.textSecondary}
          />

          <AppText
            variant="caption"
            color={colors.textSecondary}
            style={styles.flex}
          >
            Inscripción: {fechaInscripcion}
          </AppText>

        </View>

      )}

      {fechaRespuesta && (

        <View style={styles.infoRow}>

          <AppIcon
            name="time-outline"
            size={16}
            color={colors.textSecondary}
          />

          <AppText
            variant="caption"
            color={colors.textSecondary}
            style={styles.flex}
          >
            Respuesta: {fechaRespuesta}
          </AppText>

        </View>

      )}


      {/* PERFIL */}

      <AnimatedPressable
        onPress={() =>
          onVerPerfil?.(
            inscripcion.id_inscripcion
          )
        }
        disabled={disabled || !onVerPerfil}
        accessibilityRole="button"
        accessibilityLabel={`Ver perfil de ${nombre}`}
        style={styles.profileLink}
      >

        <AppIcon
          name="person-outline"
          size={18}
          color={colors.primary}
        />

        <AppText
          variant="label"
          color={colors.primary}
          style={styles.flex}
        >
          Ver perfil
        </AppText>

        <AppIcon
          name="chevron-forward-outline"
          size={18}
          color={colors.primary}
        />

      </AnimatedPressable>


      {/* ACEPTAR O RECHAZAR */}

      {puedeResponder && (

        <View style={styles.actions}>

          <View style={styles.flex}>

            <AppButton
              title="Rechazar"
              variant="destructiveOutline"
              fullWidth
              disabled={disabled}
              onPress={() =>
                onRechazar(inscripcion)
              }
            />

          </View>

          <View style={styles.flex}>

            <AppButton
              title="Aceptar"
              variant="primary"
              fullWidth
              disabled={disabled}
              onPress={() =>
                onAceptar(inscripcion)
              }
            />

          </View>

        </View>

      )}


      {/* ASISTENCIA */}

      {puedeRegistrarResultado && (

        <View style={styles.resultadoContainer}>

          <AppBadge
            label="Participación pendiente"
            variant="warning"
          />

          <View style={styles.actions}>

            <View style={styles.flex}>

              <AppButton
                title="Ausente"
                variant="destructiveOutline"
                fullWidth
                disabled={disabled}
                onPress={() =>
                  onMarcarResultado(
                    inscripcion,
                    'AUSENTE'
                  )
                }
              />

            </View>

            <View style={styles.flex}>

              <AppButton
                title="Completada"
                variant="primary"
                fullWidth
                disabled={disabled}
                onPress={() =>
                  onMarcarResultado(
                    inscripcion,
                    'COMPLETADA'
                  )
                }
              />

            </View>

          </View>

        </View>

      )}


      {/* CALIFICACIÓN */}

      {puedeCalificar && (

        <AppButton
          title="Calificar voluntario"
          variant="outline"
          disabled={disabled}
          fullWidth
          onPress={() =>
            onCalificar(inscripcion)
          }
        />

      )}

      {yaCalificada && (

        <View style={styles.calificado}>

          <AppIcon
            name="star"
            size={17}
            color={colors.warning}
          />

          <AppText
            variant="label"
            color={colors.primaryDark}
          >
            Voluntario calificado
          </AppText>

        </View>

      )}

    </View>

  );

}


// ======================================================
// PANTALLA PRINCIPAL
// ======================================================

export default function GestionInscripcionesScreen({

  oportunidad,
  inscripciones = [],
  loading,
  onAceptar,
  onRechazar,
  onVolver,
  onMarcarResultado,
  onCalificarVoluntario,
  loadingCalificacion = false,
  onVerPerfil,
  filtroInicial = 'TODAS',
  busquedaInicial = '',
  posicionPerfilInicial = 0,

}) {

  const ahora = useOpportunityClock();

  const [busqueda, setBusqueda] =
    useState(busquedaInicial);
  const listaPerfil = React.useRef(null);
  const posicionActual = React.useRef(0);
  const restaurarPosicion = React.useRef(posicionPerfilInicial);

const [filtro, setFiltro] = useState(
  ESTADOS.some(estado => estado.value === filtroInicial)
    ? filtroInicial
    : 'TODAS'
);

  const [confirmacion, setConfirmacion] =
    useState(null);

  const [inscripcionACalificar, setInscripcionACalificar] =
    useState(null);

  const [anchoFiltros, setAnchoFiltros] =
    useState(0);

  const [anchoContenidoFiltros, setAnchoContenidoFiltros] =
    useState(0);


  const confirmacionVigente = (accion, instante) => {
    if (!accion) return false;
    const inscripcion = inscripciones.find(i => i.id_inscripcion === accion.idInscripcion);
    return accion.tipo === 'RESULTADO'
      ? admiteResultado(oportunidad, inscripcion)
      : admiteRespuesta(oportunidad, inscripcion, instante);
  };

  const calificacionVigente = inscripcionACalificar !== null &&
    admiteCalificacion(inscripciones.find(i =>
      i.id_inscripcion === inscripcionACalificar.id_inscripcion
    ));

  // Una actualización silenciosa puede invalidar una acción ya abierta.
  // No cerrar el modal mientras su propia escritura está en ejecución.
  useEffect(() => {
    if (!loading && confirmacion && !confirmacionVigente(confirmacion, ahora)) {
      setConfirmacion(null);
    }
    if (!loadingCalificacion && inscripcionACalificar && !calificacionVigente) {
      setInscripcionACalificar(null);
    }
  }, [loading, loadingCalificacion, confirmacion, inscripcionACalificar,
    oportunidad, inscripciones, ahora, calificacionVigente]);

  const estadosVisibles = ESTADOS.filter(
  estado =>
    estado.value !== 'POR_CALIFICAR' ||
    oportunidad?.estado === 'FINALIZADA'
);

  // ====================================================
  // CONTADORES
  // ====================================================

  const contadores = useMemo(() => {

    const resultado = {
      TODAS: inscripciones.length,
    };

    inscripciones.forEach(inscripcion => {

      const estado = inscripcion.estado;

      resultado[estado] =
        (resultado[estado] || 0) + 1;

    });
resultado.POR_CALIFICAR = inscripciones.filter(
  inscripcion =>
    inscripcion.estado === 'COMPLETADA' &&
    inscripcion.calificada_por_organizacion === false
).length;
    return resultado;

  }, [inscripciones]);


  // ====================================================
  // LISTADO FILTRADO
  // ====================================================

  const inscripcionesFiltradas = useMemo(() => {

    const texto = normalizarTexto(busqueda);

    return inscripciones.filter(inscripcion => {

      const coincideEstado =
  filtro === 'TODAS' ||

  (
    filtro === 'POR_CALIFICAR'
      ? (
          oportunidad?.estado === 'FINALIZADA' &&
          inscripcion.estado === 'COMPLETADA' &&
          inscripcion.calificada_por_organizacion === false
        )
      : inscripcion.estado === filtro
  );

      const coincideBusqueda =
        !texto ||
        normalizarTexto(
          obtenerNombre(inscripcion)
        ).includes(texto);

      return coincideEstado && coincideBusqueda;

    });

  }, [
    inscripciones,
    filtro,
    busqueda,
    oportunidad?.estado,
  ]);


  // ====================================================
  // CONFIRMACIONES
  // ====================================================

  const solicitarAceptar = inscripcion => {

    setConfirmacion({

      tipo: 'RESPUESTA',
      idInscripcion: inscripcion.id_inscripcion,
      title: 'Aceptar inscripción',

      message:
        `¿Deseás aceptar la inscripción de ${
          obtenerNombre(inscripcion)
        }? Se ocupará un cupo disponible.`,

      confirmText: 'Aceptar',

      destructive: false,

      onConfirm: () =>
        onAceptar(inscripcion.id_inscripcion),

    });

  };


  const solicitarRechazar = inscripcion => {

    setConfirmacion({

      tipo: 'RESPUESTA',
      idInscripcion: inscripcion.id_inscripcion,
      title: 'Rechazar inscripción',

      message:
        `¿Deseás rechazar la inscripción de ${
          obtenerNombre(inscripcion)
        }?`,

      confirmText: 'Rechazar',

      destructive: true,

      onConfirm: () =>
        onRechazar(inscripcion.id_inscripcion),

    });

  };


  const solicitarResultado = (
    inscripcion,
    resultado
  ) => {

    const completada =
      resultado === 'COMPLETADA';

    setConfirmacion({

      tipo: 'RESULTADO',
      idInscripcion: inscripcion.id_inscripcion,
      title: completada
        ? 'Confirmar participación'
        : 'Registrar ausencia',

      message: completada

        ? `¿Confirmas que ${
            obtenerNombre(inscripcion)
          } completó la actividad?`

        : `¿Deseás marcar a ${
            obtenerNombre(inscripcion)
          } como ausente?`,

      confirmText: completada
        ? 'Completada'
        : 'Ausente',

      destructive: !completada,

      onConfirm: () =>
        onMarcarResultado(
          inscripcion.id_inscripcion,
          resultado
        ),

    });

  };


  const confirmarAccion = () => {

    if (!confirmacion || loading) {
      return;
    }

    if (!confirmacionVigente(confirmacion, Date.now())) {
      setConfirmacion(null);
      return;
    }

    const accion = confirmacion.onConfirm;

    setConfirmacion(null);

    accion();

  };


  // ====================================================
  // CALIFICACIÓN
  // ====================================================

  const enviarCalificacion = async (
    puntuacion,
    comentario
  ) => {

    if (
      !inscripcionACalificar ||
      !calificacionVigente ||
      loadingCalificacion ||
      !onCalificarVoluntario
    ) {
      return;
    }

    const resultado =
      await onCalificarVoluntario(
        inscripcionACalificar.id_inscripcion,
        puntuacion,
        comentario
      );

    if (resultado === true) {

      setInscripcionACalificar(null);

    }

  };


  // ====================================================
  // ESTADOS VACÍOS
  // ====================================================

  const renderEmpty = () => {

    if (loading) {

      return (

        <ActivityIndicator
          color={colors.primary}
          size="large"
          style={styles.loader}
        />

      );

    }

    const hayInscripciones =
      inscripciones.length > 0;

    return (

      <View style={styles.empty}>

        <View style={styles.emptyIcon}>

          <AppIcon
            name={
              hayInscripciones
                ? 'search-outline'
                : 'people-outline'
            }
            size={32}
            color={colors.primary}
          />

        </View>

        <AppText
          variant="subtitle"
          color={colors.textStrong}
          align="center"
        >
          {hayInscripciones
            ? 'Sin resultados'
            : 'Todavía no hay inscripciones'}
        </AppText>

        <AppText
          variant="secondary"
          color={colors.textSecondary}
          align="center"
        >
          {hayInscripciones
            ? 'Probá con otro nombre o cambiá el filtro.'
            : 'Cuando un voluntario se inscriba, aparecerá en esta sección.'}
        </AppText>

        {hayInscripciones && (

          <AppButton
            title="Limpiar filtros"
            variant="outline"
            onPress={() => {

              setBusqueda('');
              setFiltro('TODAS');

            }}
          />

        )}

      </View>

    );

  };


  // ====================================================
  // RENDER
  // ====================================================

  return (

    <View style={styles.container}>

      {/* ENCABEZADO FIJO */}

      <View style={styles.header}>

     <View style={styles.headerTop}>

  <BackButton
    variant="green"
    onPress={onVolver}
    style={styles.backButton}
  />

  <AppText
    variant="subtitle"
    color={colors.white}
    accessibilityRole="header"
    style={styles.headerTitle}
  >
    Gestión de inscripciones
  </AppText>

</View>

<AppText
  variant="bodyMedium"
  color={colors.white}
  numberOfLines={2}
  style={styles.opportunityTitle}
>
  {oportunidad?.titulo}
</AppText>

      </View>


      {/* BUSCADOR Y FILTROS */}

      <View style={styles.controls}>

     <SearchBar
  mode="input"
  compact
  placeholder="Buscar voluntarios..."
  value={busqueda}
  onChangeText={setBusqueda}
/>

        <HorizontalEdgeScroll
          inset={16}
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          onLayout={event =>
            setAnchoFiltros(
              event.nativeEvent.layout.width
            )
          }
          onContentSizeChange={width =>
            setAnchoContenidoFiltros(width)
          }
          contentContainerStyle={styles.filtros}
        >

          {estadosVisibles.map(estado => {
            const seleccionado =
              filtro === estado.value;

            return (

              <AnimatedPressable
                key={estado.value}
                onPress={() =>
                  setFiltro(estado.value)
                }
                accessibilityRole="button"
                accessibilityState={{
                  selected: seleccionado,
                }}
                style={[
                  styles.filtro,
                  seleccionado &&
                    styles.filtroSeleccionado,
                ]}
              >

                <AppIcon
                  name={estado.icon}
                  size={16}
                  color={
                    seleccionado
                      ? colors.primary
                      : colors.textSecondary
                  }
                />

                <AppText
                  variant="label"
                  color={
                    seleccionado
                      ? colors.primary
                      : colors.textSecondary
                  }
                >
                  {estado.label}
                </AppText>

                <View
                  style={[
                    styles.filtroContador,
                    seleccionado &&
                      styles.filtroContadorActivo,
                  ]}
                >

                  <AppText
                    variant="caption"
                    color={
                      seleccionado
                        ? colors.white
                        : colors.textSecondary
                    }
                  >
                    {contadores[estado.value] || 0}
                  </AppText>

                </View>

              </AnimatedPressable>

            );

          })}

        </HorizontalEdgeScroll>

        <CarouselHint
          visible={
            anchoFiltros > 0 &&
            anchoContenidoFiltros > anchoFiltros
          }
          text="Deslizá para ver más estados"
        />

        <AppText
          variant="caption"
          color={colors.textSecondary}
        >
          {inscripcionesFiltradas.length}{' '}
          {inscripcionesFiltradas.length === 1
            ? 'inscripción'
            : 'inscripciones'}
        </AppText>

      </View>


      {/* LISTADO */}

      <FlatList
        ref={listaPerfil}
        onScroll={event => { posicionActual.current = event.nativeEvent.contentOffset.y; }}
        scrollEventThrottle={16}
        onContentSizeChange={() => {
          if (!restaurarPosicion.current) return;
          const offset = restaurarPosicion.current;
          restaurarPosicion.current = 0;
          listaPerfil.current?.scrollToOffset({ offset, animated: false });
        }}
        style={styles.list}
        contentContainerStyle={styles.listContent}
        data={inscripcionesFiltradas}
        keyExtractor={item =>
          String(item.id_inscripcion)
        }
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        initialNumToRender={8}
        maxToRenderPerBatch={8}
        ListEmptyComponent={renderEmpty}
        renderItem={({ item }) => (

          <InscripcionCard
            inscripcion={item}
            oportunidad={oportunidad}
            ahora={ahora}
            disabled={loading || loadingCalificacion}
            onVerPerfil={id => onVerPerfil?.(id, { filtro, busqueda, posicion: posicionActual.current })}
            onAceptar={solicitarAceptar}
            onRechazar={solicitarRechazar}
            onMarcarResultado={solicitarResultado}
            onCalificar={setInscripcionACalificar}
          />

        )}
      />


      {/* CONFIRMACIONES */}

      <ConfirmModal
        visible={confirmacion !== null}
        title={confirmacion?.title}
        message={confirmacion?.message}
        confirmText={confirmacion?.confirmText}
        cancelText="Volver"
        destructive={confirmacion?.destructive}
        onCancel={() => setConfirmacion(null)}
        onConfirm={confirmarAccion}
        loading={loading}
      />


      {/* CALIFICACIÓN */}

      <CalificacionModal
        visible={inscripcionACalificar !== null}
        nombre={
          inscripcionACalificar
            ? obtenerNombre(inscripcionACalificar)
            : ''
        }
        onCancelar={() => {

          if (!loadingCalificacion) {

            setInscripcionACalificar(null);

          }

        }}
        onEnviar={enviarCalificacion}
        loading={loadingCalificacion}
      />

    </View>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: colors.white,
  },

  flex: {
    flex: 1,
    minWidth: 0,
  },


  // ENCABEZADO
header: {
  backgroundColor: colors.primary,
  paddingHorizontal: 16,
  paddingBottom: 12,
  gap: 4,
},

headerTop: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 8,
},

backButton: {
  marginLeft: -12,
},

headerTitle: {
  flex: 1,
  fontSize: 20,
  lineHeight: 27,
},

opportunityTitle: {
  fontSize: 14,
  lineHeight: 20,
  color: '#E6F2EF',
},


  // CONTROLES

  controls: {
    backgroundColor: colors.white,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 10,
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },

  filtros: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingRight: 4,
  },

  filtro: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 42,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },

  filtroSeleccionado: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
  },

  filtroContador: {
    backgroundColor: colors.neutralSoft,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    minWidth: 20,
    alignItems: 'center',
  },

  filtroContadorActivo: {
    backgroundColor: colors.primary,
  },


  // LISTADO

  list: {
    flex: 1,
    minHeight: 0,
  },

  listContent: {
    padding: 16,
    paddingBottom: 24,
    gap: 10,
    flexGrow: 1,
  },


  // TARJETAS

  card: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 16,
    padding: 12,
    gap: 8,
  },

  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  cardIdentity: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },

  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },

  voluntarioNombre: {
    fontSize: 16,
    lineHeight: 22,
  },

  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },


  // PERFIL

  profileLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 44,
    paddingHorizontal: 2,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },


  // ACCIONES

  actions: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 8,
  },

  resultadoContainer: {
    gap: 8,
    alignItems: 'stretch',
  },

  calificado: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 38,
    backgroundColor: colors.primarySoft,
    borderRadius: 10,
  },


  // ESTADOS VACÍOS

  loader: {
    marginTop: 30,
  },

  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 30,
    gap: 12,
  },

  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },

});