import fs from 'node:fs';
import {execFileSync as run} from 'node:child_process';
const dest=process.argv[2],voice=fs.readFileSync('voice.txt','utf8').trim();
const {N,fps}=JSON.parse(fs.readFileSync('plan.json'));
function ff(...a){return run(process.env.BINBIN_FFMPEG||'ffmpeg',['-v','error',...a],{encoding:'utf8'})}
const info=JSON.parse(run(process.env.BINBIN_FFPROBE||'ffprobe',['-v','error','-select_streams','v:0','-show_streams','-of','json','picture.mp4'])).streams[0];
if(+info.nb_frames!==N||Math.abs(+info.duration-N/fps)>.02)throw Error('Check picture length');
if(!dest||fs.existsSync(dest))throw Error('Use a new output name');
if(!voice){ff('-n','-i','picture.mp4','-map','0:v:0','-an','-c','copy','-movflags','+faststart',dest);ff('-xerror','-i',dest,'-c:v','rawvideo','-c:a','pcm_s16le','-f','null','-');console.log('Silent decode OK',N,fps);process.exit(0)}
ff('-n','-i','picture.mp4','-i',voice,'-map','0:v:0','-map','1:a:0','-c','copy','-movflags','+faststart',dest);
ff('-xerror','-i',dest,'-c:v','rawvideo','-c:a','pcm_s16le','-f','null','-');
const packets=f=>{
 const out=run(process.env.BINBIN_FFPROBE||'ffprobe',['-v','error','-select_streams','a:0','-show_packets','-show_entries','packet=data_hash','-show_data_hash','sha256','-of','csv=p=0',f],{encoding:'utf8',maxBuffer:128*1024*1024});
 const hashes=out.match(/SHA256:[0-9a-f]{64}/gi);
 if(!hashes?.length)throw Error('Missing audio packets');
 return hashes.join('');
};
if(packets(voice)!==packets(dest))throw Error('Audio mismatch');
console.log('Decode and audio OK',N,fps,info.width,info.height);
