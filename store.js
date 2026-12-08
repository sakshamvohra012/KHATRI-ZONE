import React,{createContext,useContext,useEffect,useRef,useState,useCallback} from 'react';
import {AppState} from 'react-native';
import {Platform} from 'react-native';
import * as W from './webfs';
import {fromLocal,merge} from './legacy';
import AsyncStorage from '@react-native-async-storage/async-storage';
const KEY='khatri-zone-rn-v1';
const todayStr=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
export const dayKey=todayStr;
export const uid=()=>Math.random().toString(36).slice(2,9);
const DEF={tasks:[],saved:[],workouts:[],plans:[],foods:[],foodLib:[],goal:2000,metrics:[{id:'m1',name:'Weight',unit:'kg',recs:[]},{id:'m2',name:'Body fat',unit:'%',recs:[]}],tx:[],songs:[],ideas:[],voice:[],
 tracks:[{id:'t1',title:'Demo Track 1',artist:'Demo Artist',c:['#d0176b','#3a0d5a'],plays:0,sec:0},{id:'t2',title:'Demo Track 2',artist:'Demo Artist',c:['#2a8ae0','#0b2f6b'],plays:0,sec:0},{id:'t3',title:'Demo Track 3',artist:'Demo Artist',c:['#f08a2c','#a2234a'],plays:0,sec:0}],
 pin:null,imported:{},queue:[],order:'Sequence',repeat:'Forever',
 look:{accent:'#dadada',saved:[],glow:true,bg:'designed',fade:false},
 usage:{since:Date.now(),opens:0,sessions:0,secs:0,taps:0,days:{},sections:{},hours:{},visits:{},best:0}};
const Ctx=createContext(null);
export function Provider({children}){
  const [s,setS]=useState(null);const ref=useRef(DEF);
  useEffect(()=>{(Platform.OS==='web'?W.preload():Promise.resolve()).then(()=>AsyncStorage.multiGet([KEY,KEY+':bak'])).then(r=>{let d=DEF;for(const [,v] of r){if(!v)continue;try{d={...DEF,...JSON.parse(v)};break}catch(e){}}
    if(Platform.OS==='web'){const add=fromLocal();if(add)d={...d,...merge(d,add)}}
    d.usage={...d.usage,opens:d.usage.opens+1,sessions:d.usage.sessions+1};ref.current=d;setS(d)}).catch(()=>setS(DEF))},[]);
  // usage counters live in a ref: no re-render, no write per tick. Flushed to state every 20s.
  const track=useCallback(fn=>{ref.current={...ref.current,usage:fn(ref.current.usage)}},[]);
  useEffect(()=>{if(!s)return;const t=setInterval(()=>{const u=ref.current.usage;const k=todayStr();
    ref.current={...ref.current,usage:{...u,secs:u.secs+1,days:{...u.days,[k]:(u.days[k]||0)+1}}}},1000);
    const f=setInterval(()=>setS(ref.current),20000);return()=>{clearInterval(t);clearInterval(f)}},[!!s]);
  const wt=useRef(null);
  const flush=useCallback(()=>{clearTimeout(wt.current);const j=JSON.stringify(ref.current);return AsyncStorage.multiSet([[KEY,j],[KEY+':bak',j]]).catch(()=>{})},[]);
  useEffect(()=>{const sub=AppState.addEventListener('change',st=>{if(st!=='active'){setS(ref.current);flush()}});return()=>sub.remove()},[flush]);
  useEffect(()=>{if(!s)return;clearTimeout(wt.current);wt.current=setTimeout(flush,900)},[s]);
  const set=useCallback(fn=>{const n={...ref.current,...(typeof fn==='function'?fn(ref.current):fn)};ref.current=n;setS(n)},[]);
  if(!s)return null;
  return <Ctx.Provider value={{s,set,track}}>{children}</Ctx.Provider>;
}
export const useStore=()=>useContext(Ctx);
