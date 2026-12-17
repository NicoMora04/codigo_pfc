import React, {useEffect, useState} from 'react';
import {ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import axios from 'axios';
import BASE_URL from '../../config/api';
import AppText from '../ui/AppText';
import AppIcon from '../ui/AppIcon';
import AppButton from '../ui/AppButton';
import ProfileActionRow from '../profile/ProfileActionRow';
import {colors, spacing, radius} from '../../theme';

const empty = {acepta_terminos:false, lee_privacidad:false, mayor_de_edad:false};
const fields = [
  ['acepta_terminos','He leído y acepto los Términos y condiciones de uso.'],
  ['lee_privacidad','He leído la Política de privacidad.'],
  ['mayor_de_edad','Declaro tener 18 años o más y, si represento a una organización, estar autorizado/a.'],
];
const documents = [
  {key:'terminos', title:'Términos y condiciones de uso', icon:'document-text-outline'},
  {key:'privacidad', title:'Política de privacidad', icon:'shield-checkmark-outline'},
];
const url = BASE_URL + '/auth/legal';

export function useLegalConsent() {
  const [docs,setDocs] = useState(null);
  const [error,setError] = useState('');
  const [values,setValues] = useState(empty);
  const [attempt,setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    setDocs(null); setError(''); setValues(empty);
    axios.get(url,{timeout:20000})
      .then(r => {if(active) setDocs(r.data);})
      .catch(() => {if(active) setError('No pudimos cargar los documentos. Volvé a intentar.');});
    return () => {active=false;};
  },[attempt]);
  const ready = Boolean(docs && (docs.obligatorio === false || (docs.obligatorio === true && Object.keys(empty).every(k=>values[k]))));
  return {docs,error,values,ready,reload:()=>{setDocs(null);setValues(empty);setError('');setAttempt(n=>n+1);},
    toggle:k=>setValues(v=>({...v,[k]:!v[k]})),
    payload:docs?.obligatorio ? {...values,version_terminos:docs.terminos.version,version_privacidad:docs.privacidad.version}:undefined};
}

// Un mismo lector para ambos documentos, sin controles de aceptación.
export function LegalDocumentReader({tipo,documento,loading,error,onRetry,onClose}) {
  const title = documents.find(item=>item.key===tipo)?.title;
  return <Modal visible={Boolean(tipo)} animationType="slide" onRequestClose={onClose}>
    <SafeAreaView style={styles.page}>
      <View style={styles.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="Volver" onPress={onClose} style={styles.back}>
          <AppIcon name="arrow-back" size={24} color={colors.primaryDark}/>
        </Pressable>
        <AppText variant="bodyMedium" color={colors.primaryDark} style={styles.headerTitle}>Información legal</AppText>
      </View>
      <ScrollView contentContainerStyle={styles.documentContent}>
        <AppText variant="screenTitle" accessibilityRole="header" color={colors.primaryDark}>{title}</AppText>
        {loading ? <ActivityIndicator color={colors.primary}/> : error ? <>
          <AppText color={colors.textSecondary} accessibilityRole="alert">{error}</AppText>
          <AppButton title="Reintentar" variant="outline" onPress={onRetry}/>
        </> : !documento ? <AppText color={colors.textSecondary}>Información legal aún no publicada.</AppText> : <>
          <AppText variant="caption" color={colors.textSecondary}>Versión: {documento.version}</AppText>
          <View style={styles.rule}/>
          {documento.secciones.map(s=><View key={s.titulo} style={styles.documentSection}>
            <AppText variant="subtitle" accessibilityRole="header" color={colors.primaryDark}>{s.titulo}</AppText>
            <AppText>{s.texto}</AppText>
          </View>)}
        </>}
      </ScrollView>
    </SafeAreaView>
  </Modal>;
}

export function LegalFields({legal,soloLectura=false}) {
  const [tipo,setTipo] = useState(null);
  if (legal.error) return <View style={styles.panel}><AppText accessibilityRole="alert">{legal.error}</AppText><AppButton title="Reintentar" variant="outline" onPress={legal.reload}/></View>;
  if (!legal.docs) return <AppText variant="secondary" color={colors.textSecondary}>Cargando información legal…</AppText>;
  if (!legal.docs.habilitado) return null;
  return <View style={styles.panel}>
    <AppText variant="cardTitle" color={colors.primaryDark}>Términos y privacidad</AppText>
    {documents.map(item=><ProfileActionRow key={item.key} icon={item.icon} title={item.title} onPress={()=>setTipo(item.key)}/>)}
    {!soloLectura && legal.docs.obligatorio && fields.map(([key,label])=><Pressable key={key} accessibilityRole="checkbox" accessibilityState={{checked:legal.values[key]}} onPress={()=>legal.toggle(key)} style={styles.checkRow}>
      <View style={[styles.check,legal.values[key]&&styles.checked]}>{legal.values[key]&&<AppIcon name="checkmark" color={colors.white} size={18}/>}</View>
      <AppText variant="secondary" style={styles.checkLabel}>{label}</AppText>
    </Pressable>)}
    <LegalDocumentReader tipo={tipo} documento={legal.docs[tipo]} onClose={()=>setTipo(null)}/>
  </View>;
}

// Consulta bajo demanda: el perfil no se bloquea ni realiza solicitudes legales al abrirse.
export function LegalProfileLinks() {
  const [tipo,setTipo] = useState(null);
  const [docs,setDocs] = useState(null);
  const [error,setError] = useState('');
  const [attempt,setAttempt] = useState(0);
  useEffect(()=>{
    if (!tipo) return;
    let active = true;
    setDocs(null);setError('');
    axios.get(url,{timeout:20000}).then(r=>{if(active)setDocs(r.data);})
      .catch(()=>{if(active)setError('No pudimos cargar el documento. Volvé a intentar.');});
    return ()=>{active=false;};
  },[tipo,attempt]);
  function open(key) {setDocs(null);setError('');setTipo(key);}
  return <>
    {documents.map(item=><ProfileActionRow key={item.key} icon={item.icon} title={item.title} onPress={()=>open(item.key)}/>)}
    <LegalDocumentReader tipo={tipo} documento={docs?.[tipo]} loading={!docs&&!error} error={error}
      onRetry={()=>{setError('');setAttempt(n=>n+1);}} onClose={()=>setTipo(null)}/>
  </>;
}

const styles=StyleSheet.create({
  panel:{padding:spacing.sm,gap:spacing.xs,borderColor:colors.border,borderWidth:1,borderRadius:radius.md,backgroundColor:colors.surface,marginVertical:spacing.xs},
  page:{flex:1,backgroundColor:colors.background},
  header:{paddingHorizontal:spacing.md,flexDirection:'row',alignItems:'center',borderBottomWidth:1,borderBottomColor:colors.divider,gap:spacing.sm},
  headerTitle:{flex:1},
  back:{width:48,height:48,alignItems:'center',justifyContent:'center'},
  documentContent:{padding:spacing.lg,paddingBottom:spacing['3xl'],gap:spacing.md},
  documentSection:{gap:spacing.xs,paddingBottom:spacing.md},
  rule:{height:1,backgroundColor:colors.divider},
  checkRow:{flexDirection:'row',alignItems:'flex-start',gap:spacing.sm,minHeight:48,paddingVertical:spacing.xs},
  check:{width:24,height:24,borderColor:colors.primary,borderWidth:1.5,borderRadius:radius.xs,alignItems:'center',justifyContent:'center'},
  checked:{backgroundColor:colors.primary},checkLabel:{flex:1},
});
