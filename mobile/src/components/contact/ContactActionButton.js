import React, {
    useRef,
    useState,
} from 'react';

import {
    StyleSheet,
    Alert,
} from 'react-native';

import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import AppIcon
    from '../ui/AppIcon';

import AnimatedPressable
    from '../motion/AnimatedPressable';

import {
    abrirContacto,
} from '../../utils/contacto';

import {
    colors,
    radius,
} from '../../theme';


// ======================================================
// CONFIGURACIÓN DE ACCIONES
// ======================================================

const ACTIONS = {

    gmail: {
        icon: 'gmail',
        label: 'Abrir aplicación de correo electrónico',
        color: colors.primaryDark,
        backgroundColor: colors.primarySoft,
    },

    email: {

        icon: 'mail-outline',

        label: 'Enviar correo electrónico',

        color: colors.primaryDark,

        backgroundColor: colors.primarySoft,

    },


    phone: {

        icon: 'call-outline',

        label: 'Llamar por teléfono',

        color: colors.primaryDark,

        backgroundColor: colors.primarySoft,

    },


    whatsapp: {

        icon: 'logo-whatsapp',

        label: 'Abrir WhatsApp',

        color: '#128C4E',

        backgroundColor: '#E5F6EB',

    },


    web: {

        icon: 'globe-outline',

        label: 'Abrir sitio web',

        color: colors.primaryDark,

        backgroundColor: colors.primarySoft,

    },

};


// ======================================================
// BOTÓN REUTILIZABLE DE CONTACTO
// ======================================================

export default function ContactActionButton({

    type,

    url,

    onError,

    disabled = false,

    style,

}) {

    const config =
        ACTIONS[type];


    const openingRef =
        useRef(false);


    const [opening, setOpening] =
        useState(false);


    if (!config || !url) {

        return null;

    }


    // ==================================================
    // MANEJAR ERRORES
    // ==================================================

    const handleError = mensaje => {

        if (typeof onError === 'function') {

            onError(mensaje);

            return;

        }


        Alert.alert(

            'No se pudo abrir el contacto',

            mensaje

        );

    };


    // ==================================================
    // ABRIR APLICACIÓN
    // ==================================================

    const handlePress = async () => {

        if (
            disabled ||
            openingRef.current
        ) {

            return;

        }


        openingRef.current = true;

        setOpening(true);


        try {

            await abrirContacto(

                url,

                handleError

            );

        }

        finally {

            openingRef.current = false;

            setOpening(false);

        }

    };


    return (

        <AnimatedPressable

            onPress={handlePress}

            disabled={disabled || opening}

            accessibilityRole="button"

            accessibilityLabel={config.label}

            accessibilityState={{

                disabled: disabled || opening,

                busy: opening,

            }}

            style={[

                styles.button,

                {

                    backgroundColor:
                        config.backgroundColor,

                },

                (disabled || opening) &&
                    styles.disabled,

                style,

            ]}

        >

            {type === 'gmail' ? <MaterialCommunityIcons name="gmail" size={23} color={config.color} /> : <AppIcon

                name={config.icon}

                size={23}

                color={config.color}

            />}

        </AnimatedPressable>

    );

}


const styles = StyleSheet.create({

    button: {

        width: 44,

        height: 44,

        borderRadius: radius.md,

        alignItems: 'center',

        justifyContent: 'center',

        flexShrink: 0,

    },


    disabled: {

        opacity: 0.5,

    },

});