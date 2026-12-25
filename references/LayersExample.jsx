import React from 'react';
import {registerRoot,Composition,AbsoluteFill,Img,staticFile,useCurrentFrame,delayRender,continueRender} from 'remotion';
import {gsap} from 'gsap';
import * as T from 'three';
const id=delayRender();new FontFace("A","url("+staticFile("a.ttf")+")").load().then(f=>{document.fonts.add(f);continueRender(id)});
const abs={position:'absolute'},cl=x=>Math.min(1,Math.max(0,x)),ease=x=>gsap.parseEase('sine.inOut')(cl(x)),mix=(a,b,p)=>a+(b-a)*p;
const layers=[
[186,870,929,160,382,215,499,450,'01   /   团队助理'],
[192,1156,914,145,348,366,434,230,'02   /   灵感'],
[192,1320,914,145,368,511,438,290,'03   /   录音'],
[192,1484,914,145,391,656,441,350,'04   /   选题'],
[192,1649,914,145,416,801,445,410,'05   /   口播'],
[1241,510,1120,567,959,327,559,355,'06   /   对话内容'],
[1241,1092,1120,137,975,585,547,525,'07   /   交付文件'],
[1196,1793,1409,159,1074,816,646,265,'08   /   任务输入'],
[2775,542,776,485,1549,433,425,495,'09   /   助理工作台']
];
const cam=new T.PerspectiveCamera(28,16/9,.1,6000),D=540*cam.projectionMatrix.elements[5];
const flip=new T.Matrix4().makeScale(1,-1,1);
const matrix=obj=>{obj.updateMatrixWorld();return 'matrix3d('+flip.clone().multiply(obj.matrixWorld).multiply(flip).elements.join(',')+')'};
function Film(){
const n=useCurrentFrame(),t=n/60,p=ease((t-.62)/1.02)*(1-ease((t-4.53)/1.09)),drift=(t-3)*p;
const base=new T.Object3D();base.rotation.set(-.15*p,.49*p,-.036*p,'YXZ');base.position.set(-120*p+drift*12,-10*p,-505*p);const bm=matrix(base);
const r=.416,src=staticFile('ui.png');
const crop=(x,y)=> <Img src={src} style={{...abs,left:-x*r,top:-y*r,width:3840*r,height:2160*r}}/>;
return <AbsoluteFill style={{background:'#0b1214',color:'white',fontFamily:'Microsoft YaHei'}}>
<Img src={staticFile('b'+Math.floor(n/2)+'.jpg')} style={{width:1920,opacity:.45}}/>
<AbsoluteFill style={{background:'radial-gradient(ellipse at 51% 51%,#63332270,transparent 67%)'}}/>
<div style={{...abs,left:67,top:43,font:'bold 23px monospace',letterSpacing:3,color:'#ffc59e'}}>TRAE　 /　 AGENT TEAM</div>
<div style={{...abs,right:67,top:43,font:'bold 22px monospace',letterSpacing:3,color:'#d9dcdb'}}>BINBINAI　 /　 {n<46?'OVERVIEW':n<269?'LAYERS':'ASSEMBLY'}</div>
<AbsoluteFill style={{perspective:D}}>
<div style={{...abs,top:540-938*r,left:960-1764*r,width:3528*r,height:1876*r,transform:bm,overflow:'hidden',borderRadius:48,boxShadow:'0 25px 70px #0009,0 0 0 1px #ffffff77'}}>{crop(156,140)}<AbsoluteFill style={{background:'#08111a',opacity:.82*p}}/></div>
{layers.map(([x,y,w,h,tx,ty,tw,z,label],i)=>{
const enter=cl((t-.76-i*.064)/.95),exit=ease((t-4.26-(8-i)*.044)/.92);
const f=gsap.parseEase('power2.inOut')(enter)*(1-exit);
if(f<=0)return null;
const obj=new T.Object3D(),origin=new T.Vector3((x+w/2-1920)*r,(1078-y-h/2)*r,0).applyMatrix4(base.matrixWorld);
const depth=z+drift*14,ratio=1-depth/D;
obj.position.copy(origin).lerp(new T.Vector3((tx-960+drift*(z-290)*.12)*ratio,(540-ty+Math.sin(t*2+i)*4)*ratio,depth),f);
obj.rotation.set(mix(base.rotation.x,-.055,f),mix(base.rotation.y,.345+drift*.031,f),mix(base.rotation.z,-.025,f),'YXZ');
obj.scale.setScalar(mix(1,tw*ratio/(w*r),f));
const width=w*r,height=h*r;
return <div key={i} style={{...abs,left:960-width/2,top:540-height/2,width,height,transform:matrix(obj),opacity:cl(f*11),zIndex:z}}>
<div style={{...abs,inset:0,overflow:'hidden',borderRadius:mix(1,i===8?22:10,f),background:'white',boxShadow:'0 '+24*f+'px '+40*f+'px #0009,0 0 0 1.5px #ffdbbbcc'}}>{crop(x,y)}</div>
<div style={{...abs,top:-34,left:5,opacity:ease((f-.61)/.37),font:'bold 18px Microsoft YaHei',color:'#ffb07a',letterSpacing:1,textShadow:'0 2px 4px #000',background:'#111b20ef',padding:'2px 10px',borderRadius:5}}>{label}</div>
</div>})}</AbsoluteFill>

<div style={{...abs,left:68,right:68,bottom:36,height:3,background:'#ffffff26'}}><div style={{width:100*n/371+'%',height:3,background:'#ff8c53'}}/></div>
</AbsoluteFill>}
registerRoot(()=> <Composition id="Layers" component={Film} width={1920} height={1080} fps={60} durationInFrames={372}/>);

