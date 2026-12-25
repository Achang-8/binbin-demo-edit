import React from "react";
import {AbsoluteFill,Img,staticFile,useCurrentFrame,delayRender,continueRender} from "remotion";
import {gsap} from "gsap";
import * as T from "three";
import subs from "./sub.json";
const wait=delayRender("font");
const font=new FontFace("A","url("+staticFile("a.ttf")+")");
font.load().then(f=>{document.fonts.add(f);continueRender(wait)});
const abs={position:"absolute"}, full={...abs,inset:0},gold="#ffa360";
function patch(id,x,y,w,h,l,t,W,H,p=1){return <div style={{...abs,left:x,top:y,width:w*p,height:h,overflow:'hidden'}}><Img src={staticFile(id+'.png')} style={{...abs,left:-l*w/W,top:-t*h/H,width:1920*w/W,height:1080*h/H}}/></div>}
const clip=x=>Math.max(0,Math.min(1,x));
function Film(){
const n=useCurrentFrame(),i=n>=289,u=(n-(i?289:0))/60;
const a={x:78,y:64,w:1764,px:680,py:660,sel:0,eye:0,post:0,yaw:i?-18:18,entry:0,word:0};
const tl=gsap.timeline({paused:true,defaults:{ease:'sine.inOut'}});
const go=(start,duration,vars)=>tl.to(a,{duration,...vars},start);
go(0,.93,{yaw:i?-4:4,entry:1,ease:'power2.out'});go(i?1.42:1.89,.39,{word:1});
const hit=i?2.86:3.94;
if(!i){
go(.16,.99,{x:80,y:227,w:1050});go(0,.73,{px:370,py:465});go(.73,.76,{px:930,sel:1});
go(1.48,1.14,{x:1250,y:252,w:580,yaw:-3});go(1.49,1.03,{px:1598,py:404});
go(2.52,.47,{px:1664,py:465,eye:1});
go(3.06,.86,{x:192,y:330,w:1120,yaw:4});go(3.06,.84,{px:1084,py:795});
}else{
go(.28,1.02,{x:85,y:305,w:952});go(.29,.91,{px:175,py:568});go(1.2,.79,{px:463,sel:1});
go(2.04,.76,{x:236,y:329,w:1056,yaw:-6});go(2.02,.79,{px:1088,py:794});
}
go(hit+.12,.13,{post:1});go(hit+.12,.57,{x:80,y:68,w:1740});
tl.seek(u,false);tl.kill();
const cam=new T.PerspectiveCamera(26,16/9,.1,9000);
cam.position.z=540/Math.tan(T.MathUtils.degToRad(13));cam.updateMatrixWorld();
const plane=new T.Object3D(),phase=clip(1-Math.abs(n-288.5)/27),fold=1-Math.cos(phase*Math.PI/2);
plane.position.set((i?-1:1)*220*(1-fold),26,-520*fold-180*(1-a.entry));
plane.rotation.set((i?1:-1)*fold*Math.PI/2,T.MathUtils.degToRad(a.yaw)*(1-fold),0,"YXZ");
plane.updateMatrixWorld();
// CSS projection of the Three.js plane, with a constant-size pointer in screen space
const D=cam.projectionMatrix.elements[5]*540,flipY=new T.Matrix4().makeScale(1,-1,1);
const mat=flipY.clone().multiply(plane.matrixWorld).multiply(flipY);
const scale=1400/a.w,pt=new T.Vector3((a.px-a.x)*scale-700,394-(a.py-a.y)*scale,0).applyMatrix4(plane.matrixWorld).project(cam);
const click=u-hit,ripple=clip(click/.29),down=clip((click+.07)/.07)*(1-clip(click/.14));
let mouse=clip((u-.08)/.23)*(1-clip((click-.09)/.17));
const [title,desc,key]=i?["透明生成","分开处理底图与虹膜","独立图层"]:["视觉指代","框选驾驶员的眼睛","虹膜与瞳孔"];
return <AbsoluteFill style={{background:"#101114",color:"white",fontFamily:"Microsoft YaHei",overflow:"hidden"}}>
<Img src={staticFile("b"+Math.floor(n/2)+".jpg")} style={{...full,width:1920,opacity:0.45}}/>
<div style={{...full,background:"radial-gradient(ellipse at 54% 52%,#2b676955,transparent 73%)"}}/>
<div style={{...abs,left:74,right:74,top:38,borderBottom:"1px solid #526061",paddingBottom:22,fontSize:22,fontWeight:700}}>MECHA　/　机甲驾驶舱 <span style={{float:"right",color:"#afc8ca",letterSpacing:4,fontSize:18}}>LAYER DESIGN　/　02</span></div>
<div style={{...abs,left:(i?1516:65),top:299,opacity:a.entry*(1-phase),transform:"translateY("+24*(1-a.entry)+"px)"}}>
<b style={{color:gold,letterSpacing:4,fontSize:23}}>STEP 0{i?2:1}</b>
<div style={{font:"80px A",margin:"15px 0 10px"}}>{title}</div><div style={{fontSize:28,color:"#d0d6d8"}}>{desc}</div>
<div style={{margin:"36px 0",height:4,width:290,background:"#ffffff26"}}><div style={{width:290*clip(u/(i?3.5:4.5)),height:4,background:gold}}/></div>
<div style={{font:"79px A",color:gold,opacity:a.word,transform:"translateY("+22*(1-a.word)+"px)"}}>{key}</div>
</div>
<div style={{...full,perspective:D}}>
<div style={{...abs,left:260,top:146,width:1400,height:788,transform:"matrix3d("+mat.elements.join(",")+")",overflow:"hidden",borderRadius:19,boxShadow:"0 24px 55px #0009",opacity:1-fold*.59}}>
<div style={{...abs,width:1920,height:1080,transformOrigin:"0 0",transform:"scale("+scale+") translate("+(-a.x)+"px,"+(-a.y)+"px)"}}>
<Img src={staticFile(i?"21.png":"11.png")} style={full}/>
<div style={{opacity:1-clip((u-(i?2:1.55))/.24)}}>{i?patch(22,175,551,288,36,253,555,522,65,a.sel):patch(12,370,446,560,36,519,552,838,54,a.sel)}</div>
{!i&&<div style={{...abs,left:1598,top:404,width:66*a.eye,height:61*a.eye,boxShadow:"0 0 0 2px #ff674c,0 0 0 2000px #07162755",opacity:clip((u-2.28)/.33)*(1-clip((u-3.06)/.38))}}/>}
<div style={{opacity:clip((click+.13)/.1)}}>{i?patch(23,1065,771,46,46,924,696,86,86):patch(13,1061,772,46,46,1107,671,66,66)}</div>
<Img style={{...full,opacity:a.post}} src={staticFile(i?"24.png":"14.png")}/>
</div></div></div>
<div style={{...abs,left:960*(1+pt.x),top:540*(1-pt.y),opacity:mouse}}>
<div style={{...abs,left:-40,top:-40,width:76,height:76,border:"4px solid "+(down?gold:"#29e6fb"),boxShadow:"0 0 0 2px #18323b99",background:"#38ebf832",borderRadius:"50%",transform:"scale("+(1-.16*down)+")"}}/>
{click>0&&<div style={{...abs,left:-45,top:-45,width:84,height:84,border:"3px solid orange",borderRadius:"50%",transform:"scale("+(1+ripple)+")",opacity:1-ripple}}/>}
<svg width="60" height="78" style={{...abs,left:-4,top:-4,transformOrigin:"0 0",transform:"scale("+(1-.2*down)+")"}}><path d="M4 4 L9 58 23 46 36 72 49 65 35 40 55 37 Z" strokeLinejoin="round" fill="white" stroke="#101c23" strokeWidth="4"/></svg></div>
{i&&<div style={{...abs,top:182,left:211,width:1010,height:103,background:"#10242b",borderRadius:12,opacity:clip((u-.32)/.28)*(1-clip((u-1.65)/.32)),color:gold,font:"43px A",padding:"24px 28px",boxSizing:"border-box"}}>虹膜图层{patch(12,218,15,766,72,589,607,510,48)}</div>}
</AbsoluteFill>
}
export default Film;
