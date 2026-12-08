import React,{useState} from 'react';
import {View,Text,TextInput,Pressable,StyleSheet} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';
import {Feather} from '@expo/vector-icons';
import {T,glow,dyn} from './theme';

export const Card=({children,style})=><LinearGradient colors={T.card} style={[s.card,style]}>{children}</LinearGradient>;
export const Title=({children,style})=><Text style={[s.title,glow,style]}>{children}</Text>;
export const Cap=({children,style})=><Text style={[s.cap,style]}>{children}</Text>;
export const Btn=({label,onPress,style,small,icon})=><Pressable onPress={onPress} style={({pressed})=>[s.btn,small&&{paddingVertical:9,paddingHorizontal:16},pressed&&{opacity:.7},style]}>
  {icon?<Feather name={icon} size={14} color={T.tx} style={{marginRight:8}}/>:null}<Text style={[s.btnt,glow,small&&{fontSize:11}]}>{label}</Text></Pressable>;
export const Chip=({label,on,onPress,style})=><Pressable onPress={onPress} style={[s.chip,on&&{borderColor:'#fff',borderWidth:2},style]}><Text style={[s.chipt,glow]}>{label}</Text></Pressable>;
export const Field=({style,...p})=><TextInput placeholderTextColor="#77777c" {...p} style={[s.field,style]}/>;
export const Stat=({n,l,style})=><View style={[s.stat,style]}><Text style={[s.statn,glow]}>{n}</Text><Text style={s.statl}>{l}</Text></View>;
export const Grid=({children,cols=3})=>{const a=React.Children.toArray(children);const rows=[];for(let i=0;i<a.length;i+=cols)rows.push(a.slice(i,i+cols));
  return <View>{rows.map((r,i)=><View key={i} style={{flexDirection:'row',gap:8,marginTop:i?8:0}}>{r.map((c,j)=><View key={j} style={{flex:1}}>{c}</View>)}</View>)}</View>};
export const Row=({a,b,onPress})=><Pressable onPress={onPress} style={s.row}><Text style={s.ra}>{a}</Text><Text style={[s.rb,glow]}>{b}</Text></Pressable>;
export const Sec=({children})=><Text style={s.sec}>{children}</Text>;
export const Empty=({children})=><Text style={s.empty}>{children}</Text>;
export const Ring=({pc,big,sub,sub2})=>{const p=Math.max(0,Math.min(100,pc||0));
  return <View style={{flexDirection:'row',alignItems:'center',marginVertical:6}}>
    <View style={s.ring}><Text style={[s.ringt,glow]}>{Math.round(p)}%</Text></View>
    <View style={{flex:1,marginLeft:14}}><Text style={[s.big,glow]}>{big}</Text><Text style={s.statl}>{sub}</Text>
      <View style={s.bar}><View style={[s.barf,{width:p+'%'}]}/></View>{sub2?<Text style={[s.statl,{marginTop:4}]}>{sub2}</Text>:null}</View></View>};
export const Seg=({a,b,v,set})=><View style={{flexDirection:'row',justifyContent:'center',gap:10,marginBottom:10}}>
  {[a,b].map(x=><Chip key={x} label={x} on={v===x} onPress={()=>set(x)}/>)}</View>;
const pad=n=>String(n).padStart(2,'0');
export function DateBar({date,setDate}){
  const d=new Date(date+'T00:00:00');const sh=n=>{const x=new Date(d);x.setDate(x.getDate()+n);setDate(x.getFullYear()+'-'+pad(x.getMonth()+1)+'-'+pad(x.getDate()))};
  const n=d.getDate();const o=(n%10==1&&n!=11)?'ST':(n%10==2&&n!=12)?'ND':(n%10==3&&n!=13)?'RD':'TH';
  const M=['JANUARY','FEBRUARY','MARCH','APRIL','MAY','JUNE','JULY','AUGUST','SEPTEMBER','OCTOBER','NOVEMBER','DECEMBER'];
  return <View style={s.dbar}>
    <Pressable onPress={()=>sh(-1)} style={s.arr}><Feather name="chevron-left" size={16} color="#000"/></Pressable>
    <View style={{flexDirection:'row',alignItems:'center'}}><Feather name="calendar" size={14} color={T.tx} style={{marginRight:8}}/>
      <Text style={[s.dt,glow]}>{n}'{o} {M[d.getMonth()]} {d.getFullYear()}</Text></View>
    <Pressable onPress={()=>sh(1)} style={s.arr}><Feather name="chevron-right" size={16} color="#000"/></Pressable></View>}
export const fmtDur=m=>{m=Math.round(m);if(m<=0)return '0M';const h=Math.floor(m/60),r=m%60;return (h?h+'H':'')+(r?(h?' ':'')+r+'M':'')};
const s=dyn(()=>({
  card:{borderRadius:T.RC,borderWidth:1,borderColor:T.line,padding:12,marginBottom:12,shadowColor:'#fff',shadowOpacity:.08,shadowRadius:14,shadowOffset:{width:0,height:0},elevation:3},
  title:{color:T.tx,fontWeight:'800',letterSpacing:1.2,textTransform:'uppercase',fontSize:12,textAlign:'center',marginVertical:6},
  cap:{color:T.mu,fontWeight:'700',fontSize:9,letterSpacing:1.2,textTransform:'uppercase'},
  btn:{backgroundColor:T.pill,borderWidth:1,borderColor:T.lineHi,borderRadius:T.R,paddingVertical:13,alignItems:'center',justifyContent:'center',flexDirection:'row'},
  btnt:{color:T.tx,fontWeight:'800',letterSpacing:1.4,fontSize:13,textTransform:'uppercase'},
  chip:{backgroundColor:T.pill,borderWidth:1,borderColor:T.lineHi,borderRadius:16,paddingVertical:10,paddingHorizontal:13},
  chipt:{color:T.tx,fontWeight:'800',fontSize:11,letterSpacing:1,textTransform:'uppercase'},
  field:{backgroundColor:T.input,borderWidth:1,borderColor:T.line,borderRadius:12,color:T.tx,paddingVertical:10,paddingHorizontal:12,marginBottom:8,fontSize:14},
  stat:{backgroundColor:T.stat,borderWidth:1,borderColor:T.lineHi,borderRadius:16,paddingVertical:10,alignItems:'center'},
  statn:{color:T.tx,fontWeight:'800',fontSize:19,textTransform:'uppercase'},statl:{color:T.mu,fontWeight:'700',fontSize:8.5,letterSpacing:1.1,textTransform:'uppercase',marginTop:3},
  row:{flexDirection:'row',justifyContent:'space-between',paddingVertical:8,borderBottomWidth:StyleSheet.hairlineWidth,borderColor:T.line},
  ra:{color:T.tx,fontSize:11.5,fontWeight:'600'},rb:{color:T.tx,fontSize:11.5,fontWeight:'800',textTransform:'uppercase'},
  sec:{color:T.mu,fontWeight:'800',fontSize:9,letterSpacing:1.4,textTransform:'uppercase',marginTop:14,marginBottom:4},
  empty:{color:T.mu,fontWeight:'700',fontSize:11,letterSpacing:1,textTransform:'uppercase',textAlign:'center',marginVertical:10},
  ring:{width:62,height:62,borderRadius:31,borderWidth:5,borderColor:T.track,alignItems:'center',justifyContent:'center'},
  ringt:{color:T.tx,fontWeight:'800',fontSize:14},big:{color:T.tx,fontWeight:'800',fontSize:22},
  bar:{height:4,borderRadius:2,backgroundColor:T.track,marginTop:8},barf:{height:4,borderRadius:2,backgroundColor:T.mu},
  dbar:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',backgroundColor:T.pill,borderWidth:1,borderColor:T.lineHi,borderRadius:T.R,padding:8,marginBottom:10},
  arr:{width:26,height:26,borderRadius:13,backgroundColor:'#f5f5f7',alignItems:'center',justifyContent:'center'},
  dt:{color:T.tx,fontWeight:'800',letterSpacing:1.4,fontSize:13},
}));
