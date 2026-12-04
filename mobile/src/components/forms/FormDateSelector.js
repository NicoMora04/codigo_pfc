import React, {
  useState,
} from 'react';

import {
  View,
  StyleSheet,
  Platform,
} from 'react-native';

import DateTimePicker
  from '@react-native-community/datetimepicker';

import AppText from '../ui/AppText';
import AppIcon from '../ui/AppIcon';
import AppButton from '../ui/AppButton';

import FormChoiceChips
  from './FormChoiceChips';

import {
  colors,
  spacing,
  radius,
} from '../../theme';


// ======================================================
// FUNCIONES AUXILIARES DE FECHAS
// ======================================================

const esFechaValida = fecha => (

  fecha instanceof Date &&

  !Number.isNaN(fecha.getTime())

);


const inicioDia = fecha => {

  const resultado = new Date(fecha.getTime());

  resultado.setHours(0, 0, 0, 0);

  return resultado;

};


const sumarDias = (fecha, dias) => {

  const resultado = inicioDia(fecha);

  resultado.setDate(

    resultado.getDate() + dias

  );

  return resultado;

};


const mismoDia = (fechaA, fechaB) => {

  if (

    !esFechaValida(fechaA) ||

    !esFechaValida(fechaB)

  ) {

    return false;

  }

  return (

    inicioDia(fechaA).getTime() ===

    inicioDia(fechaB).getTime()

  );

};


const formatearFecha = fecha => {

  if (!esFechaValida(fecha)) {

    return '';

  }

  return [

    String(fecha.getDate()).padStart(2, '0'),

    String(fecha.getMonth() + 1).padStart(2, '0'),

    fecha.getFullYear(),

  ].join('/');

};


const fechaDentroDeLimites = (

  fecha,

  fechaMinima,

  fechaMaxima

) => {

  if (!esFechaValida(fecha)) {

    return false;

  }

  const dia = inicioDia(fecha);


  if (

    esFechaValida(fechaMinima) &&

    dia < inicioDia(fechaMinima)

  ) {

    return false;

  }


  if (

    esFechaValida(fechaMaxima) &&

    dia > inicioDia(fechaMaxima)

  ) {

    return false;

  }


  return true;

};


// ======================================================
// SELECTOR REUTILIZABLE DE FECHAS
// MEJORAS UI/UX - ACTIVIDAD 2.4
// ======================================================

export default function FormDateSelector({

  value = null,

  onChange,

  minimumDate,

  maximumDate,

  showQuickOptions = false,

  placeholder = 'Seleccionar fecha',

  selectedLabel = 'Fecha seleccionada',

  error = null,

  helperText,

  disabled = false,

  style,

}) {

  const [

    pickerVisible,

    setPickerVisible,

  ] = useState(false);


  const [

    fechaTemporal,

    setFechaTemporal,

  ] = useState(null);


  const hoy = inicioDia(new Date());

  const manana = sumarDias(hoy, 1);


  const tieneFecha = esFechaValida(value);


  const fechaActualValida =

    tieneFecha &&

    fechaDentroDeLimites(

      value,

      minimumDate,

      maximumDate

    );


  // ====================================================
  // OPCIONES RÁPIDAS
  // ====================================================

 const opciones = [

  {
    value: 'HOY',
    label: 'Hoy',
    disabled: !fechaDentroDeLimites(
      hoy,
      minimumDate,
      maximumDate
    ),
  },

  {
    value: 'MANANA',
    label: 'Mañana',
    disabled: !fechaDentroDeLimites(
      manana,
      minimumDate,
      maximumDate
    ),
  },

  {
    value: 'OTRA',
    label: 'Otra fecha',
  },

];

  const opcionActiva = !tieneFecha

    ? null

    : mismoDia(value, hoy)

      ? 'HOY'

      : mismoDia(value, manana)

        ? 'MANANA'

        : 'OTRA';


  // ====================================================
  // FECHA INICIAL DEL SELECTOR
  // ====================================================

  const obtenerFechaInicial = () => {

    let fecha = tieneFecha

      ? inicioDia(value)

      : hoy;


    if (

      esFechaValida(minimumDate) &&

      fecha < inicioDia(minimumDate)

    ) {

      fecha = inicioDia(minimumDate);

    }


    if (

      esFechaValida(maximumDate) &&

      fecha > inicioDia(maximumDate)

    ) {

      fecha = inicioDia(maximumDate);

    }


    return fecha;

  };


  // ====================================================
  // ABRIR SELECTOR NATIVO
  // ====================================================

  const abrirSelector = () => {

    if (

      disabled ||

      typeof onChange !== 'function'

    ) {

      return;

    }


    setFechaTemporal(

      obtenerFechaInicial()

    );


    setPickerVisible(true);

  };


  // ====================================================
  // GUARDAR FECHA
  // ====================================================

  const guardarFecha = fecha => {

    if (

      disabled ||

      !fechaDentroDeLimites(

        fecha,

        minimumDate,

        maximumDate

      )

    ) {

      return;

    }


    onChange?.(

      inicioDia(fecha)

    );

  };


  // ====================================================
  // SELECCIONAR OPCIÓN RÁPIDA
  // ====================================================

  const manejarOpcion = opcion => {

    if (disabled) {

      return;

    }


    if (opcion === 'HOY') {

      guardarFecha(hoy);

      return;

    }


    if (opcion === 'MANANA') {

      guardarFecha(manana);

      return;

    }


    if (opcion === 'OTRA') {

      abrirSelector();

    }

  };


  // ====================================================
  // EVENTO DEL SELECTOR NATIVO
  // ====================================================

  const manejarFecha = (

    evento,

    fecha

  ) => {

    if (Platform.OS === 'android') {

      setPickerVisible(false);


      if (

        evento.type !== 'set' ||

        !esFechaValida(fecha)

      ) {

        return;

      }


      guardarFecha(fecha);

      return;

    }


    if (esFechaValida(fecha)) {

      setFechaTemporal(fecha);

    }

  };


  // ====================================================
  // PRESENTACIÓN
  // ====================================================

  return (

    <View style={[styles.container, style]}>


      {/* OPCIONES RÁPIDAS */}

      {showQuickOptions && (

        <FormChoiceChips
        options={opciones}
        value={opcionActiva}
        onChange={manejarOpcion}
        onReselect={opcion => {
          if (opcion === 'OTRA') {
            abrirSelector();
          }
        }}
        disabled={disabled}
      />

      )}


      {/* FECHA SELECCIONADA */}

     {/* FECHA SELECCIONADA */}

{tieneFecha ? (

  <View
    style={[
      styles.selectedDate,
      !fechaActualValida && styles.invalidDate,
    ]}
  >

    <AppIcon
      name="calendar-outline"
      size={19}
      color={
        fechaActualValida
          ? colors.primary
          : colors.error
      }
    />

    <View style={styles.dateContent}>

      <AppText
        variant="caption"
        color={colors.textSecondary}
      >
        {selectedLabel}
      </AppText>

      <AppText
        variant="body"
        color={
          fechaActualValida
            ? colors.textStrong
            : colors.error
        }
        style={styles.dateText}
      >
        {formatearFecha(value)}
      </AppText>

    </View>

    {!showQuickOptions && (

      <AppButton
        title="Cambiar"
        variant="ghost"
        size="small"
        onPress={abrirSelector}
        disabled={disabled}
      />

    )}

  </View>

) : !showQuickOptions ? (

  <AppButton
    title={placeholder}
    variant="neutralOutline"
    iconLeft="calendar-outline"
    iconRight="chevron-forward-outline"
    onPress={abrirSelector}
    disabled={disabled}
    fullWidth
  />

) : null}

      {/* SELECTOR NATIVO */}

      {pickerVisible && (

        <View>

          <DateTimePicker

            value={

              fechaTemporal ||

              obtenerFechaInicial()

            }

            mode="date"

            display={

              Platform.OS === 'android'

                ? 'default'

                : 'spinner'

            }

            minimumDate={minimumDate}

            maximumDate={maximumDate}

            onChange={manejarFecha}

          />


          {Platform.OS === 'ios' && (

            <View style={styles.pickerActions}>

              <AppButton

                title="Cancelar"

                variant="ghost"

                onPress={() =>

                  setPickerVisible(false)

                }

              />


              <AppButton

                title="Aceptar"

                onPress={() => {

                  guardarFecha(fechaTemporal);

                  setPickerVisible(false);

                }}

              />

            </View>

          )}

        </View>

      )}


      {/* ERROR O TEXTO DE AYUDA */}

      {Boolean(error) ? (

        <View

          style={styles.messageRow}

          accessibilityLiveRegion="polite"

        >

          <AppIcon

            name="alert-circle-outline"

            size={16}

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

        >

          {helperText}

        </AppText>

      ) : null}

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

  

  iconContainer: {

    width: 44,

    height: 44,

    backgroundColor: colors.white,

    borderRadius: radius.md,

    alignItems: 'center',

    justifyContent: 'center',

  },

  pickerActions: {

    flexDirection: 'row',

    justifyContent: 'flex-end',

    gap: spacing.xs,

  },

  messageRow: {

    flexDirection: 'row',

    alignItems: 'flex-start',

    gap: spacing.xxs,

  },

  messageText: {

    flex: 1,

  },

});