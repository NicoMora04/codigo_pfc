import React, {
  useState,
  useRef,
} from 'react';

import {
  View,
  ScrollView,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
} from 'react-native';

import CollapsibleSection
  from '../ui/CollapsibleSection';

import AnimatedEntrance
  from '../motion/AnimatedEntrance';

import AnimatedPressable
  from '../motion/AnimatedPressable';

import {
  AppText,
  AppIcon,
} from '../ui';

import ExpandableCardOverlay
  from '../motion/ExpandableCardOverlay';

import DashboardProgressMetric
  from '../dashboard/DashboardProgressMetric';

import {
  SkeletonBlock,
} from '../feedback/SkeletonLoader';

import {

  VolunteerAvatar,

  VolunteerAccountBadge,

  VolunteerCardContent,

  obtenerIdentidadVoluntario,

  VOLUNTEER_VISUAL,

} from '../cards/VolunteerCard';

import {
  colors,
  spacing,
  radius,
} from '../../theme';
import { SwipeExcludedTextInput } from '../navigation/SwipeGestureExclusion';



// ======================================================
// FUNCIONES AUXILIARES
// ======================================================

const mostrarValor = valor => {

  if (
    valor == null ||
    String(valor).trim() === ''
  ) {

    return 'No disponible';

  }

  return String(valor);

};


const formatearFecha = fecha => {

  if (!fecha) {

    return 'No disponible';

  }

  const date = new Date(fecha);

  if (Number.isNaN(date.getTime())) {

    return 'No disponible';

  }

  return date.toLocaleDateString(

    'es-AR',

    {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }

  );

};


// ======================================================
// NORMALIZAR INDICADORES NUMÉRICOS
// ======================================================

const obtenerCantidad = valor => {

  if (
    valor == null ||
    String(valor).trim() === ''
  ) {

    return null;

  }

  const cantidad = Number(valor);

  return (

    Number.isSafeInteger(cantidad) &&
    cantidad >= 0

  )

    ? cantidad

    : null;

};


// ======================================================
// CALCULAR PORCENTAJES
// ======================================================

const calcularPorcentaje = (
  cantidad,
  total
) => {

  if (
    cantidad == null ||
    total == null ||
    total <= 0 ||
    cantidad > total
  ) {

    return null;

  }

  return (
    cantidad / total
  ) * 100;

};


// ======================================================
// CAMPO DE INFORMACIÓN
// ======================================================

function DetailField({

  label,

  value,

}) {

  return (

    <View style={styles.field}>

      <AppText

        variant="caption"

        color={colors.textSecondary}

      >

        {label}

      </AppText>

      <AppText

        variant="body"

        color={colors.textStrong}

        selectable

        style={styles.fieldValue}

      >

        {mostrarValor(value)}

      </AppText>

    </View>

  );

}


// ======================================================
// SECCIÓN DE INFORMACIÓN
// ======================================================

function DetailSection({

  title,

  children,

}) {

  return (

    <View style={styles.section}>

      <AppText

        variant="sectionTitle"

        color={colors.primaryDark}

        accessibilityRole="header"

        style={styles.sectionTitle}

      >

        {title}

      </AppText>

      {children}

    </View>

  );

}


// ======================================================
// INDICADOR PORCENTUAL
// ======================================================

function ParticipationMetric({

  title,

  description,

  numerator,

  denominator,

  icon,

}) {

  const porcentaje = calcularPorcentaje(

    numerator,

    denominator

  );

  return (

 <DashboardProgressMetric

  title={title}

  description={description}

  value={porcentaje}

  numerator={numerator}

  denominator={denominator}

  icon={icon}

  compact

/>

  );

}


// ======================================================
// ESTADO SIN ACTIVIDAD
// ======================================================

function EmptyActivity({

  icon,

  message,

}) {

  return (

    <View style={styles.emptyActivity}>

      <AppIcon

        name={icon}

        size={30}

        color={colors.textSecondary}

      />

      <AppText

        variant="secondary"

        color={colors.textSecondary}

        align="center"

      >

        {message}

      </AppText>

    </View>

  );

}


// ======================================================
// PARTICIPACIÓN EN OPORTUNIDADES
// ======================================================

function ParticipationSection({

  participacion,

  expanded,

  onToggle,

}) {

  const total = obtenerCantidad(
    participacion?.total_inscripciones
  );

  const completadas = obtenerCantidad(
    participacion?.participaciones_completadas
  );

  const aceptadas = obtenerCantidad(
    participacion?.inscripciones_aceptadas
  );

  const pendientes = obtenerCantidad(
    participacion?.inscripciones_pendientes
  );


  return (

    <CollapsibleSection

      title="Inscripciones"

      value={total}

      icon="clipboard-outline"

      expanded={expanded}

      onToggle={onToggle}

    >

      {total == null ? (

        <EmptyActivity

          icon="information-circle-outline"

          message="Los indicadores de participación no están disponibles."

        />

      ) : total === 0 ? (

        <EmptyActivity

          icon="calendar-outline"

          message="Este voluntario todavía no realizó inscripciones."

        />

      ) : (

        <View>

          <ParticipationMetric

            title="Participaciones completadas"

            description="Participaciones completadas sobre el total de inscripciones realizadas."

            numerator={completadas}

            denominator={total}

            icon="checkmark-done-outline"

          />

          <View style={styles.metricDivider} />

          <ParticipationMetric

            title="Inscripciones aceptadas"

            description="Inscripciones actualmente aceptadas sobre el total de inscripciones realizadas."

            numerator={aceptadas}

            denominator={total}

            icon="person-add-outline"

          />

          <View style={styles.metricDivider} />

          <ParticipationMetric

            title="Pendientes de respuesta"

            description="Inscripciones pendientes de respuesta sobre el total de inscripciones realizadas."

            numerator={pendientes}

            denominator={total}

            icon="time-outline"

          />

        </View>

      )}

    </CollapsibleSection>

  );

}
// ======================================================
// DONACIONES
// ======================================================

function DonationsSection({

  donaciones,

  expanded,

  onToggle,

}) {

  const total = obtenerCantidad(
    donaciones?.total
  );

  const concretadas = obtenerCantidad(
    donaciones?.recibidas
  );


  return (

    <CollapsibleSection

      title="Donaciones"

      value={total}

      icon="gift-outline"

      expanded={expanded}

      onToggle={onToggle}

    >

      {total == null ? (

        <EmptyActivity

          icon="information-circle-outline"

          message="Los indicadores de donaciones no están disponibles."

        />

      ) : total === 0 ? (

        <EmptyActivity

          icon="gift-outline"

          message="Este voluntario todavía no registró donaciones."

        />

      ) : (

        <ParticipationMetric

          title="Donaciones concretadas"

          description="Donaciones cuya recepción fue confirmada por la organización destinataria, sobre el total de donaciones registradas."

          numerator={concretadas}

          denominator={total}

          icon="heart-outline"

        />

      )}

    </CollapsibleSection>

  );

}


// ======================================================
// REPUTACIÓN DEL VOLUNTARIO
// ======================================================

function ReputationSection({

  reputacion,

}) {

  const cantidad = obtenerCantidad(

    reputacion?.cantidad

  );


  const promedioNumerico =

    reputacion?.promedio == null

      ? null

      : Number(reputacion.promedio);


  const tienePromedio =

    cantidad != null &&

    cantidad > 0 &&

    promedioNumerico != null &&

    Number.isFinite(promedioNumerico) &&

    promedioNumerico >= 1 &&

    promedioNumerico <= 5;


  const promedio =

    tienePromedio

      ? promedioNumerico

      : null;


  const estrellas =

    promedio != null

      ? Math.round(promedio * 2) / 2

      : 0;


  return (

    <DetailSection title="Reputación">

      <View

        style={styles.reputationSummary}

        accessible

        accessibilityLabel={

          promedio != null

            ? `Valoración promedio ${promedio} de 5. ${cantidad} calificaciones recibidas.`

            : cantidad === 0

              ? 'Sin calificaciones'

              : 'Reputación no disponible'

        }

      >

        {/* ESTRELLAS */}

        <View style={styles.stars}>

          {[1, 2, 3, 4, 5].map(numero => {

            const icono =

              estrellas >= numero

                ? 'star'

                : estrellas >= numero - 0.5

                  ? 'star-half'

                  : 'star-outline';


            return (

              <AppIcon

                key={numero}

                name={icono}

                size={26}

                color={

                  promedio != null

                    ? colors.warning

                    : colors.textSecondary

                }

              />

            );

          })}

        </View>


        {/* PROMEDIO */}

        {promedio != null ? (

          <>

            <View style={styles.scoreRow}>

              <AppText

                variant="screenTitle"

                color={colors.primaryDark}

                style={styles.score}

              >

                {promedio.toLocaleString(

                  'es-AR',

                  {
                    minimumFractionDigits: 1,
                    maximumFractionDigits: 1,
                  }

                )}

              </AppText>

              <AppText

                variant="secondary"

                color={colors.textSecondary}

              >

                / 5

              </AppText>

            </View>


            <AppText

              variant="secondary"

              color={colors.textSecondary}

              align="center"

            >

              {cantidad === 1

                ? '1 calificación recibida'

                : `${cantidad} calificaciones recibidas`}

            </AppText>

          </>

        ) : (

          <>

            <AppText

              variant="bodyMedium"

              color={colors.textStrong}

              align="center"

            >

              {cantidad === 0

                ? 'Sin calificaciones'

                : 'Reputación no disponible'}

            </AppText>


            {cantidad === 0 && (

              <AppText

                variant="caption"

                color={colors.textSecondary}

                align="center"

              >

                Todavía no recibió valoraciones de organizaciones.

              </AppText>

            )}

          </>

        )}

      </View>

    </DetailSection>

  );

}


// ======================================================
// SKELETON DEL DETALLE EXPANDIBLE
// ======================================================

function AdminVolunteerDetailSkeleton() {

  return (

    <View

      style={styles.detailSkeleton}

      accessible

      accessibilityRole="progressbar"

      accessibilityLabel="Preparando detalle del voluntario"

      accessibilityState={{ busy: true }}

    >

      {/* INFORMACIÓN DE CONTACTO */}

      <View style={styles.section}>

        <SkeletonBlock
          width="65%"
          height={20}
        />

        <View style={styles.skeletonField}>

          <SkeletonBlock
            width="40%"
            height={13}
          />

          <SkeletonBlock
            width="85%"
            height={17}
          />

        </View>

        <View style={styles.skeletonField}>

          <SkeletonBlock
            width="38%"
            height={13}
          />

          <SkeletonBlock
            width="45%"
            height={17}
          />

        </View>

      </View>


      {/* ACTIVIDAD SOLIDARIA */}

<View style={styles.section}>

  <SkeletonBlock

    width="60%"

    height={20}

  />

  {[0, 1].map(numero => (

    <View

      key={numero}

      style={styles.skeletonAccordionRow}

    >

      <SkeletonBlock

        width={38}

        height={38}

        borderRadius={radius.md}

      />

      <SkeletonBlock

        height={16}

        style={{
          flex: 1,
          width: undefined,
        }}

      />

      <SkeletonBlock

        width={24}

        height={18}

      />

      <SkeletonBlock

        width={19}

        height={19}

      />

    </View>

  ))}

</View>
    </View>

  );

}

// ======================================================
// CONFIGURACIÓN DE ACCIONES ADMINISTRATIVAS
// MEJORAS UI/UX - ACTIVIDAD 4.7.6
// ======================================================

const ACCIONES_ADMINISTRATIVAS = {

  BLOQUEAR: {

    titulo: '¿Bloquear cuenta?',

    mensaje:
      'Se suspenderá el acceso del voluntario a la plataforma, sin eliminar su información ni su historial de actividad.',

    icono: 'lock-closed-outline',

    iconoConfirmar: 'lock-closed-outline',

    color: colors.error,

    colorFondo: colors.errorSoft,

    colorBoton: colors.error,

    textoConfirmar: 'Confirmar bloqueo',

    requiereMotivo: true,

    etiquetaMotivo: 'Motivo del bloqueo',

    placeholderMotivo: 'Ingresá el motivo del bloqueo',

    ayudaMotivo:
      'El usuario verá este motivo al iniciar sesión.',

  },


  REHABILITAR: {

    titulo: '¿Rehabilitar cuenta?',

    mensaje:
      'Se restablecerá el acceso del voluntario a la plataforma.',

    icono: 'lock-open-outline',

    iconoConfirmar: 'checkmark-outline',

    color: colors.success,

    colorFondo: colors.successSoft,

    colorBoton: colors.primary,

    textoConfirmar: 'Confirmar rehabilitación',

    requiereMotivo: false,

  },

};


// ======================================================
// DETALLE ADMINISTRATIVO DEL VOLUNTARIO
// MEJORAS UI/UX - ACTIVIDAD 4.7.5
// ======================================================

export default function AdminVolunteerDetailOverlay({

  visible = false,

  voluntario,

  origin,

  onClose,
  modoConsulta = false,

  loadingAccion = false,

  onBloquear,

  onRehabilitar,

  onEstadoActualizado,

}) {

 // ======================================================
// ESTADOS DE GESTIÓN ADMINISTRATIVA
// ======================================================

const [accionConfirmando, setAccionConfirmando] =
  useState(null);

const [procesando, setProcesando] =
  useState(false);

const [errorAccion, setErrorAccion] =
  useState(null);

const [motivoAccion, setMotivoAccion] =
  useState('');

const [resultadoExitoso, setResultadoExitoso] =
  useState(null);

const operacionEnCurso =
  useRef(false);


const ocupado =
  procesando || loadingAccion;


const configuracionAccion = resultadoExitoso

  ? {

      titulo: resultadoExitoso.titulo,

      mensaje: resultadoExitoso.mensaje,

      icono: 'checkmark-circle-outline',

      iconoConfirmar: 'checkmark-outline',

      color: colors.success,

      colorFondo: colors.successSoft,

      colorBoton: colors.primary,

      textoConfirmar: 'Entendido',

      requiereMotivo: false,

    }

  : ACCIONES_ADMINISTRATIVAS[accionConfirmando] ||
    null;


const motivoValido =

  !configuracionAccion?.requiereMotivo ||

  motivoAccion.trim().length > 0;


const confirmacionDeshabilitada =

  ocupado || !motivoValido;

  // ======================================================
// ACORDEÓN DE ACTIVIDAD SOLIDARIA
// ======================================================

const [seccionExpandida, setSeccionExpandida] =
  useState(null);


const alternarSeccion = seccion => {

  setSeccionExpandida(actual =>

    actual === seccion

      ? null

      : seccion

  );

};


// ======================================================
// ABRIR CONFIRMACIÓN
// ======================================================

const mostrarConfirmacion = accion => {

  if (

    ocupado ||

    operacionEnCurso.current ||

    resultadoExitoso ||

    !ACCIONES_ADMINISTRATIVAS[accion]

  ) {

    return;

  }


  if (

    accion === 'BLOQUEAR' &&

    (

      voluntario?.estado_cuenta !== 'ACTIVA' ||

      typeof onBloquear !== 'function'

    )

  ) {

    return;

  }


  if (

    accion === 'REHABILITAR' &&

    (

      voluntario?.estado_cuenta !== 'BLOQUEADA' ||

      typeof onRehabilitar !== 'function'

    )

  ) {

    return;

  }


  setErrorAccion(null);

  setMotivoAccion('');

  setAccionConfirmando(accion);

};


// ======================================================
// CANCELAR CONFIRMACIÓN
// ======================================================

const cancelarConfirmacion = () => {

  if (ocupado || operacionEnCurso.current) {

    return;

  }

  Keyboard.dismiss();

  setAccionConfirmando(null);

  setErrorAccion(null);

  setMotivoAccion('');

};


// ======================================================
// CERRAR RESULTADO EXITOSO
// ======================================================

const cerrarResultadoExitoso = () => {

  if (!resultadoExitoso || ocupado) {

    return;

  }

  const resultado = resultadoExitoso;

  setResultadoExitoso(null);

  onEstadoActualizado?.(resultado);

};


// ======================================================
// CONFIRMAR OPERACIÓN ADMINISTRATIVA
// ======================================================

const confirmarAccion = async () => {

  if (

    operacionEnCurso.current ||

    confirmacionDeshabilitada ||

    !accionConfirmando

  ) {

    return;

  }


  operacionEnCurso.current = true;

  setProcesando(true);

  setErrorAccion(null);

  Keyboard.dismiss();


  try {

    let resultado;


    switch (accionConfirmando) {

      case 'BLOQUEAR':

        resultado = await onBloquear?.(

          motivoAccion.trim()

        );

        break;


      case 'REHABILITAR':

        resultado = await onRehabilitar?.();

        break;


      default:

        throw new Error('Acción no válida.');

    }


    if (!resultado?.ok) {

      setErrorAccion(

        resultado?.error ||

        'No se pudo completar la operación.'

      );

      return;

    }


    setAccionConfirmando(null);

    setMotivoAccion('');

    setErrorAccion(null);

    setResultadoExitoso(resultado);

  }

  catch (error) {

    setErrorAccion(

      'Ocurrió un inconveniente al procesar la operación.'

    );

  }

  finally {

    operacionEnCurso.current = false;

    setProcesando(false);

  }

};

  if (!voluntario) {

    return null;

  }


  const { nombreCompleto } =

    obtenerIdentidadVoluntario(voluntario);


  const telefono =

    typeof voluntario.telefono === 'string'

      ? voluntario.telefono.trim()

      : '';


  const cuentaBloqueada =

    voluntario.estado_cuenta === 'BLOQUEADA';


  return (

    <ExpandableCardOverlay

      visible={visible}

      origin={origin}

      horizontalMargin={12}

      verticalMargin={16}

      backdropOpacity={0.52}

      openDuration={380}
closeDuration={320}

closeDisabled={

  ocupado ||

  !!accionConfirmando ||

  !!resultadoExitoso

}

onClose={onClose}

      compactContent={

        <View style={styles.previewCard}>

          <VolunteerCardContent

            voluntario={voluntario}

          />

        </View>

      }

    >

      {({

        requestClose,

        interactionReady,

        contentReady,

      }) => (

        <View style={styles.container}>

          {/* ==========================================
              ENCABEZADO FIJO
          ========================================== */}

          <View style={styles.header}>

            <View

              pointerEvents="none"

              style={styles.decorationLarge}

            />

            <View

              pointerEvents="none"

              style={styles.decorationSmall}

            />


            <View style={styles.topRow}>

              <View style={styles.identifier}>

                <AppIcon

                  name="person-outline"

                  size={20}

                  color={colors.white}

                />

                <AppText

                  variant="label"

                  color={colors.white}
                  style={styles.eyebrow}

                >

                  DETALLE DEL VOLUNTARIO

                </AppText>

              </View>


              <Pressable

                accessibilityRole="button"

                accessibilityLabel="Cerrar detalle del voluntario"

                disabled={

  !interactionReady ||

  ocupado ||

  !!accionConfirmando ||

  !!resultadoExitoso

}

                onPress={requestClose}

                style={styles.closeButton}

              >

                <AppIcon

                  name="close-outline"

                  size={25}

                  color={colors.textSecondary}

                />

              </Pressable>

            </View>


            {/* IDENTIDAD */}

            <View style={styles.identity}>

              <VolunteerAvatar

                voluntario={voluntario}

                size={76}

                style={styles.headerAvatar}

              />

              <AppText

                variant="screenTitle"

                color={colors.white}

                align="center"

                style={styles.title}

              >

                {nombreCompleto}

              </AppText>

              <VolunteerAccountBadge

                estado={voluntario.estado_cuenta}

              />

            </View>

          </View>


          {/* ==========================================
              CONTENIDO DESPLAZABLE
          ========================================== */}

          {!contentReady ? (

            <AdminVolunteerDetailSkeleton />

          ) : (

            <ScrollView

              style={styles.scroll}

              contentContainerStyle={
                styles.scrollContent
              }

              showsVerticalScrollIndicator={false}

              keyboardShouldPersistTaps="handled"

            >

              {/* INFORMACIÓN DE CONTACTO */}

              <DetailSection

                title="Información de contacto"

              >

                <DetailField

                  label="Correo electrónico"

                  value={voluntario.email}

                />

                {!!telefono && (

                  <DetailField

                    label="Teléfono"

                    value={telefono}

                  />

                )}

                <DetailField

                  label="Fecha de registro"

                  value={formatearFecha(

                    voluntario.creado_en

                  )}

                />

              </DetailSection>


          {/* ==========================================
    ACTIVIDAD SOLIDARIA
========================================== */}

{!modoConsulta && (

  <DetailSection title="Actividad solidaria">

    <ParticipationSection

      participacion={voluntario.participacion}

      expanded={
        seccionExpandida === 'INSCRIPCIONES'
      }

      onToggle={() =>
        alternarSeccion('INSCRIPCIONES')
      }

    />

    <DonationsSection

      donaciones={voluntario.donaciones}

      expanded={
        seccionExpandida === 'DONACIONES'
      }

      onToggle={() =>
        alternarSeccion('DONACIONES')
      }

    />

  </DetailSection>

)}
              {/* REPUTACIÓN */}

              <ReputationSection

                reputacion={voluntario.reputacion}

              />


              {/* ======================================
                  GESTIÓN ADMINISTRATIVA
              ====================================== */}

              {!modoConsulta && (
                <DetailSection title="Gestión de cuenta">

                <View style={styles.accountStatusRow}>

                  <AppText

                    variant="body"

                    color={colors.textSecondary}

                    style={styles.flexText}

                  >

                    Estado de la cuenta

                  </AppText>

                  <VolunteerAccountBadge

                    estado={voluntario.estado_cuenta}

                    style={styles.accountStatusBadge}

                  />

                </View>


                {cuentaBloqueada && (

                  <View style={styles.blockReason}>

                    <AppIcon

                      name="information-circle-outline"

                      size={21}

                      color={colors.error}

                    />

                    <View style={styles.flexText}>

                      <AppText

                        variant="label"

                        color={colors.error}

                      >

                        Motivo del bloqueo

                      </AppText>

                      <AppText

                        variant="secondary"

                        color={colors.textStrong}

                        style={styles.reasonText}

                      >

                        {mostrarValor(
                          voluntario.motivo_bloqueo
                        )}

                      </AppText>

                    </View>

                  </View>

                )}

                {/* ==========================================
    ACCIONES ADMINISTRATIVAS
========================================== */}

{voluntario.estado_cuenta === 'ACTIVA' && (

  <>

    <AppText

      variant="secondary"

      color={colors.textSecondary}

      style={styles.managementHelp}

    >

      Podés restringir el acceso de este voluntario
      sin eliminar su información ni su historial
      de actividad.

    </AppText>


    <AnimatedPressable

      accessibilityRole="button"

      accessibilityLabel="Bloquear cuenta"

      disabled={

        ocupado ||

        !interactionReady ||

        typeof onBloquear !== 'function'

      }

      onPress={() =>

        mostrarConfirmacion('BLOQUEAR')

      }

      style={[

        styles.actionButton,

        styles.blockButton,

      ]}

    >

      <AppText

        variant="body"

        color={colors.error}

        style={styles.actionButtonText}

      >

        Bloquear cuenta

      </AppText>

    </AnimatedPressable>

  </>

)}


{voluntario.estado_cuenta === 'BLOQUEADA' && (

  <>

    <AppText

      variant="secondary"

      color={colors.textSecondary}

      style={styles.managementHelp}

    >

      La cuenta se encuentra bloqueada.
      Podés restablecer su acceso mediante
      la rehabilitación.

    </AppText>


    <AnimatedPressable

      accessibilityRole="button"

      accessibilityLabel="Rehabilitar cuenta"

      disabled={

        ocupado ||

        !interactionReady ||

        typeof onRehabilitar !== 'function'

      }

      onPress={() =>

        mostrarConfirmacion('REHABILITAR')

      }

      style={[

        styles.actionButton,

        styles.rehabilitateButton,

      ]}

    >

      <AppText

        variant="body"

        color={colors.white}

        style={styles.actionButtonText}

      >

        Rehabilitar cuenta

      </AppText>

    </AnimatedPressable>

  </>

)}

              </DetailSection>
              )}

            </ScrollView>

          )}
          {/* ==========================================
    CONFIRMACIÓN ADMINISTRATIVA
========================================== */}

{configuracionAccion && (

  <KeyboardAvoidingView

    style={styles.confirmationBackdrop}

    behavior={

      Platform.OS === 'ios'

        ? 'padding'

        : 'height'

    }

    accessibilityViewIsModal

  >

    <ScrollView

      style={styles.confirmationScroll}

      contentContainerStyle={
        styles.confirmationScrollContent
      }

      keyboardShouldPersistTaps="handled"

      showsVerticalScrollIndicator={false}

    >

      <AnimatedEntrance

        key={

          resultadoExitoso

            ? 'RESULTADO_EXITOSO'

            : accionConfirmando

        }

        enabled={true}

        style={styles.confirmationAnimation}

      >

        <View style={styles.confirmationCard}>

          {/* ICONO */}

          <View

            style={[

              styles.confirmationIcon,

              {

                backgroundColor:
                  configuracionAccion.colorFondo,

              },

            ]}

          >

            <AppIcon

              name={configuracionAccion.icono}

              color={configuracionAccion.color}

              size={32}

            />

          </View>


          {/* TÍTULO */}

          <AppText

            variant="sectionTitle"

            color={colors.textStrong}

            align="center"

          >

            {configuracionAccion.titulo}

          </AppText>


          {/* VOLUNTARIO */}

          <AppText

            variant="secondary"

            color={colors.textSecondary}

            align="center"

          >

            {nombreCompleto}

          </AppText>


          {/* MENSAJE */}

          <AppText

            variant="body"

            color={colors.textSecondary}

            align="center"

            style={styles.confirmationMessage}

          >

            {configuracionAccion.mensaje}

          </AppText>


          {/* MOTIVO OBLIGATORIO */}

          {configuracionAccion.requiereMotivo && (

            <View style={styles.reasonContainer}>

              <AppText

                variant="label"

                color={colors.textStrong}

              >

                {configuracionAccion.etiquetaMotivo} *

              </AppText>


              <SwipeExcludedTextInput

                value={motivoAccion}

                onChangeText={texto => {

                  setMotivoAccion(texto);

                  setErrorAccion(null);

                }}

                placeholder={
                  configuracionAccion.placeholderMotivo
                }

                placeholderTextColor={
                  colors.textSecondary
                }

                accessibilityLabel={
                  configuracionAccion.etiquetaMotivo
                }

                multiline

                textAlignVertical="top"

                editable={!ocupado}

                style={styles.reasonInput}

              />


              <AppText

                variant="caption"

                color={colors.textSecondary}

              >

                {configuracionAccion.ayudaMotivo}

              </AppText>

            </View>

          )}


          {/* ERROR */}

          {!!errorAccion && (

            <View

              style={styles.warningContainer}

              accessibilityLiveRegion="polite"

            >

              <AppIcon

                name="alert-circle-outline"

                size={20}

                color={colors.error}

              />


              <AppText

                variant="caption"

                color={colors.error}

                style={styles.flexText}

              >

                {errorAccion}

              </AppText>

            </View>

          )}


          {/* CONFIRMAR */}

          <AnimatedPressable

            accessibilityRole="button"

            accessibilityLabel={
              configuracionAccion.textoConfirmar
            }

            accessibilityState={{

              disabled: confirmacionDeshabilitada,

              busy: ocupado,

            }}

            disabled={confirmacionDeshabilitada}

            onPress={

              resultadoExitoso

                ? cerrarResultadoExitoso

                : confirmarAccion

            }

            style={[

              styles.actionButton,

              {

                backgroundColor:
                  configuracionAccion.colorBoton,

              },

              confirmacionDeshabilitada &&
                styles.disabledButton,

            ]}

          >

            {ocupado ? (

              <ActivityIndicator

                size="small"

                color={colors.white}

              />

            ) : (

              <AppIcon

                name={
                  configuracionAccion.iconoConfirmar
                }

                size={20}

                color={colors.white}

              />

            )}


            <AppText

              variant="body"

              color={colors.white}

              style={styles.actionButtonText}

            >

              {ocupado

                ? 'Procesando...'

                : configuracionAccion.textoConfirmar}

            </AppText>

          </AnimatedPressable>


          {/* CANCELAR */}

          {!resultadoExitoso && (

            <AnimatedPressable

              accessibilityRole="button"

              disabled={ocupado}

              onPress={cancelarConfirmacion}

              style={[

                styles.actionButton,

                styles.cancelButton,

                ocupado && styles.disabledButton,

              ]}

            >

              <AppText

                variant="body"

                color={colors.textSecondary}

              >

                Cancelar

              </AppText>

            </AnimatedPressable>

          )}

        </View>

      </AnimatedEntrance>

    </ScrollView>

  </KeyboardAvoidingView>

)}


        </View>

      )}
      
    </ExpandableCardOverlay>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  container: {

    flex: 1,

    backgroundColor: colors.surface,

  },

  previewCard: {

    flex: 1,

    width: '100%',

    height: '100%',

    backgroundColor: colors.surface,

    overflow: 'hidden',

  },


  // ====================================================
  // ENCABEZADO
  // ====================================================

header: {

  padding: spacing.md,

  backgroundColor: VOLUNTEER_VISUAL.cover,

  overflow: 'hidden',

  gap: spacing.sm,

},

  decorationLarge: {

    position: 'absolute',

    width: 240,

    height: 240,

    borderRadius: 120,

    top: -125,

    right: -65,

  backgroundColor: colors.white,

opacity: 0.16,

  },

  decorationSmall: {

    position: 'absolute',

    width: 150,

    height: 150,

    borderRadius: 75,

    bottom: -95,

    left: -35,

  backgroundColor: colors.white,

opacity: 0.16,

  },

  topRow: {

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'space-between',

    gap: spacing.sm,

  },

  identifier: {

    flex: 1,

    minWidth: 0,

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.xs,

  },

  eyebrow: {

    flexShrink: 1,

    letterSpacing: 0.8,

    fontSize: 11,

  },

  closeButton: {

    width: 44,

    height: 44,

    borderRadius: radius.full,

    backgroundColor: 'rgba(255,255,255,0.75)',

    alignItems: 'center',

    justifyContent: 'center',

  },

  identity: {

    alignItems: 'center',

    gap: spacing.sm,

  },
headerAvatar: {

  backgroundColor: colors.primarySoft,

  borderWidth: 3,

  borderColor: colors.white,

},

  title: {

    fontSize: 24,

    lineHeight: 30,

    textAlign: 'center',

  },


  // ====================================================
  // SECCIONES
  // ====================================================

  scroll: {

    flex: 1,

  },

  scrollContent: {

    paddingBottom: spacing.lg,

  },

  section: {

    paddingHorizontal: spacing.lg,

    paddingVertical: spacing.lg,

    borderBottomWidth: 1,

    borderBottomColor: colors.divider,

  },

 sectionTitle: {

  fontSize: 17,

  lineHeight: 23,

  marginBottom: spacing.sm,

},

  field: {

    paddingVertical: spacing.sm,

    gap: spacing.xxs,

  },

  fieldValue: {

    lineHeight: 22,

  },

  flexText: {

    flex: 1,

    minWidth: 0,

  },



  metricDivider: {

    height: 1,

    backgroundColor: colors.divider,

  },

  emptyActivity: {

    alignItems: 'center',

    paddingVertical: spacing.lg,

    gap: spacing.sm,

  },


  // ====================================================
  // REPUTACIÓN
  // ====================================================

 reputationSummary: {

  width: '100%',

  alignItems: 'center',

  backgroundColor: VOLUNTEER_VISUAL.coverSoft,

  borderRadius: radius.lg,

  padding: spacing.md,

  gap: spacing.sm,

},

  stars: {

    flexDirection: 'row',

    flexWrap: 'wrap',

    justifyContent: 'center',

    alignItems: 'center',

    gap: spacing.xs,

  },

  scoreRow: {

    flexDirection: 'row',

    alignItems: 'baseline',

    gap: spacing.xxs,

  },

  score: {

    fontSize: 36,

    lineHeight: 44,

  },


  // ====================================================
  // ESTADO ADMINISTRATIVO
  // ====================================================

  accountStatusRow: {

    flexDirection: 'row',

    flexWrap: 'wrap',

    alignItems: 'center',

    gap: spacing.sm,

    paddingVertical: spacing.sm,

  },

  accountStatusBadge: {

    alignSelf: 'flex-start',

  },

  blockReason: {

    flexDirection: 'row',

    alignItems: 'flex-start',

    gap: spacing.sm,

    padding: spacing.md,

    backgroundColor: colors.errorSoft,

    borderRadius: radius.md,

    marginTop: spacing.sm,

  },

  reasonText: {

    marginTop: spacing.xs,

    lineHeight: 21,

  },


  // ====================================================
  // SKELETON
  // ====================================================

  detailSkeleton: {

    flex: 1,

    width: '100%',

    overflow: 'hidden',

    backgroundColor: colors.surface,

  },

  skeletonField: {

    paddingVertical: spacing.sm,

    gap: spacing.xs,

  },


  // ======================================================
// ACCIONES ADMINISTRATIVAS
// ======================================================

managementHelp: {

  marginTop: spacing.md,

  marginBottom: spacing.xs,

  lineHeight: 22,

},


actionButton: {

  width: '100%',

  minHeight: 50,

  paddingHorizontal: spacing.md,

  paddingVertical: spacing.sm,

  borderRadius: radius.lg,

  borderWidth: 1,

  borderColor: 'transparent',

  flexDirection: 'row',

  alignItems: 'center',

  justifyContent: 'center',

  gap: spacing.xs,

  marginTop: spacing.sm,

},


actionButtonText: {

  flexShrink: 1,

  textAlign: 'center',

  fontFamily: 'Inter_600SemiBold',

},


blockButton: {

  borderColor: colors.error,

  backgroundColor: colors.surface,

},


rehabilitateButton: {

  backgroundColor: colors.primary,

  borderColor: colors.primary,

},


cancelButton: {

  backgroundColor: colors.surface,

  borderColor: colors.border,

},


disabledButton: {

  opacity: 0.65,

},


// ======================================================
// CONFIRMACIÓN ADMINISTRATIVA
// ======================================================

confirmationBackdrop: {

  ...StyleSheet.absoluteFillObject,

  zIndex: 100,

  backgroundColor: 'rgba(15, 23, 42, 0.48)',

  alignItems: 'center',

  justifyContent: 'center',

  padding: spacing.md,

},


confirmationScroll: {

  width: '100%',

  flex: 1,

},


confirmationScrollContent: {

  flexGrow: 1,

  alignItems: 'center',

  justifyContent: 'center',

},


confirmationAnimation: {

  width: '100%',

  maxWidth: 420,

  alignSelf: 'center',

},


confirmationCard: {

  width: '100%',

  padding: spacing.lg,

  borderRadius: radius.xl,

  backgroundColor: colors.surface,

  gap: spacing.xs,

},


confirmationIcon: {

  width: 54,

  height: 54,

  borderRadius: radius.full,

  alignSelf: 'center',

  alignItems: 'center',

  justifyContent: 'center',

  marginBottom: spacing.sm,

},


confirmationMessage: {

  marginVertical: spacing.sm,

  lineHeight: 21,

},


warningContainer: {

  flexDirection: 'row',

  alignItems: 'flex-start',

  padding: spacing.sm,

  borderRadius: radius.md,

  backgroundColor: colors.errorSoft,

  gap: spacing.sm,

},


// ======================================================
// FORMULARIO DE BLOQUEO
// ======================================================

reasonContainer: {

  width: '100%',

  gap: spacing.xs,

  marginVertical: spacing.xs,

},


reasonInput: {

  width: '100%',

  minHeight: 76,

  maxHeight: 120,

  paddingHorizontal: spacing.md,

  paddingVertical: spacing.sm,

  borderWidth: 1,

  borderColor: colors.border,

  borderRadius: radius.md,

  backgroundColor: colors.surface,

  color: colors.textStrong,

  fontFamily: 'Inter_400Regular',

  fontSize: 14,

  lineHeight: 21,

},
skeletonAccordionRow: {

  minHeight: 64,

  flexDirection: 'row',

  alignItems: 'center',

  gap: spacing.sm,

  borderBottomWidth: 1,

  borderBottomColor: colors.divider,

},

});