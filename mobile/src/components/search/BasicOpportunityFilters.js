import React, { useState } from 'react';

import {
  View,
  TextInput,
  StyleSheet,
  Keyboard,
} from 'react-native';

import DateTimePicker
  from '@react-native-community/datetimepicker';

import {
  AppText,
  AppIcon,
} from '../ui';

import AnimatedPressable
  from '../motion/AnimatedPressable';

import FilterSection from './FilterSection';
import FilterChip from './FilterChip';

import {
  colors,
  spacing,
  radius,
  dimensions,
  animationScale,
} from '../../theme';
import { SwipeExcludedTextInput } from '../navigation/SwipeGestureExclusion';



// ======================================================
// CONFIGURACIÓN VISUAL DE URGENCIAS
// ======================================================

const opcionesUrgencia = [

  {
    value: null,
    label: 'Todas',
    icon: 'layers-outline',
    color: colors.primary,
    background: colors.primarySoft,
  },

  {
    value: 'BAJA',
    label: 'Baja',
    icon: 'arrow-down-outline',
    color: colors.success,
    background: colors.successSoft,
  },

  {
    value: 'MEDIA',
    label: 'Media',
    icon: 'remove-outline',
    color: colors.warning,
    background: colors.warningSoft,
  },

  {
    value: 'ALTA',
    label: 'Alta',
    icon: 'arrow-up-outline',
    color: colors.error,
    background: colors.errorSoft,
  },

];


// ======================================================
// COMPONENTE PRINCIPAL
// ======================================================

export default function BasicOpportunityFilters({

  organizacion = '',
  onChangeOrganizacion,

  urgencia = null,
  onChangeUrgencia,

  fecha = null,
  onChangeFecha,

  mostrarFecha = false,
  onMostrarFecha,

}) {

  const [focused, setFocused] = useState(false);


  const fechaValida =

    fecha instanceof Date &&

    !Number.isNaN(fecha.getTime());


  const abrirSelectorFecha = () => {

    Keyboard.dismiss();

    onMostrarFecha?.(true);

  };


  const cambiarFecha = (
    event,
    nuevaFecha
  ) => {

    onMostrarFecha?.(false);

    if (
      event.type === 'set' &&
      nuevaFecha
    ) {

      onChangeFecha?.(nuevaFecha);

    }

  };


  return (

    <View style={styles.container}>

      {/* ================================================= */}
      {/* ORGANIZACIÓN */}
      {/* ================================================= */}

      <FilterSection

        title="Organización"

        description="Buscá oportunidades publicadas por una organización específica."

        icon="business-outline"

      >

        <View
          style={[
            styles.inputContainer,
            focused && styles.inputFocused,
          ]}
        >

          <AppIcon
            name="business-outline"
            size={20}
            color={
              focused
                ? colors.primary
                : colors.textSecondary
            }
          />


          <SwipeExcludedTextInput

            value={organizacion}

            onChangeText={onChangeOrganizacion}

            placeholder="Nombre de la organización"

            placeholderTextColor={colors.textSecondary}

            accessibilityLabel="Nombre de la organización"

            onFocus={() => setFocused(true)}

            onBlur={() => setFocused(false)}

            returnKeyType="done"

            onSubmitEditing={Keyboard.dismiss}

            style={styles.input}

          />


          {organizacion.length > 0 && (

            <AnimatedPressable

              accessibilityRole="button"

              accessibilityLabel="Borrar organización"

              onPress={() =>
                onChangeOrganizacion?.('')
              }

              scaleTo={animationScale.iconPressed}

              style={styles.iconButton}

            >

              <AppIcon
                name="close-circle"
                size={20}
                color={colors.textSecondary}
              />

            </AnimatedPressable>

          )}

        </View>

      </FilterSection>


      {/* ================================================= */}
      {/* URGENCIA */}
      {/* ================================================= */}

      <FilterSection

        title="Nivel de urgencia"

        description="Filtrá las oportunidades según su nivel de prioridad."

        icon="flash-outline"

      >

        <View style={styles.urgencyGrid}>

          {opcionesUrgencia.map(opcion => (

            <View

              key={opcion.value ?? 'TODAS'}

              style={styles.urgencyItem}

            >

              <FilterChip

                label={opcion.label}

                icon={opcion.icon}

                selected={
                  urgencia === opcion.value
                }

                onPress={() =>
                  onChangeUrgencia?.(
                    opcion.value
                  )
                }

                activeColor={opcion.color}

                activeBackground={
                  opcion.background
                }

              />

            </View>

          ))}

        </View>

      </FilterSection>


      {/* ================================================= */}
      {/* FECHA */}
      {/* ================================================= */}

      <FilterSection

        title="Fecha"

        description="Encontrá oportunidades según la fecha seleccionada."

        icon="calendar-outline"

      >

        <View

          style={[
            styles.dateContainer,
            fechaValida &&
              styles.dateContainerSelected,
          ]}

        >

          <AnimatedPressable

            accessibilityRole="button"

            accessibilityLabel={
              fechaValida
                ? 'Cambiar fecha seleccionada'
                : 'Seleccionar fecha'
            }

            onPress={abrirSelectorFecha}

            scaleTo={animationScale.buttonPressed}

            style={styles.dateAction}

          >

            <AppIcon

              name="calendar-outline"

              size={21}

              color={
                fechaValida
                  ? colors.primary
                  : colors.textSecondary
              }

            />


            <AppText

              variant="bodyMedium"

              color={
                fechaValida
                  ? colors.primaryDark
                  : colors.textSecondary
              }

              style={styles.dateText}

            >

              {fechaValida

                ? fecha.toLocaleDateString(
                    'es-AR',
                    {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    }
                  )

                : 'Seleccionar fecha'

              }

            </AppText>


            {!fechaValida && (

              <AppIcon
                name="chevron-forward"
                size={18}
                color={colors.textSecondary}
              />

            )}

          </AnimatedPressable>


          {fechaValida && (

            <AnimatedPressable

              accessibilityRole="button"

              accessibilityLabel="Quitar fecha"

              onPress={() =>
                onChangeFecha?.(null)
              }

              scaleTo={animationScale.iconPressed}

              style={styles.iconButton}

            >

              <AppIcon
                name="close-circle"
                size={20}
                color={colors.textSecondary}
              />

            </AnimatedPressable>

          )}

        </View>


        {mostrarFecha && (

          <DateTimePicker

            value={
              fechaValida
                ? fecha
                : new Date()
            }

            mode="date"

            display="default"

            onChange={cambiarFecha}

          />

        )}

      </FilterSection>

    </View>

  );

}


const styles = StyleSheet.create({

  container: {
    width: '100%',
  },

  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: dimensions.inputHeight,
    paddingLeft: spacing.sm,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.button,
  },

  inputFocused: {
    borderColor: colors.primary,
    backgroundColor: colors.white,
  },

  input: {
    flex: 1,
    minWidth: 0,
    minHeight: dimensions.inputHeight,
    paddingRight: spacing.xs,
    paddingVertical: spacing.xs,
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    color: colors.text,
  },

  iconButton: {
    width: 48,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },

  urgencyGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: spacing.xs,
  },

  urgencyItem: {
    width: '48%',
  },

  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: dimensions.inputHeight,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.button,
    backgroundColor: colors.white,
  },

  dateContainerSelected: {
    borderColor: colors.primary,
  },

  dateAction: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: dimensions.inputHeight,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    gap: spacing.xs,
  },

  dateText: {
    flex: 1,
  },

});