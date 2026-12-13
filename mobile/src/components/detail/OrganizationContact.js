import React from 'react';

import {
    View,
    StyleSheet,
} from 'react-native';

import {
    AppText,
    AppIcon,
} from '../ui';

import ContactInfoField
    from '../contact/ContactInfoField';

import {
    normalizarContactoTexto,
} from '../../utils/contacto';

import {
    colors,
    spacing,
    radius,
} from '../../theme';


// ======================================================
// CONTACTO INSTITUCIONAL DE ORGANIZACIONES
// MEJORAS UI/UX - ACTIVIDAD 5.4
// ======================================================

export default function OrganizationContact({

    email,

    telefono,
    sitioWeb,
    whatsapp,
    identidadPublicada = false,

    onError,
    useGmailIcon = false,

    style,

}) {

    const correo =
        normalizarContactoTexto(email);

    const celular =
        normalizarContactoTexto(telefono);

    const tieneContacto =
        Boolean(correo || celular || sitioWeb || whatsapp);


    return (

        <View style={[styles.container, style]}>

            {/* ENCABEZADO */}

            <View style={styles.header}>

                <View style={styles.headerIcon}>

                    <AppIcon

                        name="call-outline"

                        size={25}

                        color={colors.primary}

                    />

                </View>


                <View style={styles.headerText}>

                    <AppText

                        variant="subtitle"

                        color={colors.textStrong}

                        accessibilityRole="header"

                    >

                        Información de contacto

                    </AppText>


                    <AppText

                        variant="secondary"

                        color={colors.textSecondary}

                    >

                        Comunicate con la organización.

                    </AppText>

                </View>

            </View>


            {/* CONTACTO INSTITUCIONAL */}

            {tieneContacto ? (

                <View style={styles.contactCard}>

                    {!!correo && (

                        <View style={[

                            styles.contactRow,

                            !!(celular || sitioWeb || whatsapp) && styles.rowDivider,

                        ]}>

                            <ContactInfoField

                                type="email"
                                useGmailIcon={useGmailIcon}

                                label="Correo electrónico"

                                value={correo}

                                onError={onError}

                            />

                        </View>

                    )}


                    {!!celular && (

                        <View style={[styles.contactRow, !!(sitioWeb || whatsapp) && styles.rowDivider]}>

                            <ContactInfoField

                                type="phone"

                                label="Celular"

                                value={celular}

                                allowWhatsApp={!identidadPublicada}

                                onError={onError}

                            />

                        </View>

                    )}

                    {!!sitioWeb && <View style={[styles.contactRow, !!whatsapp && styles.rowDivider]}>
                        <ContactInfoField type="web" label="Sitio web" value={sitioWeb} onError={onError} />
                    </View>}
                    {!!whatsapp && <View style={styles.contactRow}>
                        <ContactInfoField type="web" label="WhatsApp publicado" value={whatsapp} onError={onError} />
                    </View>}
                </View>

            ) : (

                <View style={styles.emptyContainer}>

                    <AppIcon

                        name="chatbubble-ellipses-outline"

                        size={24}

                        color={colors.textSecondary}

                    />


                    <AppText

                        variant="secondary"

                        color={colors.textSecondary}

                        style={styles.emptyText}

                    >

                        La organización no tiene información
                        de contacto institucional disponible.

                    </AppText>

                </View>

            )}

        </View>

    );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

    container: {

        width: '100%',

        gap: spacing.md,

    },

    header: {

        flexDirection: 'row',

        alignItems: 'center',

        gap: spacing.sm,

    },

    headerIcon: {

        width: 48,

        height: 48,

        borderRadius: radius.md,

        backgroundColor: colors.primarySoft,

        alignItems: 'center',

        justifyContent: 'center',

        flexShrink: 0,

    },

    headerText: {

        flex: 1,

        minWidth: 0,

        gap: spacing.xxs,

    },

    contactCard: {

        width: '100%',

        borderRadius: radius.lg,

        borderWidth: 1,

        borderColor: colors.border,

        backgroundColor: colors.surface,

        overflow: 'hidden',

    },

    contactRow: {

        paddingHorizontal: spacing.md,

        paddingVertical: spacing.sm,

        minHeight: 76,

        justifyContent: 'center',

    },

    rowDivider: {

        borderBottomWidth: 1,

        borderBottomColor: colors.divider,

    },

    emptyContainer: {

        flexDirection: 'row',

        alignItems: 'center',

        backgroundColor: colors.surfaceSecondary,

        borderRadius: radius.md,

        padding: spacing.md,

        gap: spacing.sm,

    },

    emptyText: {

        flex: 1,

        minWidth: 0,

    },

});