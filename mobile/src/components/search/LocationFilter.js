import React from 'react';

import {
  View,
  TextInput,
  StyleSheet,
  ActivityIndicator,
  Keyboard,
} from 'react-native';

import {
  AppText,
  AppIcon,
} from '../ui';

import AnimatedEntrance
  from '../motion/AnimatedEntrance';

import AnimatedPressable
  from '../motion/AnimatedPressable';

import FilterSection from './FilterSection';

import LocationModeCard from './LocationModeCard';

import RadiusSelector from './RadiusSelector';

import {
  colors,
  spacing,
  radius,
  dimensions,
  animationScale,
} from '../../theme';
import { SwipeExcludedTextInput } from '../navigation/SwipeGestureExclusion';



export default function LocationFilter({

  modoUbicacion,

  ubicacionActual,
  ubicacionManualSeleccionada,

  direccionActual = '',
  textoUbicacion = '',

  radioBusquedaKm = '',

  resultadosUbicacion = [],

  obteniendoUbicacion = false,
  buscandoUbicacion = false,

  onUsarGPS,
  onElegirManual,
  onChangeDireccion,
  onSeleccionarUbicacion,
  onQuitarUbicacion,
  onChangeRadio,

  description =
    'Encontrá oportunidades cerca de vos o de un lugar específico.',

  radiusDescription =
    'Elegí hasta qué distancia querés explorar oportunidades.',

}) {

  const ubicacionSeleccionada =

    modoUbicacion === 'GPS'

      ? ubicacionActual

      : modoUbicacion === 'MANUAL'

        ? ubicacionManualSeleccionada

        : null;


  const direccionSeleccionada =

    modoUbicacion === 'GPS'

      ? direccionActual || 'Ubicación actual obtenida'

      : ubicacionManualSeleccionada?.direccion ||
        textoUbicacion;


  return (

    <FilterSection

      title="Ubicación"

      description={description}

      icon="location-outline"

      divider={false}

    >

      {/* MODALIDAD DE UBICACIÓN */}

      <View style={styles.modeRow}>

        <LocationModeCard

          title="Mi ubicación"

          description="Usar GPS"

          icon="navigate-outline"

          selected={
            modoUbicacion === 'GPS'
          }

          loading={obteniendoUbicacion}

          onPress={onUsarGPS}

        />


        <LocationModeCard

          title="Elegir lugar"

          description="Buscar dirección"

          icon="map-outline"

          selected={
            modoUbicacion === 'MANUAL'
          }

          disabled={obteniendoUbicacion}

          onPress={onElegirManual}

        />

      </View>


      {/* BÚSQUEDA MANUAL */}

      {modoUbicacion === 'MANUAL' &&
        !ubicacionManualSeleccionada && (

          <AnimatedEntrance

  index={0}

  duration={220}

  offset={8}

  style={styles.manualSection}

>

            <View style={styles.inputContainer}>

              <AppIcon
                name="search-outline"
                size={21}
                color={colors.textSecondary}
              />


              <SwipeExcludedTextInput

                value={textoUbicacion}

                onChangeText={onChangeDireccion}

                placeholder="Buscar dirección o localidad"

                placeholderTextColor={
                  colors.textSecondary
                }

                accessibilityLabel="Buscar ubicación"

                autoCorrect={false}

                style={styles.input}

              />


              {textoUbicacion.length > 0 && (

                <AnimatedPressable

                  accessibilityRole="button"

                  accessibilityLabel="Borrar dirección"

                  onPress={() =>
                    onChangeDireccion?.('')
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


            {buscandoUbicacion && (

              <View style={styles.loadingRow}>

                <ActivityIndicator
                  size="small"
                  color={colors.primary}
                />

                <AppText
                  variant="secondary"
                  color={colors.textSecondary}
                >
                  Buscando ubicaciones...
                </AppText>

              </View>

            )}


            {!buscandoUbicacion &&
              resultadosUbicacion.length > 0 && (

                <AnimatedEntrance

  index={0}

  duration={200}

  offset={6}

  style={styles.results}

>

                  {resultadosUbicacion.map(

                    (resultado, index) => (

                      <AnimatedPressable

                        key={
                          resultado.placeId ??
                          index
                        }

                        accessibilityRole="button"

                        onPress={() => {

                          Keyboard.dismiss();

                          onSeleccionarUbicacion?.(
                            resultado
                          );

                        }}

                        scaleTo={
                          animationScale.cardPressed
                        }

                        style={[

                          styles.resultItem,

                          index > 0 &&
                            styles.resultDivider,

                        ]}

                      >

                        <AppIcon
                          name="location-outline"
                          size={23}
                          color={colors.primary}
                        />


                        <View style={styles.resultText}>

                          <AppText
                            variant="bodyMedium"
                            color={colors.textStrong}
                          >
                            {resultado.nombre}
                          </AppText>

                          {!!resultado.detalle && (

                            <AppText
                              variant="caption"
                              color={colors.textSecondary}
                            >
                              {resultado.detalle}
                            </AppText>

                          )}

                        </View>


                        <AppIcon
                          name="chevron-forward"
                          size={18}
                          color={colors.textSecondary}
                        />

                      </AnimatedPressable>

                    )

                  )}

                </AnimatedEntrance>

              )}

         </AnimatedEntrance>

        )}


      {/* UBICACIÓN SELECCIONADA */}

      {!!ubicacionSeleccionada && (

                <AnimatedEntrance

        index={0}

        duration={240}

        offset={10}

        style={styles.selectedLocation}

        >

          <AppIcon
            name="checkmark-circle"
            size={25}
            color={colors.success}
          />


          <View style={styles.resultText}>

            <AppText
              variant="bodyMedium"
              color={colors.primaryDark}
            >
              Ubicación seleccionada
            </AppText>

            <AppText
              variant="secondary"
              color={colors.textSecondary}
            >
              {direccionSeleccionada}
            </AppText>

          </View>


          <AnimatedPressable

            accessibilityRole="button"

            accessibilityLabel="Quitar ubicación"

            disabled={obteniendoUbicacion}

            onPress={onQuitarUbicacion}

            scaleTo={animationScale.iconPressed}

            style={styles.iconButton}

          >

            <AppIcon
              name="close-outline"
              size={23}
              color={colors.textSecondary}
            />

          </AnimatedPressable>

        </AnimatedEntrance>

      )}


      {/* RADIO */}

   {!!ubicacionSeleccionada && (

  <AnimatedEntrance

    index={1}

    duration={240}

    offset={10}

  >

    <RadiusSelector

      value={radioBusquedaKm}

      onChange={onChangeRadio}

      description={radiusDescription}

    />

  </AnimatedEntrance>

)}

      {modoUbicacion === 'MANUAL' &&
        !ubicacionManualSeleccionada && (

          <AnimatedPressable

            accessibilityRole="button"

            onPress={onQuitarUbicacion}

            scaleTo={animationScale.buttonPressed}

            style={styles.cancelManual}

          >

            <AppText
              variant="buttonSmall"
              color={colors.primary}
            >
              Cancelar búsqueda de ubicación
            </AppText>

          </AnimatedPressable>

        )}

    </FilterSection>

  );

}


const styles = StyleSheet.create({

  modeRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },

  manualSection: {
    marginTop: spacing.md,
    gap: spacing.xs,
  },

  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: dimensions.inputHeight,
    paddingLeft: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.button,
    backgroundColor: colors.white,
  },

  input: {
    flex: 1,
    minWidth: 0,
    minHeight: dimensions.inputHeight,
    paddingRight: spacing.xs,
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

  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
  },

  results: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    overflow: 'hidden',
  },

  resultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    minHeight: 56,
  },

  resultDivider: {
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },

  resultText: {
    flex: 1,
    minWidth: 0,
  },

  selectedLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingLeft: spacing.sm,
    paddingVertical: spacing.xs,
    marginTop: spacing.md,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },

  cancelManual: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.xs,
  },

});