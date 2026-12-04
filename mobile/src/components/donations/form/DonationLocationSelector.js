import React from 'react';

import {

  View,

  StyleSheet,

  ActivityIndicator,

} from 'react-native';

import AppText from '../../ui/AppText';
import AppIcon from '../../ui/AppIcon';
import AppButton from '../../ui/AppButton';

import FormInput from '../../forms/FormInput';

import AnimatedPressable
  from '../../motion/AnimatedPressable';

import {

  colors,

  spacing,

  radius,

  animationScale,

} from '../../../theme';

import {

  formatearUbicacion,

} from '../../../utils/formatearUbicacion';


// ======================================================
// OPCIÓN DE UBICACIÓN
// ======================================================

function LocationOption({

  icon,

  title,

  description,

  onPress,

  selected = false,

  loading = false,

  disabled = false,

}) {

  return (

    <AnimatedPressable

      onPress={onPress}

      disabled={

        disabled ||

        loading ||

        typeof onPress !== 'function'

      }

      scaleTo={animationScale.cardPressed}

      accessibilityRole="button"

      accessibilityLabel={title}

      accessibilityState={{

        selected,

        busy: loading,

        disabled: disabled || loading,

      }}

      style={[

        styles.option,

        selected && styles.selectedOption,

        disabled && styles.disabledOption,

      ]}

    >

      <View style={styles.optionIcon}>

        {loading ? (

          <ActivityIndicator

            color={colors.primary}

            size="small"

          />

        ) : (

          <AppIcon

            name={icon}

            size={23}

            color={colors.primary}

          />

        )}

      </View>


      <View style={styles.optionContent}>

        <AppText

          variant="body"

          color={colors.textStrong}

          style={styles.optionTitle}

        >

          {title}

        </AppText>


       {Boolean(description) && (

          <AppText
            variant="caption"
            color={colors.textSecondary}
            style={styles.optionDescription}
          >
            {description}
          </AppText>

        )}

      </View>


      <AppIcon

        name={

          selected

            ? 'checkmark-circle'

            : 'chevron-forward-outline'

        }

        size={20}

        color={colors.primary}

      />

    </AnimatedPressable>

  );

}


// ======================================================
// MENSAJE CONTEXTUAL DE ERROR
// ======================================================

function LocationError({

  message,

  onRetry,

  retryLabel = 'Reintentar',

  disabled = false,

}) {

  if (!message) {

    return null;

  }


  return (

    <View

      style={styles.errorBox}

      accessibilityLiveRegion="polite"

    >

      <View style={styles.messageRow}>

        <AppIcon

          name="alert-circle-outline"

          size={20}

          color={colors.error}

        />


        <AppText

          variant="caption"

          color={colors.error}

          style={styles.messageText}

        >

          {message}

        </AppText>

      </View>


      {typeof onRetry === 'function' && (

        <AppButton

          title={retryLabel}

          variant="ghost"

          size="small"

          iconLeft="refresh-outline"

          onPress={onRetry}

          disabled={disabled}

        />

      )}

    </View>

  );

}


// ======================================================
// SELECTOR DE UBICACIÓN DE DONACIONES
// MEJORAS UI/UX - ACTIVIDAD 2.4
// ======================================================

export default function DonationLocationSelector({

  modoUbicacion = null,

  tieneUbicacion = false,

  descripcionUbicacion = '',

  busquedaUbicacion = '',

  resultadosUbicacion = [],

  buscandoUbicacion = false,

  obteniendoUbicacion = false,

  sinResultadosUbicacion = false,

  errorBusquedaUbicacion = null,

  errorUbicacionGPS = null,

  error = null,

  onActivarManual,

  onCambiarBusqueda,

  onSeleccionarResultado,

  onObtenerGPS,

  onReintentarBusqueda,

  onQuitarUbicacion,

  disabled = false,

  style,

}) {

  const mostrarBusqueda =

    modoUbicacion === 'MANUAL' &&

    !tieneUbicacion;


  const textoBusqueda =

    typeof busquedaUbicacion === 'string'

      ? busquedaUbicacion.trim()

      : '';


  const resultados =

    Array.isArray(resultadosUbicacion)

      ? resultadosUbicacion

      : [];


  return (

    <View style={[styles.container, style]}>


      {/* UBICACIÓN YA SELECCIONADA */}

      {tieneUbicacion && (

        <View style={styles.selectedLocation}>

          <View style={styles.selectedHeader}>

            <AppIcon

              name="checkmark-circle"

              size={19}

              color={colors.primary}

            />


            <AppText

              variant="buttonSmall"

              color={colors.primaryDark}

            >

              Ubicación seleccionada

            </AppText>

          </View>


          <View style={styles.locationIdentity}>

            <View style={styles.locationIcon}>

              <AppIcon

                name="location-outline"

                size={27}

                color={colors.primary}

              />

            </View>


            <View style={styles.locationContent}>

              <AppText

                variant="body"

                color={colors.textStrong}

                style={styles.locationName}

              >

                {

                  descripcionUbicacion ||

                  'Ubicación seleccionada'

                }

              </AppText>


              <AppText

                variant="caption"

                color={colors.textSecondary}

              >

                {

                  modoUbicacion === 'GPS'

                    ? 'Obtenida desde tu dispositivo'

                    : 'Seleccionada manualmente'

                }

              </AppText>

            </View>

          </View>


          <AppButton

            title="Quitar ubicación"

            variant="ghost"

            size="small"

            iconLeft="close-circle-outline"

            onPress={onQuitarUbicacion}

            disabled={disabled}

          />

        </View>

      )}


      {/* OPCIONES DE SELECCIÓN */}

      <LocationOption

        icon="locate-outline"

        title={

          tieneUbicacion &&
          modoUbicacion === 'GPS'

            ? 'Actualizar mi ubicación'

            : 'Usar mi ubicación'

        }


        onPress={onObtenerGPS}

        selected={

          tieneUbicacion &&

          modoUbicacion === 'GPS'

        }

        loading={obteniendoUbicacion}

        disabled={disabled}

      />


      <LocationOption

        icon="search-outline"

        title={

          tieneUbicacion

            ? 'Cambiar mediante búsqueda'

            : 'Buscar manualmente'

        }


        onPress={() => {

          if (disabled) {

            return;

          }


          if (

            tieneUbicacion &&

            modoUbicacion === 'MANUAL'

          ) {

            onCambiarBusqueda?.('');

            return;

          }


          onActivarManual?.();

        }}

        selected={mostrarBusqueda}

        disabled={disabled}

      />


      {/* ERROR GPS */}

      <LocationError

        message={errorUbicacionGPS}

        onRetry={onObtenerGPS}

        disabled={

          disabled ||

          obteniendoUbicacion

        }

      />


      {/* BÚSQUEDA MANUAL */}

      {mostrarBusqueda && (

        <View style={styles.searchPanel}>

          <FormInput

            label="Buscar ubicación"

            icon="search-outline"

            placeholder="Ej. Santa Fe, Argentina"

            value={busquedaUbicacion}

            onChangeText={onCambiarBusqueda}

            clearable

            disabled={disabled}

            autoCorrect={false}

            autoCapitalize="words"

          />


          {/* CARGANDO RESULTADOS */}

          {buscandoUbicacion ? (

            <View

              style={styles.loadingRow}

              accessibilityLiveRegion="polite"

            >

              <ActivityIndicator

                size="small"

                color={colors.primary}

              />


              <AppText

                variant="caption"

                color={colors.textSecondary}

              >

                Buscando ubicaciones...

              </AppText>

            </View>

          ) : errorBusquedaUbicacion ? (

            <LocationError

              message={errorBusquedaUbicacion}

              onRetry={onReintentarBusqueda}

              disabled={disabled}

            />

          ) : sinResultadosUbicacion ? (

            <View style={styles.emptyResults}>

              <AppIcon

                name="search-outline"

                size={30}

                color={colors.textSecondary}

              />


              <AppText

                variant="buttonSmall"

                color={colors.textStrong}

                align="center"

              >

                No encontramos coincidencias

              </AppText>


              <AppText

                variant="caption"

                color={colors.textSecondary}

                align="center"

              >

                Intentá buscar con otro nombre o agregar la provincia.

              </AppText>

            </View>

          ) : resultados.length > 0 ? (

            // ==========================================
            // RESULTADOS DE UBICACIONES
            // ==========================================

            <View style={styles.results}>

              <AppText

                variant="caption"

                color={colors.textSecondary}

              >

                Seleccioná una ubicación

              </AppText>


              {resultados.map((resultado, index) => {

                const nombre =

                  resultado.nombre ||

                  resultado.localidad ||

                  'Ubicación';


                const detalle =

                  formatearUbicacion(resultado);


                return (

                  <AnimatedPressable

                    key={String(

                      resultado.placeId ?? index

                    )}

                    disabled={disabled}

                    onPress={() =>

                      onSeleccionarResultado?.(

                        resultado

                      )

                    }

                    scaleTo={animationScale.cardPressed}

                    accessibilityRole="button"

                    accessibilityLabel={

                      detalle || nombre

                    }

                    style={styles.resultCard}

                  >

                    <View style={styles.resultIcon}>

                      <AppIcon

                        name="location-outline"

                        size={21}

                        color={colors.primary}

                      />

                    </View>


                    <View style={styles.resultContent}>

                      <AppText

                        variant="body"

                        color={colors.textStrong}

                        style={styles.resultTitle}

                      >

                        {nombre}

                      </AppText>


                      {Boolean(detalle) &&

                        detalle !== nombre && (

                          <AppText

                            variant="caption"

                            color={colors.textSecondary}

                            style={styles.resultDescription}

                          >

                            {detalle}

                          </AppText>

                        )}

                    </View>


                    <AppIcon

                      name="chevron-forward-outline"

                      size={18}

                      color={colors.textSecondary}

                    />

                  </AnimatedPressable>

                );

              })}

            </View>

          ) : (

            <AppText

              variant="caption"

              color={colors.textSecondary}

            >

              {

                textoBusqueda.length < 3

                  ? 'Ingresá al menos tres caracteres para buscar.'

                  : 'Buscando coincidencias con el texto ingresado.'

              }

            </AppText>

          )}


          <AppButton

            title="Cancelar búsqueda"

            variant="ghost"

            size="small"

            onPress={onQuitarUbicacion}

            disabled={disabled}

          />

        </View>

      )}


      {/* CANCELAR OBTENCIÓN GPS */}

      {obteniendoUbicacion && (

        <AppButton

          title="Continuar sin ubicación"

          variant="ghost"

          size="small"

          onPress={onQuitarUbicacion}

          disabled={disabled}

        />

      )}


      {/* ERROR DE VALIDACIÓN */}

      <LocationError message={error} />

    </View>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  container: {

    width: '100%',

    gap: spacing.sm,

  },


  // OPCIONES
option: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: spacing.sm,
  paddingVertical: spacing.sm,
  borderBottomWidth: 1,
  borderBottomColor: colors.divider,
  backgroundColor: colors.white,
  minHeight: 52,
},

selectedOption: {
  backgroundColor: colors.primarySoft,
  borderRadius: radius.md,
  paddingHorizontal: spacing.xs,
},

optionIcon: {
  width: 36,
  height: 36,
  borderRadius: radius.md,
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: colors.primarySoft,
  flexShrink: 0,
},
 

  disabledOption: {

    opacity: 0.5,

  },



  optionContent: {

    flex: 1,

    minWidth: 0,

    gap: spacing.xxs,

  },

  optionTitle: {

    fontWeight: '600',

    fontSize: 14,

  },

  optionDescription: {

    lineHeight: 17,

  },


  // UBICACIÓN SELECCIONADA

  selectedLocation: {

    padding: spacing.sm,

    backgroundColor: colors.primarySoft,

    borderColor: colors.primary,

    borderWidth: 1,

    borderRadius: radius.lg,

    gap: spacing.sm,

  },

  selectedHeader: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.xs,

  },

  locationIdentity: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.sm,

  },

  locationIcon: {

    width: 48,

    height: 48,

    borderRadius: radius.md,

    backgroundColor: colors.white,

    alignItems: 'center',

    justifyContent: 'center',

  },

  locationContent: {

    flex: 1,

    minWidth: 0,

    gap: spacing.xxs,

  },

  locationName: {

    fontWeight: '700',

  },


  // BÚSQUEDA

  searchPanel: {

    gap: spacing.sm,

    padding: spacing.sm,

    borderWidth: 1,

    borderColor: colors.border,

    borderRadius: radius.lg,

  },

  loadingRow: {

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'center',

    gap: spacing.sm,

    paddingVertical: spacing.md,

  },

  emptyResults: {

    gap: spacing.xs,

    alignItems: 'center',

    paddingVertical: spacing.md,

  },

  results: {

    gap: spacing.xs,

  },

  resultCard: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.sm,

    backgroundColor: colors.surfaceSecondary,

    borderRadius: radius.md,

    padding: spacing.sm,

    minHeight: 62,

  },

  resultIcon: {

    width: 36,

    height: 36,

    borderRadius: radius.md,

    backgroundColor: colors.white,

    alignItems: 'center',

    justifyContent: 'center',

  },

  resultContent: {

    flex: 1,

    minWidth: 0,

    gap: spacing.xxs,

  },

  resultTitle: {

    fontSize: 14,

    fontWeight: '600',

  },

  resultDescription: {

    lineHeight: 17,

  },


  // MENSAJES

  errorBox: {

    backgroundColor: colors.errorSoft,

    borderRadius: radius.md,

    padding: spacing.sm,

    gap: spacing.xs,

  },

  messageRow: {

    flexDirection: 'row',

    alignItems: 'flex-start',

    gap: spacing.xs,

  },

  messageText: {

    flex: 1,

    lineHeight: 18,

  },

  informationBox: {

    flexDirection: 'row',

    alignItems: 'flex-start',

    gap: spacing.xs,

    borderRadius: radius.md,

    padding: spacing.sm,

    backgroundColor: colors.primarySoft,

  },

  informationText: {

    flex: 1,

    lineHeight: 18,

  },

});