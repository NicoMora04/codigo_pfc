import { useEffect, useLayoutEffect, useRef } from 'react';
import { Alert, BackHandler, Platform } from 'react-native';

export default function useAndroidBackNavigation({ screen, sessionVersion, onBack }) {
  const latest = useRef({ screen, sessionVersion, onBack });
  const pending = useRef(false);
  useLayoutEffect(() => { latest.current = { screen, sessionVersion, onBack }; }, [screen, sessionVersion, onBack]);
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    let active = true;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (pending.current) return true;
      const context = latest.current;
      const version = context.sessionVersion.current;
      const vigente = () => active && latest.current.screen === context.screen && context.sessionVersion.current === version;
      let result;
      try { result = context.onBack(); } catch { return true; }
      if (!result || typeof result.action !== 'function') return true;
      const execute = () => {
        if (!vigente()) { pending.current = false; return; }
        pending.current = true;
        Promise.resolve().then(() => { if (vigente()) return result.action(); }).catch(() => {}).finally(() => { pending.current = false; });
      };
      if (result.confirm) {
        pending.current = true;
        Alert.alert('Confirmar', result.confirm, [
          { text: 'Cancelar', style: 'cancel', onPress: () => { pending.current = false; } },
          { text: 'Aceptar', onPress: execute },
        ], { cancelable: true, onDismiss: () => { pending.current = false; } });
      } else execute();
      return true;
    });
    return () => { active = false; pending.current = false; subscription.remove(); };
  }, []);
}
