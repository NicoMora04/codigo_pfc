import {LegalProfileLinks} from '../components/legal/LegalConsent';
import * as ImagePicker from 'expo-image-picker';
import { SafeAreaView } from 'react-native-safe-area-context';
import BottomSheet from '../components/overlays/BottomSheet';
import useTabActive from '../components/navigation/TabActivityContext';
import { prepararFotoVoluntario } from '../utils/volunteerPhotoSelection';
import React, {
  useEffect,
  useState,
  useRef,
  useMemo as ReactUseMemo,
} from 'react';
import {
  View,
  StyleSheet,
  ActivityIndicator,
  Platform,
} from 'react-native';

import {
  resolverFotoVoluntario,
} from '../utils/volunteerAvatarUtils';

import AppText
  from '../components/ui/AppText';

import AppIcon
  from '../components/ui/AppIcon';

import AppButton
  from '../components/ui/AppButton';

import ScreenHeader
  from '../components/ui/ScreenHeader';

import ProfileIdentity
  from '../components/profile/ProfileIdentity';

import ProfileInfoRow
  from '../components/profile/ProfileInfoRow';

import ProfileActionRow
  from '../components/profile/ProfileActionRow';


import AnimatedPressable
  from '../components/motion/AnimatedPressable';

import ConfirmModal
  from '../components/ConfirmModal';

import usePersonalDataForm
  from '../hooks/usePersonalDataForm';

import SkeletonLoader
  from '../components/feedback/SkeletonLoader';

import ErrorState
  from '../components/feedback/ErrorState';

import ScreenTransition
  from '../components/motion/ScreenTransition';  
  import ReputationSection
  from '../components/reputation/ReputationSection';

  import FormInput
  from '../components/forms/FormInput';

import {
  normalizarResumenReputacion,
} from '../components/reputation/ReputationSummary';

import FormPhoneInput, {

    PHONE_COUNTRIES,

} from '../components/forms/FormPhoneInput';

import {

    formatearCelularArgentina,

} from '../utils/telefono';

import {
  colors,
  spacing,
  radius,
  gradients,
  getCategoryVisual,
} from '../theme';  



// ======================================================
// MI PERFIL - VOLUNTARIO
// MEJORAS UI/UX - ACTIVIDADES 2.8 Y 2.9
// ======================================================

export default function MiPerfilVoluntarioScreen({

  voluntario,

  loading = false,

  reputacion,

loadingReputacion = false,

errorReputacion = null,

onCargarReputacion,

  onLogout,

  onReintentar,

  tiposActividad = [],

  intereses,

loadingIntereses = false,

errorIntereses = null,

interesesCargados = false,

onReintentarIntereses,

onGuardarIntereses,
  onGuardarDatosPersonales,
  onGuardarFoto,
  onEliminarFoto,

  guardandoDatosPersonales = false,
  onSwipeBlockedChange,

}) {


  // ====================================================
  // ESTADOS DEL PERFIL
  // ====================================================

const [editandoTelefono, setEditandoTelefono] =
  useState(false);

  const [interesesVisibles, setInteresesVisibles] =
    useState(false);

    const [reputacionVisible, setReputacionVisible] =
  useState(false);

  const [interesesSeleccionados, setInteresesSeleccionados] =
    useState([]);

  const guardandoInteresesRef =
    useRef(false);

  const [procesandoIntereses, setProcesandoIntereses] =
    useState(false);


// ====================================================
// EDICIÓN EN LÍNEA DEL TELÉFONO
// ====================================================

const formulario = usePersonalDataForm({

  onGuardar: onGuardarDatosPersonales,

  guardando: guardandoDatosPersonales,

  phoneOnly: true,

});

const [editandoNombre, setEditandoNombre] = useState(false);
const [menuFoto, setMenuFoto] = useState(false);
const [confirmarEliminarFoto, setConfirmarEliminarFoto] = useState(false);
const [procesandoFoto, setProcesandoFoto] = useState(false);
const [errorFoto, setErrorFoto] = useState(null);
const fotoEnCurso = useRef(false);
const eliminarAlCerrarMenu = useRef(false);
const contextoFoto = useRef(0);
const activo = useTabActive();
useEffect(() => {
  if (!activo) { eliminarAlCerrarMenu.current = false; ++contextoFoto.current; setMenuFoto(false); setConfirmarEliminarFoto(false); setEditandoNombre(false); }
  return () => { ++contextoFoto.current; };
}, [activo, voluntario?.id_usuario]);
const formularioNombre = usePersonalDataForm({
  onGuardar: onGuardarDatosPersonales, guardando: guardandoDatosPersonales, nameOnly: true,
});
const ocupadoPerfil = guardandoDatosPersonales || formulario.estaGuardando || formularioNombre.estaGuardando || procesandoFoto;
const seleccionarFoto = async () => {
  if (fotoEnCurso.current || ocupadoPerfil) return;
  fotoEnCurso.current = true;
  setProcesandoFoto(true);
  setErrorFoto(null);
  const contexto = contextoFoto.current;
  try {
    const permiso = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (contexto !== contextoFoto.current) return;
    if (!permiso.granted) throw new Error('Habilitá el acceso a las fotos en los permisos de la aplicación.');
    const resultado = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: false, allowsMultipleSelection: false, quality: 1 });
    if (contexto !== contextoFoto.current || resultado.canceled) return;
    const imagen = prepararFotoVoluntario(resultado.assets?.[0]);
    const ok = await onGuardarFoto?.(imagen);
    if (contexto === contextoFoto.current && ok) setMenuFoto(false);
  } catch (error) {
    if (contexto === contextoFoto.current) setErrorFoto(error.message || 'No se pudo seleccionar la imagen.');
  } finally { fotoEnCurso.current = false; setProcesandoFoto(false); }
};
const eliminarFoto = async () => {
  if (fotoEnCurso.current || ocupadoPerfil) return;
  fotoEnCurso.current = true;
  setProcesandoFoto(true);
  const contexto = contextoFoto.current;
  try {
    const ok = await onEliminarFoto?.();
    if (contexto === contextoFoto.current && ok) setConfirmarEliminarFoto(false);
  } finally { fotoEnCurso.current = false; setProcesandoFoto(false); }
};

const cancelarEdicionNombre = () => {
  if (formularioNombre.estaGuardando) return;
  formularioNombre.restablecer();
  setEditandoNombre(false);
};
const guardarNombre = async () => {
  if (await formularioNombre.guardar()) setEditandoNombre(false);
};

const iniciarEdicionTelefono = () => {

  if (
    !voluntario ||
    editandoNombre ||
    ocupadoPerfil
  ) {

    return;

  }

  formulario.iniciar(voluntario);

  setEditandoTelefono(true);

};


const cancelarEdicionTelefono = () => {

  if (formulario.estaGuardando) {

    return;

  }

  formulario.restablecer();

  setEditandoTelefono(false);

};


const guardarTelefono = async () => {

  const actualizado =
    await formulario.guardar();

  if (actualizado) {

    setEditandoTelefono(false);

  }

};

  // ====================================================
  // INTERESES DEL VOLUNTARIO
  // ====================================================

  const normalizarIds = ids =>

    [...new Set(ids)]
      .filter(Number.isFinite)
      .sort((a, b) => a - b);


  const obtenerIdsIntereses = lista =>

    normalizarIds(

      (Array.isArray(lista) ? lista : [])
        .map(interes =>

          typeof interes === 'object' &&
          interes !== null

            ? Number(interes.id_tipo_actividad)

            : Number(interes)

        )

    );


  useEffect(() => {

    setInteresesSeleccionados(
      obtenerIdsIntereses(intereses)
    );

  }, [intereses]);


  const interesesGuardados =
    obtenerIdsIntereses(intereses);


  const seleccionActual =
    normalizarIds(interesesSeleccionados);


  const hayCambiosIntereses =

    seleccionActual.length !==
      interesesGuardados.length ||

    seleccionActual.some(

      (id, index) =>
        id !== interesesGuardados[index]

    );


  const guardandoIntereses =
    loadingIntereses || procesandoIntereses;


  const alternarInteres = idTipoActividad => {

    if (guardandoInteresesRef.current || guardandoIntereses) {

      return;

    }


    const id = Number(idTipoActividad);


    if (!Number.isFinite(id)) {

      return;

    }


    setInteresesSeleccionados(actuales =>

      actuales.includes(id)

        ? actuales.filter(item => item !== id)

        : [...actuales, id]

    );

  };


  const guardarIntereses = async () => {

    if (

      guardandoInteresesRef.current ||

      guardandoIntereses || 
      
      !interesesCargados ||

      !hayCambiosIntereses ||

      !tiposActividad.length ||

      typeof onGuardarIntereses !== 'function'

    ) {

      return;

    }


    guardandoInteresesRef.current = true;

    setProcesandoIntereses(true);


    try {

      await onGuardarIntereses(
        seleccionActual
      );

    }

    finally {

      guardandoInteresesRef.current = false;

      setProcesandoIntereses(false);

    }

  };

  // ====================================================
// REPUTACIÓN DEL VOLUNTARIO
// ====================================================

const resumenReputacion =
  reputacion?.resumen;


const {

  promedio,

  tieneValoraciones,

} = normalizarResumenReputacion(
  resumenReputacion
);


const promedioReputacion =

  tieneValoraciones

    ? promedio.toFixed(1).replace('.', ',')

    : '—';


// Adaptar los datos del backend al componente genérico.

const valoracionesReputacion =

  Array.isArray(reputacion?.calificaciones)

    ? reputacion.calificaciones.map(
        calificacion => ({

          id:
            calificacion.id_calificacion,

          authorName:
            calificacion.organizacion_nombre,

          activityName:
            calificacion.oportunidad_titulo,

          rating:
            calificacion.puntuacion,

          comment:
            calificacion.comentario,

          date:
            calificacion.creada_en,

        })
      )

    : [];

    const alternarSeccionIntereses = () => {

  if (!interesesVisibles) {

    setReputacionVisible(false);

  }

  setInteresesVisibles(!interesesVisibles);

};


const alternarSeccionReputacion = () => {

  if (!reputacionVisible) {

    setInteresesVisibles(false);

    if (
      !reputacion &&
      !loadingReputacion &&
      !errorReputacion
    ) {

      onCargarReputacion?.();

    }

  }

  setReputacionVisible(!reputacionVisible);

};

  // ====================================================
  // IDENTIDAD DEL VOLUNTARIO
  // ====================================================

  const nombreCompleto = [

    voluntario?.nombre,

    voluntario?.apellido,

  ].filter(Boolean).join(' ');

const fotoPerfilUrl = resolverFotoVoluntario(
  voluntario?.foto_perfil_url
);

const fotoPerfilSource = ReactUseMemo(
  () => fotoPerfilUrl
    ? { uri: fotoPerfilUrl }
    : null,
  [fotoPerfilUrl]
);
  // ====================================================
  // ENCABEZADO
  // ====================================================
const renderHeader = (integrated = false) => (
  <>
    {Platform.OS === 'android' && (
      <SafeAreaView edges={['top']} pointerEvents="none" style={{ backgroundColor: integrated ? 'transparent' : colors.primaryDark }} />
    )}
  <ScreenHeader

    title="Mi perfil"

    eyebrow="TU CUENTA"

    subtitle="Tu espacio personal"

    variant="green"

    gradientColors={integrated ? null : gradients.profileHeader}

    layout="expanded"

    showDivider={false}

  style={{
  ...(integrated ? { backgroundColor: 'transparent' } : {}),
  minHeight: integrated ? 116 : 150,
  paddingHorizontal: 20,
  paddingTop: spacing.lg,
  paddingBottom: integrated ? spacing.xs : spacing.md,
}}
  />
  </>
);

// MOD-71: evitar descartar cambios al cambiar de pestaña por gesto.
const bloquearSwipePerfil = editandoNombre || menuFoto || confirmarEliminarFoto || procesandoFoto || editandoTelefono || interesesVisibles ||
  (interesesCargados && hayCambiosIntereses) || guardandoDatosPersonales || formulario.estaGuardando || procesandoIntereses;
React.useLayoutEffect(() => {
  onSwipeBlockedChange?.(bloquearSwipePerfil);
}, [onSwipeBlockedChange, bloquearSwipePerfil]);
React.useLayoutEffect(() => () => onSwipeBlockedChange?.(false), [onSwipeBlockedChange]);

// ====================================================
// CARGA INICIAL
// ====================================================

if (loading && !voluntario) {

  return (

    <View style={styles.container}>

      {renderHeader()}

      <SkeletonLoader

        variant="profile"

        loadingLabel="Cargando tu perfil"

      />

    </View>

  );

}


// ====================================================
// PERFIL NO DISPONIBLE
// ====================================================

if (!voluntario) {

  return (

    <View style={styles.container}>

      {renderHeader()}


      <View style={styles.errorContainer}>

        <ErrorState

          title="No pudimos cargar tu perfil"

          description="Verificá tu conexión e intentá nuevamente."

          icon="person-circle-outline"

          actionLabel="Reintentar"

          onRetry={onReintentar}

          loading={loading}

        />


        <AppButton

          title="Cerrar sesión"

          variant="ghost"

          onPress={onLogout}

          style={styles.logoutErrorButton}

        />

      </View>

    </View>

  );

}

  // ====================================================
  // PRESENTACIÓN PRINCIPAL
  // ====================================================

  return (

  <View style={styles.container}>

    <ProfileIdentity
      name={nombreCompleto || 'Voluntario'}
      badgeLabel="Voluntario"
      badgeIcon="person-outline"
      variant="green"
      avatarSize={112}
      imageSource={fotoPerfilSource}
      coverHeader={renderHeader(true)}
      coverSpacing={36}
      nameEditor={editandoNombre ? (
        <ScreenTransition transitionKey="editar-nombre" direction="up" duration={180} offset={4}>
          <View style={styles.phoneEditContainer}>
            <FormInput label="Nombre" required maxLength={100} autoCapitalize="words"
              value={formularioNombre.datos.nombre} error={formularioNombre.errores.nombre}
              disabled={formularioNombre.estaGuardando} onChangeText={v => formularioNombre.actualizarCampo('nombre', v)} />
            <FormInput label="Apellido" required maxLength={100} autoCapitalize="words"
              value={formularioNombre.datos.apellido} error={formularioNombre.errores.apellido}
              disabled={formularioNombre.estaGuardando} onChangeText={v => formularioNombre.actualizarCampo('apellido', v)} />
            {!!formularioNombre.errorGeneral && <AppText variant="caption" color={colors.error} accessibilityLiveRegion="polite">{formularioNombre.errorGeneral}</AppText>}
            <View style={styles.phoneEditActions}>
              <AnimatedPressable onPress={cancelarEdicionNombre} disabled={formularioNombre.estaGuardando}
                accessibilityRole="button" accessibilityLabel="Cancelar edición del nombre y apellido"
                style={[styles.phoneActionButton, styles.phoneCancelButton]}>
                <AppIcon name="close-outline" size={23} color={colors.textSecondary} />
              </AnimatedPressable>
              <AnimatedPressable onPress={guardarNombre}
                disabled={formularioNombre.estaGuardando || !formularioNombre.hayCambios}
                accessibilityRole="button" accessibilityLabel="Guardar nombre y apellido"
                accessibilityState={{ disabled: formularioNombre.estaGuardando || !formularioNombre.hayCambios, busy: formularioNombre.estaGuardando }}
                style={[styles.phoneActionButton, styles.phoneSaveButton, (!formularioNombre.hayCambios || formularioNombre.estaGuardando) && styles.phoneActionDisabled]}>
                {formularioNombre.estaGuardando ? <ActivityIndicator size="small" color={colors.white} /> : <AppIcon name="checkmark-outline" size={23} color={colors.white} />}
              </AnimatedPressable>
            </View>
          </View>
        </ScreenTransition>
      ) : null}
      nameAction={<AnimatedPressable style={styles.editPhoneButton} disabled={ocupadoPerfil || editandoTelefono} accessibilityRole="button" accessibilityLabel="Editar nombre y apellido" onPress={() => { formularioNombre.iniciar(voluntario); setEditandoNombre(true); }}><AppIcon name="create-outline" size={20} color={colors.primary} /></AnimatedPressable>}
      avatarAction={<AnimatedPressable style={styles.cameraButton} disabled={ocupadoPerfil || editandoTelefono || editandoNombre} accessibilityRole="button" accessibilityLabel="Editar foto de perfil" onPress={() => { setErrorFoto(null); setMenuFoto(true); }}><AppIcon name="camera" size={20} color={colors.white} /></AnimatedPressable>}
    />

    <ScreenTransition
      transitionKey="perfil-contenido"
      direction="up"
      duration={260}
      offset={8}
    >

      {/* INFORMACIÓN PERSONAL */}

      <View style={styles.section}>

        <AppText

          variant="label"

          color={colors.textSecondary}

          style={styles.sectionTitle}

          accessibilityRole="header"

        >

          INFORMACIÓN PERSONAL

        </AppText>


        <ProfileInfoRow

          icon="mail-outline"

          label="Correo electrónico"

          value={voluntario.email}

          fallback="No disponible"

        />
{editandoTelefono ? (

  <ScreenTransition

    transitionKey="editar-telefono"

    duration={180}

    direction="up"

    offset={4}

  >

    <View style={styles.phoneEditContainer}>

     <FormPhoneInput

    label="Celular"

    country={PHONE_COUNTRIES[0]}

    value={formulario.datos.telefono}

    onChangeText={texto =>

        formulario.actualizarCampo(

            'telefono',

            texto

        )

    }

    optional

    error={formulario.errores.telefono}

    disabled={formulario.estaGuardando}

    returnKeyType="done"

    onSubmitEditing={guardarTelefono}

/>

      <View style={styles.phonePrivacyInfo}>

  <AppIcon
    name="information-circle-outline"
    size={18}
    color={colors.textSecondary}
  />

  <AppText
    variant="caption"
    color={colors.textSecondary}
    style={styles.phonePrivacyText}
  >
    Las organizaciones podrán consultar tu celular
para gestionar tus inscripciones y coordinar las actividades.
  </AppText>

</View>


      {/* ERROR DE ACTUALIZACIÓN */}

      {!!formulario.errorGeneral && (

        <AppText

          variant="caption"

          color={colors.error}

          accessibilityLiveRegion="polite"

        >

          {formulario.errorGeneral}

        </AppText>

      )}


      {/* ACCIONES */}

      <View style={styles.phoneEditActions}>

        {/* CANCELAR */}

        <AnimatedPressable

          onPress={cancelarEdicionTelefono}

          disabled={formulario.estaGuardando}

          accessibilityRole="button"

          accessibilityLabel="Cancelar edición del teléfono"

          style={[
            styles.phoneActionButton,
            styles.phoneCancelButton,
          ]}

        >

          <AppIcon

            name="close-outline"

            size={23}

            color={colors.textSecondary}

          />

        </AnimatedPressable>


        {/* GUARDAR */}

        <AnimatedPressable

          onPress={guardarTelefono}

          disabled={
            formulario.estaGuardando ||
            !formulario.hayCambios
          }

          accessibilityRole="button"

          accessibilityLabel="Guardar teléfono"

          accessibilityState={{
            disabled:
              formulario.estaGuardando ||
              !formulario.hayCambios,
            busy: formulario.estaGuardando,
          }}

          style={[

            styles.phoneActionButton,

            styles.phoneSaveButton,

            (
              !formulario.hayCambios ||
              formulario.estaGuardando
            ) && styles.phoneActionDisabled,

          ]}

        >

          {formulario.estaGuardando ? (

            <ActivityIndicator

              size="small"

              color={colors.white}

            />

          ) : (

            <AppIcon

              name="checkmark-outline"

              size={23}

              color={colors.white}

            />

          )}

        </AnimatedPressable>

      </View>

    </View>

  </ScreenTransition>

) : (

  <ProfileInfoRow

    icon="call-outline"

    label="Celular"

value={
    formatearCelularArgentina(
        voluntario.telefono
    )
}

    divider={false}

    rightContent={

      <AnimatedPressable

        onPress={iniciarEdicionTelefono}
        disabled={editandoNombre || ocupadoPerfil}

        accessibilityRole="button"

        accessibilityLabel="Editar teléfono"

        style={styles.editPhoneButton}

      >

        <AppIcon

          name="create-outline"

          size={20}

          color={colors.primary}

        />

      </AnimatedPressable>

    }

  />

)}

      </View>


      {/* EXPERIENCIA PERSONAL */}

      <View style={styles.section}>

        <AppText

          variant="label"

          color={colors.textSecondary}

          style={styles.sectionTitle}

          accessibilityRole="header"

        >

          TU EXPERIENCIA

        </AppText>


        <ProfileActionRow

          icon="heart-outline"

          title="Mis intereses"

          description="Personalizá tus recomendaciones"

         value={
  interesesCargados
    ? interesesGuardados.length
    : '—'
}

          onPress={alternarSeccionIntereses}

          showChevron
          expanded={interesesVisibles}

          divider={!interesesVisibles}

        />


      {/* SELECCIÓN DE INTERESES DEL VOLUNTARIO */}

        {interesesVisibles && (

          <View style={styles.interestsContainer}>

            <AppText

              variant="secondary"

              color={colors.textSecondary}

            >

              Elegí los tipos de actividades
              que más te interesan.

            </AppText>
            {!!errorIntereses && (

  <ErrorState

    compact

    title="No pudimos cargar tus intereses"

    description={
      interesesCargados
        ? 'Se muestran tus últimas preferencias disponibles.'
        : errorIntereses
    }

    actionLabel="Reintentar"

    onRetry={onReintentarIntereses}

    loading={loadingIntereses}

  />

)}


            {loadingIntereses && !interesesCargados ? (

              <ActivityIndicator
                color={colors.primary}
              />

            ) : !interesesCargados ? (

  null

) : !tiposActividad.length ? (

              <AppText

                variant="caption"

                color={colors.textSecondary}

              >

                No hay categorías disponibles.

              </AppText>

            ) : (

              <View style={styles.interestsList}>

                {tiposActividad.map(tipo => {

                  const id =
                    Number(tipo.id_tipo_actividad);

                  const seleccionado =
                    interesesSeleccionados.includes(id);
                    const visual =
  getCategoryVisual(tipo.nombre);


                  return (

                   <AnimatedPressable

  key={String(id)}

  disabled={guardandoIntereses}

  onPress={() => alternarInteres(id)}

                      accessibilityRole="checkbox"

                      accessibilityLabel={tipo.nombre}

                      accessibilityState={{

                        checked: seleccionado,

                        disabled: guardandoIntereses,

                      }}

                      style={[

                        styles.interestOption,

                        seleccionado &&
                          styles.interestSelected,

                      ]}

                    >

                      {/* ICONO DE LA CATEGORÍA */}

<View

  style={[

    styles.interestIconContainer,

    {
      backgroundColor:
        visual.backgroundColor,
    },

  ]}

>

  <AppIcon

    name={visual.icon}

    size={21}

    color={visual.iconColor}

  />

</View>


{/* NOMBRE DE LA CATEGORÍA */}

<AppText

  variant="secondary"

  color={colors.textStrong}

  style={styles.interestName}

>

  {tipo.nombre}

</AppText>


{/* INDICADOR DE SELECCIÓN */}

<AppIcon

  name={

    seleccionado

      ? 'checkbox'

      : 'square-outline'

  }

  size={23}

  color={

    seleccionado

      ? colors.primary

      : colors.textSecondary

  }

/>

                    </AnimatedPressable>

                  );

                })}

              </View>

            )}


           <AppButton

  title="Guardar intereses"

  fullWidth

  loading={guardandoIntereses}

  loadingTitle="Actualizando..."

  disabled={
    guardandoIntereses ||
    !interesesCargados ||
    !hayCambiosIntereses ||
    !tiposActividad.length
  }

  onPress={guardarIntereses}

/>

          </View>

        )}


      <ProfileActionRow

  icon="star-outline"

  title="Mi reputación"

  description="Consultá tus valoraciones"

  iconColor={colors.warning}

  iconBackground={colors.warningSoft}

  value={promedioReputacion}

  onPress={alternarSeccionReputacion}

  showChevron

  expanded={reputacionVisible}

  divider={false}

/>


{/* SECCIÓN DESPLEGABLE DE REPUTACIÓN */}

{reputacionVisible && (

  <ScreenTransition

    transitionKey="reputacion-expandida"

    direction="up"

    duration={220}

    offset={5}

  >

    <ReputationSection

      resumen={resumenReputacion}

      valoraciones={valoracionesReputacion}

      loading={loadingReputacion}

      error={errorReputacion}

      onRetry={onCargarReputacion}

      summaryTitle="Reputación general"

      reviewsTitle="Mis valoraciones"

      emptyTitle="Todavía no recibiste valoraciones"

      emptyDescription="Cuando las organizaciones califiquen tu participación, podrás consultar tus valoraciones en esta sección."

      style={styles.reputationContainer}

    />

  </ScreenTransition>

)}

      </View>


      {/* CUENTA */}

      <View style={styles.section}>

        <AppText

          variant="label"

          color={colors.textSecondary}

          style={styles.sectionTitle}

          accessibilityRole="header"

        >

          CUENTA

        </AppText>


        <LegalProfileLinks/>
        <ProfileActionRow

          icon="log-out-outline"

          title="Cerrar sesión"

          onPress={onLogout}

          destructive

          showChevron={false}

          divider={false}

        />

      </View>
      </ScreenTransition>
      <BottomSheet visible={menuFoto} title="Foto de perfil" closeDisabled={ocupadoPerfil} dismissOnBackdrop={!ocupadoPerfil} onClose={() => setMenuFoto(false)} onClosed={() => { if (eliminarAlCerrarMenu.current) { eliminarAlCerrarMenu.current = false; if (activo) setConfirmarEliminarFoto(true); } }}>
        <ProfileActionRow icon="image-outline" title={fotoPerfilUrl ? 'Cambiar foto' : 'Seleccionar foto de la galería'} disabled={ocupadoPerfil} showChevron={false} onPress={seleccionarFoto} />
        {!!fotoPerfilUrl && <ProfileActionRow icon="trash-outline" title="Eliminar foto" destructive disabled={ocupadoPerfil} showChevron={false} onPress={() => { eliminarAlCerrarMenu.current = true; setMenuFoto(false); }} />}
        <ProfileActionRow icon="close-outline" title="Cancelar" disabled={ocupadoPerfil} showChevron={false} divider={false} onPress={() => setMenuFoto(false)} />
        {procesandoFoto && <ActivityIndicator color={colors.primary} />}
        {!!errorFoto && <AppText color={colors.error}>{errorFoto}</AppText>}
      </BottomSheet>
      <ConfirmModal visible={confirmarEliminarFoto} title="Eliminar foto de perfil" message="Volverás a mostrar tus iniciales. ¿Deseás eliminar la fotografía?" confirmText="Eliminar" cancelText="Cancelar" destructive loading={ocupadoPerfil} onConfirm={eliminarFoto} onCancel={() => setConfirmarEliminarFoto(false)} />

      
     
    </View>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  container: {

    width: '100%',

    backgroundColor: colors.white,

    paddingBottom: spacing.md,

  },

  section: {

    paddingHorizontal: spacing.lg,

    paddingTop: spacing.lg,

    paddingBottom: spacing.xs,

  },

  sectionTitle: {

    fontSize: 12,

    letterSpacing: 0.8,

    fontWeight: '600',

    marginBottom: spacing.xs,

  },
  errorContainer: {

  width: '100%',

  paddingHorizontal: spacing.lg,

  paddingVertical: spacing.xl,

  gap: spacing.md,

},

logoutErrorButton: {

  alignSelf: 'center',

},


  interestsContainer: {

    gap: spacing.md,

    paddingVertical: spacing.md,

    borderBottomWidth: 1,

    borderBottomColor: colors.divider,

  },

  interestsList: {

    gap: spacing.xs,

  },

  interestOption: {

  minHeight: 62,

  flexDirection: 'row',

  alignItems: 'center',

  paddingHorizontal: spacing.sm,

  paddingVertical: spacing.xs,

  gap: spacing.sm,

  borderWidth: 1,

  borderColor: colors.border,

  borderRadius: radius.md,

  backgroundColor: colors.white,

},
interestIconContainer: {

  width: 38,

  height: 38,

  borderRadius: radius.md,

  alignItems: 'center',

  justifyContent: 'center',

  flexShrink: 0,

},

  interestSelected: {

    borderColor: colors.primary,

    backgroundColor: colors.primarySoft,

  },

  interestName: {

  flex: 1,

  minWidth: 0,

  fontWeight: '500',

  lineHeight: 20,

},
reputationContainer: {

  paddingVertical: spacing.md,

},
cameraButton: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.primary, borderWidth: 2, borderColor: colors.white, alignItems: 'center', justifyContent: 'center' },
editPhoneButton: {

  width: 44,

  height: 44,

  borderRadius: radius.md,

  backgroundColor: colors.primarySoft,

  alignItems: 'center',

  justifyContent: 'center',

},
phoneEditContainer: {

  width: '100%',

  paddingVertical: spacing.sm,

  gap: spacing.sm,

},

phoneEditActions: {

  flexDirection: 'row',

  alignItems: 'center',

  justifyContent: 'flex-end',

  gap: spacing.xs,

},

phoneActionButton: {

  width: 44,

  height: 44,

  borderRadius: radius.md,

  alignItems: 'center',

  justifyContent: 'center',

},

phoneCancelButton: {

  backgroundColor: colors.surfaceSecondary,

  borderWidth: 1,

  borderColor: colors.border,

},

phoneSaveButton: {

  backgroundColor: colors.primary,

},

phoneActionDisabled: {

  opacity: 0.45,

},
phonePrivacyInfo: {

  flexDirection: 'row',

  alignItems: 'flex-start',

  gap: spacing.xs,

},

phonePrivacyText: {

  flex: 1,

  lineHeight: 18,

},

});