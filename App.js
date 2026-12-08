import React,{useState,useRef,useEffect} from 'react';
import {View,Text,Pressable,ScrollView,Image,Platform,useWindowDimensions} from 'react-native';
import Animated,{FadeIn} from 'react-native-reanimated';
import {SafeAreaProvider,useSafeAreaInsets} from 'react-native-safe-area-context';
import {StatusBar} from 'expo-status-bar';
import {Feather,MaterialCommunityIcons} from '@expo/vector-icons';
import Bg from './src/Bg';
import Gate from './src/Gate';
import Boundary from './src/Boundary';
import {tick} from './src/haptic';
import {Provider,useStore,dayKey} from './src/store';
import {scrollLock} from './src/scrollLock';
import {T,glow,applyTheme,dyn,hex2rgb,hsl2hex,hex2} from './src/theme';
import {PlayerProvider,usePlayer} from './src/audio';
import FullPlayer,{SheetHost,songHex} from './src/FullPlayer';
import {useAutoSync} from './src/backup';
import {Daily,Fitness,Money} from './src/screens1';
import {Disco,MusicView,SettingsView,MiniPlayer} from './src/screens2';

const Dumbbell=({size,color})=>{const w=size+3,u=size/21;return <View style={{width:w,height:size,alignItems:'center',justifyContent:'center',flexDirection:'row'}}>
  <View style={{width:2*u,height:7*u,backgroundColor:color,borderRadius:1}}/><View style={{width:2.4*u,height:12*u,backgroundColor:color,borderRadius:1.5,marginLeft:1.4*u}}/><View style={{width:6.4*u,height:2*u,backgroundColor:color}}/><View style={{width:2.4*u,height:12*u,backgroundColor:color,borderRadius:1.5}}/><View style={{width:2*u,height:7*u,backgroundColor:color,borderRadius:1,marginLeft:1.4*u}}/></View>};
const Ic=({name,size,color})=>name==='rupee'?<MaterialCommunityIcons name="currency-inr" size={size+2} color={color}/>:name==='dumbbell'?<Dumbbell size={size} color={color}/>:<Feather name={name} size={size} color={color}/>;
const TABS=[
 {k:'daily',l:'Daily\nPlan',i:'calendar',subs:[['Daily plan','calendar'],['Saved tasks','list'],['Stats','bar-chart-2']]},
 {k:'fit',l:'Fitness\nTracker',i:'dumbbell',subs:[['Workout','dumbbell'],['Calories','droplet'],['Body metrics','user'],['Stats','bar-chart-2']]},
 {k:'money',l:'Money\nTracker',i:'rupee',subs:[['Money','rupee'],['Stats','bar-chart-2']]},
 {k:'disco',l:'Disco\nGraphy',i:'disc',subs:[['Songs','music'],['Song ideas','sun'],['Voice notes','mic']]},
 {k:'music',l:'Music',i:'music',subs:[['Tracks','music'],['Queue','list'],['Stats','bar-chart-2'],['Artists','mic'],['Settings','settings']]},
 {k:'set',l:'Settings',i:'settings',subs:[['Look','sun'],['App stats','bar-chart-2'],['Backup','cloud']]},
];
const hslh=h=>hsl2hex(h,80,58);
const toHex=(r,g,b)=>'#'+hex2(r)+hex2(g)+hex2(b);
let booted=false;
function Shell(){
  const {s,set,track}=useStore();const [scrollOn,setScrollOn]=useState(true);scrollLock.fn=setScrollOn;const [gate,setGate]=useState('splash');const ins=useSafeAreaInsets();const {width:W,height:Hh}=useWindowDimensions();
  const [t,setT]=useState(0);const [sub,setSub]=useState([0,0,0,0,0,0]);const [date,setDate]=useState(dayKey());const [,tick]=useState(0);
  useAutoSync();
  if(!booted){applyTheme(s.look.accent,s.look.glow);booted=true}
  // ----- colour change: tween the accent (≈450ms) and recolour the whole app
  const cur=useRef(hex2rgb(s.look.accent));const [fh,setFh]=useState(0);
  useEffect(()=>{if(!s.look.fade)return;const i=setInterval(()=>setFh(x=>(x+3)%360),180);return()=>clearInterval(i)},[s.look.fade]);
  const P=usePlayer();const song=P&&P.cur?songHex(P.cur):null;
  const target=song||(s.look.fade?hslh(fh):s.look.accent);
  useEffect(()=>{const to=hex2rgb(target),from=[...cur.current];const t0=Date.now(),D=s.look.fade?1:420;
    const i=setInterval(()=>{let k=Math.min(1,(Date.now()-t0)/D);k=k*k*(3-2*k);const c=from.map((a,j)=>a+(to[j]-a)*k);cur.current=c;applyTheme(toHex(...c),s.look.glow);tick(x=>x+1);if(k>=1)clearInterval(i)},60);
    return()=>clearInterval(i)},[target,s.look.glow]);
  useEffect(()=>{const i=setInterval(()=>{const h=new Date().getHours();const n=TABS[t].l.replace('\n',' ');track(u=>({...u,hours:{...u.hours,[h]:(u.hours?.[h]||0)+1},sections:{...u.sections,[n]:((u.sections||{})[n]||0)+1}}))},1000);return()=>clearInterval(i)},[t]);
  useEffect(()=>{const n=TABS[t].l.replace('\n',' ');track(u=>({...u,visits:{...u.visits,[n]:((u.visits||{})[n]||0)+1}}))},[t]);
  const tab=TABS[t];const sb=sub[t];const acc=T.accent;
  const body=[<Daily sub={sb} date={date} setDate={setDate}/>,<Fitness sub={sb} date={date} setDate={setDate}/>,<Money sub={sb} date={date} setDate={setDate}/>,<Disco sub={sb}/>,<MusicView sub={sb}/>,<SettingsView sub={sb}/>][t];
  return <View style={{flex:1,backgroundColor:'#000',paddingTop:ins.top}} onTouchStart={()=>track(u=>({...u,taps:u.taps+1}))}>
    {s.look.bg==='designed'?<Bg w={W} h={Hh}/>:null}
    <StatusBar style="light"/>
    <View style={{alignItems:'center',height:100}}>
      <Pressable onPress={()=>setGate('lock')} style={{position:'absolute',left:14,top:6,alignItems:'center'}}><Feather name="lock" size={15} color={T.mu}/><Text style={{color:T.mu,fontSize:9,fontWeight:'700',marginTop:2}}>Lock</Text></Pressable>
      <View style={{width:228,height:90,marginTop:6}}>
        <Image source={require('./assets/logo.png')} style={{width:228,height:90}} resizeMode="contain"/>
        {T.ks>0.03?<Image source={require('./assets/logo-mask.png')} style={{position:'absolute',left:0,top:0,width:228,height:90,tintColor:acc,opacity:Math.min(.62,T.ks*.7)}} resizeMode="contain"/>:null}</View></View>
    <View style={st.subrow}>{tab.subs.map(([n,ic],i)=><Pressable key={n} onPress={()=>setSub(a=>a.map((x,j)=>j===t?i:x))} style={st.sub}>
      <View style={[st.ul,{backgroundColor:i===sb?acc:'transparent'}]}/><Ic name={ic} size={19} color={i===sb?T.tx:T.mu}/><Text style={[st.subt,{color:i===sb?T.tx:T.mu},i===sb&&glow]} numberOfLines={1}>{n}</Text></Pressable>)}</View>
    <ScrollView automaticallyAdjustKeyboardInsets scrollEnabled={scrollOn} style={{flex:1}} contentContainerStyle={{padding:12,paddingBottom:30}} keyboardShouldPersistTaps="handled">
      <Animated.View key={t+'-'+sb} entering={FadeIn.duration(260)}>{body}</Animated.View></ScrollView>
    <MiniPlayer/>
    <View style={[st.nav,{paddingBottom:Math.max(ins.bottom,6)}]}>{TABS.map((x,i)=><Pressable key={x.k} onPress={()=>{if(i!==t)tick();setT(i)}} style={st.nt}>
      <Ic name={x.i} size={21} color={i===t?T.tx:T.mu}/><Text style={[st.nl,{color:i===t?T.tx:T.mu},i===t&&glow]}>{x.l}</Text><View style={[st.nul,{backgroundColor:i===t?acc:'transparent'}]}/></Pressable>)}</View>
    <FullPlayer/><SheetHost/>
    {gate!=='app'?<Gate stage={gate} setStage={setGate}/>:null}
  </View>}
const st=dyn(()=>({
  subrow:{flexDirection:'row',borderBottomWidth:1,borderColor:T.line,marginHorizontal:12},
  sub:{flex:1,alignItems:'center',paddingTop:10,paddingBottom:8},ul:{position:'absolute',top:0,height:2,width:40,borderRadius:1},
  subt:{fontSize:9.5,fontWeight:'700',letterSpacing:.8,textTransform:'uppercase',marginTop:5},
  nav:{flexDirection:'row',backgroundColor:T.nav,borderTopWidth:1,borderColor:T.line,paddingTop:8},
  nt:{flex:1,alignItems:'center'},nl:{fontSize:8.5,fontWeight:'700',letterSpacing:.5,textTransform:'uppercase',textAlign:'center',marginTop:3,height:22},nul:{height:2,width:26,borderRadius:1,marginTop:2},
}));
export default function App(){return <SafeAreaProvider><Boundary><Provider><PlayerProvider><Boundary><Shell/></Boundary></PlayerProvider></Provider></Boundary></SafeAreaProvider>}
