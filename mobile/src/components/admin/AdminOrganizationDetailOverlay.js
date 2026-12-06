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

import AnimatedEntrance
  from '../motion/AnimatedEntrance';

import AnimatedPressable
  from '../motion/AnimatedPressable';
  import SkeletonLoader
  from '../feedback/SkeletonLoader';

import {

  AppText,

  AppIcon,

} from '../ui';


import ExpandableCardOverlay
  from '../motion/ExpandableCardOverlay';

import OrganizationCard
  from '../cards/OrganizationCard';

  import OrganizationIdentityHeader
    from '../detail/OrganizationIdentityHeader';

import ContactInfoField
    from '../contact/ContactInfoField';

import {

  colors,

  spacing,

  radius,

  getCategoryVisual,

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
// FILA DE INFORMACIÓN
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
// FILA DE ESTADO ADMINISTRATIVO
// ======================================================

function StatusField({

  label,

  value,

  icon,

  color,

}) {

  return (

    <View style={styles.statusRow}>

      <AppText

        variant="body"

        color={colors.textSecondary}

        style={styles.statusLabel}

      >

        {label}

      </AppText>


      <View style={styles.statusValue}>

        <AppIcon

          name={icon}

          size={17}

          color={color}

        />


        <AppText

          variant="body"

          color={color}

          style={styles.statusText}

        >

          {value}

        </AppText>

      </View>

    </View>

  );

}


// ======================================================
// ESTADOS ADMINISTRATIVOS
// ======================================================

const VERIFICACION = {

  PENDIENTE: {

    label: 'Pendiente',

    icon: 'time-outline',

    color: colors.warning,

    backgroundColor: colors.warningSoft,

  },

  VERIFICADA: {

    label: 'Verificada',

    icon: 'checkmark-circle-outline',

    color: colors.success,

    backgroundColor: colors.successSoft,

  },



};


const CUENTA = {

  ACTIVA: {

    label: 'Activa',

    icon: 'checkmark-circle-outline',

    color: colors.success,

  },

  BLOQUEADA: {

    label: 'Bloqueada',

    icon: 'lock-closed-outline',

    color: colors.error,

  },

};


const PERFIL = {

  PUBLICADO: {

    label: 'Publicado',

    icon: 'globe-outline',

    color: colors.primary,

  },
  SUSPENDIDO: {

  label: 'Suspendido',

  icon: 'lock-closed-outline',

  color: colors.error,

},

  OCULTO: {

    label: 'Oculto',

    icon: 'eye-off-outline',

    color: colors.warning,

  },

  BORRADOR: {

    label: 'Borrador',

    icon: 'document-outline',

    color: colors.textSecondary,

  },

  NO_PUBLICADO: {

  label: 'No publicado',

  icon: 'globe-outline',

  color: colors.textSecondary,

},

};


const ESTADO_DESCONOCIDO = {

  label: 'No disponible',

  icon: 'help-circle-outline',

  color: colors.textSecondary,

  backgroundColor: colors.surface,

};

// ======================================================
// CONFIGURACIÓN DE ACCIONES ADMINISTRATIVAS
// MEJORAS UI/UX - ACTIVIDAD 4.8
// ======================================================

const ACCIONES_ADMINISTRATIVAS = {

  APROBAR: {

    titulo: '¿Aprobar organización?',

    mensaje:
      'La organización quedará verificada y podrá acceder a las funcionalidades habilitadas para organizaciones aprobadas.',

    icono: 'checkmark-circle-outline',

    iconoConfirmar: 'checkmark-outline',

    color: colors.success,

    colorFondo: colors.successSoft,

    colorBoton: colors.primary,

    textoConfirmar: 'Confirmar aprobación',

    requiereMotivo: false,

  },


  RECHAZAR: {

    titulo: '¿Rechazar solicitud?',

    mensaje:
      'Se eliminarán el registro de la organización y su cuenta asociada. El correo electrónico y el CUIT quedarán disponibles para un nuevo registro.',

    advertencia:
      'Esta acción no se puede deshacer.',

    icono: 'alert-circle-outline',

    iconoConfirmar: 'trash-outline',

    color: colors.error,

    colorFondo: colors.errorSoft,

    colorBoton: colors.error,

    textoConfirmar: 'Rechazar definitivamente',

    requiereMotivo: false,

  },


  BLOQUEAR: {

    titulo: '¿Bloquear cuenta?',

   mensaje:
  'Se suspenderá el acceso y la visibilidad pública de la organización, sin eliminar su información.',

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
  'Se restablecerá el acceso a la cuenta y la visibilidad de los recursos habilitados.',

    icono: 'lock-open-outline',

    iconoConfirmar: 'checkmark-outline',

    color: colors.success,

    colorFondo: colors.successSoft,

    colorBoton: colors.primary,

    textoConfirmar: 'Confirmar rehabilitación',

    requiereMotivo: false,

  },
  OCULTAR_PERFIL: {

  titulo: '¿Ocultar perfil público?',

  mensaje:
    'El perfil dejará de estar disponible públicamente hasta que sea rehabilitado.',

  icono: 'eye-off-outline',

  iconoConfirmar: 'eye-off-outline',

  color: colors.error,

  colorFondo: colors.errorSoft,

  colorBoton: colors.error,

  textoConfirmar: 'Confirmar ocultamiento',

  requiereMotivo: true,

  etiquetaMotivo: 'Motivo del ocultamiento',

  placeholderMotivo: 'Ingresá el motivo del ocultamiento',

  ayudaMotivo:
    'La organización podrá consultar este motivo en su perfil.',

},

REHABILITAR_PERFIL: {

  titulo: '¿Rehabilitar perfil público?',

  mensaje:
    'El perfil recuperará el estado de publicación que tenía antes de ser ocultado.',

  icono: 'globe-outline',

  iconoConfirmar: 'checkmark-outline',

  color: colors.success,

  colorFondo: colors.successSoft,

  colorBoton: colors.primary,

  textoConfirmar: 'Confirmar rehabilitación',

  requiereMotivo: false,

},

};


// ======================================================
// DETALLE EXPANDIBLE DE ORGANIZACIÓN
// MEJORAS UI/UX - ACTIVIDAD 4.4
// ======================================================

export default function AdminOrganizationDetailOverlay({

  visible = false,

  organizacion,

  origin,

  onClose,

  compacta = true,

modoConsulta = false,

  loadingAccion = false,

  onAprobar,

  onRechazar,

  onBloquear,

onRehabilitar,

onOcultarPerfil,

onRehabilitarPerfil,

onSolicitudResuelta,

onEstadoActualizado,

}) {

// ======================================================
// ESTADOS DE CONFIRMACIÓN ADMINISTRATIVA
// MEJORAS UI/UX - ACTIVIDAD 4.8
// ======================================================

const [
  accionConfirmando,
  setAccionConfirmando,
] = useState(null);


const [
  procesando,
  setProcesando,
] = useState(false);


const [
  errorAccion,
  setErrorAccion,
] = useState(null);


const [
  motivoAccion,
  setMotivoAccion,
] = useState('');

const [
  resultadoExitoso,
  setResultadoExitoso,
] = useState(null);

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

  : ACCIONES_ADMINISTRATIVAS[accionConfirmando] || null;

const motivoValido =

  !configuracionAccion?.requiereMotivo ||

  motivoAccion.trim().length > 0;


const confirmacionDeshabilitada =

  ocupado || !motivoValido;


// ======================================================
// ABRIR CONFIRMACIÓN
// ======================================================

const mostrarConfirmacion = accion => {

  if (

    operacionEnCurso.current ||

    ocupado ||

    !ACCIONES_ADMINISTRATIVAS[accion]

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

  if (operacionEnCurso.current || ocupado) {

    return;

  }


  Keyboard.dismiss();

  setAccionConfirmando(null);

  setErrorAccion(null);

  setMotivoAccion('');

};

const cerrarResultadoExitoso = () => {

  if (!resultadoExitoso || ocupado) {

    return;

  }

  const resultado = resultadoExitoso;

  setResultadoExitoso(null);

  onEstadoActualizado?.(resultado);

};
// ======================================================
// CONFIRMAR ACCIÓN ADMINISTRATIVA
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

      case 'APROBAR':

        resultado = await onAprobar?.();

        break;


      case 'RECHAZAR':

        resultado = await onRechazar?.();

        break;


      case 'BLOQUEAR':

        resultado = await onBloquear?.(

          motivoAccion.trim()

        );

        break;


      case 'REHABILITAR':

        resultado = await onRehabilitar?.();

        break;

        case 'OCULTAR_PERFIL':

        resultado = await onOcultarPerfil?.(
          motivoAccion.trim()
        );

        break;


      case 'REHABILITAR_PERFIL':

        resultado = await onRehabilitarPerfil?.();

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


    const accionEjecutada =
      accionConfirmando;


    setAccionConfirmando(null);

    setMotivoAccion('');

    setErrorAccion(null);


    // Las operaciones de verificación pueden
    // eliminar la tarjeta o modificar su filtro.

    if (

      accionEjecutada === 'APROBAR' ||

      accionEjecutada === 'RECHAZAR'

    ) {

      onSolicitudResuelta?.(resultado);

    }


    // Las operaciones de cuenta conservan
    // la organización y actualizan su estado.

  else {

  setResultadoExitoso(resultado);

}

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

  if (!organizacion) {

    return null;

  }


  const nombre =

    organizacion.razon_social ||

    'Organización';

  // ======================================================
// IDENTIDAD VISUAL DEL PERFIL ADMINISTRATIVO
// MEJORAS UI/UX - ACTIVIDAD 5.4
// ======================================================

const mostrarIdentidadInstitucional =
    organizacion.estado_verificacion === 'VERIFICADA';





  const categorias =

    Array.isArray(organizacion.tipos_actividad)

      ? organizacion.tipos_actividad

          .map(tipo => tipo?.nombre)

          .filter(Boolean)

      : [];


  const visual = getCategoryVisual(

    categorias[0] || 'Voluntariado'

  );


  const verificacion =

    VERIFICACION[organizacion.estado_verificacion] ||

    ESTADO_DESCONOCIDO;


  const cuenta =

    CUENTA[organizacion.estado_cuenta] ||

    ESTADO_DESCONOCIDO;


// ======================================================
// DISPONIBILIDAD EFECTIVA DEL PERFIL PÚBLICO
// ======================================================

const perfilSuspendidoPorBloqueo =

  organizacion.estado_cuenta === 'BLOQUEADA' &&

  organizacion.estado_publicacion === 'PUBLICADO';


const estadoVisualPerfil =

  perfilSuspendidoPorBloqueo

    ? 'SUSPENDIDO'

    : organizacion.estado_publicacion;


const perfil =

  PERFIL[estadoVisualPerfil] ||

  (
    organizacion.id_perfil_publico == null

      ? {

          label: 'Sin perfil',

          icon: 'globe-outline',

          color: colors.textSecondary,

        }

      : ESTADO_DESCONOCIDO
  );


// ======================================================
// RENDER
// ======================================================

  return (

    <ExpandableCardOverlay

      visible={visible}

      origin={origin}

      horizontalMargin={12}

      verticalMargin={16}

      backdropOpacity={0.52}

     openDuration={380}
   closeDisabled={
  ocupado ||
  !!accionConfirmando ||
  !!resultadoExitoso
}

closeDuration={320}

      onClose={onClose}

      compactContent={

        <OrganizationCard

          organizacion={organizacion}

          variante="admin"

          compacta={compacta}

          deshabilitarAcciones

          style={styles.previewCard}

        />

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

          {!mostrarIdentidadInstitucional && (
          <View

            style={[

              styles.header,

              {

                backgroundColor:
                  visual.backgroundColor,

              },

            ]}

          >

            <View

              pointerEvents="none"

              style={[

                styles.decorationLarge,

                {

                  backgroundColor:
                    visual.iconColor,

                },

              ]}

            />


            <View

              pointerEvents="none"

              style={[

                styles.decorationSmall,

                {

                  backgroundColor:
                    visual.iconColor,

                },

              ]}

            />


            <View style={styles.topRow}>

              <View style={styles.identifier}>

                <AppIcon

                  name="business-outline"

                  size={20}

                  color={visual.iconColor}

                />


                <AppText

                  variant="label"

                  color={visual.iconColor}

                  style={styles.eyebrow}

                >

                  DETALLE DE ORGANIZACIÓN

                </AppText>

              </View>


              <Pressable

                accessibilityRole="button"

                accessibilityLabel="Cerrar detalle de organización"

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


           {!mostrarIdentidadInstitucional && (

    <AppText
        variant="screenTitle"
        color={visual.iconColor}
        style={styles.title}
    >
        {nombre}
    </AppText>

)}

            <View

              style={[

                styles.verificationBadge,

                {

                  backgroundColor:
                    verificacion.backgroundColor,

                },

              ]}

            >

              <AppIcon

                name={verificacion.icon}

                size={17}

                color={verificacion.color}

              />


              <AppText

                variant="caption"

                color={verificacion.color}

              >

                {verificacion.label}

              </AppText>

            </View>

          </View>
          )}

          {/* ==========================================
              CONTENIDO DESPLAZABLE
          ========================================== */}

        {!contentReady ? (

  <View

    style={styles.detailSkeletonContainer}

    pointerEvents="none"

  >

    <SkeletonLoader

      variant="adminOrganizationDetail"

      loadingLabel="Preparando detalle de organización"

    />

  </View>

) : (

  <ScrollView

              style={styles.scroll}

              contentContainerStyle={
                styles.scrollContent
              }

              showsVerticalScrollIndicator={false}

              keyboardShouldPersistTaps="handled"

            >
              {/* IDENTIDAD VISUAL INSTITUCIONAL */}
{/* IDENTIDAD VISUAL INSTITUCIONAL */}

{mostrarIdentidadInstitucional && (

    <OrganizationIdentityHeader

        organizacion={organizacion}

        variante="admin"


        statusContent={(

            <View

                style={[

                    styles.verificationBadge,

                    {

                        backgroundColor:
                            verificacion.backgroundColor,

                    },

                ]}

            >

                <AppIcon

                    name={verificacion.icon}

                    size={17}

                    color={verificacion.color}

                />

                <AppText

                    variant="caption"

                    color={verificacion.color}

                >

                    {verificacion.label}

                </AppText>

            </View>

        )}

    />

)}

             {/* SEPARADOR DE IDENTIDAD INSTITUCIONAL */}

{mostrarIdentidadInstitucional && (

    <View style={styles.identityDivider} />

)}
              <DetailSection title="Información institucional">

                <DetailField

                  label="Razón social"

                  value={organizacion.razon_social}

                />


                <DetailField

                  label="CUIT"

                  value={organizacion.cuit}

                />


                <DetailField

                  label="Tipos de actividad"

                  value={categorias.join(', ')}

                />


                <DetailField

                  label="Descripción institucional"

                  value={organizacion.descripcion}

                />

              </DetailSection>


              <DetailSection title="Información de contacto">

    <ContactInfoField

        type="email"

        label="Correo institucional"

        value={organizacion.email}

        fallback="No informado"

    />

    <ContactInfoField

        type="phone"

        label="Celular institucional"

        value={organizacion.telefono}

        allowWhatsApp

        fallback="No informado"

    />

                <DetailField

                  label="Dirección"

                  value={organizacion.direccion}

                />


                <DetailField

                  label="Localidad"

                  value={organizacion.localidad}

                />


                <DetailField

                  label="Provincia"

                  value={organizacion.provincia}

                />

              </DetailSection>


              <DetailSection title="Información de registro">

                <DetailField

                  label="Fecha de registro"

                  value={formatearFecha(
                    organizacion.creado_en
                  )}

                />


                <DetailField

                  label="Última actualización institucional"

                  value={formatearFecha(
                    organizacion.actualizado_en
                  )}

                />

              </DetailSection>


              <DetailSection title="Estado administrativo">

                <StatusField

                  label="Verificación"

                  value={verificacion.label}

                  icon={verificacion.icon}

                  color={verificacion.color}

                />


                <StatusField

                  label="Cuenta"

                  value={cuenta.label}

                  icon={cuenta.icon}

                  color={cuenta.color}

                />


                <StatusField

                  label="Perfil público"

                  value={perfil.label}

                  icon={perfil.icon}

                  color={perfil.color}

                />


                <AppText

                  variant="caption"

                  color={colors.textSecondary}

                  style={styles.helpText}

                >

                  La verificación institucional, el estado
                  de cuenta y la publicación del perfil
                  representan estados administrativos diferentes.

                </AppText>

         {perfilSuspendidoPorBloqueo && (
<AppText
  variant="caption"
  color={colors.textSecondary}
  style={{
    marginVertical: spacing.xs,
  }}
>
  La visibilidad del perfil público se encuentra
  suspendida debido al bloqueo de la cuenta.
</AppText>

)}


           


                {!!organizacion.motivo_bloqueo && (

                  <DetailField

                    label="Motivo del bloqueo"

                    value={organizacion.motivo_bloqueo}

                  />

                )}


                {!!organizacion.motivo_ocultamiento && (

                  <DetailField

                    label="Motivo del ocultamiento"

                    value={organizacion.motivo_ocultamiento}

                  />

                )}

              </DetailSection>
{!modoConsulta &&
  organizacion.estado_verificacion === 'PENDIENTE' && (

  <DetailSection title="Verificación institucional">

    <AppText

      variant="secondary"

      color={colors.textSecondary}

      style={styles.verificationHelp}

    >

      Revisá la información de registro antes de resolver
      esta solicitud.

    </AppText>


   <AnimatedPressable

  accessibilityRole="button"

  accessibilityLabel="Aprobar organización"

  disabled={
    ocupado || !interactionReady
  }

  onPress={() =>
    mostrarConfirmacion('APROBAR')
  }

  style={[
    styles.actionButton,
    styles.approveButton,
  ]}

>

  <AppText
    variant="body"
    color={colors.white}
    style={styles.actionButtonText}
  >

    Aprobar organización

  </AppText>

</AnimatedPressable>


<AnimatedPressable

  accessibilityRole="button"

  accessibilityLabel="Rechazar solicitud"

  disabled={
    ocupado || !interactionReady
  }

  onPress={() =>
    mostrarConfirmacion('RECHAZAR')
  }

  style={[
    styles.actionButton,
    styles.rejectButton,
  ]}

>

  <AppText
    variant="body"
    color={colors.error}
    style={styles.actionButtonText}
  >

    Rechazar solicitud

  </AppText>

</AnimatedPressable>

  </DetailSection>

)}


{/* ==========================================
    MODERACIÓN DEL PERFIL PÚBLICO
    MEJORAS UI/UX - ACTIVIDAD 4.10
========================================== */}

{!modoConsulta &&
 organizacion.estado_verificacion === 'VERIFICADA' &&
 organizacion.estado_cuenta === 'ACTIVA' &&
 !!organizacion.id_perfil_publico &&
 ['PUBLICADO', 'NO_PUBLICADO', 'OCULTO'].includes(
   organizacion.estado_publicacion
 ) && (

  <DetailSection title="Moderación del perfil público">

    {['PUBLICADO', 'NO_PUBLICADO'].includes(
      organizacion.estado_publicacion
    ) && (

      <>

        <AppText

          variant="secondary"

          color={colors.textSecondary}

          style={styles.verificationHelp}

        >

          Podés restringir la publicación del perfil
          sin bloquear la cuenta de la organización.

        </AppText>

        <AnimatedPressable

          accessibilityRole="button"

          accessibilityLabel="Ocultar perfil público"

          disabled={ocupado || !interactionReady}

          onPress={() =>
            mostrarConfirmacion('OCULTAR_PERFIL')
          }

          style={[
            styles.actionButton,
            styles.rejectButton,
          ]}

        >

          <AppText

            variant="body"

            color={colors.error}

            style={styles.actionButtonText}

          >

            Ocultar perfil público

          </AppText>

        </AnimatedPressable>

      </>

    )}

    {organizacion.estado_publicacion === 'OCULTO' && (

      <>

        <AppText

          variant="secondary"

          color={colors.textSecondary}

          style={styles.verificationHelp}

        >

          El perfil se encuentra oculto administrativamente.
          Podés restablecer su estado anterior.

        </AppText>

        <AnimatedPressable

          accessibilityRole="button"

          accessibilityLabel="Rehabilitar perfil público"

          disabled={ocupado || !interactionReady}

          onPress={() =>
            mostrarConfirmacion('REHABILITAR_PERFIL')
          }

          style={[
            styles.actionButton,
            styles.approveButton,
          ]}

        >

          <AppText

            variant="body"

            color={colors.white}

            style={styles.actionButtonText}

          >

            Rehabilitar perfil público

          </AppText>

        </AnimatedPressable>

      </>

    )}

  </DetailSection>

)}

{/* ==========================================
    GESTIÓN DE CUENTA
    MEJORAS UI/UX - ACTIVIDAD 4.8
========================================== */}

{!modoConsulta &&
  organizacion.estado_verificacion === 'VERIFICADA' && (

  <DetailSection title="Gestión de cuenta">

    {organizacion.estado_cuenta === 'ACTIVA' && (

      <>

        <AppText

          variant="secondary"

          color={colors.textSecondary}

          style={styles.verificationHelp}

        >

          Podés restringir el acceso de esta organización
          sin eliminar su información institucional.

        </AppText>


        <AnimatedPressable

          accessibilityRole="button"

          accessibilityLabel="Bloquear cuenta"

          disabled={ocupado || !interactionReady}

          onPress={() =>

            mostrarConfirmacion('BLOQUEAR')

          }

          style={[

            styles.actionButton,

            styles.rejectButton,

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


    {organizacion.estado_cuenta === 'BLOQUEADA' && (

      <>

        <AppText

          variant="secondary"

          color={colors.textSecondary}

          style={styles.verificationHelp}

        >

          La cuenta se encuentra bloqueada. Podés
          restablecer su acceso mediante la rehabilitación.

        </AppText>


        <AnimatedPressable

          accessibilityRole="button"

          accessibilityLabel="Rehabilitar cuenta"

          disabled={ocupado || !interactionReady}

          onPress={() =>

            mostrarConfirmacion('REHABILITAR')

          }

          style={[

            styles.actionButton,

            styles.approveButton,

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


          {/* CIERRE DEL PERFIL INSTITUCIONAL */}

{mostrarIdentidadInstitucional && (

    <Pressable

        accessibilityRole="button"

        accessibilityLabel="Cerrar detalle de organización"

        disabled={

            !interactionReady ||

            ocupado ||

            !!accionConfirmando ||

            !!resultadoExitoso

        }

        onPress={requestClose}

        style={[

            styles.closeButton,

            styles.floatingCloseButton,

        ]}

    >

        <AppIcon

            name="close-outline"

            size={25}

            color={colors.textSecondary}

        />

    </Pressable>

)}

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


          {/* ORGANIZACIÓN */}

          <AppText

            variant="secondary"

            color={colors.textSecondary}

            align="center"

          >

            {nombre}

          </AppText>


          {/* CONSECUENCIAS */}

          <AppText

            variant="body"

            color={colors.textSecondary}

            align="center"

            style={styles.confirmationMessage}

          >

            {configuracionAccion.mensaje}

          </AppText>


          {/* ADVERTENCIA */}

          {!!configuracionAccion.advertencia && (

            <View style={styles.warningContainer}>

              <AppIcon

                name="information-circle-outline"

                size={20}

                color={colors.error}

              />

              <AppText

                variant="caption"

                color={colors.error}

                style={styles.flexText}

              >

                {configuracionAccion.advertencia}

              </AppText>

            </View>

          )}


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


          {/* ERROR DE OPERACIÓN */}

          {!!errorAccion && (

            <View style={styles.warningContainer}>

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

  margin: 0,

  borderWidth: 0,

  elevation: 0,

  shadowOpacity: 0,

  overflow: 'hidden',

},

  header: {

    padding: spacing.lg,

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

    opacity: 0.08,

  },


  decorationSmall: {

    position: 'absolute',

    width: 150,

    height: 150,

    borderRadius: 75,

    bottom: -95,

    left: -35,

    opacity: 0.08,

  },


  topRow: {

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'space-between',

    gap: spacing.sm,

  },


  identifier: {

    flex: 1,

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


  title: {

    fontSize: 26,

    lineHeight: 34,

  },


  locationRow: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.xs,

  },


  flexText: {

    flex: 1,

  },


  verificationBadge: {

    alignSelf: 'flex-start',

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.xs,

    paddingHorizontal: spacing.sm,

    paddingVertical: 6,

    borderRadius: radius.full,

  },


 detailSkeletonContainer: {

  flex: 1,

  width: '100%',

  backgroundColor: colors.surface,

  overflow: 'hidden',

},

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

    marginBottom: spacing.md,

  },


  field: {

    paddingVertical: spacing.sm,

    gap: spacing.xxs,

  },


  fieldValue: {

    lineHeight: 22,

  },


 statusRow: {

  flexDirection: 'row',

  alignItems: 'center',

  justifyContent: 'space-between',

  gap: spacing.sm,

  paddingVertical: spacing.sm,

},


statusLabel: {

  flex: 1,

  minWidth: 0,

},


statusValue: {

  width: '40%',

  flexDirection: 'row',

  alignItems: 'center',

  justifyContent: 'flex-start',

  gap: spacing.xs,

},


statusText: {

  flex: 1,

  minWidth: 0,

},


  helpText: {

    marginTop: spacing.sm,

    lineHeight: 19,

  },
identityDivider: {
    alignSelf: 'stretch',
    height: 1,
    backgroundColor: colors.border,
    marginHorizontal: spacing.lg,
},
  // ======================================================
// ACCIONES ADMINISTRATIVAS
// ======================================================

verificationHelp: {

  marginBottom: spacing.md,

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

  textAlign: 'center',

  fontFamily: 'Inter_600SemiBold',

},

approveButton: {

  backgroundColor: colors.primary,

  borderColor: colors.primary,

},

rejectButton: {

  borderColor: colors.error,

  backgroundColor: colors.surface,

},

cancelButton: {

  backgroundColor: colors.surface,

  borderWidth: 1,

  borderColor: colors.border,

},


disabledButton: {

  opacity: 0.65,

},


// ======================================================
// CONFIRMACIÓN DE SOLICITUDES
// ======================================================

confirmationBackdrop: {

  ...StyleSheet.absoluteFillObject,

  zIndex: 100,

  backgroundColor: 'rgba(15, 23, 42, 0.48)',

  alignItems: 'center',

  justifyContent: 'center',

  padding: spacing.md,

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
confirmationAnimation: {

  width: '100%',

  maxWidth: 420,

  alignSelf: 'center',

},
// ======================================================
// FORMULARIO DE BLOQUEO
// MEJORAS UI/UX - ACTIVIDAD 4.8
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


// ======================================================
// DESPLAZAMIENTO DE CONFIRMACIÓN
// ======================================================

confirmationScroll: {

  width: '100%',

  flex: 1,

},


confirmationScrollContent: {

  flexGrow: 1,

  justifyContent: 'center',

  alignItems: 'center',

},
floatingCloseButton: {

    position: 'absolute',

    top: spacing.md,

    right: spacing.md,

    zIndex: 10,

    backgroundColor: colors.white,

    borderWidth: 1,

    borderColor: colors.border,

},

});