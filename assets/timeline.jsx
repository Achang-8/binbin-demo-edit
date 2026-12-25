import fontPlan from './plan.json';
const hasNote=v=>typeof v==='string' && v.trim().length>0;
if(fontPlan.noteFontAvailable && fontPlan.steps.some(s=>hasNote(s.note))){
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
import {fps,N,subs,scenes,bgFrames,steps,heading} from './plan.json';
const handle=delayRender('font');
new FontFace('A','url('+staticFile('a.ttf')+')').load().then(f=>{document.fonts.add(f);continueRender(handle)}).catch(cancelRender);
const abs={position:'absolute'},clip=x=>Math.max(0,Math.min(1,x));
function Shot({s,i}){
const n=useCurrentFrame(),u=n/fps,len=s.end-s.start,half=Math.min(.4,len/fps*.24);
const fold=0,dir=-1,globalTime=(s.start+n)/fps;
const a={zoom:1,x:.5,y:.5,px:.5,py:.5,yaw:6+2*Math.cos(globalTime*1.3),enter:1};
const tl=gsap.timeline({paused:true});
tl.to(a,{enter:1,duration:len/fps},0);
for(const [start,duration,props] of s.moves||[])tl.to(a,{ease:'sine.inOut',...props,duration},start);
tl.seek(u,false);tl.kill();
const cam=new T.PerspectiveCamera(26,16/9,.1,9000),D=540*cam.projectionMatrix.elements[5];
cam.position.z=D;cam.updateMatrixWorld();
const plane=new T.Object3D(),Y=new T.Matrix4().makeScale(1,-1,1);
plane.position.set(-254,12,-27-25*Math.cos(globalTime*1.5)-90*Math.exp(-globalTime*4));
plane.rotation.set((u<half?1:-1)*fold*Math.PI/2,T.MathUtils.degToRad(a.yaw)*(1-fold),0,'YXZ');plane.updateMatrixWorld();
const mat=Y.clone().multiply(plane.matrixWorld).multiply(Y);
const focus=focusState(s,u,a);
const scale=Math.min(1270/s.w,714/s.h)*a.zoom,W=s.w*scale,H=s.h*scale;
const offset=(w,m,x)=>w<m?(m-w)/2:Math.min(0,Math.max(m-w,m/2-w*x));
const left=offset(W,1270,a.x),top=offset(H,714,a.y);
const pt=new T.Vector3(left+W*a.px-635,357-top-H*a.py,0).applyMatrix4(plane.matrixWorld).project(cam);
const hold=(s.holds||[]).find(([a,b])=>u>=a&&u<b);
const click=[...(s.clicks||[]),...(s.holds||[]).flat()].find(t=>u>=t&&u<t+.32);
const src=staticFile(s.name),style={width:'100%',height:'100%'};
return <AbsoluteFill style={{perspective:D}}>
<div style={{...abs,top:183,left:325,width:1270,height:714,borderRadius:18,overflow:'hidden',background:'#10181c',boxShadow:'0 22px 60px #0009',opacity:1-fold*.65,transform:'matrix3d('+mat.elements.join(',')+')'}}>
<div style={{...abs,left,top,width:W,height:H}}>
{s.img?<Img src={src} style={style}/>:<OffthreadVideo src={src} muted trimBefore={Math.round((s.trim||0)*fps)} playbackRate={s.rate||1} style={style}/>}
<Focus state={focus} W={W} H={H}/>
{(s.boxes||[]).map(([t,end,x,y,w,h],k)=>u>=t&&u<end?<div key={k} style={{...abs,left:x*W,top:y*H,width:w*W*clip((u-t)/.44),height:h*H,background:'#22ceff29',outline:'3px solid #ff8147',opacity:clip((end-u)/.12)}}/>:null)}
</div></div>
{s.cursor&&<div style={{...abs,left:960*(1+pt.x),top:540*(1-pt.y),opacity:a.enter*(1-fold)*(focus?1-focus.k:1)}}>
<div style={{...abs,left:-40,top:-40,width:76,height:76,borderRadius:'50%',background:'#31dfee30',border:'4px solid '+(!hold&&click==null?'cyan':'orange'),transform:'scale('+(click==null?1:.7+(u-click)*2)+')'}}/>
{hold&&<svg width="100" height="100" style={{...abs,left:-50,top:-50}}><circle cx="50" cy="50" r="45" fill="none" stroke="#fff0ab" strokeWidth="4" transform="rotate(-90 50 50)" strokeDasharray={282*(u-hold[0])/(hold[1]-hold[0])+' 285'}/></svg>}
<svg width="60" height="78"><path d="M4 4L9 58 23 46 36 72 49 65 35 40 55 37Z" fill="white" stroke="#11202a" strokeWidth="4"/></svg></div>}
</AbsoluteFill>}
function Rail({n}){
const orange='#ff7842',t=n/fps,step=steps.length;
const ease=x=>gsap.parseEase('sine.inOut')(clip(x));
const gap=Math.min(245,640/Math.max(1,step-1)),top=463-gap*(step-1)/2;
const active=steps.filter(s=>n>=Math.round(s.start*fps)).length-1;
const line=steps.slice(1).reduce((p,s)=>p+ease((t-s.start+.16)/.32),0);
const num=x=>String(x).padStart(2,'0');
return <>
<div style={{...abs,left:65,right:65,top:54,font:'bold 22px DemoEnglish, Microsoft YaHei',letterSpacing:3,color:'#aac1be'}}>BINBINAI　 /　 {heading||'WORKFLOW'}<span style={{float:'right',color:orange}}>STEP　{num(active+1)}　/　{num(step)}</span></div>
<div style={{...abs,left:1421,top:top+17,width:3,height:gap*(step-1),background:'#52615f'}}><div style={{background:orange,height:gap*line,boxShadow:'0 0 10px #ff753c99'}}/></div>
{steps.map(({title,en,note,start},i)=>{
const hot=ease((t-start+.05)/.25)*(1-ease((t-(steps[i+1]?.start??1e6)+.08)/.25)),lit=ease((t-start+.08)/.2);
return <div key={i} style={{...abs,left:1463,top:top+i*gap,width:415}}>
<div style={{...abs,left:-50,top:9,width:19,height:19,borderRadius:'50%',background:i<=active?orange:'#677371',boxShadow:'0 0 '+24*hot+'px '+6*hot+'px #ff623577'}}/>
<div style={{font:'bold 21px DemoEnglish, Microsoft YaHei',letterSpacing:2,color:i<=active?orange:'#84918e'}}>{num(i+1)}　{en}</div>
<div style={{font:Math.min(step===5?56:67,350/title.length)+'px A',margin:'8px 0',transformOrigin:'left center',transform:'scale('+(1+hot*.13)+')',opacity:.35+.65*lit,textShadow:'0 0 '+hot*13+'px rgba(255,205,170,'+hot*.76+')'}}>{title}</div>
{hasNote(note) && <div style={{fontFamily:'DemoNote, Microsoft YaHei',fontWeight:500,fontSize:25,color:'#d2dcd9',opacity:lit,transform:'translateY('+(1-lit)*9+'px)'}}>{note}</div>}</div>})}
<div style={{...abs,left:66,right:66,bottom:28,height:3,background:'#ffffff25'}}><div style={{width:100*n/(N-1)+'%',height:3,background:orange}}/></div></>}

function Demo(){
const n=useCurrentFrame();
return <AbsoluteFill style={{background:'#101719',color:'white',fontFamily:'Microsoft YaHei'}}>
{bgFrames>0&&<Loop durationInFrames={bgFrames}><OffthreadVideo muted src={staticFile('bg.mp4')} style={{width:1920,height:1080,opacity:0.45}}/></Loop>}
<Rail n={n}/>{scenes.map((s,i)=><Sequence key={i} from={s.start} durationInFrames={s.end-s.start}><Shot s={s} i={i}/></Sequence>)}
</AbsoluteFill>}
registerRoot(()=> <Composition id="Demo" component={Demo} width={1920} height={1080} fps={fps} durationInFrames={N}/>);
