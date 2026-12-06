import { useEffect } from 'react';
import { AppState, Platform } from 'react-native';
import * as NavigationBar from 'expo-navigation-bar';
export default function useSystemBars(buttonStyle = 'light') {
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    // SDK 54: el fondo edge-to-edge se dibuja en React Native; solo se solicita color de botones.
    const apply = () => { NavigationBar.setButtonStyleAsync(buttonStyle).catch(() => {}); };
    apply();
    const sub = AppState.addEventListener('change', state => { if (state === 'active') apply(); });
    return () => sub.remove();
  }, [buttonStyle]);
}
