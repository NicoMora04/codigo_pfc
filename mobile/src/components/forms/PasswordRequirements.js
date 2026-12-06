import React from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import AppText from '../ui/AppText';

import AppIcon from '../ui/AppIcon';
import {
    PASSWORD_MIN_LENGTH,
} from '../../utils/passwordPolicy';

import {
  colors,
  spacing,
} from '../../theme';


// ======================================================
// REQUISITOS REUTILIZABLES DE CONTRASEÑA
// MEJORAS UI/UX - ACTIVIDAD 5.3
// ======================================================
export default function PasswordRequirements({

    password = '',

    minLength = PASSWORD_MIN_LENGTH,

    requirements,

    style,

}) {

const rules = requirements ?? [

    {

        id: 'min-length',

        label: `Al menos ${minLength} caracteres`,

        validate: value =>

            typeof value === 'string' &&

            value.length >= minLength,

    },

];


  return (

    <View style={[styles.container, style]}>

      {rules.map(rule => {

        const fulfilled =
          Boolean(rule.validate(password));

        const color = fulfilled

          ? colors.success

          : colors.textSecondary;


        return (

          <View

            key={rule.id}

            style={styles.requirement}

            accessible

            accessibilityLabel={
              `${rule.label}. ${
                fulfilled
                  ? 'Cumplido'
                  : 'Pendiente'
              }`
            }

          >

            <AppIcon

              name={
                fulfilled

                  ? 'checkmark-circle-outline'

                  : 'ellipse-outline'
              }

              color={color}

              size={18}

            />


            <AppText

              variant="caption"

              color={color}

              style={styles.label}

            >

              {rule.label}

            </AppText>

          </View>

        );

      })}

    </View>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  container: {

    width: '100%',

    gap: spacing.xxs,

  },

  requirement: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: 6,

  },

  label: {

    flexShrink: 1,

    lineHeight: 18,

  },

});