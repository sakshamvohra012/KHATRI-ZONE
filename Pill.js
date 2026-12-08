import React,{useRef,useState,useCallback,useImperativeHandle,forwardRef} from 'react';
import {View,Text,Pressable,StyleSheet} from 'react-native';
import Animated,{useSharedValue,useAnimatedStyle,withTiming,Easing,runOnUI,interpolate,interpolateColor,Extrapolation} from 'react-native-reanimated';
import {T,glow,dyn} from './theme';
import {tick} from './haptic';
const DUR=950,SPLIT=0.34,R=16;
// ONE shared value p (0 closed .. 1 open). Corners and box both derive from p, so reversing mid-way is seamless.
export const Pill=forwardRef(function Pill({label,children,style,small,headNode,chip},ref){
  const p=useSharedValue(0);const goal=useRef(0);const [H,setH]=useState(0);const [on,setOn]=useState(false);
  const go=useCallback(t=>{goal.current=t;setOn(t===1);
    runOnUI(()=>{'worklet';p.value=withTiming(t,{duration:Math.max(120,DUR*Math.abs(t-p.value)),easing:Easing.linear})})()},[p]);
  const toggle=useCallback(()=>{tick();go(goal.current?0:1)},[go]);
  useImperativeHandle(ref,()=>({close:()=>go(0),open:()=>go(1),toggle}),[go,toggle]);
  const c0=T.lineHi,c1=T.openLine;
  const head=useAnimatedStyle(()=>{const r=interpolate(p.value,[0,SPLIT],[R,0],Extrapolation.CLAMP);
    return {borderBottomLeftRadius:r,borderBottomRightRadius:r,borderColor:interpolateColor(p.value,[0,0.2],[c0,c1])}});
  const box=useAnimatedStyle(()=>{const t=interpolate(p.value,[SPLIT,1],[0,1],Extrapolation.CLAMP);const e=t*t*(3-2*t);
    return {height:H*e,opacity:p.value>SPLIT?1:0,borderBottomLeftRadius:R,borderBottomRightRadius:R,borderColor:c1}});
  const inner=useAnimatedStyle(()=>({opacity:interpolate(p.value,[0.55,1],[0,1],Extrapolation.CLAMP)}));
  return <View style={style}>
    <Animated.View style={[st.head,head,small&&{paddingVertical:10},chip&&{borderRadius:16}]}>
      {headNode?headNode({toggle,on}):<Pressable onPress={toggle} style={st.hp} android_ripple={null}><Text style={[st.t,glow]}>{label}</Text></Pressable>}
    </Animated.View>
    <Animated.View style={[st.box,box]} pointerEvents={on?'auto':'none'}>
      <Animated.View style={[st.inner,inner]} onLayout={e=>{const h=e.nativeEvent.layout.height;if(Math.abs(h-H)>0.5)setH(h)}}>
        {typeof children==='function'?children({close:()=>go(0)}):children}
      </Animated.View>
    </Animated.View>
  </View>});
const st=dyn(()=>({
  head:{backgroundColor:T.pill,borderWidth:1,borderColor:T.lineHi,borderRadius:R,overflow:'hidden'},
  hp:{paddingVertical:13,alignItems:'center'},
  t:{color:T.tx,fontWeight:'800',letterSpacing:1.4,fontSize:13,textTransform:'uppercase'},
  box:{overflow:'hidden',backgroundColor:T.box,borderWidth:1,borderTopWidth:0,borderColor:T.lineHi,marginTop:-1},
  inner:{position:'absolute',left:0,right:0,top:0,padding:12},
}));
