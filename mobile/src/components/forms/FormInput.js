import React, {
  forwardRef,
  useState,
} from 'react';

import {
  View,
  TextInput,
  Pressable,
  StyleSheet,
} from 'react-native';

import AppText from '../ui/AppText';

import AppIcon from '../ui/AppIcon';

import {
  colors,
  spacing,
  radius,
  typography,
  dimensions,
} from '../../theme';
import { SwipeExcludedTextInput } from '../navigation/SwipeGestureExclusion';



// ======================================================
// CAMPO REUTILIZABLE PARA FORMULARIOS
// MEJORAS UI/UX - ACTIVIDAD 2.4
// ======================================================

const FormInput = forwardRef(function FormInput({

  label,

  value = '',

  onChangeText,

  placeholder,

  required = false,

  optional = false,

  icon,

  error = null,

  helperText,

  disabled = false,

  readOnly = false,

  multiline = false,

  minHeight,

  maxLength,

  showCounter = false,

  clearable = false,

  secureTextEntry = false,

  togglePasswordVisibility = true,

  keyboardType = 'default',

  autoCapitalize,

  onFocus,

  onBlur,

  accessibilityLabel,

  style,

  inputStyle,

  containerStyle,

  ...rest

}, ref) {


  // ====================================================
  // ESTADOS DE INTERACCIÓN
  // ====================================================

  const [
    focused,
    setFocused,
  ] = useState(false);


  const [
    passwordVisible,
    setPasswordVisible,
  ] = useState(false);


  // ====================================================
  // NORMALIZACIÓN DEL VALOR
  // ====================================================

  const textValue =

    value == null

      ? ''

      : String(value);


  const hasValue =

    textValue.length > 0;


  const hasError =

    typeof error === 'string' &&

    error.trim().length > 0;


  const editable =

    !disabled &&

    !readOnly;


  // ====================================================
  // CONFIGURACIÓN DE CONTRASEÑA
  // ====================================================

  const isPassword =

    secureTextEntry &&

    !multiline;


  const showPasswordAction =

    isPassword &&

    togglePasswordVisibility;


  // ====================================================
  // ACCIÓN DE LIMPIEZA
  // ====================================================

  const showClearAction =

    clearable &&

    hasValue &&

    editable &&

    !isPassword &&

    typeof onChangeText === 'function';


  // ====================================================
  // CONTADOR DE CARACTERES
  // ====================================================

  const showCharacterCounter =

    showCounter &&

    Number.isInteger(maxLength) &&

    maxLength > 0;


  // ====================================================
  // COLOR DEL ICONO
  // ====================================================

  const iconColor =

    disabled

      ? colors.disabledText

      : hasError

        ? colors.error

        : focused

          ? colors.primary

          : colors.textSecondary;


  // ====================================================
  // CONTROL DEL FOCO
  // ====================================================

  const handleFocus = event => {

    setFocused(true);

    onFocus?.(event);

  };


  const handleBlur = event => {

    setFocused(false);

    onBlur?.(event);

  };


  // ====================================================
  // LIMPIAR CONTENIDO
  // ====================================================

  const handleClear = () => {

    if (!editable) {

      return;

    }


    onChangeText?.('');

  };


  // ====================================================
  // MOSTRAR U OCULTAR CONTRASEÑA
  // ====================================================

  const handlePasswordVisibility = () => {

    if (disabled) {

      return;

    }


    setPasswordVisible(actual => !actual);

  };


  // ====================================================
  // PRESENTACIÓN
  // ====================================================

  return (

    <View style={[styles.wrapper, style]}>


      {/* ================================================
          ETIQUETA DEL CAMPO
      ================================================ */}

      {Boolean(label) && (

        <View style={styles.labelRow}>

          <AppText

            variant="body"

            color={

              disabled

                ? colors.disabledText

                : colors.textStrong

            }

            style={styles.label}

          >

            {label}

            {required && (

              <AppText

                color={colors.error}

                style={styles.requiredMark}

              >

                {' *'}

              </AppText>

            )}

          </AppText>


          {!required && optional && (

            <AppText

              variant="caption"

              color={colors.textSecondary}

            >

              Opcional

            </AppText>

          )}

        </View>

      )}


      {/* ================================================
          CONTENEDOR DEL CAMPO
      ================================================ */}

      <View

        style={[

          styles.inputContainer,

          multiline &&

            styles.multilineContainer,

          focused &&

            styles.focusedContainer,

          hasError &&

            styles.errorContainer,

          readOnly &&

            styles.readOnlyContainer,

          disabled &&

            styles.disabledContainer,

          containerStyle,

        ]}

      >


        {/* ICONO INICIAL */}

        {icon && (

          <View

            style={[

              styles.leadingIcon,

              multiline &&

                styles.leadingIconMultiline,

            ]}

          >

            <AppIcon

              name={icon}

              size={20}

              color={iconColor}

            />

          </View>

        )}


        {/* CAMPO DE TEXTO */}

        <SwipeExcludedTextInput

          {...rest}

          ref={ref}

          value={textValue}

          onChangeText={

            editable

              ? onChangeText

              : undefined

          }

          placeholder={placeholder}

          placeholderTextColor={colors.textMuted}

          editable={editable}

          multiline={multiline}

          maxLength={maxLength}

          keyboardType={keyboardType}

          autoCapitalize={

            autoCapitalize ??

            (isPassword ? 'none' : 'sentences')

          }

          secureTextEntry={

            isPassword &&

            !passwordVisible

          }

          onFocus={handleFocus}

          onBlur={handleBlur}

          selectionColor={colors.primary}

          underlineColorAndroid="transparent"

          textAlignVertical={

            multiline ? 'top' : 'center'

          }

          accessibilityLabel={

            accessibilityLabel ||

            label ||

            placeholder

          }

          accessibilityState={{

            disabled: !editable,

          }}

          style={[

            styles.input,

            multiline &&

              styles.multilineInput,

            minHeight != null && {

              minHeight,

            },

            disabled &&

              styles.disabledInput,

            inputStyle,

          ]}

        />


        {/* MOSTRAR U OCULTAR CONTRASEÑA */}

        {showPasswordAction && (

          <Pressable

            accessibilityRole="button"

            accessibilityLabel={

              passwordVisible

                ? 'Ocultar contraseña'

                : 'Mostrar contraseña'

            }

            disabled={!editable}

            onPress={handlePasswordVisibility}

            style={styles.trailingAction}

          >

            <AppIcon

              name={

                passwordVisible

                  ? 'eye-off-outline'

                  : 'eye-outline'

              }

              size={21}

              color={iconColor}

            />

          </Pressable>

        )}


        {/* LIMPIAR CONTENIDO */}

        {showClearAction && (

          <Pressable

            accessibilityRole="button"

            accessibilityLabel={

              label

                ? `Limpiar ${label}`

                : 'Limpiar campo'

            }

            onPress={handleClear}

            style={[

              styles.trailingAction,

              multiline &&

                styles.trailingActionMultiline,

            ]}

          >

            <AppIcon

              name="close-circle-outline"

              size={20}

              color={colors.textSecondary}

            />

          </Pressable>

        )}

      </View>


      {/* ================================================
          INFORMACIÓN COMPLEMENTARIA
      ================================================ */}

      {(

        hasError ||

        Boolean(helperText) ||

        showCharacterCounter

      ) && (

        <View style={styles.footer}>


          {/* MENSAJE DE ERROR O AYUDA */}

          <View style={styles.messageContainer}>

            {hasError ? (

              <View

                style={styles.errorMessage}

                accessibilityLiveRegion="polite"

              >

                <AppIcon

                  name="alert-circle-outline"

                  size={15}

                  color={colors.error}

                />


                <AppText

                  variant="caption"

                  color={colors.error}

                  style={styles.messageText}

                >

                  {error}

                </AppText>

              </View>

            ) : Boolean(helperText) ? (

              <AppText

                variant="caption"

                color={colors.textSecondary}

                style={styles.messageText}

              >

                {helperText}

              </AppText>

            ) : null}

          </View>


          {/* CONTADOR DE CARACTERES */}

          {showCharacterCounter && (

            <AppText

              variant="caption"

              color={

                textValue.length >= maxLength

                  ? colors.warning

                  : colors.textSecondary

              }

              style={styles.counter}

            >

              {textValue.length}/{maxLength}

            </AppText>

          )}

        </View>

      )}

    </View>

  );

});


export default FormInput;


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({


  wrapper: {

    width: '100%',

    gap: spacing.xs,

  },


  // ====================================================
  // ETIQUETA
  // ====================================================

  labelRow: {

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'space-between',

    gap: spacing.xs,

  },


  label: {

    flex: 1,

    fontSize: 14,

    fontWeight: '600',

  },


  requiredMark: {

    fontWeight: '700',

  },


  // ====================================================
  // CONTENEDOR DEL CAMPO
  // ====================================================

  inputContainer: {

    flexDirection: 'row',

    alignItems: 'center',

    minHeight: dimensions.buttonHeight,

    backgroundColor: colors.surface,

    borderWidth: 1,

    borderColor: colors.border,

    borderRadius: radius.lg,

    paddingHorizontal: spacing.sm,

    gap: spacing.xs,

  },


  focusedContainer: {

    borderColor: colors.primary,

    backgroundColor: colors.surface,

  },


  errorContainer: {

    borderColor: colors.error,

  },


  disabledContainer: {

    backgroundColor:

      colors.surfaceSecondary,

    borderColor: colors.border,

    opacity: 0.75,

  },


  readOnlyContainer: {

    backgroundColor:

      colors.surfaceSecondary,

  },


  multilineContainer: {

    alignItems: 'flex-start',

  },


  // ====================================================
  // CAMPO DE ENTRADA
  // ====================================================

  input: {

    ...typography.body,

    flex: 1,

    minWidth: 0,

    minHeight: 44,

    color: colors.text,

    paddingVertical: spacing.sm,

    paddingHorizontal: 0,

  },


  multilineInput: {

    minHeight: 112,

    textAlignVertical: 'top',

  },


  disabledInput: {

    color: colors.disabledText,

  },


  // ====================================================
  // ICONOS Y ACCIONES
  // ====================================================

  leadingIcon: {

    alignItems: 'center',

    justifyContent: 'center',

    flexShrink: 0,

  },


  leadingIconMultiline: {

    paddingTop: spacing.sm,

  },


  trailingAction: {

    minWidth: dimensions.minTouchTarget,

    minHeight: dimensions.minTouchTarget,

    alignItems: 'center',

    justifyContent: 'center',

    flexShrink: 0,

  },


  trailingActionMultiline: {

    alignSelf: 'flex-start',

  },


  // ====================================================
  // INFORMACIÓN COMPLEMENTARIA
  // ====================================================

  footer: {

    flexDirection: 'row',

    alignItems: 'flex-start',

    justifyContent: 'space-between',

    gap: spacing.xs,

  },


  messageContainer: {

    flex: 1,

    minWidth: 0,

  },


  errorMessage: {

    flexDirection: 'row',

    alignItems: 'flex-start',

    gap: spacing.xxs,

  },


  messageText: {

    flexShrink: 1,

    lineHeight: 18,

  },


  counter: {

    flexShrink: 0,

    fontSize: 11,

    lineHeight: 18,

  },

});