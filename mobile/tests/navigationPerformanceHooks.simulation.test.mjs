import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

// A simulated native API verifies subscription count and event ordering, not Android rendering.
const motionUrl = new URL('../src/hooks/useReducedMotion.js', import.meta.url).href;
const skeletonUrl = new URL('../src/hooks/useDeferredSkeleton.js', import.meta.url).href;
const tabActivityUrl = new URL('../src/components/navigation/TabActivityContext.js', import.meta.url).href;
const key = '__voluntariadoPerfTest';
const ref = `globalThis.${key}`;
const asModule = code => 'data:text/javascript,' + encodeURIComponent(code);
const react = asModule(`export const useSyncExternalStore=(...a)=>${ref}.store(...a); export const useState=(...a)=>${ref}.state(...a); export const useEffect=(...a)=>${ref}.effect(...a);`);
const native = asModule(`export const AccessibilityInfo={addEventListener:(...a)=>${ref}.native.addEventListener(...a), isReduceMotionEnabled:(...a)=>${ref}.native.isReduceMotionEnabled(...a)};`);
const tabActivity = asModule(`export default function useTabActive(){return ${ref}.active ?? true;}`);
const loader=registerHooks({resolve(specifier,context,next){
  if(context.parentURL===motionUrl || context.parentURL===skeletonUrl){
    if(specifier==='react')return {url:react,shortCircuit:true};
    if(specifier==='react-native')return {url:native,shortCircuit:true};
    if(specifier==='../components/navigation/TabActivityContext')return {url:tabActivity,shortCircuit:true};
  }
  return next(specifier,context);
}});
const {default:useReducedMotion}=await import(motionUrl);
const {default:useDeferredSkeleton}=await import(skeletonUrl);
after(()=>{loader.deregister();delete globalThis[key];});
const tick=()=>new Promise(r=>setImmediate(r));
function setupMotion(){
  const snapshots=[],cleanups=[];let reads=0,subscriptions=0,removals=0,event,resolve;
  const pending=new Promise(r=>resolve=r);
  globalThis[key]={
    store:(subscribe,get)=>{const i=snapshots.length;snapshots.push(get());cleanups.push(subscribe(()=>snapshots[i]=get()));return get();},
    native:{addEventListener:(name,cb)=>{assert.equal(name,'reduceMotionChanged');subscriptions++;event=cb;return {remove:()=>removals++};},isReduceMotionEnabled:()=>{reads++;return pending;}},
  };
  return {snapshots,cleanups,resolve,emit:v=>event(v),counts:()=>({reads,subscriptions,removals})};
}
test('multiple animation hooks share a single native preference read and subscription',async()=>{
  const rt=setupMotion();assert.equal(useReducedMotion(),true);assert.equal(useReducedMotion(null),null);
  await tick();assert.deepEqual(rt.counts(),{reads:1,subscriptions:1,removals:0});rt.resolve(false);await tick();
  assert.deepEqual(rt.snapshots,[false,false]);rt.emit(true);assert.deepEqual(rt.snapshots,[true,true]);
  rt.cleanups[0]();assert.equal(rt.counts().removals,0);rt.cleanups[1]();assert.equal(rt.counts().removals,1);
});
test('a late native read cannot override a newer accessibility event',async()=>{
  const rt=setupMotion();useReducedMotion();await tick();rt.emit(true);rt.resolve(false);await tick();
  assert.deepEqual(rt.snapshots,[true]);rt.cleanups[0]();
});
function setupSkeleton(delay, active = true){
  let visible,cleanup;const originalSet=globalThis.setTimeout, originalClear=globalThis.clearTimeout;let callback,ms,cleared=false;
  globalThis.setTimeout=(fn,d)=>{callback=fn;ms=d;return 99;};globalThis.clearTimeout=id=>{assert.equal(id,99);cleared=true;};
  globalThis[key]={active,state:initial=>{visible=initial;return [visible,value=>visible=value];},effect:fn=>{cleanup=fn();}};
  try{const first=useDeferredSkeleton(delay);return {first,ms,fire:()=>{if(!cleared)callback?.();},get:()=>visible,unmount:()=>{cleanup?.();}};}
  finally{ /* cleanup uses the fake timer only while invoked by a test */
    const c=cleanup;cleanup=()=>{globalThis.clearTimeout=id=>{assert.equal(id,99);cleared=true;};try{c?.();}finally{globalThis.clearTimeout=originalClear;}};
    globalThis.setTimeout=originalSet;globalThis.clearTimeout=originalClear;
  }
}
test('fast response unmounts delayed skeleton before showing it',()=>{
  const rt=setupSkeleton(180);assert.equal(rt.first,false);assert.equal(rt.ms,180);rt.unmount();rt.fire();assert.equal(rt.get(),false);
});
test('slow response shows skeleton; zero delay shows immediately',()=>{
  const rt=setupSkeleton(180);rt.fire();assert.equal(rt.get(),true);rt.unmount();const immediate=setupSkeleton(0);assert.equal(immediate.first,true);assert.equal(immediate.ms,undefined);immediate.unmount();
});
test('an inactive retained tab does not start a deferred skeleton timer',()=>{
  const rt=setupSkeleton(180, false);
  assert.equal(rt.first, false);
  assert.equal(rt.ms, undefined);
  assert.equal(rt.get(), false);
  rt.unmount();
});
