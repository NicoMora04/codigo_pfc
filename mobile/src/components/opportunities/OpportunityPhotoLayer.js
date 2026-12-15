import React, { useEffect, useState, useSyncExternalStore } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import sessionManager from '../../services/sessionManager';
import { consultarImagenOportunidad } from '../../services/oportunidadImagenService';
import { opportunityPhotoKey } from '../../utils/opportunityPhotoPresentation';
const subscribe = cb => sessionManager.suscribir(cb);
const snapshot = () => sessionManager.obtenerReferenciaSesion() || null;
export default function OpportunityPhotoLayer({ oportunidad, resizeMode = "cover", backgroundColor }) {
  const session = useSyncExternalStore(subscribe, snapshot);
  const id = oportunidad?.id_oportunidad;
  const version = oportunidad?.imagen_version;
  const key = opportunityPhotoKey(session, id, version);
  const [result, setResult] = useState(null);
  useEffect(() => {
    let active = true;
    if (!key) return;
    consultarImagenOportunidad(session, id).then(uri => {
      if (active && snapshot() === session && uri) setResult({ key, uri });
    }).catch(() => {});
    return () => { active = false; };
  }, [key, id, session]);
  if (!key || result?.key !== key) return null;
  return <View pointerEvents="none" style={[StyleSheet.absoluteFill, backgroundColor ? { backgroundColor } : null]} accessible={false}>
    <Image key={key} source={{uri:result.uri}} resizeMode={resizeMode} fadeDuration={0} style={StyleSheet.absoluteFill} onError={() => setResult(current => current?.key === key ? null : current)} />
  </View>;
}
