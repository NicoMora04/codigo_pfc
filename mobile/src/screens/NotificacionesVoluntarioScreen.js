import React, {

  useState,

  useMemo,

  useRef,

  useEffect,

} from 'react';


import {

  View,

  ScrollView,

  StyleSheet,

} from 'react-native';


import {
  AppText,
  AppIcon,
  AppButton,
} from '../components/ui';

import BackButton
  from '../components/ui/BackButton';


import AnimatedPressable

  from '../components/motion/AnimatedPressable';





import NotificationList

  from '../components/notifications/NotificationList';


import NotificationActionsMenu

  from '../components/notifications/NotificationActionsMenu';


import {

  getNotificationAction,

  getNotificationStatus,

} from '../components/notifications/notificationActions';


import EmptyState

  from '../components/feedback/EmptyState';


import ErrorState

  from '../components/feedback/ErrorState';


import SkeletonLoader

  from '../components/feedback/SkeletonLoader';


import ConfirmModal

  from '../components/ConfirmModal';


import {

  colors,

  spacing,

  radius,

} from '../theme';


// ======================================================
// OPERACIONES DISPONIBLES
// ======================================================

const ACTIONS = Object.freeze({

  MARK_READ: 'MARK_READ',

  HIDE: 'HIDE',

  MARK_ALL_READ: 'MARK_ALL_READ',

  HIDE_READ: 'HIDE_READ',

  HIDE_ALL: 'HIDE_ALL',

});


// ======================================================
// PANTALLA COMPARTIDA DE NOTIFICACIONES
// MEJORAS UI/UX - ACTIVIDAD 2.13
// ======================================================

export default function NotificacionesVoluntarioScreen({

  notificaciones = [],

  loading = false,

  error = null,

  unreadCount,

  onVolver,

  onRecargar,

  onMarcarLeida,

  onOcultar,



  onMarcarTodasLeidas,

  onOcultarLeidas,

  onOcultarTodas,

  onVerOportunidad,

  onVerInscripciones,

  onVerDonaciones,

  modoOrganizacion = false,

  onVerDonacion,

  onGestionarInscripciones,

  hayMasNotificaciones = false,

  cargandoMas = false,

  onCargarMas,

}) {


  // ====================================================
  // ESTADOS
  // ====================================================



  const [menu, setMenu] = useState(null);


  const [confirmacion, setConfirmacion] =

    useState(null);


  const [procesando, setProcesando] =

    useState(false);


  const [idsProcesando, setIdsProcesando] =

    useState([]);


  const [aviso, setAviso] =

    useState(null);


  const operacionActivaRef = useRef(false);


  const montadoRef = useRef(true);


  // ====================================================
  // CICLO DE VIDA
  // ====================================================

  useEffect(() => {

    montadoRef.current = true;

    return () => {

      montadoRef.current = false;

    };

  }, []);


  // ====================================================
  // AVISO TEMPORAL
  // ====================================================

  useEffect(() => {

    if (!aviso) {

      return;

    }


    const timeout = setTimeout(() => {

      setAviso(null);

    }, 8000);


    return () => {

      clearTimeout(timeout);

    };

  }, [aviso]);


  // ====================================================
  // NORMALIZAR NOTIFICACIONES
  // ====================================================

  const lista = useMemo(() => {

    return Array.isArray(notificaciones)

      ? notificaciones.filter(

          notificacion =>

            notificacion &&

            !notificacion.ocultada_en

        )

      : [];

  }, [notificaciones]);


  const cantidadNoLeidasLocal =

    lista.filter(

      notificacion => !notificacion.leida_en

    ).length;


  const cantidadNoLeidas =

    Number.isInteger(unreadCount) &&

    unreadCount >= 0

      ? unreadCount

      : cantidadNoLeidasLocal;


  

  // ====================================================
  // ACCIONES DE NAVEGACIÓN
  // ====================================================

  const obtenerAccion = notificacion => (

    getNotificationAction(

      notificacion,

      {

        modoOrganizacion,

        onVerOportunidad,

        onVerInscripciones,

        onVerDonaciones,

        onVerDonacion,

        onGestionarInscripciones,

      }

    )

  );



  // ====================================================
  // ABRIR MENÚ GENERAL
  // ====================================================

  const abrirMenuGeneral = () => {

    if (operacionActivaRef.current) {

      return;

    }


    setMenu({

      tipo: 'GENERAL',

    });

  };


  // ====================================================
  // CERRAR MENÚ
  // ====================================================

  const cerrarMenu = () => {

    if (operacionActivaRef.current) {

      return;

    }

    setMenu(null);

  };


  // ====================================================
  // ACCIONES DEL MENÚ
  // ====================================================

  const accionesMenu = (() => {

    if (!menu) {

      return [];

    }


  


    const acciones = [];


    if (

      typeof onMarcarTodasLeidas === 'function'

    ) {

      acciones.push({

        id: ACTIONS.MARK_ALL_READ,

        label: 'Marcar todas como leídas',

        icon: 'checkmark-done-outline',

        disabled: cantidadNoLeidas === 0,

      });

    }


    if (

      typeof onOcultarLeidas === 'function'

    ) {

      acciones.push({

        id: ACTIONS.HIDE_READ,

        label: 'Eliminar notificaciones leídas',

        icon: 'trash-outline',

        destructive: true,

      });

    }


    if (

      typeof onOcultarTodas === 'function'

    ) {

      acciones.push({

        id: ACTIONS.HIDE_ALL,

        label: 'Eliminar todas las notificaciones',

        icon: 'trash-outline',

        destructive: true,

      });

    }


    return acciones;

  })();


  // ====================================================
  // EJECUTAR OPERACIÓN INDIVIDUAL
  // ====================================================

  const ejecutarIndividual = async (

    operacion,

    notificacion

  ) => {

    if (

      operacionActivaRef.current ||

      !notificacion

    ) {

      return;

    }


    operacionActivaRef.current = true;


    setIdsProcesando([

      notificacion.id_notificacion,

    ]);


    setMenu(null);


    try {

      let resultado;


      if (operacion === ACTIONS.MARK_READ) {

        resultado = await onMarcarLeida?.(

          notificacion

        );

      }


      if (operacion === ACTIONS.HIDE) {

        await onOcultar?.(notificacion);


        if (

          resultado === true &&

          montadoRef.current

        ) {

          setAviso({

            mensaje: 'Notificación eliminada',

            notificacion,

          });

        }

      }

    }

    catch (errorOperacion) {

      if (montadoRef.current) {

        setAviso({

          mensaje:

            'No se pudo actualizar la notificación.',

          error: true,

        });

      }

    }

    finally {

      operacionActivaRef.current = false;


      if (montadoRef.current) {

        setIdsProcesando([]);

      }

    }

  };


  // ====================================================
  // EJECUTAR OPERACIÓN MASIVA
  // ====================================================

  const ejecutarMasiva = async operacion => {

    if (operacionActivaRef.current) {

      return;

    }


    const operaciones = {

      [ACTIONS.MARK_ALL_READ]:

        onMarcarTodasLeidas,

      [ACTIONS.HIDE_READ]:

        onOcultarLeidas,

      [ACTIONS.HIDE_ALL]:

        onOcultarTodas,

    };


    const ejecutar = operaciones[operacion];


    if (typeof ejecutar !== 'function') {

      return;

    }


    operacionActivaRef.current = true;


    setProcesando(true);

    setMenu(null);


    try {

      const resultado = await ejecutar();


      if (

        resultado === true &&

        montadoRef.current

      ) {

        setAviso({

          mensaje:

            operacion === ACTIONS.MARK_ALL_READ

              ? 'Notificaciones marcadas como leídas'

              : 'Notificaciones eliminadas',

        });

      }

    }

    catch (errorOperacion) {

      if (montadoRef.current) {

        setAviso({

          mensaje:

            'No se pudieron actualizar las notificaciones.',

          error: true,

        });

      }

    }

    finally {

      operacionActivaRef.current = false;


      if (montadoRef.current) {

        setProcesando(false);

        setConfirmacion(null);

      }

    }

  };


  // ====================================================
  // SELECCIONAR ACCIÓN DEL MENÚ
  // ====================================================

 const seleccionarAccion = accion => {

  if (!menu || operacionActivaRef.current) {

    return;

  }


  if (accion === ACTIONS.MARK_ALL_READ) {

    ejecutarMasiva(accion);

    return;

  }


  if (

    accion === ACTIONS.HIDE_READ ||

    accion === ACTIONS.HIDE_ALL

  ) {

    setMenu(null);

    setConfirmacion(accion);

  }

};



  // ====================================================
  // ESTADO GENERAL
  // ====================================================

  const ocupado =

    procesando ||

    idsProcesando.length > 0;


  const cargaInicial =

    loading && lista.length === 0;


  const tieneAccionesGenerales =

    typeof onMarcarTodasLeidas === 'function' ||

    typeof onOcultarLeidas === 'function' ||

    typeof onOcultarTodas === 'function';


 

  // ====================================================
  // PRESENTACIÓN
  // ====================================================

  return (

    <View style={styles.container}>


      {/* ENCABEZADO */}

     <View style={styles.header}>

<BackButton

  onPress={onVolver}

  accessibilityLabel="Volver"

  variant="green"

/>


  <AppText

    variant="subtitle"

    color={colors.white}

    accessibilityRole="header"

    style={styles.headerTitle}

  >

    Notificaciones

  </AppText>


  <AnimatedPressable

    onPress={onRecargar}

    disabled={loading || ocupado}

    accessibilityRole="button"

    accessibilityLabel="Actualizar notificaciones"

    accessibilityState={{
      disabled: loading || ocupado,
    }}

    style={styles.headerButton}

  >

    <AppIcon

      name="refresh-outline"

      size={23}

      color={colors.white}

    />

  </AnimatedPressable>

  {/* MARCAR TODAS COMO LEÍDAS */}

{typeof onMarcarTodasLeidas === 'function' && (

  <AnimatedPressable

    onPress={() =>

      ejecutarMasiva(
        ACTIONS.MARK_ALL_READ
      )

    }

    disabled={
      ocupado ||
      loading ||
      cantidadNoLeidas === 0
    }

    accessibilityRole="button"

    accessibilityLabel="Marcar todas como leídas"

    accessibilityState={{

      disabled:
        ocupado ||
        loading ||
        cantidadNoLeidas === 0,

    }}

    style={[

      styles.headerButton,

      cantidadNoLeidas === 0 &&
        styles.headerButtonDisabled,

    ]}

  >

    <AppIcon

      name="checkmark-done-outline"

      size={23}

      color={colors.white}

    />

  </AnimatedPressable>

)}


  {tieneAccionesGenerales && (

    <AnimatedPressable

      onPress={abrirMenuGeneral}

      disabled={ocupado || loading}

      accessibilityRole="button"

      accessibilityLabel="Gestionar notificaciones"

      style={styles.headerButton}

    >

      <AppIcon

        name="ellipsis-vertical"

        size={22}

        color={colors.white}

      />

    </AnimatedPressable>

  )}

</View>

      <ScrollView

  style={styles.scrollArea}

  contentContainerStyle={styles.content}

  showsVerticalScrollIndicator={false}

  keyboardShouldPersistTaps="handled"

>

        {/* AVISO TEMPORAL */}

        {!!aviso && (

          <View

            accessibilityLiveRegion="polite"

            style={[

              styles.notice,

              aviso.error && styles.noticeError,

            ]}

          >

            <AppIcon

              name={

                aviso.error

                  ? 'alert-circle-outline'

                  : 'information-circle-outline'

              }

              size={20}

              color={

                aviso.error

                  ? colors.error

                  : colors.primary

              }

            />


            <AppText

              variant="secondary"

              color={colors.textStrong}

              style={styles.noticeMessage}

            >

              {aviso.mensaje}

            </AppText>



          </View>

        )}


        {/* ESTADO DE ERROR */}

        {!!error && (

          <ErrorState

            compact

            title="No pudimos actualizar las notificaciones"

            description={

              lista.length > 0

                ? 'Se muestran las últimas notificaciones disponibles.'

                : error

            }

            onRetry={onRecargar}

            loading={loading}

          />

        )}


     {/* CARGA INICIAL */}

{cargaInicial ? (

  <SkeletonLoader

    variant="list"

    count={4}

    loadingLabel="Cargando notificaciones"

  />

) : lista.length > 0 ? (

  <NotificationList

    notificaciones={lista}

    getAction={obtenerAccion}

    getStatus={getNotificationStatus}

    onMarkRead={

      typeof onMarcarLeida === 'function'

        ? notificacion =>

            ejecutarIndividual(

              ACTIONS.MARK_READ,

              notificacion

            )

        : undefined

    }

    onHide={

      typeof onOcultar === 'function'

        ? notificacion =>

            ejecutarIndividual(

              ACTIONS.HIDE,

              notificacion

            )

        : undefined

    }

    processingIds={idsProcesando}

    processingAll={ocupado}

  />

) : !error ? (

  <EmptyState

    icon="notifications-outline"

    title="No tenés notificaciones"

    description="Tus próximas novedades aparecerán acá."

  />

) : null}

        {/* PAGINACIÓN */}

        {!cargaInicial &&

          hayMasNotificaciones &&

          typeof onCargarMas === 'function' && (

            <AppButton

              title="Cargar más notificaciones"

              variant="ghost"

              fullWidth

              iconRight="chevron-down-outline"

              loading={cargandoMas}

              disabled={ocupado || loading}

              onPress={onCargarMas}

            />

          )}

     </ScrollView>
      {/* MENÚ DE ACCIONES */}

      <NotificationActionsMenu

        visible={!!menu}

        title="Gestionar notificaciones"

        actions={accionesMenu}

        onClose={cerrarMenu}

        onSelectAction={seleccionarAccion}

        processing={ocupado}

      />


      {/* CONFIRMACIÓN DE OCULTAMIENTO MASIVO */}

      <ConfirmModal

        visible={!!confirmacion}

        title={

          confirmacion === ACTIONS.HIDE_READ

            ? 'Eliminar notificaciones leídas'

            : 'Eliminar todas las notificaciones'

        }

        message={

          confirmacion === ACTIONS.HIDE_READ

            ? '¿Querés eliminar todas las notificaciones leídas? Las pendientes de lectura se conservarán.'

            : '¿Querés eliminar todas tus notificaciones, incluidas las pendientes de lectura?'

        }

        confirmText="Eliminar"

        cancelText="Cancelar"

        destructive

        icon="trash-outline"

        loading={procesando}

        onConfirm={() =>

          ejecutarMasiva(confirmacion)

        }

        onCancel={() => {

          if (!procesando) {

            setConfirmacion(null);

          }

        }}

      />

    </View>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  container: {

    width: '100%',

  },


content: {

  width: '100%',

  paddingBottom: spacing.xl,

  gap: spacing.xs,

},


  notice: {

    flexDirection: 'row',

    alignItems: 'center',

    backgroundColor: colors.primarySoft,

    borderRadius: radius.md,

    padding: spacing.sm,

    gap: spacing.xs,

  },


  noticeError: {

    backgroundColor: colors.errorSoft,

  },


  noticeMessage: {

    flex: 1,

    minWidth: 0,

  },
header: {

  width: '100%',
  flexShrink: 0,

  minHeight: 56,

  backgroundColor: colors.primary,

  flexDirection: 'row',

  alignItems: 'center',

  paddingHorizontal: spacing.xs,

},

headerButton: {

  width: 44,

  height: 44,

  alignItems: 'center',

  justifyContent: 'center',

  flexShrink: 0,

},

headerTitle: {

  flex: 1,

  minWidth: 0,

  fontSize: 18,

  fontWeight: '600',

},

headerButtonDisabled: {

  opacity: 0.40,

},
container: {

  flex: 1,

  width: '100%',

  backgroundColor: colors.white,

},

scrollArea: {

  flex: 1,

  minHeight: 0,

  width: '100%',

},

content: {

  flexGrow: 1,

  width: '100%',

  paddingBottom: spacing.xl,

  gap: spacing.xs,

},

});