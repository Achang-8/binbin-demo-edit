import React from 'react';
import {Composition,registerRoot,useCurrentFrame,AbsoluteFill} from 'remotion';
import {gsap} from 'gsap';
import {MathUtils} from 'three';
function Test(){
 const p=gsap.parseEase('power2.inOut')(useCurrentFrame()/23);
 return <AbsoluteFill style={{background:'#0b1725',justifyContent:'center',padding:68,color:'white',font:'bold 36px sans-serif'}}>
  BINBIN / DEMO EDIT
  <div style={{marginTop:24,height:7,background:'#20344b'}}><div style={{height:7,background:'#51dfcd',width:MathUtils.lerp(2,100,p)+'%'}}/></div>
 </AbsoluteFill>
}
registerRoot(()=><Composition id="Demo" component={Test} durationInFrames={24} width={640} height={360} fps={24}/>);
