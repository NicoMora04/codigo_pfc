import { useEffect, useLayoutEffect, useRef } from 'react';
import { Animated, AppState, Easing, Keyboard, PanResponder, Platform, useWindowDimensions } from 'react-native';
import useReducedMotion from './useReducedMotion';
import { deckPosition, sameDeck, canSlideDeck, previewDeckPosition, resolveDeckDestination, TAB_TRANSITION_MS, navigationNow, reportTabPerformance } from '../utils/tabDeckUtils.js';
import {
  SWIPE_RULES, getSwipeNeighbors, isSafeSwipeOrigin, isVerticalIntent,
  swipeDestination, isSameSwipeContext,
} from '../utils/swipeNavigationUtils';

// pageX/pageY se toman del toque original: x0 de PanResponder corresponde
// al momento en que se obtiene el responder, no al inicio real del toque.
function findTouch(event, identifier, released = false) {
  const native = event.nativeEvent;
  const touches = released ? native.changedTouches : native.touches;
  const list = Array.isArray(touches) ? touches : [];
  return list.find(touch => touch.identifier === identifier) || null;
}
function point(touch) {
  return touch && Number.isFinite(touch.pageX) && Number.isFinite(touch.pageY)
    ? { x: touch.pageX, y: touch.pageY } : null;
}

export default function useSwipeNavigation({ screen, sessionVersion, enabled, canNavigate, onNavigate, deck = null, resetKey = 0 }) {
  const { width } = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const positionRef = useRef(null);
  // Una pista nueva debe nacer en su posición absoluta, no reutilizar un
  // Animated.Value nativo asociado a un árbol que ya fue desmontado.
  const previousPosition = positionRef.current;
  if (!previousPosition || previousPosition.version !== sessionVersion.current ||
      previousPosition.resetKey !== resetKey ||
      Boolean(previousPosition.deck) !== Boolean(deck) ||
      (deck && !sameDeck(previousPosition.deck, deck))) {
    positionRef.current = { deck, version: sessionVersion.current, resetKey,
      value: new Animated.Value(deckPosition(deck)) };
  }
  const translateX = positionRef.current.value;
  const latest = useRef(null);
  const gesture = useRef(null);
  const pending = useRef(null);
  const busy = useRef(null);
  const animation = useRef(null);
  const frame = useRef(null);
  const mounted = useRef(true);
  const lastScreen = useRef(screen);
  const lastDeck = useRef(deck);
  const lastVersion = useRef(sessionVersion.current);
  const lastResetKey = useRef(resetKey);
  const version = sessionVersion.current;

  useLayoutEffect(() => {
    latest.current = { screen, sessionVersion, enabled, canNavigate, onNavigate, width, reduceMotion, deck };
  });

  function stopAnimation() {
    const running = animation.current;
    animation.current = null;
    running?.stop();
    positionRef.current.value.stopAnimation();
  }
  function setPosition(value) {
    positionRef.current.value.setValue(value);
  }
  function resetPosition(animated = false, reason = 'cancel') {
    stopAnimation();
    const c = latest.current;
    const destination = deckPosition(c?.deck);
    if (!animated || c?.reduceMotion) {
      setPosition(destination);
      return;
    }
    const started = navigationNow();
    const timing = Animated.timing(positionRef.current.value, {
      toValue: destination,
      duration: c?.deck ? TAB_TRANSITION_MS : SWIPE_RULES.duration,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
      isInteraction: false,
    });
    animation.current = timing;
    timing.start(result => {
      if (animation.current !== timing) return;
      animation.current = null;
      if (result?.finished !== false) {
        if (c?.deck) reportTabPerformance('transition-end', { screen: c.screen, reason, ms: Math.round(navigationNow() - started) });
      }
    });
  }
  function discardGesture(animated = false) {
    gesture.current = null;
    resetPosition(animated);
  }
  function canStart() {
    const c = latest.current;
    return !!(mounted.current && c && c.enabled && Platform.OS === 'android' &&
      (!AppState.currentState || AppState.currentState === 'active') &&
      !Keyboard.isVisible?.() && !busy.current && !pending.current &&
      c.canNavigate());
  }
  function valid(g) {
    const c = latest.current;
    return !!(c && g && !g.rejected &&
      isSameSwipeContext(g, c.screen, c.sessionVersion.current) && canStart());
  }
  function update(g, touch) {
    const p = point(touch);
    if (!p) return false;
    g.dx = p.x - g.x;
    g.dy = p.y - g.y;
    return true;
  }
  function preview(g) {
    if (latest.current?.reduceMotion) return;
    const c = latest.current;
    const displacement = c?.deck ? previewDeckPosition(c.deck, g.screen, g.dx, g.dy)
      : Math.max(-SWIPE_RULES.preview, Math.min(SWIPE_RULES.preview, g.dx * 0.55));
    setPosition(displacement);
  }

  // Si se cambia de pantalla por botón, logout o retroceso mientras se realiza
  // un gesto, se cancela el gesto anterior. Solo se anima el destino solicitado.
  useLayoutEffect(() => {
    const previousDeck = lastDeck.current;
    const screenChanged = lastScreen.current !== screen || lastVersion.current !== version;
    const resetChanged = lastResetKey.current !== resetKey;
    const geometryChanged = resetChanged || Boolean(previousDeck) !== Boolean(deck) || (deck && !sameDeck(previousDeck, deck));
    lastDeck.current = deck;
    lastResetKey.current = resetKey;
    if (!screenChanged && !geometryChanged) return;
    const request = pending.current;
    const origin = lastScreen.current;
    lastScreen.current = screen;
    lastVersion.current = version;
    gesture.current = null;
    pending.current = null;
    busy.current = null;
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
    const matchingSwipe = request && request.target === screen && request.version === version;
    stopAnimation();
    if (deck) {
      // La pista tiene posiciones absolutas estables. Durante un swipe
      // caliente el valor ya corresponde al desplazamiento real del dedo.
      // Si no hay ambas vistas preparadas, no atravesamos páginas vacías.
      if (!resetChanged && !reduceMotion && canSlideDeck(previousDeck, deck)) {
        if (!matchingSwipe) setPosition(deckPosition(previousDeck));
        resetPosition(true, matchingSwipe ? 'swipe' : 'button');
      } else {
        setPosition(deckPosition(deck));
      }
      reportTabPerformance('screen-change', { from: origin, to: screen, retained: !!deck.warm, animated: !resetChanged && !reduceMotion && canSlideDeck(previousDeck, deck), input: matchingSwipe ? 'swipe' : 'navigation' });
    } else if (!previousDeck && matchingSwipe) {
      setPosition(reduceMotion ? 0 : request.direction * SWIPE_RULES.entrance);
      if (!reduceMotion) resetPosition(true);
    } else {
      setPosition(0);
    }
  }, [screen, version, reduceMotion, deck?.width, deck?.group, resetKey]);

  // Una edición o una pantalla que deshabilita el gesto puede cambiar
  // mientras todavía hay un dedo apoyado.
  useLayoutEffect(() => {
    if (!enabled && gesture.current) discardGesture(false);
  }, [enabled]);

  // Respeta un cambio de preferencia de accesibilidad durante una animación.
  useLayoutEffect(() => {
    if (reduceMotion) resetPosition(false);
  }, [reduceMotion]);

  useEffect(() => {
    mounted.current = true;
    const subscription = AppState.addEventListener('change', state => {
      if (state !== 'active') {
        pending.current = null;
        busy.current = null;
        discardGesture(false);
      }
    });
    return () => {
      mounted.current = false;
      subscription.remove();
      if (frame.current !== null) cancelAnimationFrame(frame.current);
      frame.current = null;
      pending.current = null;
      busy.current = null;
      discardGesture(false);
    };
  }, []);

  // Se registra una única vez el origen físico, aunque el evento pase por
  // la negociación del responder y por el evento de toque en captura.
  // El timestamp impide que un segundo callback reactive un gesto excluido.
  function beginTouch(event, fallback = false) {
    const touches = event.nativeEvent.touches || [];
    if (touches.length !== 1) {
      if (gesture.current) gesture.current.rejected = true;
      return false;
    }
    const c = latest.current;
    const touch = touches[0];
    const p = point(touch);
    const stamp = touch.timestamp ?? event.nativeEvent.timestamp;
    const previous = gesture.current;
    if (fallback && previous && previous.identifier === touch.identifier &&
        previous.startStamp === stamp && p && previous.x === p.x && previous.y === p.y) {
      return false;
    }
    if (!canStart() || !p || !isSafeSwipeOrigin(p.x, c.width)) {
      gesture.current = null;
      return false;
    }
    if (animation.current) resetPosition(false);
    gesture.current = {
      screen: c.screen, version: c.sessionVersion.current,
      identifier: touch.identifier, startStamp: stamp, x: p.x, y: p.y, dx: 0, dy: 0,
      rejected: false, granted: false,
    };
    return false;
  }

  const excludeTouch = useRef(event => {
    const g = gesture.current;
    // La superficie que recibió el toque inicial mantiene su control durante
    // todo el gesto, incluso si después el dedo sale de sus límites.
    if (g && !g.granted && findTouch(event, g.identifier)) g.rejected = true;
  }).current;

  function shouldCaptureMove(event) {
    const g = gesture.current;
    if (!valid(g)) return false;
    if ((event.nativeEvent.touches || []).length !== 1 || !update(g, findTouch(event, g.identifier))) {
      g.rejected = true;
      return false;
    }
    if (isVerticalIntent(g.dx, g.dy)) {
      g.rejected = true;
      return false;
    }
    return Boolean(swipeDestination(g.screen, g.dx, g.dy, SWIPE_RULES.activation));
  }

  const responderRef = useRef(null);
  if (responderRef.current === null) {
    responderRef.current = PanResponder.create({
      // En el inicio no se toma posesión: botones, scroll y exclusiones
      // todavía deben recibir sus eventos normales.
      onStartShouldSetPanResponderCapture: event => beginTouch(event),
      onStartShouldSetPanResponder: () => false,
      // Captura antes de que los hijos reclamen el movimiento horizontal.
      // La decisión sigue siendo direccional y respeta la exclusión inicial.
      onMoveShouldSetPanResponderCapture: shouldCaptureMove,
      onMoveShouldSetPanResponder: shouldCaptureMove,
      onPanResponderGrant: event => {
        const g = gesture.current;
        if (!valid(g) || (event.nativeEvent.touches || []).length !== 1) {
          if (g) g.rejected = true;
          return;
        }
        g.granted = true;
        update(g, findTouch(event, g.identifier));
        preview(g);
      },
      onPanResponderStart: event => {
        if ((event.nativeEvent.touches || []).length > 1 && gesture.current) {
          gesture.current.rejected = true;
          resetPosition(false);
        }
      },
      onPanResponderMove: event => {
        const g = gesture.current;
        if (!valid(g) || !g.granted || (event.nativeEvent.touches || []).length !== 1 ||
            !update(g, findTouch(event, g.identifier))) {
          if (g) g.rejected = true;
          resetPosition(false);
          return;
        }
        preview(g);
      },
      onPanResponderRelease: event => {
        const g = gesture.current;
        if (!g) return;
        if (!valid(g) || !g.granted) { discardGesture(true); return; }
        update(g, findTouch(event, g.identifier, true));
        const target = resolveDeckDestination(latest.current?.deck, swipeDestination(g.screen, g.dx, g.dy));
        if (!target) { discardGesture(true); return; }
        const c = latest.current;
        if (c.deck) preview(g);
        const request = { target, origin: g.screen, version: g.version, direction: g.dx < 0 ? 1 : -1 };
        gesture.current = null;
        busy.current = request;
        pending.current = request;
        const settle = () => {
          if (!mounted.current || busy.current !== request) return;
          busy.current = null;
          // Una acción que no cambió de pantalla no debe dejar bloqueado el hook.
          if (pending.current === request) {
            if (frame.current !== null) cancelAnimationFrame(frame.current);
            frame.current = requestAnimationFrame(() => {
              frame.current = null;
              if (pending.current === request) {
                pending.current = null;
                resetPosition(true);
              }
            });
          }
        };
        try {
          // Se ejecuta la misma acción que usa la barra inferior, sin setScreen alternativo.
          Promise.resolve(c.onNavigate(target)).then(settle, error => {
            console.warn('No se pudo completar la navegación horizontal:', error?.message || 'Error de navegación');
            settle();
          });
        } catch (error) {
          console.warn('No se pudo iniciar la navegación horizontal:', error?.message || 'Error de navegación');
          settle();
        }
      },
      onPanResponderTerminationRequest: () => true,
      onPanResponderTerminate: () => { if (gesture.current) discardGesture(true); },
      onPanResponderReject: () => { if (gesture.current) discardGesture(false); },
      onShouldBlockNativeResponder: () => true,
    });
  }

  const neighbors = getSwipeNeighbors(screen);
  return {
    panHandlers: responderRef.current.panHandlers,
    touchHandlers: {
      onTouchStartCapture: event => beginTouch(event, true),
      onTouchEnd: event => {
        if (!gesture.current?.granted && !(event.nativeEvent.touches || []).length) gesture.current = null;
      },
      onTouchCancel: () => {
        if (gesture.current) discardGesture(false);
      },
    },
    excludeTouch,
    translateX, neighbors, enabled: !!enabled,
  };
}
