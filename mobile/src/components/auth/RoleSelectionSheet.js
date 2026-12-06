import React, {
  useRef,
  useEffect,
  useState,
} from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import BottomSheet
  from '../overlays/BottomSheet';

import RoleOptionCard
  from './RoleOptionCard';

import AppText
  from '../ui/AppText';

import {
  colors,
  spacing,
} from '../../theme';


// ======================================================
// OPCIONES DE REGISTRO
// ======================================================

const ROLE_OPTIONS = [

  {

    id: 'A05',

    title: 'Quiero ser voluntario',

    description:
      'Encontrá oportunidades solidarias, participá en actividades y ayudá a tu comunidad.',

    icon: 'person-outline',

  },

  {

    id: 'A06',

    title: 'Represento una organización',

    description:
      'Conectá con voluntarios, publicá oportunidades y gestioná tus iniciativas solidarias.',

    icon: 'business-outline',

  },

];


// ======================================================
// PANEL EMERGENTE DE SELECCIÓN DE ROL
// MEJORAS UI/UX - ACTIVIDAD 5.2
// ======================================================

export default function RoleSelectionSheet({

  visible = false,

  onClose,

  onSelectRole,

}) {

  const pendingRoleRef = useRef(null);

  const [selecting, setSelecting] =
    useState(false);


  // ====================================================
  // RESTABLECER SELECCIÓN
  // ====================================================

  useEffect(() => {

    if (visible) {

      pendingRoleRef.current = null;

      setSelecting(false);

    }

  }, [visible]);


  // ====================================================
  // SELECCIÓN DE ROL
  // ====================================================

  const handleSelectRole = role => {

    if (
      !visible ||
      pendingRoleRef.current
    ) {

      return;

    }

    pendingRoleRef.current = role;

    setSelecting(true);

    onClose?.();

  };


  // ====================================================
  // CIERRE SIN SELECCIÓN
  // ====================================================

  const handleClose = () => {

    pendingRoleRef.current = null;

    setSelecting(false);

    onClose?.();

  };


  // ====================================================
  // FINALIZACIÓN DE LA ANIMACIÓN DE CIERRE
  // ====================================================

  const handleClosed = () => {

    const selectedRole =
      pendingRoleRef.current;

    pendingRoleRef.current = null;

    setSelecting(false);


    if (selectedRole) {

      onSelectRole?.(selectedRole);

    }

  };


  // ====================================================
  // PRESENTACIÓN
  // ====================================================

  return (

    <BottomSheet

      visible={visible}

      onClose={handleClose}

      onClosed={handleClosed}

      title="¿Cómo querés participar?"
       compactHeader

      draggable

      dismissOnBackdrop

      closeDisabled={selecting}

    >

      <View style={styles.content}>

        <AppText

          variant="body"

          color={colors.textSecondary}

          align="center"

          style={styles.subtitle}

        >

          Elegí tu manera de contribuir a la comunidad.

        </AppText>


        <View style={styles.options}>

          {ROLE_OPTIONS.map(option => (

            <RoleOptionCard

              key={option.id}

              title={option.title}

              description={option.description}

              icon={option.icon}

              disabled={selecting}

              onPress={() => {

                handleSelectRole(option.id);

              }}

            />

          ))}

        </View>

      </View>

    </BottomSheet>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  content: {

    width: '100%',

    paddingBottom: spacing.sm,

  },


  subtitle: {

    lineHeight: 22,

    marginBottom: spacing.lg,

  },


  options: {

    gap: spacing.md,

  },

});