import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {createHash} from 'node:crypto';
import {execFileSync,spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const args=process.argv.slice(2),cmd=args[0]||'--setup',check=cmd==='--check';
const win=process.platform==='win32',join=path.join,exists=fs.existsSync;
const scripts=path.dirname(fileURLToPath(import.meta.url)),assets=join(scripts,'../assets');
const root=join(win?process.env.LOCALAPPDATA:join(os.homedir(),'Library/Caches'),'binbin-demo-edit');
const key=createHash('sha256').update(fs.readFileSync(join(assets,'package-lock.json'))).digest('hex').slice(0,16);
const cache=join(root,[process.platform,process.arch,process.versions.node.split('.')[0],key].join('-'));
const modules=join(cache,'node_modules'),cli=join(modules,'@remotion/cli/remotion-cli.js');
const req=createRequire(join(cache,'package.json'));
const native=join(modules,'@remotion',win?'compositor-win32-x64-msvc':'compositor-darwin-'+process.arch);
const exec=(file,a,cwd=process.cwd())=>execFileSync(file,a,{cwd,stdio:'inherit',windowsHide:true});
function works(file){
 const r=spawnSync(file,['-version'],{encoding:'utf8',timeout:10000,windowsHide:true});
 return r.status===0 && r.stdout.split('\n')[0];
}
function valid(){
 try{
  const lock=JSON.parse(fs.readFileSync(join(assets,'package-lock.json')));
  for(const name of [...Object.keys(lock.packages[''].dependencies),'@remotion/renderer']){
   if(JSON.parse(fs.readFileSync(join(modules,name,'package.json'))).version!==lock.packages['node_modules/'+name].version)return false;
   if(name!=='@remotion/cli')req.resolve(name);
  }
  return exists(cli)&&exists(native);
 }catch{return false}
}
function install(){
 fs.mkdirSync(cache,{recursive:true});
 for(const f of ['package.json','package-lock.json'])fs.copyFileSync(join(assets,f),join(cache,f));
 fs.rmSync(join(cache,'smoke-ok.json'),{force:true});
 if(exists(modules))fs.renameSync(modules,modules+'.previous-'+Date.now());
 const flags=['ci','--include=dev','--include=optional','--prefer-offline','--no-audit','--no-fund','--fetch-retries=2'];
 if(win)exec('cmd.exe',['/d','/c','npm.cmd',...flags],cache);
 else exec('npm',flags,cache);
 if(!valid())throw Error('Missing platform dependencies. Check npm registry and optional dependencies.');
}
function link(dir){
 const dest=join(dir,'node_modules');
 if(!fs.lstatSync(dest,{throwIfNoEntry:false}))fs.symlinkSync(modules,dest,win?'junction':'dir');
 else if(fs.realpathSync(dest)!==fs.realpathSync(modules))throw Error('Existing project dependencies left untouched. Use an empty output directory.');
}
async function main(){
 if(!['--setup','--check','--test','--repair','prepare','render','still','mux','ffmpeg','ffprobe','node'].includes(cmd))throw Error('Unknown setup command: '+cmd);
 console.log('Node',process.version,process.platform,process.arch,'cache:',cache);
 if(!check&&(!valid()||cmd==='--repair'))install();
 const tools={};
 for(const name of ['ffmpeg','ffprobe']){
  const fallback=join(native,name+(win?'.exe':''));
  tools[name]=works(name)?name:fallback;
  console.log(name,works(tools[name])||'missing',tools[name]);
  if(!check&&!works(tools[name]))throw Error(name+' unavailable. Run --repair.');
 }
 process.env.BINBIN_FFMPEG=tools.ffmpeg;
 process.env.BINBIN_FFPROBE=tools.ffprobe;
 const browser=[process.env.BINBIN_CHROME,...(win?[process.env.ProgramFiles,process.env['ProgramFiles(x86)'],process.env.LOCALAPPDATA].filter(Boolean).map(d=>join(d,'Google/Chrome/Application/chrome.exe')):['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',join(os.homedir(),'Applications/Google Chrome.app/Contents/MacOS/Google Chrome')]),exists(join(cache,'browser.txt'))&&fs.readFileSync(join(cache,'browser.txt'),'utf8')].find(p=>p&&exists(p)&&fs.statSync(p).isFile());
 console.log('Locked dependencies:',valid(),'Browser:',browser||'not configured');
 if(check){if(!valid()||!browser||!works(tools.ffmpeg)||!works(tools.ffprobe))process.exitCode=2;return}
 if(cmd==='ffmpeg'||cmd==='ffprobe')return exec(tools[cmd],args.slice(1));
 if(cmd==='node')return exec(process.execPath,args.slice(1));
 if(cmd==='mux')return exec(process.execPath,[join(scripts,'mux.mjs'),...args.slice(1)]);
 if(cmd==='prepare'){
  const plan=JSON.parse(fs.readFileSync(args[1],'utf8').replace(/^\uFEFF/,''));
  exec(process.execPath,[join(scripts,'prepare.mjs'),args[1]]);
  link(path.resolve(plan.out));return;
 }
 async function ensure(){
  if(browser&&cmd!=='--repair')return browser;
  const cwd=process.cwd();
  try{
   process.chdir(cache);
   const b=await req('@remotion/renderer').ensureBrowser({});
   if(!b.path||!exists(b.path))throw Error('Set BINBIN_CHROME to a working Chrome executable.');
   fs.writeFileSync(join(cache,'browser.txt'),b.path);return b.path;
  }finally{process.chdir(cwd)}
 }
 const chrome=cmd==='--repair'&&browser?browser:await ensure();
 function render(dir,action,output,extra=[]){
  link(dir);
  exec(process.execPath,[cli,action,'index.jsx','Demo',output,'--browser-executable='+chrome,...extra],dir);
 }
 if(cmd==='still'||cmd==='render')return render(process.cwd(),cmd,args[1]||(cmd==='still'?'check.jpg':'picture.mp4'),args.slice(2));
 const marker=join(cache,'smoke-ok.json');
 if(cmd==='--setup'&&exists(marker)&&JSON.parse(fs.readFileSync(marker)).chrome===chrome){console.log('Ready. Use --test to render again.');return}
 const dir=fs.mkdtempSync(join(cache,'test-'));
 fs.copyFileSync(join(cache,'package.json'),join(dir,'package.json'));
 fs.copyFileSync(join(scripts,'smoke.jsx'),join(dir,'index.jsx'));
 render(dir,'render','picture.mp4',['--concurrency=1']);
 const video=join(dir,'picture.mp4');
 const stream=JSON.parse(execFileSync(tools.ffprobe,['-v','error','-show_streams','-of','json',video])).streams[0];
 if(+stream.nb_frames!==24||stream.width!==640||stream.height!==360||stream.codec_name!=='h264')throw Error('Unexpected render format');
 exec(tools.ffmpeg,['-v','error','-xerror','-i',video,'-c:v','rawvideo','-c:a','pcm_s16le','-f','null','-']);
 fs.writeFileSync(marker,JSON.stringify({chrome,video,date:new Date()}));
 console.log('PASS 640x360 H264 24 frames:',video);
}
main().catch(e=>{console.error(e.message,'\nCheck network, disk space and permissions. Retry with --repair if needed.');process.exitCode=1});
