import fontPlan from './plan.json';
const hasNote=v=>typeof v==='string' && v.trim().length>0;
if(fontPlan.noteFontAvailable && fontPlan.scenes.some(s=>s.callouts?.some(c=>hasNote(c.note)))){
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
import {fps,N,subs,scenes,bgFrames,screenshots,heading} from './plan.json';
const handle=delayRender('font');
new FontFace('A','url('+staticFile('a.ttf')+')').load().then(f=>{document.fonts.add(f);continueRender(handle)}).catch(cancelRender);
const abs={position:'absolute'},clip=x=>Math.max(0,Math.min(1,x));
function Shot({s,i}){
const n=useCurrentFrame(),u=n/fps,len=s.end-s.start,half=Math.min(.4,len/fps*.24);
const fold=0,dir=-1,globalTime=(s.start+n)/fps;
const a={zoom:1,x:.5,y:.5,px:.5,py:.5,yaw:-6+2*Math.cos(globalTime*1.3),enter:1};
const tl=gsap.timeline({paused:true});
tl.to(a,{enter:1,duration:len/fps},0);
for(const [start,duration,props] of s.moves||[])tl.to(a,{ease:'sine.inOut',...props,duration},start);
tl.seek(u,false);tl.kill();
const cam=new T.PerspectiveCamera(26,16/9,.1,9000),D=540*cam.projectionMatrix.elements[5];
cam.position.z=D;cam.updateMatrixWorld();
const plane=new T.Object3D(),Y=new T.Matrix4().makeScale(1,-1,1);
plane.position.set(226,12,-27-25*Math.cos(globalTime*1.5)-90*Math.exp(-globalTime*4));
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
<Labels {...{s,u,left,top,W,H,plane,cam}}/>{s.cursor&&<div style={{...abs,left:960*(1+pt.x),top:540*(1-pt.y),opacity:a.enter*(1-fold)*(focus?1-focus.k:1)}}>
<div style={{...abs,left:-40,top:-40,width:76,height:76,borderRadius:'50%',background:'#31dfee30',border:'4px solid '+(!hold&&click==null?'cyan':'orange'),transform:'scale('+(click==null?1:.7+(u-click)*2)+')'}}/>
{hold&&<svg width="100" height="100" style={{...abs,left:-50,top:-50}}><circle cx="50" cy="50" r="45" fill="none" stroke="#fff0ab" strokeWidth="4" transform="rotate(-90 50 50)" strokeDasharray={282*(u-hold[0])/(hold[1]-hold[0])+' 285'}/></svg>}
<svg width="60" height="78"><path d="M4 4L9 58 23 46 36 72 49 65 35 40 55 37Z" fill="white" stroke="#11202a" strokeWidth="4"/></svg></div>}
</AbsoluteFill>}
function Demo(){
const n=useCurrentFrame();
return <AbsoluteFill style={{background:'#101719',color:'white',fontFamily:'Microsoft YaHei'}}>
{bgFrames>0&&<Loop durationInFrames={bgFrames}><OffthreadVideo muted src={staticFile('bg.mp4')} style={{width:1920,height:1080,opacity:0.45}}/></Loop>}
{scenes.map((s,i)=><Sequence key={i} from={s.start} durationInFrames={s.end-s.start}><Shot s={s} i={i}/></Sequence>)}
</AbsoluteFill>}
registerRoot(()=> <Composition id="Demo" component={Demo} width={1920} height={1080} fps={fps} durationInFrames={N}/>);
const colors=[['#57caff','#1263c7'],['#ff67b7','#ae226a'],['#b399ff','#683ec4'],['#ffc069','#b14d15']];
function Labels({s,u,left,top,W,H,plane,cam}){
 const ease=x=>gsap.parseEase('sine.inOut')(clip(x));
 return <AbsoluteFill style={{pointerEvents:'none'}}>
 <div style={{...abs,left:54,top:67,font:'52px DemoEnglish, A',textShadow:'0 3px 10px black'}}>{s.title||heading}</div>
 {s.callouts.map((c,i)=>{
 const dt=u-c.at,fade=c.end==null?1:ease((c.end-u)/.22);
 if(dt<0||!fade)return null;
 const points=c.track??[[0,...c.point]];
 const next=points.findIndex(p=>p[0]>u);
 const b=next<0?points.at(-1):points[next],a=next<=0?b:points[next-1];
 const v=a===b?0:clip((u-a[0])/(b[0]-a[0]));
 const px=left+W*(a[1]+(b[1]-a[1])*v),py=top+H*(a[2]+(b[2]-a[2])*v);
 if(px<0||py<0||px>1270||py>714)return null;
 const pt=new T.Vector3(px-635,357-py,0).applyMatrix4(plane.matrixWorld).project(cam);
 const x=960*(1+pt.x),y=540*(1-pt.y),L=342,B=c.labelY??(544+(i-(s.callouts.length-1)/2)*200);
 const [color,dark]=c.colors||colors[i],fly=ease((dt-.04)/.5),tag=ease((dt-.32)/.27);
 const [idx,X,Y,w,h]=c.icon||[0,0,0,1,1];
 return <AbsoluteFill key={i} style={{opacity:fade}}>
 <svg width="1920" height="1080">
 <path d={'M'+x+' '+y+' C'+(x-100)+' '+(y-22)+' '+(L+126)+' '+(B-48)+' '+L+' '+B} pathLength="1" strokeDasharray="1" strokeDashoffset={1-ease((dt-.09)/.48)} fill="none" stroke={color} strokeWidth="5" strokeLinecap="round"/>
 <circle cx={x} cy={y} r={c.radius||32} stroke={dark} strokeWidth="4" fill={color} fillOpacity=".22" opacity={clip(dt*10)}/>
 </svg>
 <div style={{...abs,left:38,top:B-(hasNote(c.note)?54:44),width:275,height:hasNote(c.note)?108:88,borderRadius:60,background:dark,boxShadow:'0 9px 18px #0005',opacity:tag,transformOrigin:'right',transform:'scale('+(.67+.33*tag)+')',paddingLeft:33,boxSizing:'border-box',display:'flex',flexDirection:'column',justifyContent:'center'}}>
 <div style={{font:Math.min(42,210/c.title.length)+'px A'}}>{c.title}</div>{hasNote(c.note) && <div style={{fontFamily:'DemoNote, Microsoft YaHei',fontWeight:500,fontSize:23}}>{c.note}</div>}</div>
 <div style={{...abs,left:x+(L-x)*fly-44,top:y+(B-y)*fly-44-63*Math.sin(Math.PI*fly),width:88,height:88,borderRadius:'50%',background:c.icon?'#f5f5f5':dark,boxShadow:'0 0 0 5px '+color+',0 6px 15px #0006',overflow:'hidden',opacity:clip(dt*9),transform:'scale('+(.5+.5*fly)+')',font:'bold 36px/88px Arial',textAlign:'center'}}>
 {c.icon?<Img src={staticFile(screenshots[idx])} style={{...abs,width:88/w,height:88/h,left:-88*X/w,top:-88*Y/h}}/>:String(i+1).padStart(2,'0')}</div></AbsoluteFill>
 })}
 </AbsoluteFill>
}
