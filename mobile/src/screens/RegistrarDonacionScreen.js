import React, {
  useRef,
  useState,
  useEffect,
  useLayoutEffect,
} from 'react';

import {
  View,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Keyboard,
  Platform,
  BackHandler,
  ActivityIndicator,
  useWindowDimensions,
} from 'react-native';

import {
  BACKEND_URL,
} from '../config/api';

import {
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

// ======================================================
// COMPONENTES GENERALES
// ======================================================

import AppText from '../components/ui/AppText';

import AppIcon from '../components/ui/AppIcon';

import AppButton from '../components/ui/AppButton';

import ConfirmModal
  from '../components/ConfirmModal';

import ScreenTransition
  from '../components/motion/ScreenTransition';


// ======================================================
// COMPONENTES REUTILIZABLES DE FORMULARIOS
// ======================================================

import FormHeader
  from '../components/forms/FormHeader';

import FormStepIndicator
  from '../components/forms/FormStepIndicator';

import FormFooter
  from '../components/forms/FormFooter';

  import FormSuccessModal
  from '../components/forms/FormSuccessModal';

// ======================================================
// COMPONENTES ESPECÍFICOS DE DONACIONES
// ======================================================

import DonationRecipientCard
  from '../components/donations/form/DonationRecipientCard';

import DonationContributionStep
  from '../components/donations/form/DonationContributionStep';

import DonationAvailabilityStep
  from '../components/donations/form/DonationAvailabilityStep';

import DonationReviewStep
  from '../components/donations/form/DonationReviewStep';


// ======================================================
// LÓGICA Y SISTEMA DE DISEÑO
// ======================================================

import useDonationForm
  from '../hooks/useDonationForm';

import {
  DONATION_STEPS,
} from '../utils/donationFormValidation';

import {
  colors,
  spacing,
  radius,
} from '../theme';


// ======================================================
// CONFIGURACIÓN DE ETAPAS
// ======================================================

const ETAPAS_DONACION = [

  'Tu aporte',

  'Disponibilidad',

  'Confirmación',

];

const CATEGORIAS_VACIAS = [];


// ======================================================
// MENSAJES DE PROCESAMIENTO
// ======================================================

const MENSAJES_REGISTRO = {

  PREPARANDO:
    'Preparando tu donación...',

  REGISTRANDO_UBICACION:
    'Registrando ubicación...',

  ENVIANDO_DONACION:
    'Enviando tu donación...',

  SUBIENDO_IMAGEN:
    'Adjuntando fotografía...',

  COMPLETADO:
    'Donación registrada.',

};


// ======================================================
// REGISTRAR DONACIÓN - V06
// MEJORAS UI/UX - ACTIVIDAD 2.4
// ======================================================

export default function RegistrarDonacionScreen({

  organizacion,

  categorias = CATEGORIAS_VACIAS,

  loadingCategorias = false,

  loadingRegistro = false,

  onVolver,

  onRegistrar,

  onVerMisDonaciones,

  onSesionInvalida,

  showAlert,

}) {


  // ====================================================
  // HOOK CENTRAL DEL FORMULARIO
  // ====================================================

  const formulario = useDonationForm({

    organizacion,

    categorias,

    loadingRegistro,

    onRegistrar,

    onVolver,

  });


  const {

    datos,

    errores,

    etapaActual,

    direccionTransicion,

    etapasCompletadas,

    nombreOrganizacion,

    organizacionVerificada,

    categoriasValidas,

    bloqueado,

    procesandoRegistro,

    faseRegistro,

    registroPendienteConfirmacion,
    donacionRegistrada,

registroCompletado,

imagenPendiente,

advertenciaRegistro,

sesionInvalida,

errorRegistro,

reintentarImagen,

finalizarSinImagen,

    confirmacionSalidaVisible,

    esPrimeraEtapa,

    esUltimaEtapa,

    navegacionBloqueada,

    editandoDesdeResumen,

    textoAccionPrincipal,

    accionPrincipalDeshabilitada,

    manejarVolver,

    ejecutarAccionPrincipal,

    retrocederEtapa,

    solicitarSalida,

    cancelarSalida,

    confirmarSalida,

  } = formulario;


  // ====================================================
  // REFERENCIAS Y DIMENSIONES
  // ====================================================

  const scrollRef = useRef(null);
  // ======================================================
// CONTROL DE NAVEGACIÓN POSTERIOR AL REGISTRO
// ======================================================

const salidaResultadoEnCurso =
  useRef(false);

const [
  navegandoResultado,
  setNavegandoResultado,
] = useState(false);


const manejarSalidaResultado = async destino => {

  if (
    salidaResultadoEnCurso.current ||
    typeof destino !== 'function'
  ) {

    return false;

  }

  salidaResultadoEnCurso.current = true;

  setNavegandoResultado(true);

  try {

    const resultado = await destino();

    return resultado !== false;

  }

  catch (error) {

    showAlert?.(

      'error',

      'No pudimos continuar',

      'Intentá nuevamente.',

    );

    return false;

  }

  finally {

    salidaResultadoEnCurso.current = false;

    setNavegandoResultado(false);

  }

};

  const etapaAnterior = useRef(etapaActual);

  const { height, fontScale } =
    useWindowDimensions();


  // ====================================================
  // ESTADOS DERIVADOS
  // ====================================================

  const registroActivo =

    procesandoRegistro ||

    loadingRegistro;

    // ======================================================
// INFORMACIÓN DEL RESULTADO DEL REGISTRO
// ======================================================

const ESTADOS_DONACION = {

  PENDIENTE:
    'Pendiente de revisión',

  ACEPTADA:
    'Aceptada',

  RECHAZADA:
    'Rechazada',

  COORDINADA:
    'Coordinada',

  RECIBIDA:
    'Recibida',

};


const estadoDonacionVisible =

  ESTADOS_DONACION[
    donacionRegistrada?.estado
  ] ||

  'Registrada';

// ======================================================
// LOGO DE LA ORGANIZACIÓN DESTINATARIA
// ======================================================

const imagenesOrganizacion =

  Array.isArray(organizacion?.imagenes)

    ? organizacion.imagenes

    : [];


const logoOrganizacion =

  imagenesOrganizacion.find(
    imagen => imagen?.tipo === 'LOGO'
  );


const logoUrl =

  typeof logoOrganizacion?.url === 'string'

    ? logoOrganizacion.url.trim()

    : '';


const logoUri =

  /^https?:\/\//i.test(logoUrl)

    ? logoUrl

    : logoUrl.startsWith('/uploads/')

      ? `${BACKEND_URL.replace(/\/+$/, '')}${logoUrl}`

      : null;

  const controlesDeshabilitados =

    bloqueado ||

    registroPendienteConfirmacion;


  const mensajeRegistro =

    MENSAJES_REGISTRO[faseRegistro] ||

    'Enviando tu donación...';


  const organizacionDisponible =

    Boolean(organizacion?.id_organizacion) &&

    organizacionVerificada;


  const sinCategorias =

    !loadingCategorias &&

    categoriasValidas.length === 0;


  const mostrarFormulario =

    !loadingCategorias &&

    organizacionDisponible &&

    !sinCategorias;


  const compactarEncabezado =

    height < 570 ||

    fontScale > 1.3;

    const insets = useSafeAreaInsets();


  // ====================================================
  // DESPLAZAMIENTO AL CAMBIAR DE ETAPA
  // ====================================================

  useLayoutEffect(() => {

    if (etapaAnterior.current === etapaActual) {

      return;

    }


    etapaAnterior.current = etapaActual;


    Keyboard.dismiss();


    const frame = requestAnimationFrame(() => {

      scrollRef.current?.scrollTo({

        y: 0,

        animated: false,

      });

    });


    return () => {

      cancelAnimationFrame(frame);

    };

  }, [etapaActual]);


  // ====================================================
  // CONTROL DE RETROCESO NATIVO EN ANDROID
  // ====================================================

  useEffect(() => {

    const subscription = BackHandler.addEventListener(

      'hardwareBackPress',

      () => {

        Keyboard.dismiss();

        manejarVolver();

        // Consumir el evento incluso cuando
        // el formulario no permita retroceder.

        return true;

      }

    );


    return () => {

      subscription.remove();

    };

  }, [manejarVolver]);


  // ====================================================
  // MANEJAR ACCIÓN PRINCIPAL
  // ====================================================

  const manejarAccionPrincipal = () => {

    if (accionPrincipalDeshabilitada) {

      return;

    }


    Keyboard.dismiss();

    ejecutarAccionPrincipal();

  };


  // ====================================================
  // MANEJAR ACCIÓN ANTERIOR
  // ====================================================

  const manejarAnterior = () => {

    if (navegacionBloqueada) {

      return;

    }


    Keyboard.dismiss();

    retrocederEtapa();

  };


  // ====================================================
  // MANEJAR RETROCESO DEL ENCABEZADO
  // ====================================================
const manejarRetrocesoEncabezado = () => {
  Keyboard.dismiss();

  if (confirmacionSalidaVisible) {
    cancelarSalida();
    return;
  }

  solicitarSalida();
};


  // ====================================================
  // ESTADO DE CARGA DE CATEGORÍAS
  // ====================================================

  if (loadingCategorias) {

    return (

      <View style={styles.container}>

        <FormHeader

          title="Nueva donación"

  

          onBack={manejarRetrocesoEncabezado}

          backDisabled={registroActivo}
          variant="primary"
            compact

        />


        <View style={styles.centeredState}>

          <View style={styles.stateIcon}>

            <ActivityIndicator

              color={colors.primary}

              size="large"

            />

          </View>


          <AppText

            variant="subtitle"

            color={colors.textStrong}

            align="center"

          >

            Preparando tu donación

          </AppText>


          <AppText

            variant="secondary"

            color={colors.textSecondary}

            align="center"

          >

            Estamos cargando las categorías disponibles.

          </AppText>

        </View>

      </View>

    );

  }


  // ====================================================
  // ORGANIZACIÓN O CATEGORÍAS NO DISPONIBLES
  // ====================================================

  if (!mostrarFormulario) {

    return (

      <View style={styles.container}>

        <FormHeader

          title="Nueva donación"

          variant="primary"
        compact

          onBack={manejarRetrocesoEncabezado}

        />


        <View style={styles.centeredState}>

          <View

            style={[

              styles.stateIcon,

              styles.stateIconError,

            ]}

          >

            <AppIcon

              name="alert-circle-outline"

              size={38}

              color={colors.error}

            />

          </View>


          <AppText

            variant="subtitle"

            color={colors.textStrong}

            align="center"

          >

            {

              !organizacionDisponible

                ? 'Organización no disponible'

                : 'No hay categorías disponibles'

            }

          </AppText>


          <AppText

            variant="secondary"

            color={colors.textSecondary}

            align="center"

          >

            {

              !organizacionDisponible

                ? 'No pudimos identificar una organización habilitada para recibir donaciones.'

                : 'No pudimos cargar las categorías necesarias. Regresá e intentá nuevamente.'

            }

          </AppText>


          <AppButton

            title="Volver"

            variant="outline"

            iconLeft="arrow-back-outline"

            onPress={solicitarSalida}

            style={styles.stateButton}

          />

        </View>

      </View>

    );

  }


  // ====================================================
  // PRESENTACIÓN DEL FORMULARIO
  // ====================================================

  return (

    <KeyboardAvoidingView

      style={[
        styles.container,
        {
          paddingBottom: insets.bottom,
        },
      ]}

      enabled={Platform.OS === 'ios'}

      behavior={
        Platform.OS === 'ios'
          ? 'padding'
          : undefined
      }

    >


      {/* ================================================
          ENCABEZADO FIJO
      ================================================ */}

<FormHeader
  title="Nueva donación"
  variant="primary"
  compact
  onBack={manejarRetrocesoEncabezado}
  backDisabled={
    registroActivo ||
    formulario.seleccionandoImagen
  }
>

  <FormStepIndicator
    variant="inverse"
    steps={ETAPAS_DONACION}
    currentStep={etapaActual}
    completedSteps={etapasCompletadas}
    compact={compactarEncabezado}
  />

</FormHeader>
      {/* ================================================
          CONTENIDO DESPLAZABLE
      ================================================ */}

      <ScrollView

        ref={scrollRef}

        style={styles.scrollArea}

        contentContainerStyle={
          styles.scrollContent
        }

        keyboardShouldPersistTaps="handled"

        keyboardDismissMode="on-drag"

        showsVerticalScrollIndicator={false}

      >

        <View style={styles.content}>


          {/* IDENTIDAD DE LA ORGANIZACIÓN */}

       <DonationRecipientCard
  nombre={nombreOrganizacion}
  logoUri={logoUri}
/>


          {/* ============================================
              TRANSICIÓN ENTRE ETAPAS
          ============================================ */}

          <ScreenTransition

            transitionKey={etapaActual}

            direction={direccionTransicion}

            duration={240}

            offset={16}

            style={styles.transitionContent}

          >


            {/* ==========================================
                ETAPA 1 - TU APORTE
            ========================================== */}

            {etapaActual ===
              DONATION_STEPS.APORTE && (

                <DonationContributionStep

                  datos={datos}

                  errores={errores}

                  categorias={categoriasValidas}

                  onCambiarCampo={
                    formulario.actualizarCampo
                  }

                  onSeleccionarCategoria={
                    formulario.seleccionarCategoria
                  }

                  disabled={controlesDeshabilitados}

                />

            )}


            {/* ==========================================
                ETAPA 2 - DISPONIBILIDAD
            ========================================== */}

            {etapaActual ===
              DONATION_STEPS.DISPONIBILIDAD && (

                <DonationAvailabilityStep

                  formulario={formulario}

                  disabled={controlesDeshabilitados}

                />

            )}


            {/* ==========================================
                ETAPA 3 - CONFIRMACIÓN
            ========================================== */}

            {etapaActual ===
              DONATION_STEPS.CONFIRMACION && (

                <DonationReviewStep

                  formulario={formulario}

                  disabled={registroActivo}

                />

            )}

          </ScreenTransition>

        </View>

      </ScrollView>


      {/* ================================================
          BARRA INFERIOR FIJA
      ================================================ */}

      <FormFooter

        primaryLabel={textoAccionPrincipal}

        primaryIcon={

          esUltimaEtapa

            ? 'checkmark-circle-outline'

            : editandoDesdeResumen

              ? 'checkmark-outline'

              : 'arrow-forward-outline'

        }

        primaryIconPosition={

          esUltimaEtapa ||
          editandoDesdeResumen

            ? 'left'

            : 'right'

        }

        onPrimary={manejarAccionPrincipal}

        primaryDisabled={accionPrincipalDeshabilitada}

        showSecondary={

          !esPrimeraEtapa &&

          !editandoDesdeResumen &&

          !registroPendienteConfirmacion

        }

        secondaryLabel="Anterior"

        onSecondary={manejarAnterior}

        secondaryDisabled={navegacionBloqueada}

        loading={registroActivo}

        loadingTitle="..."

        loadingMessage={mensajeRegistro}

       helperText={
          registroPendienteConfirmacion
            ? 'Reintentá la misma operación para confirmar el envío.'
            : undefined
        }

      />


      {/* ================================================
          CONFIRMACIÓN DE ABANDONO
      ================================================ */}

  <ConfirmModal

  visible={confirmacionSalidaVisible}

  title={

    registroPendienteConfirmacion

      ? '¿Salir sin confirmar el envío?'

      : '¿Salir de la donación?'

  }

  message={

    registroPendienteConfirmacion

      ? 'Es posible que tu donación ya haya sido registrada. Si salís, perderás la posibilidad de recuperar este envío desde el formulario. Consultá Mis donaciones antes de crear otra.'

      : 'Los datos que ingresaste todavía no fueron enviados. Si salís del formulario, perderás esta información.'

  }

  confirmText={

    registroPendienteConfirmacion

      ? 'Salir'

      : 'Descartar y salir'

  }

  cancelText="Cancelar"

  icon="alert-circle-outline"

  destructive

  loading={registroActivo}

  onCancel={cancelarSalida}

  onConfirm={confirmarSalida}

/>
{/* =====================================================
    RESULTADO DEL REGISTRO DE DONACIÓN
===================================================== */}

<FormSuccessModal

  visible={
    !sesionInvalida &&
    (
      registroCompletado ||
      imagenPendiente
    )
  }

  tone={
    imagenPendiente
      ? 'warning'
      : 'success'
  }

  title={
    imagenPendiente
      ? 'Tu donación ya fue registrada'
      : '¡Gracias por tu aporte!'
  }

  message={
    imagenPendiente

      ? 'No pudimos confirmar la carga de la fotografía. Podés reintentar sin volver a registrar la donación.'

      : 'Tu donación fue enviada correctamente a la organización.'
  }

  primaryLabel={
    imagenPendiente
      ? 'Reintentar imagen'
      : 'Ver mis donaciones'
  }

  primaryIcon={
    imagenPendiente
      ? 'refresh-outline'
      : 'arrow-forward-outline'
  }

  onPrimary={
    imagenPendiente

      ? reintentarImagen

      : () => manejarSalidaResultado(
          onVerMisDonaciones
        )
  }

  secondaryLabel={
    imagenPendiente
      ? 'Finalizar sin confirmar imagen'
      : 'Volver'
  }

  onSecondary={
    imagenPendiente

      ? finalizarSinImagen

      : () => manejarSalidaResultado(
          onVolver
        )
  }

  loading={
    registroActivo ||
    navegandoResultado
  }

  loadingTitle={
    imagenPendiente
      ? 'Adjuntando imagen...'
      : 'Cargando...'
  }

  onRequestClose={() => {

    if (
      registroCompletado &&
      !registroActivo &&
      !navegandoResultado
    ) {

      manejarSalidaResultado(onVolver);

    }

  }}

>

  <View style={styles.resultDetails}>

    {/* ORGANIZACIÓN */}

    <AppText

      variant="caption"

      color={colors.textSecondary}

    >

      Organización

    </AppText>

    <AppText

      variant="subtitle"

      color={colors.textStrong}

      style={styles.resultValue}

    >

      {nombreOrganizacion}

    </AppText>


    <View style={styles.resultDivider} />


    {/* ESTADO */}

    <AppText

      variant="caption"

      color={colors.textSecondary}

    >

      Estado

    </AppText>


    <View style={styles.resultStatus}>

      <AppIcon

        name={
          donacionRegistrada?.estado === 'PENDIENTE'
            ? 'time-outline'
            : 'checkmark-circle-outline'
        }

        size={19}

        color={colors.primary}

      />

      <AppText

        variant="body"

        color={colors.primaryDark}

        style={styles.resultStatusText}

      >

        {estadoDonacionVisible}

      </AppText>

    </View>


    {/* ADVERTENCIA DE IMAGEN */}

    {Boolean(advertenciaRegistro) && (

      <View style={styles.resultWarning}>

        <AppIcon

          name="information-circle-outline"

          size={18}

          color={colors.warning}

        />

        <AppText

          variant="caption"

          color={colors.warning}

          style={styles.resultWarningText}

        >

          {advertenciaRegistro}

        </AppText>

      </View>

    )}

  </View>

</FormSuccessModal>


{/* =====================================================
    SESIÓN NO DISPONIBLE
===================================================== */}

<FormSuccessModal

  visible={sesionInvalida}

  tone="warning"

  title="Tu sesión no está disponible"

  message={

    donacionRegistrada?.id_donacion

      ? 'Tu donación ya fue registrada. Volvé a iniciar sesión para consultar su estado.'

      : registroPendienteConfirmacion

        ? 'No pudimos confirmar el envío. Iniciá sesión nuevamente y revisá Mis donaciones antes de crear otra.'

        : 'Necesitás iniciar sesión nuevamente para registrar tu donación.'

  }

  primaryLabel="Volver a iniciar sesión"

  primaryIcon="log-in-outline"

  onPrimary={() =>

    manejarSalidaResultado(
      onSesionInvalida
    )

  }

  loading={navegandoResultado}

/>

    </KeyboardAvoidingView>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  container: {
  flex: 1,
  width: '100%',
  backgroundColor: colors.white,
},


  // ÁREA DESPLAZABLE

  scrollArea: {

    flex: 1,

    width: '100%',

  },

scrollContent: {
  flexGrow: 1,
  paddingHorizontal: spacing.md,
  paddingTop: spacing.xs,
  paddingBottom: spacing.lg,
},

content: {
  width: '100%',
  maxWidth: 700,
  alignSelf: 'center',
  gap: spacing.sm,
},
  transitionContent: {

    width: '100%',

  },


  // ESTADOS DE CARGA Y ERROR

  centeredState: {

    flex: 1,

    width: '100%',

    maxWidth: 450,

    alignSelf: 'center',

    alignItems: 'center',

    justifyContent: 'center',

    gap: spacing.sm,

    padding: spacing.xl,

  },

  stateIcon: {

    width: 82,

    height: 82,

    borderRadius: radius.full,

    backgroundColor: colors.primarySoft,

    alignItems: 'center',

    justifyContent: 'center',

    marginBottom: spacing.sm,

  },

  stateIconError: {

    backgroundColor: colors.errorSoft,

  },

  stateButton: {

    alignSelf: 'center',

    marginTop: spacing.sm,

  },
  // ======================================================
// RESULTADO DEL REGISTRO
// ======================================================

resultDetails: {
  width: '100%',
  gap: spacing.xs,
},

resultValue: {
  fontWeight: '600',
},

resultDivider: {
  height: 1,
  backgroundColor: colors.divider,
  marginVertical: spacing.xs,
},

resultStatus: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: spacing.xs,
},

resultStatusText: {
  flex: 1,
  fontWeight: '600',
},

resultWarning: {
  flexDirection: 'row',
  alignItems: 'flex-start',
  gap: spacing.xs,
  padding: spacing.sm,
  backgroundColor: colors.warningSoft,
  borderRadius: radius.md,
  marginTop: spacing.sm,
},

resultWarningText: {
  flex: 1,
  lineHeight: 18,
},

});