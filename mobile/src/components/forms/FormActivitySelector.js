import React from 'react';

import {
    View,
    StyleSheet,
} from 'react-native';


// ======================================================
// COMPONENTES REUTILIZABLES
// ======================================================

import AppText
    from '../ui/AppText';

import AppIcon
    from '../ui/AppIcon';

import AnimatedPressable
    from '../motion/AnimatedPressable';


// ======================================================
// SISTEMA DE DISEÑO
// ======================================================

import {

    colors,
    spacing,
    radius,
    getCategoryVisual,

} from '../../theme';


// ======================================================
// SELECTOR REUTILIZABLE DE TIPOS DE ACTIVIDAD
// MEJORAS UI/UX - ACTIVIDAD 5.4
// ======================================================

export default function FormActivitySelector({

    options = [],

    value = [],

    onChange,

    disabled = false,

    compact = false,

    style,

}) {


    // ==================================================
    // NORMALIZAR SELECCIÓN
    // ==================================================

    const selectedIds = Array.isArray(value)

        ? value
            .map(Number)
            .filter(Number.isFinite)

        : [];


    const availableOptions = Array.isArray(options)

        ? options.filter(option =>

            option != null &&

            Number.isInteger(
                Number(option.id_tipo_actividad)
            ) &&

            Number(option.id_tipo_actividad) > 0 &&

            typeof option.nombre === 'string'

        )

        : [];


    // ==================================================
    // ALTERNAR ACTIVIDAD
    // ==================================================

    const handleSelect = id => {

        if (

            disabled ||

            typeof onChange !== 'function'

        ) {

            return;

        }


        const selected =
            selectedIds.includes(id);


        const nextValues = selected

            ? selectedIds.filter(
                item => item !== id
            )

            : [

                ...selectedIds,

                id,

            ];


        onChange(nextValues);

    };


    // ==================================================
    // PRESENTACIÓN
    // ==================================================

    return (

        <View style={[styles.container, style]}>

            {availableOptions.map(option => {

                const id =
                    Number(option.id_tipo_actividad);


                const selected =
                    selectedIds.includes(id);


                const visual =
                    getCategoryVisual(option.nombre);


                return (

                    <AnimatedPressable

                        key={String(id)}

                        onPress={() =>
                            handleSelect(id)
                        }

                        disabled={disabled}

                        accessibilityRole="checkbox"

                        accessibilityLabel={
                            option.nombre
                        }

                        accessibilityState={{

                            checked: selected,

                            disabled,

                        }}

                        style={[

                            styles.option,

                            compact &&
                                styles.optionCompact,

                            selected &&
                                styles.optionSelected,

                            disabled &&
                                styles.optionDisabled,

                        ]}

                    >

                        {/* ICONO DE CATEGORÍA */}

                        <View

                            style={[

                                styles.iconContainer,

                                compact &&
                                    styles.iconContainerCompact,

                                {

                                    backgroundColor:
                                        visual.backgroundColor,

                                },

                            ]}

                        >

                            <AppIcon

                                name={visual.icon}

                                size={compact ? 19 : 21}

                                color={visual.iconColor}

                            />

                        </View>


                        {/* NOMBRE DE ACTIVIDAD */}

                        <AppText

                            variant="secondary"

                            color={colors.textStrong}

                            style={[

                                styles.optionName,

                                selected &&
                                    styles.optionNameSelected,

                            ]}

                        >

                            {option.nombre}

                        </AppText>


                        {/* INDICADOR DE SELECCIÓN */}

                        <AppIcon

                            name={

                                selected

                                    ? 'checkbox'

                                    : 'square-outline'

                            }

                            size={23}

                            color={

                                selected

                                    ? colors.primary

                                    : colors.textSecondary

                            }

                        />

                    </AnimatedPressable>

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

        gap: spacing.xs,

    },


    option: {

        minHeight: 62,

        flexDirection: 'row',

        alignItems: 'center',

        paddingHorizontal: spacing.sm,

        paddingVertical: spacing.xs,

        gap: spacing.sm,

        borderWidth: 1,

        borderColor: colors.border,

        borderRadius: radius.md,

        backgroundColor: colors.surface,

    },


    optionCompact: {

        minHeight: 48,

        paddingVertical: spacing.xxs,

    },


    optionSelected: {

        borderColor: colors.primary,

        backgroundColor: colors.primarySoft,

    },


    optionDisabled: {

        opacity: 0.6,

    },


    iconContainer: {

        width: 38,

        height: 38,

        borderRadius: radius.md,

        alignItems: 'center',

        justifyContent: 'center',

        flexShrink: 0,

    },


    iconContainerCompact: {

        width: 32,

        height: 32,

    },


    optionName: {

        flex: 1,

        minWidth: 0,

        fontWeight: '500',

        lineHeight: 20,

    },


    optionNameSelected: {

        fontWeight: '600',

    },

});