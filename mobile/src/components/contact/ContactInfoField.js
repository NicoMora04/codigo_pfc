import React from 'react';

import {
    View,
    StyleSheet,
} from 'react-native';

import AppText
    from '../ui/AppText';

import ContactActionButton
    from './ContactActionButton';

import {

    obtenerUrlCorreo,

    obtenerUrlTelefono,

    obtenerUrlWeb,

    normalizarContactoTexto,

} from '../../utils/contacto';

import {

    obtenerUrlWhatsApp,

    formatearCelularArgentina,

} from '../../utils/telefono';

import {

    colors,

    spacing,

} from '../../theme';


// ======================================================
// CAMPO COMPACTO DE INFORMACIÓN DE CONTACTO
// ======================================================

export default function ContactInfoField({

    type,

    label,

    value,

    allowWhatsApp = false,
    useGmailIcon = false,

    fallback = 'No informado',

    onError,

    style,

}) {

    const texto =
        normalizarContactoTexto(value);


    // ==================================================
    // PREPARAR INFORMACIÓN
    // ==================================================

    let visibleValue = texto;

    let primaryUrl = null;

    let whatsappUrl = null;


    if (type === 'email') {

        primaryUrl =
            obtenerUrlCorreo(texto);

    }

    else if (type === 'phone') {

        visibleValue =
            formatearCelularArgentina(texto);

        primaryUrl =
            obtenerUrlTelefono(texto);


        if (allowWhatsApp) {

            whatsappUrl =
                obtenerUrlWhatsApp(texto);

        }

    }

    else if (type === 'web') {

        primaryUrl =
            obtenerUrlWeb(texto);

    }


    const hasActions =
        Boolean(primaryUrl || whatsappUrl);


    // ==================================================
    // PRESENTACIÓN
    // ==================================================

    return (

        <View style={[styles.container, style]}>

            <View style={styles.textContainer}>

                <AppText

                    variant="caption"

                    color={colors.textSecondary}

                >

                    {label}

                </AppText>


                <AppText

                    variant="secondary"

                    color={
                        texto

                            ? colors.textStrong

                            : colors.textSecondary
                    }

                    style={styles.value}

                >

                    {visibleValue || fallback}

                </AppText>

            </View>


            {hasActions && (

                <View style={styles.actions}>

                    <ContactActionButton

                        type={type === 'email' && useGmailIcon ? 'gmail' : type}

                        url={primaryUrl}

                        onError={onError}

                    />


                    <ContactActionButton

                        type="whatsapp"

                        url={whatsappUrl}

                        onError={onError}

                    />

                </View>

            )}

        </View>

    );

}


const styles = StyleSheet.create({

    container: {

        width: '100%',

        flexDirection: 'row',

        alignItems: 'center',

        gap: spacing.sm,

        paddingVertical: spacing.xs,

    },


    textContainer: {

        flex: 1,

        minWidth: 0,

        gap: spacing.xxs,

    },


    value: {

        lineHeight: 21,

    },


    actions: {

        flexDirection: 'row',

        alignItems: 'center',

        gap: spacing.xs,

        flexShrink: 0,

    },

});