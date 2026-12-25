import React from 'react';
import {AbsoluteFill,Img,staticFile,useCurrentFrame,delayRender,continueRender,cancelRender} from 'remotion';
import {gsap} from 'gsap';
import * as T from 'three';
import subs from './sub.json';
const id=delayRender('font');
new FontFace('A','url('+staticFile('a.ttf')+')').load().then(f=>{document.fonts.add(f);continueRender(id)}).catch(cancelRender);
const abs={position:'absolute'},orange='#ff7842',cl=x=>Math.min(1,Math.max(0,x)),ease=x=>gsap.parseEase('sine.inOut')(cl(x));
const steps=[[0,'移动鼠标','TRACK','驾驶员的视线跟随指针'],[221,'按住左键','CHARGE','脉冲发射器开始蓄能'],[406,'松开左键','RELEASE','向瞄准方向释放脉冲']];
export default function Film(){
const n=useCurrentFrame(),t=n/60,idx=n<221?0:n<406?1:2;
const p={x:1130,y:510,r:13,z:-135};
const tl=gsap.timeline({paused:true,defaults:{ease:'sine.inOut'}});
tl.to(p,{r:6,z:-10,duration:1.15,ease:'power2.out'},0).to(p,{r:9,z:-52,duration:3.4},1.15).to(p,{r:4,z:0,duration:2.58},4.55).to(p,{r:7,z:-40,duration:1.94},7.13);
let last=0;
for(const [end,x,y] of [[.66,996,195],[1.35,202,234],[1.98,311,573],[2.67,990,491],[3.38,427,255],[4.08,871,495],[5.28,765,370],[6.67,348,515],[7.86,348,515],[9.1,571,544]]){
tl.to(p,{x,y,duration:end-last},last);last=end}
tl.seek(t,false);tl.kill();
const cam=new T.PerspectiveCamera(26,16/9,.1,9000),D=540*cam.projectionMatrix.elements[5];cam.position.z=D;cam.updateMatrixWorld();
const o=new T.Object3D();o.position.set(-254,12,p.z);o.rotation.y=p.r*Math.PI/180;o.updateMatrixWorld();
const v=new T.Vector3(p.x-635,357-p.y,0).applyMatrix4(o.matrixWorld).project(cam);
const hold=n>=246&&n<424,ring=hold?orange:'#37efff',pulse=cl((n-(hold?246:424))/25);
const line=ease((n-211)/22)+ease((n-396)/22);
return <AbsoluteFill style={{background:'#081213',color:'white',fontFamily:'Microsoft YaHei'}}>
<Img src={staticFile('b'+Math.floor(n/2)+'.jpg')} style={{width:1920,opacity:0.45}}/>
<AbsoluteFill style={{background:'radial-gradient(ellipse at 74% '+(26+line*21)+'%,#f6682619,transparent 34%),radial-gradient(ellipse at 25% 40%,#16373985,transparent 65%)'}}/>
<div style={{...abs,top:56,left:65,right:65,font:'bold 21px monospace',letterSpacing:3,color:'#9db5b4'}}>BINBINAI　 /　 MECHA LAB <span style={{float:'right',color:orange}}>STEP　0{idx+1}　/　03</span><div style={{font:'bold 26px Microsoft YaHei',marginTop:10,color:'white'}}>机甲驾驶舱　<span style={{fontSize:19,color:'#a7bcba'}}>交互演示</span></div></div>
<AbsoluteFill style={{perspective:D}}>
<div style={{...abs,left:325,top:183,width:1270,height:714,transform:'matrix3d('+o.matrixWorld.elements.join(',')+')',overflow:'hidden',borderRadius:21,boxShadow:'0 0 0 2px #bceaf345,0 28px 58px #000b'}}><Img style={{width:'100%',height:'100%'}} src={staticFile('f'+n+'.jpg')}/></div>
</AbsoluteFill>
<div style={{...abs,left:960*(1+v.x),top:540*(1-v.y),opacity:ease(n/11)*(1-ease((n-495)/35))}}>
<svg width="224" height="224" style={{...abs,left:-112,top:-112}}>
<circle cx="112" cy="112" r="36" fill={ring} fillOpacity=".19" stroke="#061522" strokeWidth="6"/><circle cx="112" cy="112" r="36" fill="none" stroke={ring} strokeWidth="3"/>
{hold&&<circle cx="112" cy="112" r="44" fill="none" stroke="#fff3b3" strokeWidth="4" strokeDasharray={276*(n-246)/178+' 280'} transform="rotate(-90 112 112)"/>}
{pulse>0&&<circle cx="112" cy="112" r={38+70*pulse} fill="none" stroke={ring} opacity={1-pulse} strokeWidth="5"/>}
<path transform={'translate(112 112) scale('+(hold?.75:1)+')'} d="M0 0L4 55 18 41 32 67 45 61 31 35 51 32Z" fill="white" stroke="#0c151c" strokeWidth="4" strokeLinejoin="round"/></svg></div>
<div style={{...abs,left:1421,top:251,height:465,width:3,background:'#55605f'}}><div style={{background:orange,height:line*228,boxShadow:'0 0 12px #ff692c88'}}/></div>
{steps.map(([f,title,en,desc],i)=>{
let active=ease((n-f+3)/16)*(1-ease((n-(steps[i+1]?.[0]??650)+5)/16)),lit=ease((n-f+5)/14),bright=.35+.65*lit;
return <div key={i} style={{...abs,left:1463,top:233+i*228,width:440}}>
<div style={{...abs,left:-50,top:10,width:19,height:19,borderRadius:'50%',background:n>=f?orange:'#667272',boxShadow:'0 0 '+24*active+'px '+6*active+'px #ff623577'}}/>
<div style={{font:'bold 21px monospace',letterSpacing:3,color:n>=f?orange:'#84918e'}}>0{i+1}　{en}</div>
<div style={{font:'67px A',margin:'9px 0 15px',transformOrigin:'left center',transform:'scale('+(1+active*.13)+')',opacity:bright,textShadow:'0 0 '+active*13+'px rgba(255,205,170,'+active*.76+')'}}>{title}</div>
<div style={{fontSize:25,color:'#d2dcd9',opacity:lit,transform:'translateY('+(1-lit)*9+'px)'}}>{desc}</div></div>})}
<div style={{...abs,left:66,right:66,bottom:64,height:4,background:'#ffffff1e'}}><div style={{width:100*n/543+'%',height:4,background:orange}}/></div>

</AbsoluteFill>}

