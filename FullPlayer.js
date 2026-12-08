import React,{useState,useRef,useEffect} from 'react';
import {View,Text,Pressable,ScrollView,TextInput,useWindowDimensions} from 'react-native';
import Animated,{FadeIn,FadeOut} from 'react-native-reanimated';
import {LinearGradient} from 'expo-linear-gradient';
import Svg,{Defs,Pattern,Rect,Circle} from 'react-native-svg';
import {Feather,MaterialCommunityIcons as MC} from '@expo/vector-icons';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {T,glow,dyn,hex2rgb} from './theme';
import {useStore} from './store';
import {usePlayer} from './audio';
import {CoverArt} from './CoverArt';
import {dropFile} from './cloud';
import {tick,thud} from './haptic';

export const fmt=ms=>{ms=Math.max(0,Math.round((ms||0)/1000));return Math.floor(ms/60)+':'+String(ms%60).padStart(2,'0')};
export const songHex=t=>(t&&(t.theme||(t.c&&t.c[0])))||null;
const DEMO_LY='Demo lyrics\n\nVerse 1\nStreetlights hum a quiet tune\nWhile the city drifts to sleep\nI hold the night inside my hands\nAnd let the silence keep\n\nChorus\nOh, play it loud, play it slow\nLet the whole world hear it glow\nEvery beat, every word\nBrings me closer to the sound\n\nVerse 2\nHeadlights paint the open road\nIn a ribbon made of gold\nEvery mile a memory\nEvery turn a story told\n\nOutro\nFade out, fade out\nStay with the sound';
export const lyricsOf=t=>t?(t.lyrics!=null&&t.lyrics!==''?t.lyrics:(/^t[123]$/.test(t.id)&&t.lyrics==null?DEMO_LY:'')):'';
export const onAcc=()=>{const [r,g,b]=hex2rgb(T.accent);return (r*299+g*587+b*114)/1000>170?'#101012':'#fff'};
const rgba=(h,a)=>{const [r,g,b]=hex2rgb(h);return `rgba(${r},${g},${b},${a})`};
const SEC=/^\[?\s*(verse|chorus|bridge|outro|intro|hook|pre-?chorus|refrain|demo lyrics)\b[^\n]*$/i;

function Seek({frac,onDrag,onEnd}){const [w,setW]=useState(200);
  const f=e=>Math.max(0,Math.min(1,(e.nativeEvent.locationX-14)/Math.max(1,w-28)));
  return <View onLayout={e=>setW(e.nativeEvent.layout.width)} style={s.cap} onStartShouldSetResponder={()=>true} onMoveShouldSetResponder={()=>true} onResponderTerminationRequest={()=>false}
    onResponderGrant={e=>onDrag(f(e))} onResponderMove={e=>onDrag(f(e))} onResponderRelease={e=>onEnd(f(e))}>
    <View style={s.tr} pointerEvents="none"><View style={{width:frac*(w-30)+14,height:5,borderRadius:3,backgroundColor:T.accent}}/></View>
    <View pointerEvents="none" style={[s.th,{left:6+frac*(w-28)}]}/></View>}

function Panel({title,open,onToggle,children,onLayout}){return <View onLayout={onLayout} style={{marginTop:14}}>
  <Pressable onPress={onToggle} style={[s.ph,open&&{borderBottomLeftRadius:0,borderBottomRightRadius:0,borderColor:T.openLine||T.lineHi}]}><Text style={[s.pt,glow]}>{title}</Text></Pressable>
  {open?<Animated.View entering={FadeIn.duration(220)} style={s.pb}>{children}</Animated.View>:null}</View>}

function QRow({t,sub,onPress,left,dim,hot,right}){return <Pressable onPress={onPress} style={[s.qr,hot&&{borderColor:T.accent,backgroundColor:rgba(T.accent,.14)},dim&&{opacity:.55}]}>
  <View style={{width:26,alignItems:'center'}}>{left}</View><CoverArt t={t} size={hot?60:48} radius={10}/>
  <View style={{flex:1,marginLeft:14}}><Text numberOfLines={1} style={[{color:hot?T.accent:T.tx,fontSize:hot?19:16,fontWeight:'800'},glow]}>{t.title}</Text><Text numberOfLines={1} style={{color:T.mu,fontSize:13,marginTop:3}}>{sub}</Text></View>{right}</Pressable>}

export function QueueBody({P,s:S,set}){const byId=id=>S.tracks.find(x=>x.id===id);const up=S.queue.map(byId).filter(Boolean);const past=[...P.hist].reverse().map(byId).filter(Boolean);
  return <View style={{padding:12}}>
    <QRow hot t={P.cur} sub={P.cur.artist} left={<Feather name={P.playing?'play':'pause'} size={16} color={T.accent}/>}/>
    {up.length?<><Text style={s.lab}>Up next</Text>{up.map((t,i)=><QRow key={t.id+i} t={t} sub={t.artist+(t.dur?' · '+fmt(t.dur):'')} left={<Text style={{color:T.mu,fontWeight:'800'}}>{i+1}</Text>} onPress={()=>{set(p=>({queue:p.queue.filter((_,j)=>j!==i)}));P.play(t)}}
        right={<Pressable onPress={()=>set(p=>({queue:p.queue.filter((_,j)=>j!==i)}))} style={{padding:10}}><Feather name="x" size={16} color={T.mu}/></Pressable>}/>)}</>
      :<Text style={s.end}>Queue ends after this track</Text>}
    {past.length?<><Text style={[s.lab,{color:T.accent,marginTop:22}]}>Played earlier</Text>{past.map(t=><QRow key={t.id} dim t={t} sub={t.artist+(t.dur?' · '+fmt(t.dur):'')} onPress={()=>P.play(t)} left={<MC name="restart" size={16} color={T.mu}/>}/>)}</>:null}</View>}

export function LyricsBody({text}){const lines=(text||'').split('\n');
  return <View style={{padding:20,paddingBottom:30}}>{lines.map((l,i)=>{l=l.trim();if(!l)return <View key={i} style={{height:10}}/>;
    if(SEC.test(l))return <View key={i} style={{flexDirection:'row',alignItems:'center',marginTop:i?10:0,marginBottom:8}}><Text style={s.sec}>{l.replace(/^\[|\]$/g,'')}</Text><View style={{flex:1,height:1,backgroundColor:T.line,marginLeft:12}}/></View>;
    return <Text key={i} style={[s.ly,glow]}>{l}</Text>})}</View>}

const SW=['#d0176b','#2a8ae0','#f08a2c','#2fbf71','#9b59ff','#e5c100','#ff453a','#dadada'];
export function TrackSheet({t,onClose,P}){const {s:S,set}=useStore();const [mode,setMode]=useState(null);const [ly,setLy]=useState(lyricsOf(t));const [col,setCol]=useState(t.theme||null);const [del,setDel]=useState(false);const ins=useSafeAreaInsets();
  const card=(k,h,sub,btn,fn,danger)=><View style={s.sc}><Text style={s.sk}>{k}</Text><Text style={[s.sh,glow]}>{h}</Text>{sub?<Text style={s.ss}>{sub}</Text>:null}
    <Pressable onPress={fn} style={[s.sb,danger&&{backgroundColor:'#7a1c1c'}]}><Text style={s.sbt}>{btn}</Text></Pressable></View>;
  const upd=patch=>set(p=>({tracks:p.tracks.map(x=>x.id===t.id?{...x,...patch}:x)}));
  return <Animated.View entering={FadeIn.duration(180)} exiting={FadeOut.duration(160)} style={s.shWrap}>
    <Pressable style={{flex:1}} onPress={onClose}/>
    <View style={[s.sheet,{paddingBottom:ins.bottom+16}]}><View style={s.grab}/>
      <ScrollView style={{maxHeight:'100%'}} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <Text style={[s.stt,glow]} numberOfLines={1}>{t.title}</Text>
        {mode==='ly'?<View style={s.sc}><Text style={s.sk}>Edit</Text><Text style={[s.sh,glow]}>Lyrics</Text>
            <TextInput multiline value={ly} onChangeText={setLy} placeholder={'Verse 1\nFirst line…'} placeholderTextColor="#77777c" style={s.ta}/>
            <View style={{flexDirection:'row',gap:10,marginTop:12}}><Pressable onPress={()=>setMode(null)} style={[s.sb,{flex:1,backgroundColor:T.pill,borderWidth:1,borderColor:T.lineHi}]}><Text style={s.sbt}>Cancel</Text></Pressable>
              <Pressable onPress={()=>{upd({lyrics:ly.trim()});setMode(null)}} style={[s.sb,{flex:1}]}><Text style={s.sbt}>Save</Text></Pressable></View></View>
        :mode==='col'?<View style={s.sc}><Text style={s.sk}>Appearance</Text><Text style={[s.sh,glow]}>Theme color</Text><Text style={s.ss}>Used for the app colors while this song is loaded.</Text>
            <View style={{flexDirection:'row',flexWrap:'wrap',gap:12,marginTop:14,justifyContent:'center'}}>
              <Pressable onPress={()=>setCol(null)} style={{alignItems:'center'}}><View style={[s.dot,{backgroundColor:t.c[0],borderColor:col==null?'#fff':'rgba(255,255,255,.25)'}]}/><Text style={s.ss}>Auto</Text></Pressable>
              {SW.map(h=><Pressable key={h} onPress={()=>setCol(h)}><View style={[s.dot,{backgroundColor:h,borderColor:col===h?'#fff':'rgba(255,255,255,.25)'}]}/></Pressable>)}</View>
            <View style={{flexDirection:'row',gap:10,marginTop:16}}><Pressable onPress={()=>setMode(null)} style={[s.sb,{flex:1,backgroundColor:T.pill,borderWidth:1,borderColor:T.lineHi}]}><Text style={s.sbt}>Cancel</Text></Pressable>
              <Pressable onPress={()=>{upd({theme:col});setMode(null)}} style={[s.sb,{flex:1}]}><Text style={s.sbt}>Confirm color</Text></Pressable></View></View>
        :<>{card('Appearance','Theme color',t.theme?'Custom color is applied':'Default, picked from the song photo','Choose color',()=>setMode('col'))}
          {card('Queue','Play next','Right after the current song','Play next',()=>{set(p=>({queue:[t.id,...p.queue.filter(x=>x!==t.id)]}));onClose()})}
          {card('Queue','Add to queue','At the end of the queue','Add to queue',()=>{set(p=>({queue:[...p.queue,t.id]}));onClose()})}
          {card('Edit','Lyrics',lyricsOf(t)?'Lyrics are set':'No lyrics yet','Edit lyrics',()=>setMode('ly'))}
          {card('Danger','Delete track','Removes the song and its files',del?'Tap again to delete':'Delete',()=>{if(!del){setDel(true);return}dropFile(t.fid);dropFile(t.photoFid);if(P.cur&&P.cur.id===t.id)P.close();set(p=>({tracks:p.tracks.filter(x=>x.id!==t.id),queue:p.queue.filter(q=>q!==t.id)}));onClose()},true)}</>}
        <Pressable onPress={onClose} style={[s.sb,{marginTop:6,marginBottom:6,backgroundColor:T.pill,borderWidth:1,borderColor:T.lineHi}]}><Text style={s.sbt}>Close</Text></Pressable>
      </ScrollView></View></Animated.View>}

export default function FullPlayer(){
  const P=usePlayer();const {s:S,set}=useStore();const ins=useSafeAreaInsets();const {width:W,height:H}=useWindowDimensions();
  const [lyO,setLyO]=useState(false),[qO,setQO]=useState(false),[drag,setDrag]=useState(null),[sOn,setSOn]=useState(true);
  const sv=useRef(null);const ys=useRef({ly:0,q:0});
  const t=P.cur;useEffect(()=>{if(!P.fs){setLyO(false);setQO(false)}},[P.fs]);
  if(!P.fs||!t)return null;
  const [p,d]=P.pos;const frac=drag!=null?drag:(d?Math.min(1,p/d):0);const lyr=lyricsOf(t);const cs=Math.min(W*.88,H*.46,520);
  const go=(k,o)=>{if(o)setTimeout(()=>sv.current&&sv.current.scrollTo({y:Math.max(0,ys.current[k]-ins.top-70),animated:true}),80)};
  const shuf=S.order==='Shuffle',rep=S.repeat;
  const btn=(on)=>({color:on?T.accent:T.tx});
  return <Animated.View entering={FadeIn.duration(350)} exiting={FadeOut.duration(330)} style={s.root}>
    <Animated.View key={t.id} entering={FadeIn.duration(1200)} style={s.bg} pointerEvents="none">
      <LinearGradient colors={[t.c[0],t.c[1],'#000']} style={{flex:1,opacity:.34}}/>
      <View style={{position:'absolute',left:0,right:0,top:0,bottom:0,backgroundColor:'rgba(0,0,0,.45)'}}/>
      <Svg width="100%" height="100%" style={{position:'absolute',left:0,top:0}}><Defs><Pattern id="sl" width="4" height="3" patternUnits="userSpaceOnUse"><Rect width="4" height="1" fill="#000" fillOpacity=".35"/></Pattern></Defs><Rect width="100%" height="100%" fill="url(#sl)"/>
        {[.3,.5,.72].map((k,i)=><Circle key={i} cx={W*.45} cy={H*.35} r={W*k} stroke={T.accent} strokeOpacity={.07} strokeWidth={2} fill="none"/>)}</Svg></Animated.View>
    <ScrollView ref={sv} scrollEnabled={sOn} showsVerticalScrollIndicator={false} contentContainerStyle={{flexGrow:1,justifyContent:'flex-end',paddingTop:ins.top+66,paddingHorizontal:22,paddingBottom:ins.bottom+40,width:'100%',maxWidth:640,alignSelf:'center'}}>
      <View style={{alignItems:'center'}}>
        <Animated.View key={'c'+t.id} entering={FadeIn.duration(500)} style={[{width:cs,height:cs,backgroundColor:'#000',borderWidth:1,borderColor:T.lineHi,shadowColor:'#000',shadowOpacity:.65,shadowRadius:30,shadowOffset:{width:0,height:10}}]}><CoverArt t={t} size={cs-2} radius={0}/></Animated.View>
        <Text style={[s.title,glow]}>{t.title}</Text><Text style={s.artist}>{t.artist||'Unknown singer'}</Text></View>
      <View style={s.seek}><Text style={s.time}>{fmt(drag!=null?drag*d:p)}</Text>
        <Seek frac={frac} onDrag={f=>{setSOn(false);setDrag(f)}} onEnd={f=>{P.seek(f);setDrag(null);setSOn(true)}}/><Text style={[s.time,{textAlign:'right'}]}>{fmt(d)}</Text></View>
      <View style={s.ctl}>
        <Pressable style={s.cb} onPress={()=>set({order:shuf?'Sequence':'Shuffle'})}><MC name="shuffle-variant" size={30} style={btn(shuf)}/></Pressable>
        <Pressable style={s.cb} onPress={()=>{tick();P.prev()}}><MC name="skip-previous" size={34} style={btn()}/></Pressable>
        <Pressable style={s.play} onPress={()=>{thud();P.toggle()}}><MC name={P.playing?'pause':'play'} size={42} color={onAcc()}/></Pressable>
        <Pressable style={s.cb} onPress={()=>{tick();P.next()}}><MC name="skip-next" size={34} style={btn()}/></Pressable>
        <Pressable style={s.cb} onPress={()=>set({repeat:{Forever:'Once',Once:'Off',Off:'Forever'}[rep]})}><MC name={rep==='Once'?'repeat-once':rep==='Off'?'repeat-off':'repeat'} size={30} style={btn(rep!=='Off')}/></Pressable></View>
      {lyr?<Panel title="Lyrics" open={lyO} onLayout={e=>ys.current.ly=e.nativeEvent.layout.y} onToggle={()=>{const o=!lyO;setLyO(o);if(o){setQO(false);go('ly',true)}}}><LyricsBody text={lyr}/></Panel>:null}
      <Panel title="Queue" open={qO} onLayout={e=>ys.current.q=e.nativeEvent.layout.y} onToggle={()=>{const o=!qO;setQO(o);if(o){setLyO(false);go('q',true)}}}><QueueBody P={P} s={S} set={set}/></Panel>
    </ScrollView>
    <View style={[s.top,{top:ins.top+16}]}>
      <Pressable style={s.tb} onPress={()=>P.setFs(false)}><Feather name="chevron-down" size={20} color={T.tx}/></Pressable>
      <Pressable style={[s.tb,{borderColor:T.lineHi,backgroundColor:rgba(T.accent,.16)}]} onPress={P.close}><Feather name="x" size={20} color={T.accent}/></Pressable>
      <Pressable style={s.tb} onPress={()=>P.setSheet(t.id)}><Feather name="more-horizontal" size={20} color={T.tx}/></Pressable></View>
  </Animated.View>}

const s=dyn(()=>({
  root:{position:'absolute',left:0,right:0,top:0,bottom:0,backgroundColor:'#000',zIndex:60},bg:{position:'absolute',left:0,right:0,top:0,bottom:0},
  top:{position:'absolute',right:16,flexDirection:'row',gap:10},tb:{width:42,height:42,borderRadius:21,borderWidth:1,borderColor:T.line,backgroundColor:'rgba(18,14,18,.7)',alignItems:'center',justifyContent:'center'},
  title:{marginTop:22,color:T.tx,fontSize:30,fontWeight:'800',lineHeight:34,textAlign:'center',textTransform:'uppercase'},artist:{marginTop:8,color:T.accent,fontSize:15,fontWeight:'700',letterSpacing:1.2,textTransform:'uppercase',textAlign:'center'},
  seek:{flexDirection:'row',alignItems:'center',gap:10,marginTop:24,marginBottom:12},time:{width:38,color:T.mu,fontSize:13},
  cap:{flex:1,height:38,borderRadius:19,borderWidth:1,borderColor:T.lineHi,backgroundColor:'rgba(6,4,8,.82)',justifyContent:'center',paddingHorizontal:14},tr:{height:5,borderRadius:3,backgroundColor:'rgba(255,255,255,.2)'},
  th:{position:'absolute',top:11,width:16,height:16,borderRadius:8,backgroundColor:'#fff'},
  ctl:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginBottom:6},cb:{width:56,height:56,alignItems:'center',justifyContent:'center'},
  play:{width:76,height:76,borderRadius:38,backgroundColor:T.accent,alignItems:'center',justifyContent:'center',shadowColor:T.accent,shadowOpacity:.55,shadowRadius:22,shadowOffset:{width:0,height:0}},
  ph:{height:56,borderRadius:28,borderWidth:1,borderColor:T.lineHi,backgroundColor:'rgba(10,6,10,.78)',alignItems:'center',justifyContent:'center'},pt:{color:T.tx,fontSize:20,fontWeight:'800',letterSpacing:2.4,textTransform:'uppercase'},
  pb:{borderWidth:1,borderTopWidth:0,borderColor:T.openLine||T.lineHi,backgroundColor:'rgba(10,8,12,.7)',borderBottomLeftRadius:20,borderBottomRightRadius:20},
  qr:{flexDirection:'row',alignItems:'center',borderWidth:1,borderColor:T.line,borderRadius:18,padding:10,marginTop:10,backgroundColor:'rgba(255,255,255,.03)'},
  lab:{color:T.mu,fontSize:12,fontWeight:'800',letterSpacing:2.4,textTransform:'uppercase',marginTop:20,marginBottom:2,marginLeft:6},end:{color:T.mu,fontSize:13,fontWeight:'800',letterSpacing:2.2,textTransform:'uppercase',textAlign:'center',marginTop:22},
  sec:{color:T.mu,fontSize:12,fontWeight:'800',letterSpacing:2.6,textTransform:'uppercase'},ly:{color:T.accent,fontSize:26,lineHeight:32,fontWeight:'800',marginBottom:12},
  shWrap:{position:'absolute',left:0,right:0,top:0,bottom:0,backgroundColor:'rgba(0,0,0,.55)',justifyContent:'flex-end',zIndex:5},
  sheet:{backgroundColor:'#08090c',borderTopLeftRadius:30,borderTopRightRadius:30,borderWidth:1,borderColor:T.line,padding:16,maxHeight:'88%'},grab:{alignSelf:'center',width:44,height:5,borderRadius:3,backgroundColor:'rgba(255,255,255,.25)',marginBottom:10},
  stt:{color:T.accent,fontSize:26,fontWeight:'800',textAlign:'center',textTransform:'uppercase',marginBottom:14},
  sc:{borderWidth:1,borderColor:T.line,borderRadius:20,padding:16,marginBottom:12,backgroundColor:'rgba(255,255,255,.03)',alignItems:'stretch'},
  sk:{color:T.mu,fontSize:10,fontWeight:'800',letterSpacing:2,textTransform:'uppercase',textAlign:'center'},sh:{color:T.accent,fontSize:22,fontWeight:'800',textTransform:'uppercase',textAlign:'center',marginTop:4},ss:{color:T.mu,fontSize:12,textAlign:'center',marginTop:4,textTransform:'uppercase'},
  sb:{height:52,borderRadius:14,backgroundColor:T.accent,alignItems:'center',justifyContent:'center',marginTop:12},sbt:{color:onAcc(),fontWeight:'800',fontSize:15},
  dot:{width:40,height:40,borderRadius:20,borderWidth:3},ta:{minHeight:180,borderWidth:1,borderColor:T.lineHi,borderRadius:14,backgroundColor:T.input,color:T.tx,padding:12,marginTop:12,textAlignVertical:'top',fontSize:15}}));

export function SheetHost(){const P=usePlayer();const {s}=useStore();const t=P&&P.sheet&&s.tracks.find(x=>x.id===P.sheet);
  return t?<View style={{position:'absolute',left:0,right:0,top:0,bottom:0,zIndex:80}}><TrackSheet key={t.id} t={t} P={P} onClose={()=>P.setSheet(null)}/></View>:null}
