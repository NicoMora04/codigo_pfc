import React, { createContext, forwardRef, useContext } from 'react';
import { Animated, FlatList, ScrollView, SectionList, TextInput, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { SafeAreaView } from 'react-native-safe-area-context';

// El contexto es local al contenedor de la pantalla; fuera de él no actúa.
export const SwipeExclusionContext = createContext(null);

// Reutiliza el MISMO componente nativo, sus estilos, eventos y ref. No añade
// Views contenedoras que puedan modificar alturas o el layout del carrusel.
function excluded(Native, horizontalOnly = false, protectView = false) {
  const Component = forwardRef(function SwipeExcluded(props, ref) {
    const exclude = useContext(SwipeExclusionContext);
    const active = !!exclude && (!horizontalOnly || props.horizontal === true);
    if (!active) return <Native {...props} ref={ref} />;
    const mark = event => exclude(event);
    return <Native
      {...props}
      ref={ref}
      {...(protectView ? { collapsable: false } : {})}
      onTouchStartCapture={event => {
        mark(event);
        props.onTouchStartCapture?.(event);
      }}
      onTouchStart={event => {
        mark(event);
        props.onTouchStart?.(event);
      }}
      onStartShouldSetResponderCapture={event => {
        mark(event);
        // No tomar posesión del toque ni interferir con el responder nativo.
        return props.onStartShouldSetResponderCapture?.(event) ?? false;
      }}
    />;
  });
  return Component;
}

export const SwipeExcludedView = excluded(View, false, true);
export const SwipeExcludedAnimatedView = excluded(Animated.View, false, true);
export const SwipeExcludedScrollView = excluded(ScrollView, true);
export const SwipeExcludedFlatList = excluded(FlatList, true);
export const SwipeExcludedSectionList = excluded(SectionList, true);
export const SwipeExcludedAnimatedScrollView = excluded(Animated.ScrollView, true);
export const SwipeExcludedAnimatedFlatList = excluded(Animated.FlatList, true);
export const SwipeExcludedTextInput = excluded(TextInput);
export const SwipeExcludedWebView = excluded(WebView);
export const SwipeExcludedSafeAreaView = excluded(SafeAreaView, false, true);
