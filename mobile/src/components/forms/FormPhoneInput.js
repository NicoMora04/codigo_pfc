import React, {
    forwardRef,
    useState,
} from 'react';

import {

    View,
    StyleSheet,

} from 'react-native';

import FormInput
    from './FormInput';

import AppText
    from '../ui/AppText';

import AppIcon
    from '../ui/AppIcon';

import AnimatedPressable
    from '../motion/AnimatedPressable';

import BottomSheet
    from '../overlays/BottomSheet';

import {

    colors,
    spacing,
    radius,
    dimensions,

} from '../../theme';

// ======================================================
// PAISES DISPONIBLES
// ======================================================

export const PHONE_COUNTRIES = [

    {

        id: 'AR',

        name: 'Argentina',

        flag: '🇦🇷',

        dialCode: '+549',

        displayDialCode: '+54 9',

        placeholder: 'Ej. 3425550182',

        nationalLength: 10,

    },

];

// ======================================================
// CAMPO TELEFONICO REUTILIZABLE
// ======================================================

const FormPhoneInput = forwardRef(function FormPhoneInput({

    label = 'Teléfono',

    value = '',

    onChangeText,

    country = PHONE_COUNTRIES[0],

    onCountryChange,

    countries = PHONE_COUNTRIES,

    required = false,

    optional = false,

    disabled = false,

    error = null,

    helperText,

    style,

    onBlur,
    autoFocus = false,

    returnKeyType = 'next',

    onSubmitEditing,

}, ref) {


    const [

        selectorVisible,

        setSelectorVisible,

    ] = useState(false);


    const canChangeCountry =

        countries.length > 1 &&

        typeof onCountryChange === 'function' &&

        !disabled;


    // ==================================================
    // ACTUALIZACION DEL NUMERO
    // ==================================================
const handleChange = text => {

    const digits = text.replace(/\D/g, '');

    const countryDigits =
        country.dialCode.replace(/\D/g, '');

    const maxDigits =
        country.nationalLength ??
        (15 - countryDigits.length);

    onChangeText?.(
        digits.slice(0, maxDigits)
    );

};


    // ==================================================
    // SELECCION DE PAIS
    // ==================================================

    const selectCountry = selectedCountry => {

        setSelectorVisible(false);

        onCountryChange?.(selectedCountry);

    };


    // ==================================================
    // PRESENTACION
    // ==================================================

    return (

        <View style={[styles.container, style]}>

            {/* ETIQUETA */}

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


            {/* CAMPO TELEFONICO */}

            <View style={styles.phoneRow}>

                <AnimatedPressable

                    onPress={() =>
                        setSelectorVisible(true)
                    }

                    disabled={!canChangeCountry}

                    accessibilityLabel={
                        `${country.name}, código ${country.dialCode}`
                    }

                    accessibilityRole={
                        canChangeCountry
                            ? 'button'
                            : undefined
                    }

                    style={[

                        styles.countrySelector,

                        !!error && styles.countrySelectorError,

                    ]}

                >

                    <AppText style={styles.flag}>

                        {country.flag}

                    </AppText>


                    <AppText

                        variant="label"

                        color={colors.textStrong}

                    >

                       {country.displayDialCode || country.dialCode}

                    </AppText>


                    {canChangeCountry && (

                        <AppIcon

                            name="chevron-down-outline"

                            size={15}

                            color={colors.textSecondary}

                        />

                    )}

                </AnimatedPressable>


                <View style={styles.inputContainer}>

                    <FormInput

                        ref={ref}

                        value={value}

                        onChangeText={handleChange}

                        placeholder={country.placeholder}

                        keyboardType="phone-pad"

                        autoComplete="tel-national"

                        disabled={disabled}
                        autoFocus={autoFocus}

                        containerStyle={
    error
        ? styles.phoneInputError
        : undefined
}

                        onBlur={onBlur}

                        returnKeyType={returnKeyType}

                        submitBehavior="submit"

                        onSubmitEditing={onSubmitEditing}

                        accessibilityLabel={label}

                    />

                </View>

            </View>


          {/* INFORMACION ADICIONAL */}

{Boolean(error) && (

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

)}


{Boolean(helperText) && (

    <AppText

        variant="caption"

        color={colors.textSecondary}

        style={styles.helperText}

    >

        {helperText}

    </AppText>

)}


            {/* SELECTOR DE PAIS */}

            {canChangeCountry && (

                <BottomSheet

                    visible={selectorVisible}

                    title="Código de país"

                    onClose={() =>
                        setSelectorVisible(false)
                    }

                    draggable

                    compactHeader

                >

                    {countries.map(item => (

                        <AnimatedPressable

                            key={item.id}

                            onPress={() =>
                                selectCountry(item)
                            }

                            style={[

                                styles.countryOption,

                                item.id === country.id &&

                                    styles.countryOptionSelected,

                            ]}

                            accessibilityRole="button"

                            accessibilityState={{

                                selected:
                                    item.id === country.id,

                            }}

                        >

                            <AppText style={styles.flag}>

                                {item.flag}

                            </AppText>


                            <AppText

                                variant="body"

                                style={styles.countryName}

                            >

                                {item.name}

                            </AppText>


                            <AppText

                                variant="label"

                                color={colors.primary}

                            >

                                {item.displayDialCode || item.dialCode}

                            </AppText>


                            {item.id === country.id && (

                                <AppIcon

                                    name="checkmark-circle"

                                    color={colors.primary}

                                    size={21}

                                />

                            )}

                        </AnimatedPressable>

                    ))}

                </BottomSheet>

            )}

        </View>

    );

});


export default FormPhoneInput;


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

 container: {

    width: '100%',

    gap: spacing.xs,

},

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

phoneRow: {

    flexDirection: 'row',

    alignItems: 'flex-start',

    gap: spacing.xs,

},

    countrySelector: {

    minHeight: dimensions.buttonHeight,

   minWidth: 104,

    paddingHorizontal: spacing.sm,

    borderWidth: 1,

    borderColor: colors.border,

    borderRadius: radius.lg,

    backgroundColor: colors.surface,

    flexDirection: 'row',

    justifyContent: 'center',

    alignItems: 'center',

    gap: 6,

},

    countrySelectorError: {

        borderColor: colors.error,

    },


    flag: {

        fontSize: 20,

        lineHeight: 26,

    },


    inputContainer: {

        flex: 1,

        minWidth: 0,

    },


    helperText: {

        lineHeight: 17,

    },


    countryOption: {

        minHeight: 56,

        paddingHorizontal: spacing.md,

        flexDirection: 'row',

        alignItems: 'center',

        gap: spacing.sm,

        borderRadius: radius.md,

    },


    countryOptionSelected: {

        backgroundColor: colors.primarySoft,

    },


    countryName: {

        flex: 1,

    },
    phoneInputError: {

    borderColor: colors.error,

},

errorMessage: {

    flexDirection: 'row',

    alignItems: 'flex-start',

    gap: spacing.xxs,

},

messageText: {

    flex: 1,

    lineHeight: 18,

},

});