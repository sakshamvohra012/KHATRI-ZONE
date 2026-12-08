import React,{useState} from 'react';
import {View,Text,Pressable,TextInput} from 'react-native';
import {Feather} from '@expo/vector-icons';
import {Pill} from './Pill';
import {T,glow} from './theme';
import {Field} from './ui';

export const pad=n=>String(n).padStart(2,'0');
export const ds=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
export const addDays=(k,n)=>{const d=new Date(k+'T00:00:00');d.setDate(d.getDate()+n);return ds(d)};
export const parseTime=t=>{const m=/^\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\s*$/i.exec(t||'');if(!m)return null;let h=+m[1],mi=+(m[2]||0);const ap=(m[3]||'').toLowerCase();if(ap==='pm'&&h<12)h+=12;if(ap==='am'&&h===12)h=0;if(h>23||mi>59)return null;return h*60+mi};
export const fmtTime=m=>{if(m==null)return '';m=((m%1440)+1440)%1440;const h=Math.floor(m/60),mm=m%60;return pad((h%12)||12)+':'+pad(mm)+' '+(h<12?'AM':'PM')};
const MN=['JANUARY','FEBRUARY','MARCH','APRIL','MAY','JUNE','JULY','AUGUST','SEPTEMBER','OCTOBER','NOVEMBER','DECEMBER'];
export const ord=n=>n+"'"+((n%10==1&&n!=11)?'ST':(n%10==2&&n!=12)?'ND':(n%10==3&&n!=13)?'RD':'TH');
export const longDate=k=>{const d=new Date(k+'T00:00:00');return ord(d.getDate())+' '+MN[d.getMonth()]+' '+d.getFullYear()};
const lab=()=>({color:T.tx,fontWeight:'800',fontSize:11,letterSpacing:1.3,textTransform:'uppercase',textAlign:'center',marginTop:12,marginBottom:6});
export const FL=({children})=><Text style={lab()}>{children}</Text>;
export const BF=({style,...p})=><Field {...p} style={[{textAlign:'center',paddingVertical:13,fontWeight:'700',textTransform:'uppercase',fontSize:13,marginBottom:0},style]}/>;
export const QChips=({items,on,onPress})=><View style={{flexDirection:'row',flexWrap:'wrap',justifyContent:'center',gap:5,marginTop:8}}>
  {items.map(([k,l])=><Pressable key={k} onPress={()=>onPress(k)} style={[{backgroundColor:T.chip,borderWidth:1,borderColor:T.lineHi,borderRadius:14,paddingVertical:8,paddingHorizontal:8,minWidth:44,alignItems:'center'},on===k&&{borderColor:'#fff',borderWidth:2}]}>
    <Text style={[{color:T.tx,fontWeight:'800',fontSize:10.5,letterSpacing:.8,textTransform:'uppercase'},glow]}>{l}</Text></Pressable>)}</View>;
export const SaveRow=({onCancel,onSave,saveFirst,saveLabel='Save'})=>{const c=<Pressable key="c" onPress={onCancel} style={{flex:1,backgroundColor:T.chip,borderWidth:1,borderColor:T.lineHi,borderRadius:14,paddingVertical:13,alignItems:'center'}}><Text style={[{color:T.tx,fontWeight:'800',letterSpacing:1,textTransform:'uppercase'},glow]}>Cancel</Text></Pressable>;
  const s=<Pressable key="s" onPress={onSave} style={{flex:1,backgroundColor:'#f5f5f7',borderRadius:14,paddingVertical:13,alignItems:'center'}}><Text style={{color:'#000',fontWeight:'800',letterSpacing:1,textTransform:'uppercase'}}>{saveLabel}</Text></Pressable>;
  return <View style={{flexDirection:'row',gap:10,marginTop:16}}>{saveFirst?[s,c]:[c,s]}</View>};
export const Arrow=({dir,onPress})=><Pressable onPress={onPress} style={{width:26,height:26,borderRadius:13,backgroundColor:'#f5f5f7',alignItems:'center',justifyContent:'center'}}><Feather name={dir<0?'chevron-left':'chevron-right'} size={16} color="#000"/></Pressable>;
export const DATE_CH=[['0','Today'],['1','Tomorrow'],['2','In 2 days'],['7','Next week']];
export function DateField({date,setDate,base}){
  const today=ds(new Date());const mid=Object.fromEntries(DATE_CH.map(([k])=>[k,addDays(today,+k)]));const on=DATE_CH.find(([k])=>mid[k]===date);
  return <View><FL>Date</FL><View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',backgroundColor:T.input,borderWidth:1,borderColor:T.line,borderRadius:16,padding:8}}>
      <Arrow dir={-1} onPress={()=>setDate(addDays(date,-1))}/><View style={{flexDirection:'row',alignItems:'center'}}><Feather name="calendar" size={13} color={T.tx} style={{marginRight:8}}/><Text style={[{color:T.tx,fontWeight:'800',fontSize:12,letterSpacing:1.2},glow]}>{longDate(date)}</Text></View><Arrow dir={1} onPress={()=>setDate(addDays(date,1))}/></View>
    <QChips items={DATE_CH} on={on?on[0]:null} onPress={k=>setDate(addDays(today,+k))}/></View>}
export function TimeField({value,setValue,placeholder,chips}){
  return <View><View><TextInput value={value} onChangeText={setValue} placeholder={placeholder} placeholderTextColor="#77777c" style={{backgroundColor:T.input,borderWidth:1,borderColor:T.line,borderRadius:14,color:T.tx,textAlign:'center',paddingVertical:13,fontWeight:'800',fontSize:15,letterSpacing:1}}/></View>
    {chips?<QChips items={chips.map(([k,l])=>[k,l])} onPress={k=>setValue(k)}/>:null}</View>}
export function Calendar({date,onPick}){
  const d=new Date(date+'T00:00:00');const y=d.getFullYear(),m=d.getMonth();const first=(new Date(y,m,1).getDay()+6)%7;const n=new Date(y,m+1,0).getDate();const today=ds(new Date());
  const cells=[...Array(first).fill(null),...Array.from({length:n},(_,i)=>i+1)];while(cells.length%7)cells.push(null);
  return <View><View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginBottom:8}}><Pressable onPress={()=>onPick(ds(new Date(y,m-1,1)),true)}><Feather name="chevron-left" size={18} color={T.tx}/></Pressable>
    <Text style={[{color:T.tx,fontWeight:'800',letterSpacing:1.2,fontSize:12},glow]}>{MN[m]} {y}</Text><Pressable onPress={()=>onPick(ds(new Date(y,m+1,1)),true)}><Feather name="chevron-right" size={18} color={T.tx}/></Pressable></View>
    <View style={{flexDirection:'row'}}>{['MON','TUE','WED','THU','FRI','SAT','SUN'].map(x=><Text key={x} style={{flex:1,textAlign:'center',color:T.mu,fontWeight:'800',fontSize:8.5,letterSpacing:1}}>{x}</Text>)}</View>
    {Array.from({length:cells.length/7},(_,r)=><View key={r} style={{flexDirection:'row',marginTop:6}}>{cells.slice(r*7,r*7+7).map((c,i)=>{const k=c?y+'-'+pad(m+1)+'-'+pad(c):null;const sel=k===date,td=k===today;
      return <Pressable key={i} disabled={!c} onPress={()=>onPick(k)} style={{flex:1,alignItems:'center',paddingVertical:7}}>
        {c?<View style={[{width:30,height:30,borderRadius:15,alignItems:'center',justifyContent:'center'},sel&&{backgroundColor:T.track}]}><Text style={[{color:td?'#30d158':T.tx,fontWeight:'800',fontSize:13},glow]}>{c}</Text>{td?<View style={{position:'absolute',bottom:1,width:4,height:4,borderRadius:2,backgroundColor:'#30d158'}}/>:null}</View>:null}</Pressable>})}</View>)}</View>}
export function DatePill({date,setDate,style}){
  const [cal,setCal]=useState(date);const ref=React.useRef();
  React.useEffect(()=>setCal(date),[date]);
  return <Pill ref={ref} style={style} headNode={({toggle})=><View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',padding:8}}>
      <Arrow dir={-1} onPress={()=>setDate(addDays(date,-1))}/>
      <Pressable onPress={toggle} style={{flex:1,alignItems:'center',paddingVertical:4}}><View style={{flexDirection:'row',alignItems:'center'}}><Feather name="calendar" size={13} color={T.tx} style={{marginRight:8}}/><Text style={[{color:T.tx,fontWeight:'800',fontSize:13,letterSpacing:1.3},glow]}>{longDate(date)}</Text></View></Pressable>
      <Arrow dir={1} onPress={()=>setDate(addDays(date,1))}/></View>}>
    {()=><Calendar date={cal} onPick={(k,nav)=>{if(nav){setCal(k)}else{setDate(k);ref.current&&ref.current.close()}}}/>}</Pill>}
