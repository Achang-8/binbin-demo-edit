import React from "react";
import {AbsoluteFill,Img,staticFile,Composition,registerRoot,useCurrentFrame,delayRender,continueRender,cancelRender} from "remotion";
import {gsap} from "gsap";
import * as T from "three";
import {subs,N,fps} from "./plan.json";
const handle=delayRender("font");
new FontFace("A","url("+staticFile("a.ttf")+")").load().then(f=>{document.fonts.add(f);continueRender(handle)}).catch(cancelRender);
const abs={position:"absolute"},cl=x=>Math.max(0,Math.min(1,x)),e=x=>gsap.parseEase("sine.inOut")(cl(x));
function Film(){
const n=useCurrentFrame(),t=n/60;
const p={x:162,y:197,w:2230,tilt:10,z:-146};
const tl=gsap.timeline({paused:true});
tl.to(p,{x:435,y:618,w:1320,tilt:3,z:-35,duration:.85,ease:"power2.inOut"},.03);
tl.to(p,{tilt:-7,z:0,duration:1.14,ease:"sine.inOut"},1.04);
tl.to(p,{tilt:-5,z:-18,duration:.91,ease:"sine.inOut"},2.25);
tl.seek(t,false);tl.kill();
const cam=new T.PerspectiveCamera(26,16/9,.1,9000),D=cam.projectionMatrix.elements[5]*540;
const o=new T.Object3D();o.position.set(-285,-4,p.z);o.rotation.y=p.tilt*Math.PI/180;o.updateMatrixWorld();
const click=e((t-.86)/.13),pan=e((t-1.05)/.62),focus=e((t-1.73)/.52),light=e((t-1.8)/.23);
const w=1960-540*focus,x=406+534*focus,y=290-110*pan+7*focus;
const fit=(num,X,Y,W,alpha,children)=> <div style={{...abs,top:0,left:0,width:2574,height:1448,opacity:alpha,transformOrigin:"0 0",transform:"scale("+1290/W+") translate("+(-X)+"px,"+(-Y)+"px)"}}><Img src={staticFile(num+".png")} style={{width:2574}}/>{children}</div>;
const ring=(x,y,d)=> <div style={{...abs,left:x-55,top:y-55,width:104,height:104,borderRadius:"50%",border:"4px solid #fff",boxShadow:"0 0 10px #fff7",opacity:d<0?0:1-cl(d/.45),transform:"scale("+(0.28+cl(d/.45)*1.35)+")"}}/>;
const px=1417-395*e((t-.15)/.64),py=1158+39*e((t-.15)/.64);
return <AbsoluteFill style={{background:"#071313",color:"white",fontFamily:"Microsoft YaHei"}}>
<Img src={staticFile("b"+Math.floor(n/2)+".jpg")} style={{width:1920,opacity:0.45}}/>
<AbsoluteFill style={{background:"radial-gradient(ellipse at 73% 48%,#ca552730,transparent 37%),radial-gradient(ellipse at 18% 65%,#1740434d,transparent 50%)"}}/>
<div style={{...abs,top:57,left:75,right:75,font:"bold 22px monospace",letterSpacing:3,color:"#afbfbd"}}>BINBINAI　 /　 VIDEO LAB <span style={{float:"right"}}>01　 /　MODEL</span></div>
<AbsoluteFill style={{perspective:D}}>
<div style={{...abs,left:315,top:235,width:1290,height:610,overflow:"hidden",borderRadius:22,background:"#141416",boxShadow:"0 0 0 2px #b6d0cb55,0 26px 68px #000b",transform:"matrix3d("+o.matrixWorld.elements.join(",")+")"}}>
{fit(1,p.x,p.y,p.w,1-e((t-1.01)/.03),<><div style={{...abs,top:1152,left:1410,width:35,height:16,background:"#212121"}}/><svg width="62" height="80" style={{...abs,left:px-4,top:py-4}}><path d="M4 4L9 58 23 46 36 72 49 65 35 40 55 37Z" fill="white" stroke="#050609" strokeWidth="4"/></svg></>)}
{fit(2,x,y-245*pan,w,click*(1-e((pan-.49)/.05)),ring(1320,1158,t-.86))}
{fit(3,x-5,y+550-245*pan-305*e((pan-.48)/.52),w,e((pan-.24)/.17),<>
<div style={{...abs,left:1096,top:344,width:1098,height:164,borderRadius:34,boxShadow:"0 0 0 3500px rgb(0 0 0 / 52%)",opacity:focus}}/>
<div style={{...abs,left:1096,top:344,width:1098,height:164,boxSizing:"border-box",borderRadius:34,border:"4px solid #fffaf4",boxShadow:"0 0 14px #fff,0 0 36px #ffb497ab,inset 0 0 19px #fff5",opacity:light,transform:"scale("+(1.045-.045*light)+")"}}/>
{ring(1754,450,t-1.73)}</>)}
</div></AbsoluteFill>
<div style={{...abs,left:1400,top:244,opacity:e((t+.29)/.4)}}>
<div style={{font:"bold 25px monospace",letterSpacing:3,color:"#ff9056"}}>STEP 01</div>
<div style={{font:"74px A",margin:"15px 0 24px"}}>选择视频模型</div>
<div style={{height:4,width:64,background:"#ff8452"}}/>
<div style={{fontSize:32,color:"#d2d0cc",marginTop:28,lineHeight:1.6}}>点击底部模型入口<br/>展开模型列表</div>
<div style={{marginTop:72,opacity:e((t-1.04)/.33),transform:"translateY("+22*(1-e((t-1.04)/.33))+"px)"}}>
<div style={{fontSize:28,color:"#cfcbc5"}}>爱诗科技 · 新模型</div>
<div style={{font:"bold 79px Arial",letterSpacing:-3,marginTop:10}}>PixVerse</div>
<div style={{font:"bold 106px Arial",color:"#ff8546",opacity:e((t-1.68)/.33),textShadow:"0 0 23px #fc753960"}}>V7</div></div></div>

<div style={{...abs,bottom:29,left:75,right:75,height:3,background:"#ffffff20"}}><div style={{height:3,width:100*n/190+"%",background:"#fa7846"}}/></div>
</AbsoluteFill>}
registerRoot(()=> <Composition id="Demo" component={Film} durationInFrames={N} fps={fps} width={1920} height={1080}/>);


