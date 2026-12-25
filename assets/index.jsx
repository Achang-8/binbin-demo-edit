import fontPlan from './plan.json';
const hasNote=v=>typeof v==='string' && v.trim().length>0;
if(fontPlan.noteFontAvailable && fontPlan.scenes.some(s=>hasNote(s.note))){
const noteHandle=delayRender('OPPO Sans Medium');
new FontFace('DemoNote','url('+staticFile('OPlusSans3-Medium.ttf')+')',{weight:'500'}).load().then(face=>{document.fonts.add(face);continueRender(noteHandle)}).catch(cancelRender);
}
const enHandle=delayRender('English title');
new FontFace('DemoEnglish','url('+staticFile('english.ttf')+')',{weight:'700',variationSettings:'"wght" '+(fontPlan.englishFont==='C'?600:700)}).load().then(face=>{document.fonts.add(face);continueRender(enHandle)}).catch(cancelRender);
import {Focus,focusState} from './Focus';
import React from 'react';
import {registerRoot,Composition,AbsoluteFill,Img,OffthreadVideo,Sequence,Loop,staticFile,useCurrentFrame,delayRender,continueRender,cancelRender} from 'remotion';
import {gsap} from 'gsap';
import * as T from 'three';
import {fps,N,subs,scenes,bgFrames} from './plan.json';
const handle=delayRender('font');
new FontFace('A','url('+staticFile('a.ttf')+')').load().then(f=>{document.fonts.add(f);continueRender(handle)}).catch(cancelRender);
const abs={position:'absolute'},clip=x=>Math.max(0,Math.min(1,x));
function Shot({s,i}){
const n=useCurrentFrame(),u=n/fps,len=s.end-s.start,half=Math.min(.4,len/fps*.24);
const edge=Math.min(i?u:99,i<scenes.length-1?(len-n)/fps:99);
const fold=1-Math.sin(clip(edge/half)*Math.PI/2),dir=i%2?-1:1;
const a={zoom:1,x:.5,y:.5,px:.5,py:.5,yaw:16*dir,enter:0};
const tl=gsap.timeline({paused:true});
tl.to(a,{yaw:4*dir,enter:1,duration:.71,ease:'power2.out'},0);
for(const [start,duration,props] of s.moves||[])tl.to(a,{ease:'sine.inOut',...props,duration},start);
tl.seek(u,false);tl.kill();
const cam=new T.PerspectiveCamera(26,16/9,.1,9000),D=540*cam.projectionMatrix.elements[5];
cam.position.z=D;cam.updateMatrixWorld();
const plane=new T.Object3D(),Y=new T.Matrix4().makeScale(1,-1,1);
plane.position.set(dir*220*(1-fold),26,-520*fold-165*(1-a.enter));
plane.rotation.set((u<half?1:-1)*fold*Math.PI/2,T.MathUtils.degToRad(a.yaw)*(1-fold),0,'YXZ');plane.updateMatrixWorld();
const mat=Y.clone().multiply(plane.matrixWorld).multiply(Y);
const focus=focusState(s,u,a);
const scale=Math.min(1400/s.w,788/s.h)*a.zoom,W=s.w*scale,H=s.h*scale;
const offset=(w,m,x)=>w<m?(m-w)/2:Math.min(0,Math.max(m-w,m/2-w*x));
const left=offset(W,1400,a.x),top=offset(H,788,a.y);
const pt=new T.Vector3(left+W*a.px-700,394-top-H*a.py,0).applyMatrix4(plane.matrixWorld).project(cam);
const click=(s.clicks||[]).find(t=>u>=t&&u<t+.32);
const src=staticFile(s.name),style={width:'100%',height:'100%'};
return <AbsoluteFill style={{perspective:D}}>
<div style={{...abs,top:146,left:260,width:1400,height:788,borderRadius:18,overflow:'hidden',background:'#10181c',boxShadow:'0 22px 60px #0009',opacity:1-fold*.65,transform:'matrix3d('+mat.elements.join(',')+')'}}>
<div style={{...abs,left,top,width:W,height:H}}>
{s.img?<Img src={src} style={style}/>:<OffthreadVideo src={src} muted trimBefore={Math.round((s.trim||0)*fps)} playbackRate={s.rate||1} style={style}/>}
<Focus state={focus} W={W} H={H}/>
{(s.boxes||[]).map(([t,end,x,y,w,h],k)=>u>=t&&u<end?<div key={k} style={{...abs,left:x*W,top:y*H,width:w*W*clip((u-t)/.44),height:h*H,background:'#22ceff29',outline:'3px solid #ff8147',opacity:clip((end-u)/.12)}}/>:null)}
</div></div>
<div style={{...abs,left:dir===1?65:1515,top:308,opacity:a.enter*(1-fold),color:'#ffa360',font:'bold 24px DemoEnglish, Microsoft YaHei'}}>STEP　{String(i+1).padStart(2,'0')}
<div style={{font:'76px A',color:'white',margin:'19px 0'}}>{s.title}</div>{hasNote(s.note) && <span style={{fontFamily:'DemoNote, Microsoft YaHei',fontWeight:500,color:'#ddd'}}>{s.note}</span>}
<div style={{font:'73px A',marginTop:hasNote(s.note)?40:20,borderTop:'2px solid #ffffff45',paddingTop:32,opacity:clip((u-(s.emphasis??.8))/.3)}}>{s.key}</div></div>
{s.cursor&&<div style={{...abs,left:960*(1+pt.x),top:540*(1-pt.y),opacity:a.enter*(1-fold)*(focus?1-focus.k:1)}}>
<div style={{...abs,left:-40,top:-40,width:76,height:76,borderRadius:'50%',background:'#31dfee30',border:'4px solid '+(click==null?'cyan':'orange'),transform:'scale('+(click==null?1:.7+(u-click)*2)+')'}}/>
<svg width="60" height="78"><path d="M4 4L9 58 23 46 36 72 49 65 35 40 55 37Z" fill="white" stroke="#11202a" strokeWidth="4"/></svg></div>}
</AbsoluteFill>}
function Demo(){
const n=useCurrentFrame();
return <AbsoluteFill style={{background:'#101719',color:'white',fontFamily:'Microsoft YaHei'}}>
{bgFrames>0&&<Loop durationInFrames={bgFrames}><OffthreadVideo muted src={staticFile('bg.mp4')} style={{width:1920,height:1080,opacity:0.45}}/></Loop>}
{scenes.map((s,i)=><Sequence key={i} from={s.start} durationInFrames={s.end-s.start}><Shot s={s} i={i}/></Sequence>)}
</AbsoluteFill>}
registerRoot(()=> <Composition id="Demo" component={Demo} width={1920} height={1080} fps={fps} durationInFrames={N}/>);
