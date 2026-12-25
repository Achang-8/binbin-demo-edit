import React from 'react'
import {Composition,AbsoluteFill,Img,staticFile,useCurrentFrame,registerRoot,Loop,OffthreadVideo,Sequence} from 'remotion'
import {gsap} from 'gsap'
import {fps,N,scenes,screenshots,bgFrames} from './plan.json'
const A={position:'absolute'},cl=x=>Math.max(0,Math.min(1,x)),E=gsap.parseEase('power2.inOut')
function Shot({scene}){
const {camera,pointer,clicks=[],covers=[],cards=[],panels=[],text}=scene.interaction
const {lines=[],marks=[],x:X,y:Y,size=42,leading=64,at=0,end=1,color='#fff'}=text||{}
const [cx0,cy0]=[scene.w/2,scene.h/2]
const f=useCurrentFrame(),t=f/fps,u=(a,b)=>cl((t-a)/(b-a)),e=(a,b)=>E(u(a,b)),win=(a,b,d=.12)=>e(a,a+d)*(1-e(b,b+d))
function tween(keys){let [,x,y,z]=keys[0];for(let i=1;i<keys.length;i++){let [b,X,Y,Z]=keys[i],r=e(keys[i-1][0],b);x+=(X-x)*r;y+=(Y-y)*r;z+=(Z-z)*r}return [x,y,z]}
const [cx,cy,s]=tween(camera||[[0,cx0,cy0,Math.min(1920/scene.w,1080/scene.h)]])
const [mx,my]=tween(pointer||[[0,0,0]])
const press=clicks.reduce((p,a)=>Math.max(p,win(a-.08,a,.065)),0)
const n=Math.floor(lines.join('').length*u(at,end))
const width=c=>size*(c.codePointAt(0)<128?.56:1)
const measure=str=>[...str].reduce((a,c)=>a+width(c),0)
const strokes=marks.map(([i,str,a,b,offset])=>[X+measure(lines[i].slice(0,offset??lines[i].indexOf(str))),Y+leading*i+leading/2,measure(str),a,b])
let px=0,py=0,lift=0
const last=strokes.at(-1)?.[4]??0
function panel(d,i,fly){
 const {shot,box:[x,y,w,h],crop=[0,0,1,1],at:a,end:b=1e6,duration=.38,from=[360,-460],hot,kind}=d
 const [L,T,W,H]=crop,r=u(a,a+duration),q=fly?(1-r)**3:0,v=win(a,b,.1)
 const glow=hot?win(...hot):0
 return v>0&&<div key={i} style={{...A,left:x+q*from[0],top:y+q*from[1]-(fly?70*Math.sin(Math.PI*r):0),width:w,height:h,overflow:'hidden',borderRadius:d.radius??18,opacity:v,transformOrigin:'bottom center',transform:'scale('+((fly?1+.32*Math.sin(Math.PI*r):kind==='menu'?.91+.09*v:.8+.2*v)+glow*.06)+') rotate('+q*24+'deg)',filter:q?'blur('+q*6+'px)':undefined,boxShadow:'0 0 0 4px rgba(80,228,255,'+glow+'),0 10px 25px #0005'}}>
 <Img src={staticFile(screenshots[shot])} style={{...A,left:-w*L/W,top:-h*T/H,width:w/W,height:h/H}}/>
 {d.row&&<div style={{...A,left:d.row[0],top:d.row[1],width:d.row[2],height:d.row[3],opacity:glow,boxSizing:'border-box',border:'3px solid #66eadc',background:'#48fbd90c',borderRadius:24}}/>}
 </div>
}
return <AbsoluteFill style={{overflow:'hidden',fontFamily:'Microsoft YaHei',color}}>
<div style={{...A,transformOrigin:'0 0',transform:'translate(960px,540px) scale('+s+') translate('+(-cx)+'px,'+(-cy)+'px)'}}>
<Img src={staticFile(scene.name)} style={{...A,width:scene.w}}/>
{covers.map(([left,top,width,height,background],i)=><div key={i} style={{...A,left,top,width,height,background}}/>)}
{cards.map((d,i)=>panel(d,i,true))}
{lines.map((line,i)=>{
 const count=n-lines.slice(0,i).join('').length
 return <div key={i} style={{...A,left:X,top:Y+i*leading,fontSize:size,lineHeight:leading+'px',whiteSpace:'pre'}}>{[...line.slice(0,Math.max(0,count))].map((c,j)=><span key={j} style={{display:'inline-block',width:width(c)}}>{c}</span>)}{t>=at&&count>=0&&count<line.length&&<span style={{borderLeft:'4px solid #8ff'}}/>}</div>})}
{strokes.map(([x,y,w,a,b],i)=>{
let k=u(a,b),prev=strokes[i-1]||[x-230,y-180,0,0,a-.2]
if(t>=prev[4]){let h=e(prev[4],a);px=(prev[0]+prev[2])*(1-h)+x*h+w*k;lift=Math.sin(h*Math.PI);py=prev[1]*(1-h)+y*h-95*lift}
return <div key={i} style={{...A,left:x-3,top:y-size*.54,width:k*(w+7),height:size*1.1,background:'#efff2255',mixBlendMode:'screen',transform:'skew(-6deg)',borderRadius:4}}/>})}
<div style={{...A,left:px,top:py,opacity:strokes.length?win(strokes[0][3]-.19,last,.13):0,transformOrigin:'0 0',transform:'rotate('+(-34-12*lift)+'deg) scale('+(1+.13*lift)+')',filter:'drop-shadow(0 6px 7px #0009)'}}>
<svg width="196" height="44" style={{...A,top:-22}}><defs><linearGradient id="pen" x2="0" y2="1"><stop stopColor="#adbc0d"/><stop offset=".28" stopColor="#fcff93"/><stop offset=".6" stopColor="#e3f51a"/><stop offset="1" stopColor="#8f9f00"/></linearGradient></defs><path fill="#eef931" d="M0 18 L21 11V33L0 29Z"/><rect x="17" y="9" width="33" height="26" rx="4" fill="#21242a"/><rect x="37" y="3" width="140" height="38" rx="7" fill="url(#pen)"/><rect x="165" y="3" width="25" height="38" rx="5" fill="#303237"/><path d="M169 7H186" stroke="#888" strokeWidth="3"/></svg></div>
{panels.map((d,i)=>panel(d,i,false))}
<div style={{...A,left:mx,top:my,opacity:pointer?1-e(pointer.at(-1)[0]+.08,pointer.at(-1)[0]+.22):0,transformOrigin:'0 0',transform:'scale('+((1-.2*press)/s)+')'}}>
{clicks.map(a=>{let r=u(a,a+.3);return <div key={a} style={{...A,width:120*r,height:120*r,left:-60*r,top:-60*r,borderRadius:'50%',border:'4px solid #79ffec',opacity:r?1-r:0}}/>})}
<svg width="70" height="88" style={{filter:'drop-shadow(2px 5px 5px #0009)'}}><path d="M4 4L59 53H35L46 77L34 83L22 57L5 73Z" fill="#121417" stroke="white" strokeWidth="4" strokeLinejoin="round"/></svg></div>
</div></AbsoluteFill>}
function Demo(){return <AbsoluteFill style={{background:'#0d1013'}}>
{bgFrames>0&&<Loop durationInFrames={bgFrames}><OffthreadVideo muted src={staticFile('bg.mp4')} style={{width:1920,height:1080,objectFit:'cover',opacity:.45}}/></Loop>}
{scenes.map(scene=><Sequence key={scene.start} from={scene.start} durationInFrames={scene.end-scene.start}><Shot scene={scene}/></Sequence>)}
</AbsoluteFill>}
registerRoot(()=> <Composition id="Demo" component={Demo} width={1920} height={1080} fps={fps} durationInFrames={N}/>)
