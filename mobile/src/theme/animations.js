/**
 * Sistema de diseño — Voluntariado Geolocalizado
 * Configuración centralizada de animaciones.
 */

import { Easing } from 'react-native';

// =======================================================
// DURACIONES EN MILISEGUNDOS
// =======================================================

export const animationDuration = {

  instant: 0,

  press: 100,

  cardPress: 150,

  selection: 180,

  fade: 200,

  tab: 220,

  screen: 280,

  bottomSheet: 300,

  expand: 300,

  success: 450,

  skeleton: 1200,

};

// =======================================================
// CURVAS DE ANIMACIÓN
// =======================================================

export const animationEasing = {

  standard: Easing.bezier(
    0.4,
    0.0,
    0.2,
    1
  ),

  entrance: Easing.out(
    Easing.cubic
  ),

  exit: Easing.in(
    Easing.cubic
  ),

  smooth: Easing.inOut(
    Easing.cubic
  ),

  linear: Easing.linear,

};

// =======================================================
// CONFIGURACIONES SPRING
// =======================================================

export const animationSpring = {

  gentle: {
    damping: 20,
    stiffness: 180,
    mass: 1,
  },

  responsive: {
    damping: 18,
    stiffness: 260,
    mass: 0.8,
  },

  sheet: {
    damping: 28,
    stiffness: 280,
    mass: 1,
  },

};

// =======================================================
// ESCALAS DE INTERACCIÓN
// =======================================================

export const animationScale = {

  normal: 1,

  buttonPressed: 0.97,

  cardPressed: 0.98,

  chipPressed: 0.95,

  iconPressed: 0.92,

};

// =======================================================
// DESPLAZAMIENTOS
// =======================================================

export const animationOffset = {

  subtle: 8,

  content: 16,

  screen: 28,

  sheet: 40,

};

// =======================================================
// ANIMACIÓN SECUENCIAL
// =======================================================

export const animationStagger = {

  delay: 45,

  maxAnimatedItems: 6,

};

// =======================================================
// MOVIMIENTO REDUCIDO
// =======================================================

export function resolveDuration(
  duration,
  reduceMotion = false
) {

  return reduceMotion
    ? 0
    : duration;

}