import React from 'react';
import {registerRoot,Composition,AbsoluteFill,Img,staticFile,useCurrentFrame,delayRender,continueRender} from 'remotion';
import * as T from 'three';
import {gsap} from 'gsap';
import track from './track.json';
const id=delayRender();new FontFace("A","url("+staticFile("a.ttf")+")").load().then(f=>{document.fonts.add(f);continueRender(id)});
const abs={position:'absolute'},cl=x=>Math.min(1,Math.max(0,x)),ease=x=>gsap.parseEase('sine.inOut')(cl(x));
const roles=[
[.58,1229,'灵感记录员','收集灵感','#57caff','#1263c7'],
[1.64,1394,'录音整理师','整理录音','#ff67b7','#ae226a'],
[2.88,1558,'选题策划师','策划选题','#b399ff','#683ec4'],
[4.21,1723,'口播撰稿人','撰写口播稿','#ffc069','#bd5018']];
function Film(){
const n=useCurrentFrame(),t=n/60;
const keys=[[0,0],[.6,31],[1.53,45],[1.78,56],[2.73,83],[3,97],[3.56,111],[3.97,125],[4.25,134],[5.86,163],[6.48,199]];
let i=keys.findIndex(([a])=>a>t);if(i<0)i=keys.length-1;
const [s,j]=keys[i-1], [e,k]=keys[i],f=Math.round(j+(k-j)*cl((t-s)/(e-s)));
const cam=new T.PerspectiveCamera(28,16/9,.1,9000),D=540*cam.projectionMatrix.elements[5];cam.position.z=D;cam.updateMatrixWorld();
const plane=new T.Object3D(),z=ease(t/.85)*(1-ease((t-5.87)/.6));
plane.position.set(215,0,-105+90*z);plane.rotation.y=(-7+5*Math.sin(t*.49))*Math.PI/180;plane.updateMatrixWorld();
const cut=80;
return <AbsoluteFill style={{background:'#0c1316',color:'#fff',fontFamily:'Microsoft YaHei'}}>
<Img style={{width:1920,opacity:.45}} src={staticFile('b'+Math.floor(n/2)+'.jpg')}/>
<div style={{...abs,left:59,top:66,font:'bold 22px monospace',letterSpacing:3,color:'#ffc28d'}}>TRAE　/　AGENT TEAM</div>
<div style={{...abs,left:54,top:102,font:'58px A',textShadow:'0 3px 8px black'}}>创作团队分工</div>
<AbsoluteFill style={{perspective:D}}><div style={{...abs,left:266,top:147,width:1388,height:786,overflow:'hidden',borderRadius:26,boxShadow:'0 22px 60px #000a',transform:'matrix3d('+plane.matrixWorld.elements.join(',')+')'}}>
<Img style={{...abs,width:1514,height:852,left:-63,top:-33}} src={staticFile('f'+f+'.jpg')}/></div></AbsoluteFill>
{roles.map(([start,iy,name,desc,color,dark],m)=>{
const u=t-start;if(u<0||t>5.86)return null;
const [x,y]=track[f][m],pt=new T.Vector3(x*1514/1920-757,426-y*852/1080,0).applyMatrix4(plane.matrixWorld).project(cam);
const X=960*(1+pt.x),Y=540*(1-pt.y),L=340,B=272+193*m;
const fly=gsap.parseEase('power2.inOut')(cl((u-.05)/.52)),draw=ease((u-.1)/.47),tag=ease((u-.34)/.26),fade=1-ease((t-5.61)/.25);
const path='M'+X+' '+Y+' C'+(X-87)+' '+(Y-20)+' '+(L+133)+' '+(B-39)+' '+L+' '+B;
const ix=X+(L-X)*fly,iy2=Y+(B-Y)*fly-64*Math.sin(Math.PI*fly);
return <AbsoluteFill key={m} style={{opacity:fade}}>
<svg width="1920" height="1080">
<path d={path} pathLength="1" strokeDasharray="1" strokeDashoffset={1-draw} fill="none" stroke={color} strokeWidth="5" strokeLinecap="round"/>
<circle cx={X} cy={Y} r={34+8*(1-draw)} stroke={dark} strokeWidth="4" fill={color} fillOpacity=".21" opacity={cl(u*10)}/>
{u<.65&&<circle cx={X} cy={Y} r={34+u*43} fill="none" stroke={color} strokeWidth="5" opacity={1-u/.65}/>}</svg>
<div style={{...abs,left:40,top:B-53,width:276,height:108,borderRadius:60,background:dark,boxShadow:'0 8px 18px #0006',opacity:tag,transformOrigin:'right',transform:'scale('+(.66+.34*tag)+')',paddingLeft:33,boxSizing:'border-box',display:'flex',flexDirection:'column',justifyContent:'center'}}>
<div style={{font:'42px A'}}>{name}</div><div style={{fontSize:23,letterSpacing:3,opacity:.93}}>{desc}</div></div>
<div style={{...abs,left:ix-45,top:iy2-45,width:90,height:90,borderRadius:'50%',background:'#f7f7f7',boxShadow:'0 0 0 5px '+color+',0 7px 16px #0006',overflow:'hidden',opacity:cl(u*9),transform:'scale('+(.62+.38*fly)+')'}}>
<Img style={{...abs,width:3456,height:1944,left:45-260*.9,top:45-iy*.9}} src={staticFile('icons.png')}/></div>
</AbsoluteFill>})}
<div style={{...abs,left:60,right:60,bottom:49,height:3,background:'#ffffff26'}}><div style={{width:100*n/389+'%',height:3,background:'#ff9853'}}/></div>
</AbsoluteFill>}
registerRoot(()=> <Composition id="Team" component={Film} width={1920} height={1080} fps={60} durationInFrames={390}/>);
