import fs from 'node:fs';
import path from 'node:path';
import {execFileSync as run} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const assets=fileURLToPath(new URL('../assets/',import.meta.url));
const [file]=process.argv.slice(2), j=JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,''));
const probe=f=>JSON.parse(run(process.env.BINBIN_FFPROBE||'ffprobe',['-v','error','-show_streams','-show_format','-of','json',f]));
if(!j.scenes?.length&&j.screenshots?.length===1)j.scenes=[{start:0,src:j.screenshots[0],layers:j.layers,board:j.board,title:j.title,key:j.key,note:j.note,radius:j.radius,callouts:j.callouts,focus:Array.isArray(j.focus)?j.focus:undefined,moves:j.moves,interaction:j.interaction}];
const fps=j.fps||60,lastScene=j.scenes.at(-1);
if(!lastScene||!!j.voice!==!!j.srt)throw Error('Supply voice and SRT together, or omit both');
const p=probe(j.voice||lastScene.src);
const duration=Number(p.streams.find(s=>s.codec_type==='video')?.duration)||Number(p.format.duration);
if(!j.voice&&j.duration==null&&/\.(png|jpe?g|webp)$/i.test(lastScene.src))j.duration=lastScene.start+6.2;
const N=Math.round(fps*(j.voice?duration:j.duration??(lastScene.start+(duration-(lastScene.trim??0))/(lastScene.rate??1))));
if(!Number.isSafeInteger(N)||N<1||j.voice&&!p.streams.some(s=>s.codec_type==='audio'))throw Error('Check media duration / voice audio');
const time=s=>s.replace(',','.').split(':').reduce((a,b)=>a*60+Number(b),0);
const subs=!j.srt?[]:fs.readFileSync(j.srt,'utf8').trim().split(/\r?\n\s*\r?\n/).map(b=>{
 const m=b.match(/(\d+:\d+:\d+[.,]\d+)\s*-->\s*(\d+:\d+:\d+[.,]\d+)[^\n]*\n([\s\S]+)/);
 if(!m||time(m[2])<=time(m[1])||time(m[2])>N/fps+.12)throw Error('Check SRT: '+b);
 return [Math.round(time(m[1])*fps),Math.round(time(m[2])*fps),m[3].trim()];
});
if(!j.scenes.length||j.scenes[0].start!==0)throw Error('Start at 0');
const requested=String(j.style??'auto');
const modes={interaction:5,'5':5,'模板五':5,'模板5':5,'剪辑模板五':5,'剪辑模板5':5,'风格五':5,'沉浸式交互操作演示':5,auto:0,'自动':0,'风格一':1,'模板一':1,'模板1':1,'剪辑模板一':1,'剪辑模板1':1,'1':1,classic:1,'风格二':2,'模板二':2,'模板2':2,'剪辑模板二':2,'剪辑模板2':2,'2':2,timeline:2,callout:3,'3':3,'风格三':3,'模板三':3,'模板3':3,'剪辑模板三':3,'剪辑模板3':3,layers:4,'4':4,'风格四':4,'模板四':4,'模板4':4,'剪辑模板四':4,'剪辑模板4':4};
if(!Object.hasOwn(modes,requested))throw Error('Unknown style');
const steps=j.steps??[];
const style=modes[requested]||(j.scenes.some(s=>s.interaction)?5:j.scenes.some(s=>s.layers?.length)?4:j.scenes.some(s=>s.callouts?.length)?3:j.flow==='independent'?1:steps.length>=2?2:1);
if(style===5)for(const [i,s] of j.scenes.entries()){
 const d=s.interaction,limit=(j.scenes[i+1]?.start??N/fps)-s.start
 const check=(ok,msg)=>{if(!ok)throw Error('Template 5 scene '+i+': '+msg)}
 const time=t=>Number.isFinite(t)&&t>=0&&t<=limit+.001
 const box=b=>b?.length===4&&b.every(Number.isFinite)&&b[2]>0&&b[3]>0
 check(d&&/\.(png|jpe?g|webp)$/i.test(s.src),'use a clean screenshot or extracted frame with interaction')
 check(d.text||d.cards?.length||d.panels?.length||d.pointer?.length||d.camera?.length,'empty interaction')
 for(const a of [d.camera,d.pointer])if(a)check(a.length&&a.every(([t,x,y,z],m)=>time(t)&&(!m||t>a[m-1][0])&&[x,y].every(Number.isFinite)&&(a!==d.camera||Number.isFinite(z)&&z>0)),'keyframes')
 for(const t of d.clicks||[])check(d.pointer&&time(t)&&t<=d.pointer.at(-1)[0],'click after pointer')
 for(const p of [...d.cards||[],...d.panels||[]]){
  const [x,y,w,h]=p.crop||[0,0,1,1]
  check(j.screenshots?.[p.shot]&&box(p.box)&&time(p.at)&&(p.end==null||time(p.end)&&p.end>p.at)&&x>=0&&y>=0&&w>0&&h>0&&x+w<=1.00001&&y+h<=1.00001,'image, rect or timing')
 }
 if(d.text){
  const {x,y,lines,at,end,marks=[]}=d.text
  check([x,y].every(Number.isFinite)&&lines?.length&&lines.every(l=>typeof l==='string')&&time(at)&&time(end)&&end>at,'text')
  let prev=end
  for(const [row,word,a,b,offset] of marks){
   check(word&&lines[row]?.startsWith(word,offset??lines[row].indexOf(word))&&time(a)&&time(b)&&a>=prev&&b>a,'mark '+word)
   prev=b
  }
 }
}
if(style===3){
 const unit=v=>Number.isFinite(v)&&v>=0&&v<=1;
 for(const [i,s] of j.scenes.entries()){
  const limit=(j.scenes[i+1]?.start??N/fps)-s.start;
  if(!s.callouts?.length||s.callouts.length>4)throw Error('Provide 1–4 callouts per scene');
  for(const c of s.callouts){
   const pts=c.track??[[0,...(c.point||[])]];
   if(!c.title||!Number.isFinite(c.at)||c.at<0||!Number.isFinite(c.end??limit)||(c.end??limit)<=c.at||(c.end??limit)>limit+.01||!pts.length||pts.some(([t,x,y],m)=>!Number.isFinite(t)||t<0||m&&t<=pts[m-1][0]||!unit(x)||!unit(y)))throw Error('Invalid callout '+c.title);
   if(c.icon){const [i,x,y,w,h]=c.icon;if(!j.screenshots?.[i]||![x,y,w,h].every(unit)||!w||!h||x+w>1||y+h>1)throw Error('Invalid icon crop');}
  }
 }
}
if(style===2){
 if(!steps.length||steps.length>5||steps[0].start!==0)throw Error('Provide 1-5 steps starting at 0');
 for(const [i,s] of steps.entries()){
  if(!s.title?.trim()||!Number.isFinite(s.start)||Math.round(s.start*fps)>=N||(i&&Math.round(steps[i-1].start*fps)>=Math.round(s.start*fps)))throw Error('Check step '+(i+1));
 }
}
console.log('Selected style',style);

// Semantic event selection belongs to the editorial planning stage.
for(const [i,s] of j.scenes.entries()){
 if(j.focus===false||s.focus===false){s.focus=[];continue}
 let last=0;
 for(const f of s.focus??[]){
  const unit=v=>Number.isFinite(v)&&v>=0&&v<=1;
  const [x,y,w,h]=f.rect??[];
  if(![x,y,w,h].every(unit)||!w||!h||x+w>1.000001||y+h>1.000001||
    !Number.isFinite(f.at)||!Number.isFinite(f.end)||f.at<last||f.end<=f.at||
    f.end>(j.scenes[i+1]?.start??N/fps)-s.start+.001||
    !['both','box','zoom'].includes(f.mode??'both')||
    (f.point&&(!Array.isArray(f.point)||f.point.length!==2||!f.point.every(unit)))||
    !unit(f.dim??.52)||!(Number.isFinite(f.zoom??2)&&(f.zoom??2)>=1))
   throw Error('Invalid focus event in scene '+i);
  last=f.end;
 }
}
const out=path.resolve(j.out);if(fs.existsSync(out)&&fs.readdirSync(out).length)throw Error('Use an empty project folder');fs.mkdirSync(out,{recursive:true});fs.mkdirSync(path.join(out,'public'));
const put=(src,dest)=>fs.copyFileSync(src,path.join(out,dest),fs.constants.COPYFILE_EXCL);
for(const f of ['index.jsx','Focus.jsx','package.json','package-lock.json'])if(!fs.existsSync(path.join(out,f)))put(path.join(assets,f==='index.jsx'&&style===2?'timeline.jsx':f==='index.jsx'&&style===3?'callout.jsx':f==='index.jsx'&&style===4?'layers.jsx':f==='index.jsx'&&style===5?'interaction.jsx':f),f);
const englishFont=String(j.englishFont??'B').trim().toUpperCase();
const face=({B:'Montserrat',C:'Oswald',D:'Orbitron'})[englishFont];
if(!face)throw Error('englishFont must be B, C or D');
put(path.join(assets,face+'.ttf'),'public/english.ttf');
const noteFont=path.join(assets,'OPlusSans3-Medium.ttf');
if(fs.existsSync(noteFont))put(noteFont,'public/OPlusSans3-Medium.ttf');
put(path.join(assets,face+'.txt'),face+'-OFL.txt');
put(path.join(assets,'ZCOOLQingKeHuangYou.ttf'),'public/a.ttf');
put(path.join(assets,'ZCOOLQingKeHuangYou.txt'),'OFL.txt');
const bg=j.bg||process.env.BINBIN_DEMO_BG||'';
let bgFrames=0;
if(fs.existsSync(bg)){bgFrames=Math.max(1,Math.floor(+probe(bg).format.duration*fps));put(bg,'public/bg.mp4')}
const screenshots=(j.screenshots||[]).map((file,i)=>{
 const dest='shot'+i+path.extname(file);put(file,'public/'+dest);return dest;
});
const scenes=j.scenes.map((s,i)=>{
 const start=Math.round(s.start*fps),end=j.scenes[i+1]?Math.round(j.scenes[i+1].start*fps):N;
 if(end<=start||end>N)throw Error('Bad scene times');
 const name='source'+i+path.extname(s.src),img=/\.(png|jpg|jpeg|webp)$/i.test(name);
 const meta=probe(s.src),v=meta.streams.find(t=>t.codec_type==='video');
 if(!img&&((s.trim||0)+(end-start)/fps*(s.rate||1)>Number(meta.format.duration)+.01))throw Error('Short source '+s.src);
 if(style===4){
  if(!img||!s.layers?.length||end-start<2)throw Error('Style 4 needs an image and planned layer rectangles for each scene');
  const [l,t,w,h]=s.board??[0,0,v.width,v.height];
  if(![l,t,w,h].every(Number.isFinite)||l<0||t<0||w<=0||h<=0||l+w>v.width||t+h>v.height)throw Error('Board outside image');
  for(const [x,y,r,b,X,Y,W,z] of s.layers){
   if(![x,y,r,b,X,Y,W,z].every(Number.isFinite)||x<l||y<t||r<=0||b<=0||x+r>l+w||y+b>t+h||W<=0||X<0||X>1920||Y<0||Y>1080||z<0||z>1200)throw Error('Invalid layer rectangle or destination');
  }
 }
 put(s.src,'public/'+name);return {...s,start,end,name,img,w:v.width,h:v.height};
});
fs.writeFileSync(path.join(out,'plan.json'),JSON.stringify({noteFontAvailable:fs.existsSync(noteFont),englishFont,fps,N,subs,scenes,screenshots,bgFrames,style,steps,heading:j.heading},null,2));
fs.writeFileSync(path.join(out,'voice.txt'),j.voice?path.resolve(j.voice):"");
console.log({N,fps,subs:subs.length,bgFrames,out});
