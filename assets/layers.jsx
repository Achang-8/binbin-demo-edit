import fontPlan from './plan.json';
const hasNote=v=>typeof v==='string' && v.trim().length>0;
if(fontPlan.noteFontAvailable && fontPlan.scenes.some(s=>s.layers?.some(l=>hasNote(l[8])))){
const noteHandle=delayRender('OPPO Sans Medium');
new FontFace('DemoNote','url('+staticFile('OPlusSans3-Medium.ttf')+')',{weight:'500'}).load().then(face=>{document.fonts.add(face);continueRender(noteHandle)}).catch(cancelRender);
}
const enHandle=delayRender('English title');
new FontFace('DemoEnglish','url('+staticFile('english.ttf')+')',{weight:'700',variationSettings:'"wght" '+(fontPlan.englishFont==='C'?600:700)}).load().then(face=>{document.fonts.add(face);continueRender(enHandle)}).catch(cancelRender);
import React from 'react';
import {registerRoot,Composition,AbsoluteFill,Img,staticFile,useCurrentFrame,delayRender,continueRender,cancelRender} from 'remotion';
import {gsap} from 'gsap';
import * as T from 'three';
const id=delayRender();new FontFace("A","url("+staticFile("a.ttf")+")").load().then(f=>{document.fonts.add(f);continueRender(id)});
const abs={position:'absolute'},cl=x=>Math.min(1,Math.max(0,x)),ease=x=>gsap.parseEase('sine.inOut')(cl(x)),mix=(a,b,p)=>a+(b-a)*p;
import {Sequence,Loop,OffthreadVideo} from 'remotion';
import {N,fps,scenes,heading,bgFrames,subs} from './plan.json';
const cam=new T.PerspectiveCamera(28,16/9,.1,6000),D=540*cam.projectionMatrix.elements[5];
const flip=new T.Matrix4().makeScale(1,-1,1);
const matrix=obj=>{obj.updateMatrixWorld();return 'matrix3d('+flip.clone().multiply(obj.matrixWorld).multiply(flip).elements.join(',')+')'};
function Film({s}){
const layers=s.layers,[bx,by,bw,bh]=s.board??[0,0,s.w,s.h],len=s.end-s.start;
const n=useCurrentFrame(),t=6.2*n/(len-1),p=ease((t-.62)/1.02)*(1-ease((t-4.53)/1.09)),drift=(t-3)*p;
const base=new T.Object3D();base.rotation.set(-.15*p,.49*p,-.036*p,'YXZ');base.position.set(-120*p+drift*12,-10*p,-505*p);const bm=matrix(base);
const r=Math.min(1470/bw,780/bh),src=staticFile(s.name);
const crop=(x,y)=> <Img src={src} style={{...abs,left:-x*r,top:-y*r,width:s.w*r,height:s.h*r}}/>;
return <AbsoluteFill style={{background:'#0b1214',color:'white',fontFamily:'Microsoft YaHei'}}>
 {bgFrames>0&&<Loop durationInFrames={bgFrames}><OffthreadVideo muted src={staticFile('bg.mp4')} style={{width:1920,height:1080,opacity:0.45}}/></Loop>}
<AbsoluteFill style={{background:'radial-gradient(ellipse at 51% 51%,#63332270,transparent 67%)'}}/>
<div style={{...abs,left:67,top:43,font:'bold 23px DemoEnglish, Microsoft YaHei',letterSpacing:3,color:'#ffc59e'}}>{heading||'DESIGN LAB'}</div>
<div style={{...abs,right:67,top:43,font:'bold 22px DemoEnglish, Microsoft YaHei',letterSpacing:3,color:'#d9dcdb'}}>BINBINAI　 /　 {t<.76?'OVERVIEW':t<4.48?'LAYERS':'ASSEMBLY'}</div>
<AbsoluteFill style={{perspective:D}}>
<div style={{...abs,top:540-bh*r/2,left:960-bw*r/2,width:bw*r,height:bh*r,transform:bm,overflow:'hidden',borderRadius:s.radius??16,boxShadow:'0 25px 70px #0009,0 0 0 1px #ffffff77'}}>{crop(bx,by)}<AbsoluteFill style={{background:'#08111a',opacity:.82*p}}/></div>
{layers.map(([x,y,w,h,tx,ty,tw,z,label],i)=>{
const enter=cl((t-.76-i*Math.min(.1,.512/Math.max(1,layers.length-1)))/.95),exit=ease((t-4.26-(layers.length-1-i)*Math.min(.075,.352/Math.max(1,layers.length-1)))/.92);
const f=gsap.parseEase('power2.inOut')(enter)*(1-exit);
if(f<=0)return null;
const obj=new T.Object3D(),origin=new T.Vector3((x+w/2-bx-bw/2)*r,(by+bh/2-y-h/2)*r,0).applyMatrix4(base.matrixWorld);
const depth=z+drift*14,ratio=1-depth/D;
obj.position.copy(origin).lerp(new T.Vector3((tx-960+drift*(z-290)*.12)*ratio,(540-ty+Math.sin(t*2+i)*4)*ratio,depth),f);
obj.rotation.set(mix(base.rotation.x,-.055,f),mix(base.rotation.y,.345+drift*.031,f),mix(base.rotation.z,-.025,f),'YXZ');
obj.scale.setScalar(mix(1,tw*ratio/(w*r),f));
const width=w*r,height=h*r;
return <div key={i} style={{...abs,left:960-width/2,top:540-height/2,width,height,transform:matrix(obj),opacity:cl(f*11),zIndex:z}}>
<div style={{...abs,inset:0,overflow:'hidden',borderRadius:mix(1,h/w>.5?22:10,f),background:'white',boxShadow:'0 '+24*f+'px '+40*f+'px #0009,0 0 0 1.5px #ffdbbbcc'}}>{crop(x,y)}</div>
{hasNote(label) && <div style={{...abs,top:-34,left:5,opacity:ease((f-.61)/.37),font:'500 18px DemoNote, Microsoft YaHei',color:'#ffb07a',letterSpacing:1,textShadow:'0 2px 4px #000',background:'#111b20ef',padding:'2px 10px',borderRadius:5}}>{label}</div>}
</div>})}</AbsoluteFill>

<div style={{...abs,left:68,right:68,bottom:36,height:3,background:'#ffffff26'}}><div style={{width:100*(n+s.start)/(N-1)+'%',height:3,background:'#ff8c53'}}/></div>
</AbsoluteFill>}
function Demo(){return scenes.map((s,i)=><Sequence key={i} from={s.start} durationInFrames={s.end-s.start}><Film s={s}/></Sequence>)}
registerRoot(()=> <Composition id="Demo" component={Demo} width={1920} height={1080} fps={fps} durationInFrames={N}/>);
