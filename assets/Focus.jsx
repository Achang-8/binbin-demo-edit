import React from 'react';
const clip=x=>Math.max(0,Math.min(1,x)),ease=x=>.5-.5*Math.cos(Math.PI*clip(x));
export function focusState(scene,u,a){
 const f=scene.focus?.find(v=>u>=v.at&&u<v.end);
 if(!f)return null;
 const {at,end,rect,mode='both'}=f;
 const t=u-at,span=end-at;
 const k=ease(t/Math.min(.44,span*.44))*(f.keep?1:ease((end-u)/Math.min(.27,span*.27)));
 if(mode!=='box'){
  const [x,y,w,h]=rect;
  const z=Math.min(f.zoom??2.15,.89/w,.86/h);
  a.zoom+=(z-a.zoom)*k;
  a.x+=(x+w/2-a.x)*k;a.y+=(y+h/2-a.y)*k;
 }
 return {f,t,k,alpha:ease((t-Math.min(.12,span*.12))/Math.min(.25,span*.25))*(f.keep?1:ease((end-u)/.2))};
}
export function Focus({state,W,H}){
 if(!state)return null;
 const {f,t,alpha}=state,[x,y,w,h]=f.rect;
 const [cx,cy]=f.point??[x+w/2,y+h/2];
 const p=clip(t/.42),r=8+58*(1-(1-p)**2);
 const abs={position:'absolute',pointerEvents:'none',boxSizing:'border-box'};
 return <>
 {f.mode!=='zoom'&&<div style={{...abs,left:x*W,top:y*H,width:w*W,height:h*H,borderRadius:Math.min(23,h*H*.23),border:'3px solid #fffaf5',opacity:alpha,boxShadow:'0 0 10px #fff,0 0 26px #ffbc99aa,inset 0 0 15px #fff5,0 0 0 16000px rgba(0,0,0,'+(f.dim??.52)+')'}}/>}
 {f.ripple!==false&&p<1&&<div style={{...abs,left:cx*W-r,top:cy*H-r,width:r*2,height:r*2,borderRadius:'50%',border:'3px solid white',boxShadow:'0 0 9px #fff9',opacity:1-p}}/>}
 </>;
}
